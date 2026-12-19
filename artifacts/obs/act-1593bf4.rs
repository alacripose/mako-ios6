//! The act path: read, write, list, search and run, each an act that needs a ticket.
//!
//! This closes the largest single block of drift from the legacy Python devkit. Measured before this existed:
//! 18 legacy tools against 18 new ones, **zero in common**, and five of the legacy-only ones were the act path
//! itself — `read_file`, `write_file`, `list_dir`, `search`, `run_script`. A kit that cannot read or write cannot
//! do the office's work, so those five are the block that matters rather than one of eighteen equal gaps.
//!
//! ## Why they are acts and not utilities
//!
//! The family rule is that every family read is a signed devkit read with a receipt, and a direct local read is
//! `read-outside-devkit`. So a read is not a convenience here; it is an authorization event. Every act in this
//! module therefore:
//!
//!   * needs a non-empty ticket, or it is `act-not-ticketed`
//!   * returns the **BLAKE3 digest of the bytes**, not a count and not an excerpt
//!   * is recorded, so the receipt can be checked against the file afterwards
//!
//! A count is a summary and a summary is where the drift lives. That is the rule this module is built on.
//!
//! ## Why `run` has no shell
//!
//! The legacy kit's `run_script` took a path and ran it, which is how a Python probe was executed. This refuses a
//! shell outright, refuses a `.py` program, and refuses an interpolating argument. With no command string there is
//! nothing for PowerShell, `wsl.exe` or bash to rewrite, which is the structural fix for the quoting fault this
//! office recorded four times.
//!
//! ## What is not ported, and why that is a decision rather than an omission
//!
//! `debian_probe`, `debian_transport` and `debian_run` are not here. The physical Debian machine is unreachable
//! from a session with no key (`m0/id_ed25519` is absent and the host answers as `wsl`), so a port would be a
//! transport to nothing. `landing_publish`, `store_refresh`, `civilian_learn`, `kit_autology`,
//! `family_bring_forward` and `ledger_chain` are project-specific and belong to the project that owns them, not to
//! every devkit. `done` is a terminator for a turn-based harness and the streaming surface has no turn to end.
//!
//! Those are named in the drift measurement rather than quietly dropped.

use crate::envelope::CheckRow;
use serde_json::{json, Value};
use std::path::{Path, PathBuf};

/// The office root, which is the boundary an act may not leave.
///
/// It comes from the tree the door runs in, resolved once, and every route reads this one function.
/// A value baked in at build time resolved every act under the machine that compiled the binary, so a
/// person who cloned this repository could not key a pair, emit a marker or read a file of their own
/// tree: the door answered for `F:/Documents/systems_orchestration_manager` on a machine with no `F:`.
/// First hit wins:
///
///   1. `DEVKIT_ROOT`, when the caller declares one;
///   2. a `devkit-root.txt` in an ancestor of the binary, holding one path;
///   3. the nearest ancestor holding `orchestration-devkit/scope/projects.json`, which is the office;
///   4. the nearest ancestor holding `scope/projects.json`, which is a standalone clone;
///   5. the working directory.
pub fn office() -> &'static str {
    static ROOT: std::sync::OnceLock<String> = std::sync::OnceLock::new();
    ROOT.get_or_init(|| {
        if let Some(declared) = std::env::var_os("DEVKIT_ROOT") {
            let text = tidy(Path::new(&declared));
            if !text.is_empty() {
                return text;
            }
        }
        let here = std::env::current_exe()
            .ok()
            .and_then(|exe| exe.parent().map(|dir| dir.to_path_buf()))
            .unwrap_or_else(|| std::env::current_dir().unwrap_or_else(|_| PathBuf::from(".")));
        for ancestor in here.ancestors() {
            if let Ok(text) = std::fs::read_to_string(ancestor.join("devkit-root.txt")) {
                if let Some(line) = text.lines().map(str::trim).find(|line| !line.is_empty()) {
                    let declared = tidy(Path::new(line));
                    if !declared.is_empty() {
                        return declared;
                    }
                }
            }
        }
        for ancestor in here.ancestors() {
            if ancestor
                .join("orchestration-devkit")
                .join("scope")
                .join("projects.json")
                .is_file()
            {
                return tidy(ancestor);
            }
        }
        for ancestor in here.ancestors() {
            if ancestor.join("scope").join("projects.json").is_file() {
                return tidy(ancestor);
            }
        }
        tidy(&std::env::current_dir().unwrap_or_else(|_| PathBuf::from(".")))
    })
}

/// A path as a person writes it: forward slashes, no trailing slash.
fn tidy(path: &Path) -> String {
    let text = path.to_string_lossy().replace('\\', "/");
    text.trim_end_matches('/').to_string()
}

/// The declared scope. The office keeps it under `orchestration-devkit/`; a clone keeps it at its root.
pub fn scope_file() -> PathBuf {
    let trunk = PathBuf::from(office()).join(SCOPE_FILE);
    if trunk.is_file() {
        return trunk;
    }
    let own = PathBuf::from(office()).join("scope").join("projects.json");
    if own.is_file() {
        return own;
    }
    trunk
}

/// The declared scope, inside the office. A project root that is not in this file cannot be reached by any
/// ticket, and a ticket that names a project the file does not hold is refused by name.
pub const SCOPE_FILE: &str = "orchestration-devkit/scope/projects.json";

#[derive(Clone)]
struct Declared {
    name: String,
    root: PathBuf,
}

/// Lexical normalisation. `..` is resolved before any comparison, so `../../x` cannot spell its way in.
fn normalise(path: &Path) -> PathBuf {
    let mut parts: Vec<std::ffi::OsString> = Vec::new();
    for component in path.components() {
        match component {
            std::path::Component::ParentDir => {
                parts.pop();
            }
            std::path::Component::CurDir => {}
            other => parts.push(other.as_os_str().to_os_string()),
        }
    }
    let mut normalised = PathBuf::new();
    for part in parts {
        normalised.push(part);
    }
    normalised
}

/// The canonical path where the target exists. Windows returns a verbatim prefix; it is stripped so a
/// resolved path compares to a declared root the way a person writes it.
fn canonical(path: &Path) -> PathBuf {
    match std::fs::canonicalize(path) {
        Ok(canonical) => PathBuf::from(
            canonical.to_string_lossy().trim_start_matches(r"\\?\").to_string(),
        ),
        Err(_) => path.to_path_buf(),
    }
}

/// A write target may not exist yet, so the nearest existing parent is resolved and the name reattached.
fn resolved_target(path: &Path) -> PathBuf {
    if path.exists() {
        return canonical(path);
    }
    if let (Some(parent), Some(name)) = (path.parent(), path.file_name()) {
        let parent = canonical(parent);
        if parent.exists() {
            return parent.join(name);
        }
    }
    path.to_path_buf()
}

/// Read the declaration once per process. A missing file means the office only, which keeps a fresh
/// checkout working.
///
/// The roots are kept as written and normalised **without** canonicalisation. Canonicalising every declared
/// root on every act made one act wait on every project: a root on a drive that is slow or asleep stalled the
/// whole kit at no CPU cost, which is how a read of one family project looked like a hang. Only the row a path
/// actually falls under is resolved, and only to answer whether it is a directory.
fn declared() -> Result<&'static Vec<Declared>, String> {
    static DECLARED: std::sync::OnceLock<Result<Vec<Declared>, String>> = std::sync::OnceLock::new();
    DECLARED.get_or_init(load_declared).as_ref().map_err(Clone::clone)
}

/// The tree the door runs in, as a declared project in its own right, named for its own directory.
///
/// A clone has none of the office's declared roots on its disk, so without this row a clone owner could
/// not key a pair, emit a marker or read a file of the tree they just cloned. The office trunk declares
/// the same root under `systems_orchestration_manager`, and the duplicate is dropped rather than added.
fn office_row() -> Declared {
    let root = PathBuf::from(office());
    let name = root
        .file_name()
        .map(|name| name.to_string_lossy().to_string())
        .unwrap_or_else(|| "office".to_string());
    Declared {
        name,
        root: normalise(&root),
    }
}

fn load_declared() -> Result<Vec<Declared>, String> {
    let file = scope_file();
    let text = match std::fs::read_to_string(&file) {
        Ok(text) => text,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(vec![office_row()]),
        Err(error) => return Err(format!("scope-file-invalid: {SCOPE_FILE} could not be read ({error})")),
    };
    let value: Value = serde_json::from_str(&text)
        .map_err(|error| format!("scope-file-invalid: {SCOPE_FILE} is not JSON ({error})"))?;
    if value.get("schema").and_then(Value::as_str) != Some("popit.devkit-scope/1") {
        return Err(format!("scope-file-invalid: {SCOPE_FILE} does not declare popit.devkit-scope/1"));
    }
    let projects = value.get("projects").and_then(Value::as_object)
        .ok_or_else(|| format!("scope-file-invalid: {SCOPE_FILE} holds no projects object"))?;
    let mut rows = Vec::new();
    for (name, entry) in projects {
        let root = entry.get("root").and_then(Value::as_str)
            .ok_or_else(|| format!("scope-file-invalid: {name} has no root"))?;
        rows.push(Declared {
            name: name.clone(),
            root: normalise(Path::new(root)),
        });
    }
    let own = office_row();
    if !rows.iter().any(|row| same_path(&row.root, &own.root)) {
        rows.push(own);
    }
    Ok(rows)
}

/// True when a path names the declaration itself.
///
/// The declaration is owner-authored. The kit refuses to write it under an ordinary ticket, which stops
/// an accidental widening. It is a string comparison, not a signature, so it does not stop a determined
/// act. The limit is named here rather than implied.
pub(crate) fn is_scope_file(path: &str) -> bool {
    let target = resolved_target(&normalise(&if Path::new(path).is_absolute() {
        PathBuf::from(path)
    } else {
        PathBuf::from(office()).join(path)
    }));
    target == canonical(&scope_file())
}

/// The project a ticket reaches, written `T-...@project`.
fn project_from_ticket(ticket: &str) -> Option<String> {
    ticket.rsplit_once('@')
        .map(|(_, project)| project.trim().to_string())
        .filter(|project| !project.is_empty())
}

/// Refuse a path outside the office and every declared project.
///
/// The order matters. A ticket naming an undeclared project is refused first, so that refusal is reachable
/// whether or not the path is inside the office. A declared root is then admitted only for a ticket naming
/// that project. Everything else stays `scope-out`, which is the name the owner gave this.
/// The family language register every civilian must read. One path, one constant: the route is this
/// file by name, never a widened project root.
pub const LANGUAGE_FILE: &str = "C:/Users/ala/Documents/shploingus-clean/AGENT-language.md";

fn language_register(path: &Path) -> bool {
    path.to_string_lossy().replace('\\', "/").eq_ignore_ascii_case(LANGUAGE_FILE)
}

pub fn inside(path: &str, ticket: &str) -> Result<PathBuf, String> {
    let office = canonical(Path::new(office()));
    // A drive-lettered spelling is absolute on every host. A host without that drive still reads it as
    // foreign, so it is never joined to the office and never admitted as a relative path.
    let joined = if Path::new(path).is_absolute() || drive_spelled(path) {
        PathBuf::from(path)
    } else {
        office.join(path)
    };
    let normalised = resolved_target(&normalise(&joined));
    // A temp folder is not a workspace. The guard sits here, inside the one function every act
    // calls before it opens a file, so no act can be added later that walks past it.
    if crate::tempguard::root_matched(&normalised.to_string_lossy()).is_some() {
        return Err(format!("{}: {}", crate::tempguard::REFUSAL,
                            crate::tempguard::message(&normalised.to_string_lossy())));
    }
    let declared = declared()?;
    let named = project_from_ticket(ticket);

    if let Some(ref project) = named {
        if !declared.iter().any(|row| &row.name == project) {
            return Err(format!(
                "project-not-declared: ticket names {project}, which {SCOPE_FILE} does not hold"
            ));
        }
    }
    // The language register is admitted by its own name. Every civilian must read it, and a ticket that
    // names this office cannot name another project, so the file is named instead of a root widened.
    if language_register(&normalised) {
        return Ok(normalised);
    }
        if under(&normalised, &office) {
        return Ok(normalised);
    }
    // A declared root can sit inside another declared root (`Reduced_CSDK_10_Staging` is inside
    // `Project8_Staging`). The deepest root is the project the path belongs to; taking the first match
    // made the inner row unreachable and refused its own register by name.
    let mut best: Option<&Declared> = None;
    for row in declared.iter() {
        if under(&normalised, &row.root) {
            let deeper = best
                .map(|held| row.root.to_string_lossy().len() > held.root.to_string_lossy().len())
                .unwrap_or(true);
            if deeper {
                best = Some(row);
            }
        }
    }
    if let Some(row) = best {
        if named.as_deref() != Some(row.name.as_str()) {
            return Err(format!(
                "ticket-does-not-name-the-project: {} is under {}, and the ticket names {:?}",
                normalised.display(),
                row.name,
                named
            ));
        }
        if !row.root.is_dir() {
            return Err(format!(
                "project-root-unreadable: {} for {} is not a directory",
                row.root.display(),
                row.name
            ));
        }
        return Ok(normalised);
    }
    Err(format!(
        "scope-out: {} is outside the office root and every declared project",
        normalised.display()
    ))
}

/// Whether a spelling names a drive with a separator, such as `F:/`.
///
/// The host may have no such drive. The spelling is still a path, and the rules that judge a path read
/// it as one on every host, so a fixture cannot pass because the drive is missing.
fn drive_spelled(path: &str) -> bool {
    let bytes = path.as_bytes();
    bytes.len() > 2 && bytes[0].is_ascii_alphabetic() && bytes[1] == b':' && (bytes[2] == b'/' || bytes[2] == b'\\')
}

/// Whether `path` is `root` or below it, compared the way Windows compares: case-insensitively, with either
/// separator. A boundary is a component boundary, so `F:/mods` does not admit `F:/mods-archive`.
fn under(path: &Path, root: &Path) -> bool {
    let clean = |value: &Path| {
        value.to_string_lossy().replace('\\', "/").to_lowercase()
    };
    let path = clean(path);
    let mut root = clean(root);
    while root.ends_with('/') {
        root.pop();
    }
    if root.is_empty() {
        return false;
    }
    path == root || path.starts_with(&(root.clone() + "/"))
}

/// Whether a path is inside the installed MSVC or Windows SDK toolchain.
fn is_toolchain_path(path: &str) -> bool {
    let normal = path.replace('\\', "/").to_lowercase();
    normal.starts_with("c:/program files/microsoft visual studio/")
        || normal.starts_with("c:/program files (x86)/windows kits/")
}

/// The refusal code for a path refusal, in one place so the gate and the door cannot drift.
pub(crate) fn refusal_code(refusal: &str) -> &'static str {
    if refusal.starts_with(crate::tempguard::REFUSAL) {
        crate::tempguard::REFUSAL
    } else if refusal.starts_with("project-not-declared") {
        "project-not-declared"
    } else if refusal.starts_with("ticket-does-not-name-the-project") {
        "ticket-does-not-name-the-project"
    } else if refusal.starts_with("project-root-unreadable") {
        "project-root-unreadable"
    } else if refusal.starts_with("scope-file-invalid") {
        "scope-file-invalid"
    } else if refusal.starts_with("run-script") {
        "run-script-arg-outside-office"
    } else {
        "scope-out"
    }
}

/// The ticket gate. Every act in this module passes through it first.
fn ticketed(ticket: &str) -> Result<(), String> {
    if ticket.trim().is_empty() {
        return Err("act-not-ticketed: a read is an act and needs a ticket".to_string());
    }
    Ok(())
}

fn digest_of(bytes: &[u8]) -> String {
    format!("blake3:{}", blake3::hash(bytes).to_hex())
}

/// Whether two paths name the same directory, compared the way Windows compares: case and separator insensitive.
fn same_path(a: &Path, b: &Path) -> bool {
    let clean = |value: &Path| {
        value.to_string_lossy().replace('\\', "/").trim_end_matches('/').to_lowercase()
    };
    clean(a) == clean(b)
}

/// The absolute target a path argument names, resolved the way `inside` resolves it.
fn target_for(path: &str) -> PathBuf {
    let joined = if Path::new(path).is_absolute() {
        PathBuf::from(path)
    } else {
        PathBuf::from(office()).join(path)
    };
    resolved_target(&normalise(&joined))
}

/// The AGENTS.md that rules a target path: the nearest one walking up, stopping at the root that holds it.
///
/// The walk stops at the office root or at the declared project root the path falls under, so no file above the
/// office can rule an office write. When that root carries no register the office register rules, which is the
/// case for `civilians` and for every project tree on this disk.
pub(crate) fn governing_agents(target: &Path) -> Option<PathBuf> {
    let office = PathBuf::from(office());
    let mut stop = office.clone();
    if !under(target, &office) {
        if let Ok(rows) = declared() {
            if let Some(row) = rows.iter().find(|row| under(target, &row.root)) {
                stop = row.root.clone();
            }
        }
    }
    let mut dir = if target.is_dir() {
        Some(target.to_path_buf())
    } else {
        target.parent().map(Path::to_path_buf)
    };
    while let Some(current) = dir {
        let candidate = current.join("AGENTS.md");
        if candidate.is_file() {
            return Some(candidate);
        }
        if same_path(&current, &stop) || !under(&current, &stop) {
            break;
        }
        dir = current.parent().map(Path::to_path_buf);
    }
    let office_register = office.join("AGENTS.md");
    if office_register.is_file() {
        return Some(office_register);
    }
    // A tree with no philosophy file of its own declares its own root. A clone is a whole office, so
    // the door that runs in it is the register, and the root path is what governed the act. A target
    // outside that root still has no register, which keeps the refusal for a stray path.
    if under(target, &office) {
        return Some(office);
    }
    None
}

/// The governing register and the digest of the bytes this door read from it just now.
fn agents_register(target: &Path) -> Result<(PathBuf, String), String> {
    let Some(governing) = governing_agents(target) else {
        return Err(format!("agents-file-absent: no AGENTS.md governs {}", target.display()));
    };
    if governing.is_dir() {
        let declared = format!("devkit-root:{}", tidy(&governing));
        return Ok((governing, digest_of(declared.as_bytes())));
    }
    let bytes = std::fs::read(&governing)
        .map_err(|error| format!("agents-unreadable: {}: {error}", governing.display()))?;
    Ok((governing, digest_of(&bytes)))
}

/// The digest a ticket carries, written `agents=blake3:<hex>`.
///
/// The project is read from the last `@` on a ticket, so the digest sits before it.
fn ticket_agents(ticket: &str) -> Option<String> {
    let head = ticket.rsplit_once('@').map(|(before, _)| before).unwrap_or(ticket);
    let start = head.find("agents=")? + "agents=".len();
    let rest = &head[start..];
    let end = rest.find(|character: char| character.is_whitespace()).unwrap_or(rest.len());
    let carried = rest[..end].trim();
    if carried.is_empty() {
        None
    } else {
        Some(carried.to_string())
    }
}

/// The gate: the ticket must carry the digest of the AGENTS.md that rules the target, read in this same act.
///
/// The door reads that file and hashes it here, so a ticket cannot carry a digest of a remembered copy. Refusals:
/// `agents-file-absent`, `agents-unreadable`, `agents-not-read` (no digest on the ticket) and `agents-stale` (the
/// ticket's digest is not the digest of the file that rules this path now).
pub(crate) fn agents_gate(target: &Path, ticket: &str) -> Result<(PathBuf, String), String> {
    let (governing, digest) = agents_register(target)?;
    let Some(carried) = ticket_agents(ticket) else {
        return Err(format!(
            "agents-not-read: the ticket carries no agents={digest}, which {} holds now",
            governing.display()
        ));
    };
    if carried.to_lowercase() != digest.to_lowercase() {
        return Err(format!(
            "agents-stale: the ticket carries {carried}, {} carries {digest}",
            governing.display()
        ));
    }
    Ok((governing, digest))
}

/// The ticket with the governing digest in it, for the kit's own emitters, which build their own bytes.
pub(crate) fn stamp(ticket: &str, path: &str) -> String {
    if ticket_agents(ticket).is_some() {
        return ticket.to_string();
    }
    let Ok((_, digest)) = agents_register(&target_for(path)) else {
        return ticket.to_string();
    };
    match ticket.rsplit_once('@') {
        Some((head, project)) => format!("{head} agents={digest}@{project}"),
        None => format!("{ticket} agents={digest}"),
    }
}

/// A refusal as the answer shape the door returns, with the code split from its detail.
fn refusal_value(refusal: String) -> Value {
    match refusal.split_once(": ") {
        Some((code, detail)) => json!({ "held": false, "refusal": code, "detail": detail }),
        None => json!({ "held": false, "refusal": refusal }),
    }
}

/// Read a file as an act. Returns the digest of the bytes and the bytes themselves, because a reader that gets a
/// count cannot check anything.
pub fn read(path: &str, ticket: &str) -> Value {
    if let Err(refusal) = ticketed(ticket) {
        return json!({ "held": false, "refusal": refusal });
    }
    let target = match inside(path, ticket) {
        Ok(target) => target,
        Err(refusal) => return json!({ "held": false, "refusal": refusal }),
    };
    match std::fs::read(&target) {
        Ok(bytes) => {
            let text = String::from_utf8_lossy(&bytes).to_string();
            // A read that got no text is not a successful read. Measured 2026-12-13: a contents read of a commit
            // ref answered with no content, the caller wrote a zero-byte file, and the digest of nothing was
            // reported as the digest of a file. The refusal names the cause, the path and the status it got.
            if text.trim().is_empty() {
                return json!({
                    "held": false,
                    "refusal": "content-absent",
                    "ref": Value::Null,
                    "path": target.display().to_string(),
                    "bytes": bytes.len(),
                    "status": "the read returned no text",
                    "detail": "the read got no text, so it writes nothing and reports no digest",
                });
            }
            json!({
                "held": true,
                "refusal": Value::Null,
                "path": target.display().to_string(),
                "bytes": bytes.len(),
                "lines": text.lines().count(),
                "digest": digest_of(&bytes),
                "ticket": ticket,
                // The bytes, not an excerpt. An excerpt is a summary and the digest does not cover it.
                "content": text,
            })
        }
        Err(error) => json!({
            "held": false,
            "refusal": "read-failed",
            "path": target.display().to_string(),
            "detail": format!("{error}"),
        }),
    }
}

/// The byte path: ticket, office boundary, scope guard, then `fs::write`. No signature check.
///
/// Measured 2026-12-08: this was the whole door. A session wrote 12 files and 4 commits into a family tree with
/// no receipt anywhere, because nothing between here and the disk asked for one. Every outside door uses
/// `write_with_proof` below. This stays for the kit's own emitters (`page`, `record`, `replace`, `keygen`), whose
/// bytes the kit builds itself and whose output the pinned-page audits read back.
///
/// **The rule, at the site that enforces it:** `write` takes no proof, so no agent surface may call it. An agent
/// surface is every module that answers a request from outside this process — `mcp.rs` (the `write_file` tool) and
/// `stream.rs` (the streamed frame handler). Those reach the disk only through `write_with_proof`. The kit's own
/// emitters are `main.rs` and `sweep.rs`, plus this module for `write_with_proof` itself.
///
/// The visibility is `pub(crate)`, so nothing outside the crate can call it at all. The rest is checked, not
/// asserted: `unsigned_writer_audit` below scans every other `src/*.rs` for a call to it, and the row
/// `the-unsigned-writer-is-reachable-only-from-the-kits-emitters` fails the suite if one appears.
pub(crate) fn write(path: &str, content: &str, ticket: &str) -> Value {
    write_bytes(path, content.as_bytes(), ticket)
}

/// The same write, over bytes rather than text.
///
/// A frame, an image or any other artifact that is not UTF-8 is evidence like any other, so the door carries it
/// without a byte copy outside the door. `write` is this function with `content.as_bytes()`, so one writer serves
/// both and the two cannot drift.
pub(crate) fn write_bytes(path: &str, bytes: &[u8], ticket: &str) -> Value {
    if let Err(refusal) = ticketed(ticket) {
        return json!({ "held": false, "refusal": refusal });
    }
    let target = match inside(path, ticket) {
        Ok(target) => target,
        Err(refusal) => return json!({ "held": false, "refusal": refusal }),
    };
    if is_scope_file(&target.display().to_string()) {
        return json!({ "held": false, "refusal": "scope-declaration-immutable",
                       "detail": "the declared scope is owner-authored; edit it with the editor and a claim row" });
    }
    // The register that rules this path, read and hashed here, against the digest the ticket carries.
    let (agents_file, agents_digest) = match agents_gate(&target, ticket) {
        Ok(pair) => pair,
        Err(refusal) => return refusal_value(refusal),
    };
    if let Some(parent) = target.parent() {
        let _ = std::fs::create_dir_all(parent);
    }
    let staged = write_whole(&target, bytes);
    match staged {
        Ok(()) => json!({
            "held": true,
            "refusal": Value::Null,
            "path": target.display().to_string(),
            "bytes": bytes.len(),
            "digest": digest_of(bytes),
            "ticket": ticket,
            "agents": { "path": agents_file.display().to_string(), "digest": agents_digest },
        }),
        Err((written, wanted, error)) => {
            json!({
            "held": false,
            "refusal": "write-short",
            "bytes_written": written,
            "bytes_wanted": wanted,
            "path": target.display().to_string(),
            "detail": format!("{error}: nothing was written, the old record stands, and the partial file is removed"),
            })
        }
    }
}

/// Write bytes whole: a sibling first, then one move into place.
///
/// Measured 2026-12-13: a full disk left a zero-byte drift marker and the door then refused its own record. A short
/// write removes its own partial file and reports nothing written, the bytes wanted and the error the system gave.
pub fn write_whole(target: &std::path::Path, bytes: &[u8]) -> Result<(), (usize, usize, String)> {
    let partial = target.with_extension(format!("writing.{}", std::process::id()));
    match std::fs::write(&partial, bytes).and_then(|()| std::fs::rename(&partial, target)) {
        Ok(()) => Ok(()),
        Err(error) => {
            let _ = std::fs::remove_file(&partial);
            Err((0, bytes.len(), format!("{error}")))
        }
    }
}

/// Prove a short write refuses, and that the record already at the target survives it, three ways.
pub fn atomic_selftest() -> Vec<crate::envelope::CheckRow> {
    let row = |state: &'static str, check: &'static str, detail: String| crate::envelope::CheckRow {
        state, check, detail,
    };
    let mut rows = Vec::new();
    let base = std::path::Path::new(crate::act::office()).join("probes/work/atomic-selftest");
    let _ = std::fs::create_dir_all(&base);
    let good = b"good record\n";
    let mut case = |name: &'static str, target: std::path::PathBuf| {
        // The record that must survive is placed with the same helper, so the case is about the failure only.
        let _ = write_whole(&target, good);
        let before = std::fs::read(&target).ok().map(|bytes| digest_of(&bytes)).unwrap_or_default();
        let answer = write_whole(&target, b"a record that cannot be written\n");
        let after = std::fs::read(&target).ok().map(|bytes| digest_of(&bytes)).unwrap_or_default();
        rows.push(match answer {
            Ok(()) => row("refused", name, "the write held where it should have failed".to_string()),
            Err((written, wanted, error)) => row(
                "held",
                name,
                format!(
                    "write-short, bytes_written {written}, bytes_wanted {wanted}, {error}; the record at the target still reads {after} (before {before})"
                ),
            ),
        });
    };
    // One: the destination is an existing directory.
    let directory = base.join("a-directory");
    let _ = std::fs::create_dir_all(&directory);
    case("atomic-write-refuses-a-directory-destination", directory);
    // Two: the destination's parent is a file.
    let parent_file = base.join("parent-is-a-file.txt");
    let _ = std::fs::write(&parent_file, b"x\n");
    case("atomic-write-refuses-a-parent-that-is-a-file", parent_file.join("child.txt"));
    // Three: the destination file is read-only.
    let locked = base.join("read-only.txt");
    let _ = std::fs::write(&locked, b"held open\n");
    let mut permissions = match std::fs::metadata(&locked) {
        Ok(meta) => meta.permissions(),
        Err(error) => {
            rows.push(row("refused", "atomic-write-refuses-a-read-only-destination", format!("{error}")));
            return rows;
        }
    };
    permissions.set_readonly(true);
    let _ = std::fs::set_permissions(&locked, permissions.clone());
    case("atomic-write-refuses-a-read-only-destination", locked.clone());
    let mut open_again = permissions;
    #[allow(clippy::permissions_set_readonly_false)]
    open_again.set_readonly(false);
    let _ = std::fs::set_permissions(&locked, open_again);
    rows
}

/// Write a file as an act, with the family dual signature checked against the bytes before they land.
///
/// The caller presents an envelope signed by two distinct keys whose claim names this path, this ticket and the
/// BLAKE3 of these exact bytes. The envelope is verified here, over the bytes about to be written, so a receipt
/// for other bytes, another path or another ticket is refused rather than filed. Refusals: `receipt-absent`,
/// `envelope-absent`, `envelope-malformed`, any `envelope::verify` code, `receipt-not-this-write`.
pub fn refresh_program(program: &str, ticket: &str, proof: &str) -> Value {
    if let Err(refusal) = ticketed(ticket) { return json!({ "held": false, "refusal": refusal }); }
    let row_file = program_row_file();
    let text = match std::fs::read_to_string(&row_file) {
        Ok(text) => text,
        Err(error) => return json!({ "held": false, "refusal": "program-table-unreadable", "detail": format!("{}: {error}", row_file.display()) }),
    };
    let mut value: serde_json::Value = match serde_json::from_str(&text) {
        Ok(value) => value,
        Err(error) => return json!({ "held": false, "refusal": "program-table-malformed", "detail": format!("{error}") }),
    };
    let project = program_project(ticket);
    let Some(rows) = value.get_mut("programs").and_then(|item| item.as_array_mut()) else {
        return json!({ "held": false, "refusal": "program-table-malformed", "detail": "programs is not an array" });
    };
    let mut found = false;
    let mut old_digest = String::new();
    let mut new_digest = String::new();
    let mut path_text = String::new();
    for row in rows.iter_mut() {
        if row.get("project").and_then(|item| item.as_str()) != Some(project.as_str()) { continue; }
        let path = row.get("path").and_then(|item| item.as_str()).unwrap_or("").to_string();
        let name = row.get("name").and_then(|item| item.as_str()).unwrap_or("").to_string();
        let digest = row.get("digest").and_then(|item| item.as_str()).unwrap_or("").to_string();
        let bare = Path::new(&path).file_name().and_then(|name| name.to_str()).unwrap_or("").to_string();
        if !(path == program || name == program || bare == program) { continue; }
        let bytes = match std::fs::read(&path) {
            Ok(bytes) => bytes,
            Err(error) => return json!({ "held": false, "refusal": "program-unreadable", "detail": format!("{path}: {error}") }),
        };
        let measured = format!("blake3:{}", blake3::hash(&bytes).to_hex());
        old_digest = digest;
        new_digest = measured.clone();
        path_text = path.clone();
        row["digest"] = serde_json::json!(measured);
        found = true;
        break;
    }
    if !found {
        return json!({ "held": false, "refusal": "program-row-absent", "detail": format!("no row for {program} under {project}") });
    }
    if old_digest == new_digest {
        return json!({ "held": true, "refusal": Value::Null, "code": "program-digest-current", "path": path_text, "digest": new_digest, "ticket": ticket });
    }
    let body = format!("{}
", serde_json::to_string_pretty(&value).unwrap_or_default());
    let target = row_file.to_string_lossy().to_string();
    let claim = match claim_for_write(&target, &body, ticket) {
        Ok(claim) => claim,
        Err(refusal) => return json!({ "held": false, "refusal": refusal }),
    };
    if proof.trim().is_empty() {
        return json!({ "held": false, "refusal": "program-refresh-proof-absent", "path": target, "old_digest": old_digest, "new_digest": new_digest, "claim": claim });
    }
    let mut answer = write_with_proof(&target, &body, &stamp(ticket, &target), proof);
    answer["old_digest"] = serde_json::json!(old_digest);
    answer["new_digest"] = serde_json::json!(new_digest);
    answer["program"] = serde_json::json!(path_text);
    answer
}

pub fn write_with_proof(path: &str, content: &str, ticket: &str, proof: &str) -> Value {
    write_bytes_with_proof(path, content.as_bytes(), ticket, proof)
}

/// The claim a caller signs for a write of any bytes, so a binary write and a text write sign the same shape.
pub fn claim_for_write_bytes(path: &str, bytes: &[u8], ticket: &str) -> Result<String, String> {
    let target = inside(path, ticket)?;
    Ok(claim_for(&target, bytes, ticket))
}

/// `write_with_proof` over bytes. The proof is over these exact bytes, so a receipt for other bytes is refused;
/// this is the arm a PNG reaches, and it keeps every refusal the text arm has.
pub fn write_bytes_with_proof(path: &str, bytes: &[u8], ticket: &str, proof: &str) -> Value {
    let target = match inside(path, ticket) {
        Ok(target) => target,
        Err(refusal) => return json!({ "held": false, "refusal": refusal }),
    };
    // Authority first: a ticket that does not carry the register's digest is refused before the envelope is judged.
    if let Err(refusal) = agents_gate(&target, ticket) {
        return refusal_value(refusal);
    }
    if proof.trim().is_empty() {
        return json!({
            "held": false,
            "refusal": "receipt-absent",
            "detail": "a write needs --proof <envelope>: two distinct keys over these bytes",
        });
    }
    let claim = claim_for(&target, bytes, ticket);
    // Either a path to the envelope file or the envelope itself: the MCP door passes the JSON string it was
    // handed, the command line passes a file, and both are the same envelope over the same bytes.
    let text = if proof.trim_start().starts_with('{') {
        proof.to_string()
    } else {
        match std::fs::read_to_string(proof) {
            Ok(text) => text,
            Err(error) => {
                return json!({ "held": false, "refusal": "envelope-absent",
                               "detail": format!("{proof}: {error}") })
            }
        }
    };
    let envelope: crate::envelope::Envelope = match serde_json::from_str(&text) {
        Ok(envelope) => envelope,
        Err(_) => return json!({ "held": false, "refusal": "envelope-malformed" }),
    };
    let verified = match crate::envelope::verify(&envelope) {
        Ok(detail) => detail,
        Err(code) => {
            return json!({ "held": false, "refusal": code,
                           "detail": "the envelope did not verify against its two keys" })
        }
    };
    if envelope.claim != claim {
        return json!({ "held": false, "refusal": "receipt-not-this-write",
                       "detail": "the signed claim is not this path, ticket and digest" });
    }
    let mut answer = write_bytes(path, bytes, ticket);
    if answer["held"].as_bool() == Some(true) {
        answer["receipt"] = json!({
            "proof": proof,
            "claim": claim,
            "verified": verified,
            "signers": envelope.signers.len(),
        });
    }
    answer
}

/// The claim a caller signs for a removal: the exact string `remove_with_proof` compares.
///
/// The digest is the BLAKE3 of the bytes about to be removed, so a receipt for another file, other
/// bytes or another ticket is refused rather than filed. A removal that leaves no record is the
/// deletion-shaped version of an unsigned write.
pub fn claim_for_remove(path: &str, digest: &str, ticket: &str) -> String {
    format!("remove|{path}|{digest}|{ticket}")
}

/// The claim a caller signs before a family tool runs: the exact string script compares.
///
/// A script is an act, so it carries a ticket and the same path rule a read has. The digest is over the
/// tool's own bytes, so a receipt for another file, other bytes or another ticket is refused rather than filed.
pub fn claim_for_script(path: &str, digest: &str, ticket: &str) -> String {
    format!("script|{path}|{digest}|{ticket}")
}

/// A family tool runs as an act: ticket-scoped, inside a declared root, behind a dual-signed envelope over
/// its own bytes, with the interpreter, the exit code and both streams in the receipt.
///
/// The bare-program route refuses Python by name, and that stays. This route exists for one shape: a kept
/// tool in a declared project, run headless by the interpreter those tools are written in. The interpreter is
/// reached through WSL because this host has no working python, and a run that does not answer is a refusal,
/// never a caller's claim of absence.
pub fn script(file: &str, args: &[String], ticket: &str, proof: &str) -> Value {
    if let Err(refusal) = ticketed(ticket) {
        return json!({ "held": false, "refusal": refusal });
    }
    let target = match inside(file, ticket) {
        Ok(target) => target,
        Err(refusal) => return json!({ "held": false, "refusal": refusal }),
    };
    let is_python = target.extension().and_then(|value| value.to_str())
        .map(|value| value.eq_ignore_ascii_case("py")).unwrap_or(false);
    if !is_python {
        return json!({ "held": false, "refusal": "script-not-a-python-file",
                       "detail": format!("{} is not a .py family tool", target.display()) });
    }
    let bytes = match std::fs::read(&target) {
        Ok(bytes) => bytes,
        Err(error) => return json!({ "held": false, "refusal": "script-absent",
                                     "detail": format!("{error}") }),
    };
    let digest = digest_of(&bytes);
    let named = target.display().to_string();
    let claim = claim_for_script(&named, &digest, ticket);
    if proof.trim().is_empty() {
        return json!({ "held": false, "refusal": "receipt-absent", "claim": claim,
                       "detail": "a script needs --proof <envelope>: two distinct keys over this tool's bytes" });
    }
    let text = if proof.trim_start().starts_with('{') {
        proof.to_string()
    } else {
        match std::fs::read_to_string(proof) {
            Ok(text) => text,
            Err(error) => return json!({ "held": false, "refusal": "envelope-absent",
                                         "detail": format!("{proof}: {error}") }),
        }
    };
    let envelope: crate::envelope::Envelope = match serde_json::from_str(&text) {
        Ok(envelope) => envelope,
        Err(_) => return json!({ "held": false, "refusal": "envelope-malformed" }),
    };
    let verified = match crate::envelope::verify(&envelope) {
        Ok(detail) => detail,
        Err(code) => return json!({ "held": false, "refusal": code,
                       "detail": "the envelope did not verify against its two keys" }),
    };
    if envelope.claim != claim {
        return json!({ "held": false, "refusal": "receipt-not-this-script",
                       "detail": "the signed claim is not this path, ticket and digest" });
    }
    // WSL is the transport, and the path is translated rather than copied: the tool runs on its own bytes in
    // its own project.
    let mounted = wsl_mount(&named);
    // Ruling twenty-four (GATE-0015): an argument that names a path is translated into the guest's view of
    // the same project path, and both spellings go into the receipt. A path outside the granted root
    // refuses by name, and is never translated into something inside it.
    let mut guest_args: Vec<String> = Vec::new();
    let mut spellings: Vec<Value> = Vec::new();
    for argument in args {
        let looks_like_a_path = drive_spelled(argument) || argument.starts_with('/');
        if !looks_like_a_path {
            guest_args.push(argument.clone());
            continue;
        }
        let resolved = match inside(argument, ticket) {
            Ok(resolved) => resolved,
            Err(refusal) => {
                return json!({ "held": false, "refusal": "script-path-refused",
                               "detail": format!("{argument}: {refusal}") });
            }
        };
        let host = resolved.display().to_string();
        let guest = wsl_mount(&host);
        spellings.push(json!({ "host": host, "guest": guest }));
        guest_args.push(guest);
    }
    let started = std::time::Instant::now();
    let output = std::process::Command::new("wsl.exe")
        .arg("-d").arg("Debian").arg("-e").arg("python3").arg(&mounted)
        .args(&guest_args)
        .output();
    let seconds = (started.elapsed().as_secs_f64() * 1000.0).round() / 1000.0;
    let (state, exit, stdout, stderr) = match output {
        Ok(answer) => (
            if answer.status.success() { "completed" } else { "failed" },
            answer.status.code().unwrap_or(-1),
            String::from_utf8_lossy(&answer.stdout).to_string(),
            String::from_utf8_lossy(&answer.stderr).to_string(),
        ),
        Err(error) => ("failed", -1, String::new(), format!("wsl-run-failed: {error}")),
    };
    let held = state == "completed";
    json!({
        "held": held,
        "state": state,
        "refusal": if held { Value::Null } else { json!("script-failed") },
        "exit": exit,
        "seconds": seconds,
        "stdout": stdout,
        "stderr": stderr,
        "stdout_digest": digest_of(stdout.as_bytes()),
        "stderr_digest": digest_of(stderr.as_bytes()),
        "script": named,
        "script_digest": digest,
        "args_translated": spellings,
        "interpreter": "wsl.exe -d Debian -e python3",
        "ticket": ticket,
        "receipt": { "proof": text, "claim": claim, "verified": verified,
                     "signers": envelope.signers.len() },
    })
}

/// The WSL path for a Windows path: F:/x is /mnt/f/x. Only the drive letter is translated.
fn wsl_mount(path: &str) -> String {
    let cleaned = path.replace('\\', "/");
    let bytes: Vec<char> = cleaned.chars().collect();
    if bytes.len() > 2 && bytes[1] == ':' && bytes[2] == '/' {
        format!("/mnt/{}{}", bytes[0].to_ascii_lowercase(), &cleaned[2..])
    } else {
        cleaned
    }
}

/// The claim for removing the file at `path`, read through the door's own boundary first.
pub fn claim_for_delete(path: &str, ticket: &str) -> Result<String, String> {
    let target = inside(path, ticket)?;
    let bytes = std::fs::read(&target).map_err(|error| format!("remove-absent: {error}"))?;
    Ok(claim_for_remove(&target.display().to_string(), &digest_of(&bytes), ticket))
}

/// Remove one file as an act, with the ticket and a dual-signed envelope over what is removed.
///
/// Refusals, each by name: `act-not-ticketed`, the scope codes from `inside`, `remove-wildcard-refused`,
/// `remove-tree-refused`, `scope-declaration-immutable`, `remove-absent`, `receipt-absent`, every
/// `envelope::verify` code, `receipt-not-this-delete`, `remove-failed`.
///
/// One path per act. There is no wildcard and no tree: a directory has to be named file by file, so
/// no single act can take a subtree nobody listed.
pub fn remove_with_proof(path: &str, ticket: &str, proof: &str) -> Value {
    if let Err(refusal) = ticketed(ticket) {
        return refusal_value(refusal);
    }
    if path.contains('*') || path.contains('?') {
        return json!({ "held": false, "refusal": "remove-wildcard-refused",
                       "detail": format!("{path} names a pattern; a removal names one path") });
    }
    let target = match inside(path, ticket) {
        Ok(target) => target,
        Err(refusal) => return refusal_value(refusal),
    };
    if target.is_dir() {
        return json!({ "held": false, "refusal": "remove-tree-refused",
                       "path": target.display().to_string(),
                       "detail": "a directory is a tree; its files are named one act each" });
    }
    if is_scope_file(&target.display().to_string()) {
        return json!({ "held": false, "refusal": "scope-declaration-immutable",
                       "detail": "the declared scope is owner-authored; it is not removed by an act" });
    }
    let bytes = match std::fs::read(&target) {
        Ok(bytes) => bytes,
        Err(error) => {
            return json!({ "held": false, "refusal": "remove-absent",
                           "path": target.display().to_string(), "detail": format!("{error}") })
        }
    };
    let digest = digest_of(&bytes);
    let claim = claim_for_remove(&target.display().to_string(), &digest, ticket);
    if proof.trim().is_empty() {
        return json!({ "held": false, "refusal": "receipt-absent",
                       "detail": "a removal needs --proof <envelope>: two distinct keys over path, digest and ticket" });
    }
    let text = if proof.trim_start().starts_with('{') {
        proof.to_string()
    } else {
        match std::fs::read_to_string(proof) {
            Ok(text) => text,
            Err(error) => {
                return json!({ "held": false, "refusal": "envelope-absent",
                               "detail": format!("{proof}: {error}") })
            }
        }
    };
    let envelope: crate::envelope::Envelope = match serde_json::from_str(&text) {
        Ok(envelope) => envelope,
        Err(_) => return json!({ "held": false, "refusal": "envelope-malformed" }),
    };
    let verified = match crate::envelope::verify(&envelope) {
        Ok(detail) => detail,
        Err(code) => {
            return json!({ "held": false, "refusal": code,
                           "detail": "the envelope did not verify against its two keys" })
        }
    };
    if envelope.claim != claim {
        return json!({ "held": false, "refusal": "receipt-not-this-delete",
                       "detail": "the signed claim is not this path, this digest and this ticket" });
    }
    match std::fs::remove_file(&target) {
        Ok(()) => json!({
            "held": true,
            "refusal": Value::Null,
            "path": target.display().to_string(),
            "bytes": bytes.len(),
            "digest": digest,
            "ticket": ticket,
            "receipt": { "claim": claim, "verified": verified, "signers": envelope.signers.len() },
        }),
        Err(error) => json!({ "held": false, "refusal": "remove-failed",
                              "path": target.display().to_string(), "detail": format!("{error}") }),
    }
}

/// The claim for renaming `old` to `new`: both paths, the digest of the file moved, and the ticket.
pub fn claim_for_rename(old: &str, new: &str, new_digest: &str, ticket: &str) -> String {
    format!("rename {old} -> {new} digest {new_digest} ticket {ticket}")
}

/// The claim for renaming under a named tree, read through the route's own checks first.
///
/// A signed move needs the exact string the route compares, so this is the route's claim and nothing else.
pub fn claim_for_rename_in(root: &str, old: &str, new: &str, ticket: &str) -> Result<String, String> {
    let tree = std::path::Path::new(root);
    if !tree.join(".git").exists() {
        return Err(format!("rename-tree-not-a-worktree: {root} holds no .git"));
    }
    let source = tree.join(old);
    let bytes = std::fs::read(&source).map_err(|error| format!("rename-source-absent: {error}"))?;
    Ok(claim_for_rename(
        &source.display().to_string(),
        &tree.join(new).display().to_string(),
        &digest_of(&bytes),
        ticket,
    ))
}

/// Add one relative path to git's index under a named tree, as an act.
///
/// This is the only way an index entry is made from a session. It reports the command, the exit code and the
/// index answer afterwards, so a proof can quote all three.
///
/// Refusals, each by name: `act-not-ticketed`, `rename-tree-not-a-worktree`, `index-add-absent`,
/// `index-add-failed`.
pub fn index_add_with_proof(root: &str, path: &str, ticket: &str) -> Value {
    if let Err(refusal) = ticketed(ticket) {
        return refusal_value(refusal);
    }
    let tree = std::path::Path::new(root);
    if !tree.join(".git").exists() {
        return json!({ "held": false, "refusal": "rename-tree-not-a-worktree",
                       "path": root,
                       "detail": "the named tree holds no .git, so it is not a worktree of this project" });
    }
    let target = tree.join(path);
    if !target.exists() {
        return json!({ "held": false, "refusal": "index-add-absent",
                       "path": target.display().to_string(),
                       "detail": "there is no file at that path to add" });
    }
    let output = std::process::Command::new("git")
        .arg("-C")
        .arg(tree)
        .args(["add", "--"])
        .arg(path)
        .env("GIT_TERMINAL_PROMPT", "0")
        .env_remove("GIT_DIR")
        .env_remove("GIT_WORK_TREE")
        .env_remove("GIT_INDEX_FILE")
        .output();
    match output {
        Ok(done) => {
            let (in_index, command) = in_index(&target);
            let held = done.status.success() && in_index;
            json!({
                "held": held,
                "refusal": if held { Value::Null } else { Value::String("index-add-failed".into()) },
                "path": target.display().to_string(),
                "command": command,
                "exit": done.status.code(),
                "in_index": in_index,
                "ticket": ticket,
                "detail": String::from_utf8_lossy(&done.stderr).to_string(),
            })
        }
        Err(error) => json!({ "held": false, "refusal": "index-add-failed", "detail": format!("{error}") }),
    }
}

/// Stage one path into git's index under a named tree, and report whether git accepted it.
///
/// This is the route's own bookkeeping call: a move that is not in the index is a tree and a record that disagree.
fn index_stage(tree: &std::path::Path, target: &std::path::Path) -> bool {
    let Ok(relative) = target.strip_prefix(tree) else {
        return false;
    };
    std::process::Command::new("git")
        .arg("-C")
        .arg(tree)
        .args(["add", "-A", "--"])
        .arg(relative)
        .env("GIT_TERMINAL_PROMPT", "0")
        .env_remove("GIT_DIR")
        .env_remove("GIT_WORK_TREE")
        .env_remove("GIT_INDEX_FILE")
        .output()
        .map(|done| done.status.success())
        .unwrap_or(false)
}

/// Whether the repository at HEAD holds a path, asked of git itself.
pub fn in_head(tree: &std::path::Path, rel: &str) -> (bool, String) {
    let object = format!("HEAD:{rel}");
    let answer = std::process::Command::new("git")
        .arg("-C")
        .arg(tree)
        .args(["cat-file", "-e", &object])
        .env("GIT_TERMINAL_PROMPT", "0")
        .env_remove("GIT_DIR")
        .env_remove("GIT_WORK_TREE")
        .env_remove("GIT_INDEX_FILE")
        .output();
    (
        matches!(answer, Ok(done) if done.status.success()),
        format!("git -C {} cat-file -e {}", tree.display(), object),
    )
}

/// Put a path back from the bytes the repository holds at HEAD, as an act.
///
/// Measured 2026-12-13: `retire` was pointed at a committed fixture record and took it. This restores a record from
/// the repository rather than from memory, so a damaged tree is repaired by the same door that let it be damaged.
/// Refusals: `act-not-ticketed`, `rename-tree-not-a-worktree`, `restore-present`, `restore-not-in-head`,
/// `restore-failed`.
pub fn restore_with_proof(root: &str, path: &str, ticket: &str) -> Value {
    if let Err(refusal) = ticketed(ticket) {
        return refusal_value(refusal);
    }
    let tree = std::path::Path::new(root);
    if !tree.join(".git").exists() {
        return json!({ "held": false, "refusal": "rename-tree-not-a-worktree", "path": root,
                       "detail": "the named tree holds no .git, so it is not a worktree of this project" });
    }
    let target = tree.join(path);
    if target.exists() {
        return json!({ "held": false, "refusal": "restore-present",
                       "path": target.display().to_string(),
                       "detail": "the file is already there; a restore does not overwrite" });
    }
    let (committed, command) = in_head(tree, path);
    if !committed {
        return json!({ "held": false, "refusal": "restore-not-in-head",
                       "path": target.display().to_string(),
                       "command": command,
                       "detail": "the repository at HEAD does not hold that path" });
    }
    let object = format!("HEAD:{path}");
    let shown = match std::process::Command::new("git")
        .arg("-C")
        .arg(tree)
        .args(["cat-file", "blob", &object])
        .env("GIT_TERMINAL_PROMPT", "0")
        .env_remove("GIT_DIR")
        .env_remove("GIT_WORK_TREE")
        .env_remove("GIT_INDEX_FILE")
        .output()
    {
        Ok(done) if done.status.success() => done.stdout,
        Ok(done) => {
            return json!({ "held": false, "refusal": "restore-not-in-head",
                           "path": target.display().to_string(), "command": command,
                           "detail": String::from_utf8_lossy(&done.stderr).to_string() })
        }
        Err(error) => {
            return json!({ "held": false, "refusal": "restore-failed",
                           "path": target.display().to_string(), "detail": format!("{error}") })
        }
    };
    match write_whole(&target, &shown) {
        Ok(()) => {
            let read_back = std::fs::read(&target).map(|bytes| digest_of(&bytes)).unwrap_or_default();
            json!({
                "held": true,
                "refusal": Value::Null,
                "path": target.display().to_string(),
                "bytes": shown.len(),
                "digest": read_back,
                "command": command,
                "ticket": ticket,
            })
        }
        Err((written, wanted, error)) => json!({ "held": false, "refusal": "restore-failed",
                       "path": target.display().to_string(),
                       "bytes_written": written, "bytes_wanted": wanted, "detail": error }),
    }
}

/// Remove a file and its index entry together, as one act.
///
/// Measured 2026-12-13: `index-drop` refuses while the file is on disk, and no route removes a file, so the two
/// halves could not be reached one after the other. This is the one verb that does both, and it puts the file back
/// from the bytes it holds if the index step fails, so the tree and the index never disagree.
///
/// Refusals, each by name: `act-not-ticketed`, `rename-tree-not-a-worktree`, `retire-absent`,
/// `retire-not-this-act` (one rule for both a staged path and a committed one: neither is this act's to retire
/// without an explicit `--this-act <digest>`), `retire-digest-mismatch` (the declaration is not the bytes on disk),
/// `retire-not-in-index`, `retire-failed`, `retire-index-unreconciled`.
pub fn retire_with_proof(root: &str, path: &str, ticket: &str, this_act: &str) -> Value {
    if let Err(refusal) = ticketed(ticket) {
        return refusal_value(refusal);
    }
    let tree = std::path::Path::new(root);
    if !tree.join(".git").exists() {
        return json!({ "held": false, "refusal": "rename-tree-not-a-worktree", "path": root,
                       "detail": "the named tree holds no .git, so it is not a worktree of this project" });
    }
    let target = tree.join(path);
    let bytes = match std::fs::read(&target) {
        Ok(bytes) => bytes,
        Err(error) => {
            return json!({ "held": false, "refusal": "retire-absent",
                           "path": target.display().to_string(),
                           "detail": format!("{error}: nothing is there to retire") })
        }
    };
    let digest = digest_of(&bytes);
    let (committed, head_command) = in_head(tree, path);
    let (named_before, command) = in_index(&target);
    // One rule, written once. A path the index names, or one HEAD holds, is a record, and only a declaration that
    // names the exact bytes this act made can pass it. Two guards for one idea was the third instance of the pattern.
    if !this_act.is_empty() && this_act != digest {
        return json!({ "held": false, "refusal": "retire-digest-mismatch",
                       "path": target.display().to_string(),
                       "digest": digest,
                       "declared": this_act,
                       "detail": "the declared digest is not the bytes on disk, so these are not bytes this act made" });
    }
    if (named_before || committed) && this_act.is_empty() {
        return json!({ "held": false, "refusal": "retire-not-this-act",
                       "path": target.display().to_string(),
                       "digest": digest,
                       "staged": named_before,
                       "committed": committed,
                       "command": if committed { head_command } else { command },
                       "detail": "the index names that path or HEAD holds it, so it is a record; pass --this-act <digest> only for bytes this act made" });
    }
    if !named_before && !committed && this_act.is_empty() {
        return json!({ "held": false, "refusal": "retire-not-in-index",
                       "path": target.display().to_string(),
                       "digest": digest,
                       "command": command,
                       "detail": "the index does not name that path; a caller that knows it was never tracked says so" });
    }
    if let Err(error) = std::fs::remove_file(&target) {
        return json!({ "held": false, "refusal": "retire-failed",
                       "path": target.display().to_string(), "digest": digest,
                       "detail": format!("{error}") });
    }
    let mut staged = true;
    if named_before {
        staged = std::process::Command::new("git")
            .arg("-C")
            .arg(tree)
            .args(["rm", "--cached", "--quiet", "--"])
            .arg(path)
            .env("GIT_TERMINAL_PROMPT", "0")
            .env_remove("GIT_DIR")
            .env_remove("GIT_WORK_TREE")
            .env_remove("GIT_INDEX_FILE")
            .output()
            .map(|done| done.status.success())
            .unwrap_or(false);
    }
    let (still_named, read_back) = in_index(&target);
    if still_named {
        // The index still names it, so the file goes back from the bytes held here, whole.
        let restored = write_whole(&target, &bytes).is_ok();
        return json!({ "held": false, "refusal": "retire-index-unreconciled",
                       "path": target.display().to_string(),
                       "digest": digest,
                       "in_index": still_named,
                       "read_back": read_back,
                       "restored": restored,
                       "detail": if staged { "the index still names the path after the drop" }
                                 else { "the index drop did not run" } });
    }
    json!({
        "held": true,
        "refusal": Value::Null,
        "path": target.display().to_string(),
        "digest": digest,
        "removed": true,
        "was_tracked": named_before,
        "in_index": still_named,
        "command": command,
        "read_back": read_back,
        "ticket": ticket,
    })
}

/// Remove one path from git's index under a named tree, as an act.
///
/// Measured 2026-12-13: a move left an index entry naming a file that no longer existed, and no route could stage
/// a deletion. This is that route.
///
/// Refusals, each by name: `act-not-ticketed`, `rename-tree-not-a-worktree`, `index-drop-still-present` (the file
/// is on disk, so the tree and the index would disagree), `index-drop-not-in-index`, `index-drop-failed`.
///
/// A `index-drop-tree-changed` guard was written here on 2026-12-13 and removed the same day: the path it acts on
/// is absent by definition, so its digest cannot move between two reads and the refusal can never fire.
pub fn index_drop_with_proof(root: &str, path: &str, ticket: &str) -> Value {
    if let Err(refusal) = ticketed(ticket) {
        return refusal_value(refusal);
    }
    let tree = std::path::Path::new(root);
    if !tree.join(".git").exists() {
        return json!({ "held": false, "refusal": "rename-tree-not-a-worktree",
                       "path": root,
                       "detail": "the named tree holds no .git, so it is not a worktree of this project" });
    }
    let target = tree.join(path);
    if target.exists() {
        return json!({ "held": false, "refusal": "index-drop-still-present",
                       "path": target.display().to_string(),
                       "detail": "the file is still on disk; a staged deletion of a present file is a disagreement" });
    }
    let digest_before = std::fs::read(&target).map(|bytes| digest_of(&bytes)).unwrap_or_else(|_| "absent".to_string());
    let (named_before, command) = in_index(&target);
    let _ = &digest_before;
    if !named_before {
        return json!({ "held": false, "refusal": "index-drop-not-in-index",
                       "path": target.display().to_string(),
                       "command": command,
                       "detail": "the index does not name that path" });
    }
    let _ = &digest_before;
    let staged = std::process::Command::new("git")
        .arg("-C")
        .arg(tree)
        .args(["rm", "--cached", "--quiet", "--"])
        .arg(path)
        .env("GIT_TERMINAL_PROMPT", "0")
        .env_remove("GIT_DIR")
        .env_remove("GIT_WORK_TREE")
        .env_remove("GIT_INDEX_FILE")
        .output();
    let (still_named, read_back) = in_index(&target);
    match staged {
        Ok(done) if done.status.success() && !still_named => json!({
            "held": true,
            "refusal": Value::Null,
            "path": target.display().to_string(),
            "in_index": still_named,
            "command": command,
            "read_back": read_back,
            "exit": done.status.code(),
            "ticket": ticket,
        }),
        Ok(done) => json!({ "held": false, "refusal": "index-drop-failed",
                            "path": target.display().to_string(),
                            "in_index": still_named,
                            "read_back": read_back,
                            "exit": done.status.code(),
                            "detail": String::from_utf8_lossy(&done.stderr).to_string() }),
        Err(error) => json!({ "held": false, "refusal": "index-drop-failed",
                              "path": target.display().to_string(),
                              "detail": format!("{error}") }),
    }
}

/// Whether a path is in git's index, asked of git itself: `git -C <root> ls-files --error-unmatch -- <rel>`.
///
/// A file inside a tree is not tracked. Measured 2026-12-13: the first version of this test walked up to the
/// nearest `.git` and called that tracked, which is a wrong record. The call is the same shape as the door's
/// own git call in `gate.rs`, and its full command and exit code are returned so a proof can quote them.
fn in_index(target: &std::path::Path) -> (bool, String) {
    let Some(root) = target.ancestors().find(|step| step.join(".git").exists()) else {
        return (false, format!("no .git above {}", target.display()));
    };
    if let Some(refusal) = gitfile_refusal(root) {
        return (false, refusal);
    }
    let Ok(relative) = target.strip_prefix(root) else {
        return (false, format!("{} is not under {}", target.display(), root.display()));
    };
    let output = std::process::Command::new("git")
        .arg("-C")
        .arg(root)
        .args(["ls-files", "--error-unmatch", "--"])
        .arg(relative)
        .env("GIT_TERMINAL_PROMPT", "0")
        .env_remove("GIT_DIR")
        .env_remove("GIT_WORK_TREE")
        .env_remove("GIT_INDEX_FILE")
        .output();
    match output {
        Ok(done) => (
            done.status.success(),
            format!(
                "git -C {} ls-files --error-unmatch -- {} exit {:?}",
                root.display(),
                relative.display(),
                done.status.code()
            ),
        ),
        Err(error) => (false, format!("git: {error}")),
    }
}

/// Rename one file as an act, with the ticket and a dual-signed envelope over what moves.
///
/// Refusals, each by name: `act-not-ticketed`, the scope codes from `inside`, `rename-wildcard-refused`,
/// `rename-target-temp`, `rename-target-outside-probes`, `rename-target-exists`,
/// `rename-source-untracked`, `rename-case-collision`, `receipt-absent`, every `envelope::verify` code,
/// `receipt-not-this-rename`, `rename-failed`.
///
/// The move is the standard library's `fs::rename`. There is no `git mv` and no shell: a route that shells
/// out is a route an intermediate layer can rewrite.
pub fn rename_with_proof(root: &str, old: &str, new: &str, ticket: &str, proof: &str) -> Value {
    if let Err(refusal) = ticketed(ticket) {
        return refusal_value(refusal);
    }
    if old.contains('*') || old.contains('?') || new.contains('*') || new.contains('?') {
        return json!({ "held": false, "refusal": "rename-wildcard-refused",
                       "detail": format!("{old} -> {new} names a pattern; a rename names two paths") });
    }
    // A temp or tmp word in the destination is refused before the path is resolved, so the route's own
    // name answers instead of the boundary's `temp-path-refused`: the destination is the act's subject.
    if new
        .split(['/', '\\'])
        .any(|part| part.to_lowercase().contains("tmp") || part.to_lowercase().contains("temp"))
    {
        return json!({ "held": false, "refusal": "rename-target-temp",
                       "path": new,
                       "detail": "the destination carries a temp word; scratch lives in a named folder" });
    }
    // Two names that differ only by case collide, whatever the filesystem says: the test is on the text,
    // and it comes before any path is resolved or any file is looked for.
    if old.to_lowercase() == new.to_lowercase() && old != new {
        return json!({ "held": false, "refusal": "rename-case-collision",
                       "path": new,
                       "detail": "old and new differ only by case" });
    }
    let tree = std::path::Path::new(root);
    if !tree.join(".git").exists() {
        return json!({ "held": false, "refusal": "rename-tree-not-a-worktree",
                       "path": root,
                       "detail": "the named tree holds no .git, so it is not a worktree of this project" });
    }
    let source = tree.join(old);
    let destination = tree.join(new);
    // The destination must stay inside `probes`, so no act moves family prose out of the field or into it.
    if !new.split(['/', '\\']).any(|part| part == "probes") {
        return json!({ "held": false, "refusal": "rename-target-outside-probes",
                       "path": destination.display().to_string(),
                       "detail": "the destination is outside probes" });
    }
    if destination.exists() {
        return json!({ "held": false, "refusal": "rename-target-exists",
                       "path": destination.display().to_string(),
                       "detail": "the destination already holds a file" });
    }
    if !source.exists() || !source.is_file() {
        return json!({ "held": false, "refusal": "rename-source-absent",
                       "path": source.display().to_string(),
                       "detail": "the source is not a file" });
    }
    let (old_in_index, index_command) = in_index(&source);
    if !old_in_index {
        let code = if index_command.starts_with("gitfile-") { "rename-gitfile-unresolved" } else { "rename-source-untracked" };
        return json!({ "held": false, "refusal": code,
                       "path": source.display().to_string(),
                       "detail": index_command });
    }
    let bytes = match std::fs::read(&source) {
        Ok(bytes) => bytes,
        Err(error) => {
            return json!({ "held": false, "refusal": "rename-source-absent",
                           "path": source.display().to_string(), "detail": format!("{error}") })
        }
    };
    let digest = digest_of(&bytes);
    let claim = claim_for_rename(
        &source.display().to_string(),
        &destination.display().to_string(),
        &digest,
        ticket,
    );
    if proof.trim().is_empty() {
        return json!({ "held": false, "refusal": "receipt-absent",
                       "detail": "a rename needs --proof <envelope>: two distinct keys over both paths, the digest and the ticket" });
    }
    let text = if proof.trim_start().starts_with('{') {
        proof.to_string()
    } else {
        match std::fs::read_to_string(proof) {
            Ok(text) => text,
            Err(error) => {
                return json!({ "held": false, "refusal": "envelope-absent",
                               "detail": format!("{proof}: {error}") })
            }
        }
    };
    let envelope: crate::envelope::Envelope = match serde_json::from_str(&text) {
        Ok(envelope) => envelope,
        Err(_) => return json!({ "held": false, "refusal": "envelope-malformed" }),
    };
    let verified = match crate::envelope::verify(&envelope) {
        Ok(detail) => detail,
        Err(code) => {
            return json!({ "held": false, "refusal": code,
                           "detail": "the envelope did not verify against its two keys" })
        }
    };
    if envelope.claim != claim {
        return json!({ "held": false, "refusal": "receipt-not-this-rename",
                       "detail": "the signed claim is not these two paths, this digest and this ticket" });
    }
    match std::fs::rename(&source, &destination) {
        Ok(()) => {
            // The index must record the file that exists. Measured 2026-12-13: the move left the old name in
            // the index and the new one out of it. So the route stages both, and reverses the move when the
            // index cannot be reconciled, because a tree and an index that disagree are a wrong record.
            let staged_new = index_stage(&tree.to_path_buf(), &destination);
            let staged_old = index_stage(&tree.to_path_buf(), &source);
            let (moved_old_in_index, old_command) = in_index(&source);
            let (moved_new_in_index, new_command) = in_index(&destination);
            if !staged_new || !staged_old || moved_old_in_index || !moved_new_in_index {
                let _ = std::fs::rename(&destination, &source);
                return json!({ "held": false, "refusal": "rename-index-unreconciled",
                               "old": source.display().to_string(),
                               "new": destination.display().to_string(),
                               "detail": format!("staged new {staged_new}, staged old {staged_old}, old in index {moved_old_in_index}, new in index {moved_new_in_index}; the move was reversed") });
            }
            json!({
            "held": true,
            "refusal": Value::Null,
            "old": source.display().to_string(),
            "new": destination.display().to_string(),
            "bytes": bytes.len(),
            "digest": digest,
            "old_in_index": moved_old_in_index,
            "new_in_index": moved_new_in_index,
            "old_index_command": old_command,
            "new_index_command": new_command,
            "index_command": index_command,
            "ticket": ticket,
            "receipt": { "claim": claim, "verified": verified, "signers": envelope.signers.len() },
            })
        }
        Err(error) => json!({ "held": false, "refusal": "rename-failed",
                              "old": source.display().to_string(),
                              "new": destination.display().to_string(),
                              "detail": format!("{error}") }),
    }
}

/// Prove each rename refusal fires, and that a tracked source passes every check and stops at the receipt.
///
/// A route proven inside the crate is proven. The good move itself needs a signed envelope, so this selftest
/// proves the checks and names the one step a signed call adds.
pub fn rename_selftest() -> Vec<crate::envelope::CheckRow> {
    let row = |state: &'static str, check: &'static str, detail: String| crate::envelope::CheckRow {
        state, check, detail,
    };
    let mut rows = Vec::new();
    // The route names its tree. The fixture is the first valid worktree the door reports,
    // so a stale or removed worktree cannot make this selftest pass or fail by a hardcoded path.
    let fixture = worktree_fixture().unwrap_or_else(|| std::path::PathBuf::from(office()));
    let root = fixture.to_string_lossy().to_string();
    let folder = "probes/work/rename-selftest";
    let ticket = "GATE-0025 rename selftest";
    let base = std::path::Path::new(&root).join(folder);
    let _ = std::fs::create_dir_all(&base);
    let _ = std::fs::write(base.join("a.txt"), b"one\n");
    let _ = std::fs::write(base.join("b.txt"), b"two\n");
    let answer = |old: &str, new: &str| rename_with_proof(&root, old, new, ticket, "");
    let mut check = |name: &'static str, want: &'static str, value: Value| {
        let got = value["refusal"].as_str().unwrap_or("").to_string();
        let detail = value["detail"].as_str().unwrap_or("").to_string();
        rows.push(if got == want {
            row("held", name, format!("refused {got}"))
        } else {
            row("refused", name, format!("answered {got:?}, wanted {want}: {detail}"))
        });
    };
    check(
        "rename-refuses-a-temp-destination",
        "rename-target-temp",
        answer(&format!("{folder}/a.txt"), &format!("{folder}/tmp/a.txt")),
    );
    check(
        "rename-refuses-a-destination-outside-probes",
        "rename-target-outside-probes",
        answer(&format!("{folder}/a.txt"), "docs/renamed.txt"),
    );
    check(
        "rename-refuses-a-case-collision",
        "rename-case-collision",
        answer(&format!("{folder}/a.txt"), &format!("{folder}/A.txt")),
    );
    check(
        "rename-refuses-an-existing-destination",
        "rename-target-exists",
        answer(&format!("{folder}/a.txt"), &format!("{folder}/b.txt")),
    );
    check(
        "rename-refuses-a-source-not-in-the-index",
        "rename-source-untracked",
        answer(&format!("{folder}/a.txt"), &format!("{folder}/c.txt")),
    );
    check(
        "rename-refuses-a-source-that-is-not-there",
        "rename-source-absent",
        answer(&format!("{folder}/missing.txt"), &format!("{folder}/d.txt")),
    );
    // A tracked source passes every check and stops at the receipt. The suite cannot sign, so it proves the
    // checks and names the receipt; the signed run is what proves a move.
    let _ = std::fs::write(base.join("check.txt"), b"three\n");
    let staged = index_stage(std::path::Path::new(&root), &base.join("check.txt"));
    if !staged {
        rows.push(row("refused", "rename-fixture-staged", format!("index_stage failed for {}", base.join("check.txt").display())));
        let _ = std::process::Command::new("git").arg("-C").arg(&root).args(["rm", "--cached", "--quiet", "--"]).arg(format!("{folder}/check.txt")).output();
        let _ = std::fs::remove_dir_all(&base);
        return rows;
    }
    let tracked = answer(&format!("{folder}/check.txt"), &format!("{folder}/checked.txt"));
    let reached = tracked["refusal"].as_str() == Some("receipt-absent");
    rows.push(if reached {
        row(
            "held",
            "rename-good-path-passes-every-check",
            format!("a tracked source reached the receipt: {}", tracked["detail"].as_str().unwrap_or("")),
        )
    } else {
        row(
            "refused",
            "rename-good-path-passes-every-check",
            format!("answered {:?}: {}", tracked["refusal"].as_str(), tracked["detail"].as_str().unwrap_or("")),
        )
    });
    let _ = std::process::Command::new("git").arg("-C").arg(&root).args(["rm", "--cached", "--quiet", "--"]).arg(format!("{folder}/check.txt")).output();
    let _ = std::fs::remove_dir_all(&base);
    rows
}

/// Prove each removal refusal fires. A check that cannot fail is not a check.
pub fn remove_selftest() -> Vec<crate::envelope::CheckRow> {
    let row = |state: &'static str, check: &'static str, detail: String| crate::envelope::CheckRow {
        state, check, detail,
    };
    let mut rows = Vec::new();
    let unticketed = remove_with_proof("README.md", "", "");
    rows.push(match unticketed["refusal"].as_str() {
        Some("act-not-ticketed") => row("held", "remove-needs-a-ticket", "refused act-not-ticketed".into()),
        other => row("refused", "remove-needs-a-ticket", format!("answered {:?}", other)),
    });
    let wildcard = remove_with_proof("probes/*.md", "T-SELFTEST@systems_orchestration_manager", "");
    rows.push(match wildcard["refusal"].as_str() {
        Some("remove-wildcard-refused") => {
            row("held", "remove-wildcard-refused", "a pattern is refused by name".into())
        }
        other => row("refused", "remove-wildcard-refused", format!("answered {:?}", other)),
    });
    let tree = remove_with_proof("orchestration-devkit/src", "T-SELFTEST@systems_orchestration_manager", "");
    rows.push(match tree["refusal"].as_str() {
        Some("remove-tree-refused") => {
            row("held", "remove-tree-refused", "a directory is refused by name".into())
        }
        other => row("refused", "remove-tree-refused", format!("answered {:?}", other)),
    });
    let scope = remove_with_proof("orchestration-devkit/scope/projects.json",
                                 "T-SELFTEST@systems_orchestration_manager", "");
    rows.push(match scope["refusal"].as_str() {
        Some("scope-declaration-immutable") => row("held", "remove-scope-immutable",
                                                   "the declared scope is not removable".into()),
        other => row("refused", "remove-scope-immutable", format!("answered {:?}", other)),
    });
    let missing = remove_with_proof("orchestration-devkit/does-not-exist.md",
                                   "T-SELFTEST@systems_orchestration_manager", "");
    rows.push(match missing["refusal"].as_str() {
        Some("remove-absent") => row("held", "remove-absent", "a missing file is refused by name".into()),
        other => row("refused", "remove-absent", format!("answered {:?}", other)),
    });
    rows
}

/// One named path's digest, as a removal list carries it.
pub struct ListedPath {
    pub path: String,
    pub digest: String,
    pub bytes: usize,
}

/// The claim a caller signs for a list-shaped removal: every named path with its own digest.
pub fn claim_for_remove_list(list_digest: &str, entries: &[ListedPath], ticket: &str) -> String {
    let mut named: Vec<String> = entries
        .iter()
        .map(|entry| format!("{}={}", entry.path, entry.digest))
        .collect();
    named.sort();
    format!("remove-list|{list_digest}|{}|{ticket}", named.join(";"))
}

/// Read one removal list: one path per line, `#` comments, nothing else. A line that names a
/// pattern, a directory or a path outside the ticket's scope is refused before any file is read.
pub fn list_paths(list: &str, ticket: &str) -> Result<(String, Vec<ListedPath>), String> {
    let text = std::fs::read_to_string(list)
        .map_err(|error| format!("remove-list-unreadable: {list}: {error}"))?;
    let mut entries = Vec::new();
    for (number, line) in text.lines().enumerate() {
        let trimmed = line.trim();
        if trimmed.is_empty() || trimmed.starts_with('#') {
            continue;
        }
        if trimmed.contains('*') || trimmed.contains('?') {
            return Err(format!("remove-list-path-refused: line {} names a pattern", number + 1));
        }
        let target = inside(trimmed, ticket)
            .map_err(|refusal| format!("remove-list-path-refused: line {} {refusal}", number + 1))?;
        if target.is_dir() {
            return Err(format!("remove-list-path-refused: line {} names a directory", number + 1));
        }
        if is_scope_file(&target.display().to_string()) {
            return Err(format!("remove-list-path-refused: line {} names the declared scope",
                                number + 1));
        }
        let bytes = std::fs::read(&target)
            .map_err(|_| format!("remove-list-missing: line {} names {} which is absent",
                                 number + 1, target.display()))?;
        entries.push(ListedPath {
            path: target.display().to_string(),
            digest: digest_of(&bytes),
            bytes: bytes.len(),
        });
    }
    if entries.is_empty() {
        return Err("remove-list-empty: no path was named".to_string());
    }
    Ok((digest_of(text.as_bytes()), entries))
}

/// Remove an explicit list of files as one act, with one envelope over every path and its digest.
///
/// All or nothing: every path is checked before the first file goes, so a list with one absent path
/// removes nothing and says which line failed. Refusals: `remove-list-unreadable`,
/// `remove-list-path-refused`, `remove-list-missing`, `remove-list-empty`, `act-not-ticketed`,
/// `receipt-absent` (which also returns the claim to sign), the `envelope::verify` codes,
/// `receipt-not-this-list`, `remove-list-partial`.
/// The claim for one list, unescaped, so a signer takes the exact bytes the door will compare.
pub fn remove_list_claim(list: &str, ticket: &str) -> Result<String, String> {
    ticketed(ticket)?;
    let (list_digest, entries) = list_paths(list, ticket)?;
    Ok(claim_for_remove_list(&list_digest, &entries, ticket))
}

pub fn remove_list_with_proof(list: &str, ticket: &str, proof: &str) -> Value {
    if let Err(refusal) = ticketed(ticket) {
        return refusal_value(refusal);
    }
    let (list_digest, entries) = match list_paths(list, ticket) {
        Ok(pair) => pair,
        Err(refusal) => return refusal_value(refusal),
    };
    let claim = claim_for_remove_list(&list_digest, &entries, ticket);
    let counted = entries.len();
    if proof.trim().is_empty() {
        return json!({ "held": false, "refusal": "receipt-absent",
                       "detail": "sign this claim with two distinct keys and pass it as --proof",
                       "claim": claim, "paths": counted });
    }
    let text = if proof.trim_start().starts_with('{') {
        proof.to_string()
    } else {
        match std::fs::read_to_string(proof) {
            Ok(text) => text,
            Err(error) => {
                return json!({ "held": false, "refusal": "envelope-absent",
                               "detail": format!("{proof}: {error}") })
            }
        }
    };
    let envelope: crate::envelope::Envelope = match serde_json::from_str(&text) {
        Ok(envelope) => envelope,
        Err(_) => return json!({ "held": false, "refusal": "envelope-malformed" }),
    };
    let verified = match crate::envelope::verify(&envelope) {
        Ok(detail) => detail,
        Err(code) => {
            return json!({ "held": false, "refusal": code,
                           "detail": "the envelope did not verify against its two keys" })
        }
    };
    if envelope.claim != claim {
        return json!({ "held": false, "refusal": "receipt-not-this-list",
                       "detail": "the signed claim is not this list, these digests and this ticket" });
    }
    let mut removed = Vec::new();
    for entry in &entries {
        match std::fs::remove_file(&entry.path) {
            Ok(()) => removed.push(json!({ "path": entry.path, "digest": entry.digest,
                                           "bytes": entry.bytes })),
            Err(error) => {
                return json!({ "held": false, "refusal": "remove-list-partial",
                               "detail": format!("{}: {error}", entry.path),
                               "removed": removed, "of": counted });
            }
        }
    }
    json!({
        "held": true,
        "refusal": Value::Null,
        "list": list,
        "list_digest": list_digest,
        "removed": removed,
        "count": counted,
        "ticket": ticket,
        "receipt": { "claim": claim, "verified": verified, "signers": envelope.signers.len() },
    })
}

/// Prove the list-shaped removal refusals fire.
pub fn remove_list_selftest() -> Vec<crate::envelope::CheckRow> {
    let row = |state: &'static str, check: &'static str, detail: String| crate::envelope::CheckRow {
        state, check, detail,
    };
    let mut rows = Vec::new();
    let absent = remove_list_with_proof("F:/Documents/systems_orchestration_manager/no-such-list.txt",
                                        "T-SELFTEST@systems_orchestration_manager", "");
    rows.push(match absent["refusal"].as_str() {
        Some("remove-list-unreadable") => row("held", "remove-list-unreadable",
                                              "a missing list is refused by name".into()),
        other => row("refused", "remove-list-unreadable", format!("answered {other:?}")),
    });
    let unticketed = remove_list_with_proof("probes/list.txt", "", "");
    rows.push(match unticketed["refusal"].as_str() {
        Some("act-not-ticketed") => row("held", "remove-list-needs-a-ticket",
                                        "refused act-not-ticketed".into()),
        other => row("refused", "remove-list-needs-a-ticket", format!("answered {other:?}")),
    });
    rows
}

/// The files allowed to call the unsigned writer, each because the bytes are the kit's own.
const KIT_EMITTERS: [&str; 3] = ["main.rs", "sweep.rs", "act.rs"];

/// Check that the unsigned writer is reachable only from the kit's emitters.
///
/// A comment saying "agent surfaces must not call `write`" is a rule an act walks past. This is the check: it reads
/// every `src/*.rs` other than `KIT_EMITTERS` and refuses, by name and line, if any of them calls `act::write(`, and
/// it reports how many files it read so the next file that is added without being scanned is visible too. Refusals:
/// `source-absent` (the sources are not beside this binary, so no check could run) and
/// `unsigned-writer-outside-the-kit`.
pub fn unsigned_writer_audit() -> Result<String, String> {
    let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("src");
    let entries = std::fs::read_dir(&root).map_err(|error| format!("source-absent: {}: {error}", root.display()))?;
    let mut offenders: Vec<String> = Vec::new();
    let mut scanned = 0usize;
    for entry in entries.flatten() {
        let path = entry.path();
        if path.extension().and_then(|value| value.to_str()) != Some("rs") {
            continue;
        }
        let name = path.file_name().and_then(|value| value.to_str()).unwrap_or("").to_string();
        let text = match std::fs::read_to_string(&path) {
            Ok(text) => text,
            Err(error) => return Err(format!("source-absent: {}: {error}", path.display())),
        };
        scanned += 1;
        if KIT_EMITTERS.contains(&name.as_str()) {
            continue;
        }
        for (index, line) in text.lines().enumerate() {
            // Comments cannot call anything, and this module's own prose names the function.
            let code = line.split("//").next().unwrap_or("");
            if code.contains("act::write(") {
                offenders.push(format!("{name}:{}", index + 1));
            }
        }
    }
    if offenders.is_empty() {
        Ok(format!("{scanned} source files read, act::write reached only from main.rs, sweep.rs and act.rs"))
    } else {
        Err(format!("unsigned-writer-outside-the-kit: {}", offenders.join(", ")))
    }
}

/// The exact string a receipt signs: the act, the absolute path, the BLAKE3 of the bytes, and the ticket.
fn claim_for(target: &Path, bytes: &[u8], ticket: &str) -> String {
    format!("write|{}|{}|{}", target.display(), digest_of(bytes), ticket)
}

/// The claim a caller signs for a write: the exact string `write_with_proof` compares.
///
/// The path is resolved first, so the claim names the file the door will write and not the
/// spelling the caller used. A caller that cannot reach this function has to rebuild the
/// format by hand, which is how a claim drifts from the check it is meant to satisfy.
pub fn claim_for_write(path: &str, content: &str, ticket: &str) -> Result<String, String> {
    let target = inside(path, ticket)?;
    Ok(claim_for(&target, content.as_bytes(), ticket))
}

/// List a directory as an act: names, sizes and a digest over the sorted listing.
pub fn list(path: &str, ticket: &str) -> Value {
    if let Err(refusal) = ticketed(ticket) {
        return json!({ "held": false, "refusal": refusal });
    }
    let target = match inside(path, ticket) {
        Ok(target) => target,
        Err(refusal) => return json!({ "held": false, "refusal": refusal }),
    };
    let Ok(entries) = std::fs::read_dir(&target) else {
        return json!({ "held": false, "refusal": "list-failed",
                       "path": target.display().to_string() });
    };
    let mut rows: Vec<(String, u64, bool)> = Vec::new();
    for entry in entries.flatten() {
        let child = entry.path();
        let name = child.file_name().and_then(|value| value.to_str()).unwrap_or("").to_string();
        let is_dir = child.is_dir();
        let size = if is_dir { 0 } else { std::fs::metadata(&child).map(|meta| meta.len()).unwrap_or(0) };
        rows.push((name, size, is_dir));
    }
    rows.sort();
    // The digest covers the listing itself, so a listing nobody recorded can be compared to one that was.
    let canonical = rows.iter()
        .map(|(name, size, is_dir)| format!("{name}\x1f{size}\x1f{is_dir}"))
        .collect::<Vec<_>>()
        .join("\n");
    json!({
        "held": true,
        "refusal": Value::Null,
        "path": target.display().to_string(),
        "entries": rows.iter().map(|(name, size, is_dir)| json!({
            "name": name, "bytes": size, "dir": is_dir,
        })).collect::<Vec<_>>(),
        "count": rows.len(),
        "digest": digest_of(canonical.as_bytes()),
        "ticket": ticket,
    })
}

/// Search file contents as an act. A search is a read, so it needs the same ticket.
pub fn search(pattern: &str, path: &str, ticket: &str) -> Value {
    search_window(pattern, path, ticket, 200, 0, 8, 0, 20000)
}

/// Search with a window a caller can move: a limit of zero returns every match, an offset starts further in, and the
/// answer says how many were returned and how many exist. Measured 2026-12-13: the window was fixed at 200, so a
/// caller could not ask for the rest of a long list.
pub fn search_window(pattern: &str, path: &str, ticket: &str, limit: usize, offset: usize,
                     deadline_seconds: u64, from: usize, max_visited: usize) -> Value {
    if let Err(refusal) = ticketed(ticket) {
        return json!({ "held": false, "refusal": refusal });
    }
    if pattern.trim().is_empty() {
        return json!({ "held": false, "refusal": "search-needs-a-pattern" });
    }
    let target = match inside(path, ticket) {
        Ok(target) => target,
        Err(refusal) => return json!({ "held": false, "refusal": refusal }),
    };
    let mut hits: Vec<Value> = Vec::new();
    let mut visited = 0usize;
    // No byte budget. Measured 2026-12-13: a 48 MB read budget skipped files and set a flag the answer reported as
    // `finished`, so two walks of one unchanged directory answered 4999 and 14965. Only time, depth and the file
    // count stop the walk now, and each one is named in `limits`.
    // A ceiling in time as well as bytes. A tree with a large runlogs answers in seconds or says it was cut;
    // it never sits there at no CPU while a person waits for a prompt that already looks broken.
    let started = std::time::Instant::now();
    // The caller sets the time. Zero means the default of eight seconds.
    let deadline = started
        + std::time::Duration::from_secs(if deadline_seconds == 0 { 8 } else { deadline_seconds });
    let mut capped = false;
    let mut skips = [0usize; 3];
    let mut stop: &'static str = "none";
    let mut entered: usize = 0;
    // A directory already entered is never entered again. That is what ends a link loop, and it is why depth is no
    // longer a bound: a family tree is deeper than six and a total that cannot be reached is not a total.
    let mut seen: std::collections::BTreeSet<std::path::PathBuf> = std::collections::BTreeSet::new();
    collect_hits(&target, pattern, &mut hits, 0, &mut visited, deadline, &mut capped, &mut skips,
                 &mut stop, &mut entered, from, max_visited, &mut seen);
    // Every reason that limits this answer, not the first one found. `finished` is true only when this list is
    // empty, so a walk that skipped a file by size can never call itself finished.
    // `limits` is what stopped the walk. A skipped file is not a stop: the walk reached the end of every directory,
    // so it is reported as `coverage`, beside the total, and it does not make `finished` false.
    let mut limits: Vec<String> = Vec::new();
    if stop != "none" {
        limits.push(stop.to_string());
    }
    let mut coverage: Vec<String> = Vec::new();
    if skips[0] > 0 {
        coverage.push(format!("skipped-by-size:{}", skips[0]));
    }
    if skips[1] > 0 {
        coverage.push(format!("skipped-by-extension:{}", skips[1]));
    }
    if skips[2] > 0 {
        coverage.push(format!("unreadable:{}", skips[2]));
    }
    let digest = digest_of(
        hits.iter().map(|hit| hit.to_string()).collect::<Vec<_>>().join("\n").as_bytes(),
    );
    json!({
        "held": true,
        "refusal": Value::Null,
        "pattern": pattern,
        "root": target.display().to_string(),
        "hits": hits.iter().skip(offset).take(if limit == 0 { usize::MAX } else { limit }).cloned().collect::<Vec<_>>(),
        "returned": hits.iter().skip(offset).take(if limit == 0 { usize::MAX } else { limit }).count(),
        "limit": limit,
        "offset": offset,
        "count": hits.len(),
        "skipped_by_size": skips[0],
        "skipped_by_extension": skips[1],
        "skipped_unreadable": skips[2],
        "complete": limits.is_empty(),
        "finished": limits.is_empty(),
        "stopped_by": stop,
        "limits": limits,
        "coverage": coverage,
        "max_visited": max_visited,
        "visited_entries": entered,
        "from": from,
        "truncated": capped,
        "seconds": (started.elapsed().as_secs_f64() * 1000.0).round() / 1000.0,
        "deadline_seconds": if deadline_seconds == 0 { 8 } else { deadline_seconds },
        "digest": digest,
        "ticket": ticket,
    })
}

fn collect_hits(path: &Path, pattern: &str, out: &mut Vec<Value>, depth: usize, visited: &mut usize,
                deadline: std::time::Instant, capped: &mut bool, skips: &mut [usize; 3],
                stop: &mut &'static str, entered: &mut usize, from: usize, max_visited: usize,
                seen: &mut std::collections::BTreeSet<std::path::PathBuf>) {
    // place is where the walk is: the directory being read and the entry it has not entered. stop names which bound
    // ended the walk, because `complete false` alone does not say enough.
    // skips counts what the walk did not read: 0 by size, 1 by extension, 2 because it would not open as text.
    // A total that does not say what it skipped is a total a reader cannot trust.
    // No cap on how many hits are collected. Measured 2026-12-13: a fixed stop at 200 made `count` report 200 for
    // every large tree, so a number that called itself the total was a slice. Depth still stops, and the budget, the
    // visited-file count and the deadline still stop, and when one of those stops the answer says so.
    // Depth is not a bound. Only the file count the caller sets, the deadline the caller sets, and a directory
    // already entered can stop this walk, and each of those is named in `limits` when it fires.
    if *visited >= max_visited {
        *capped = true;
        *stop = "visited files";
        return;
    }
    if std::time::Instant::now() > deadline {
        *capped = true;
        *stop = "time";
        return;
    }
    if path.is_dir() {
        let real = std::fs::canonicalize(path).unwrap_or_else(|_| path.to_path_b
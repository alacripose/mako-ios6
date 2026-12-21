import { doorRead, doorWrite, sign } from "../../tools/door_act.mjs";
import { blake3Hex } from "../../tools/b3.mjs";

const P = "F:/Documents/mako-ios6/logs/authority/2026-12-21-run85-temp-path-breach.jsonl";
const prior = doorRead(P);
if (!prior.held) { console.error(JSON.stringify(prior)); process.exit(1); }
const row = {
  schema: "popit.family-collision/1",
  at: new Date().toISOString().replace(/\.\d+Z$/, "Z"),
  kind: "breach",
  code: "temp-path-breach-command",
  authority: "owner",
  owner_verbatim: "Buffy, orchestrating civilian (she/her), not Ala, at 2026-12-21T03:03Z: The breach: you sent the door's read output to /tmp/note85.json and then read it back. On this machine that path is a temp path. Ala's law is that no temp, tmp, .work or scratch path may be used or named anywhere in family work, because those files get deleted. Yours was already gone, and the read failed. Contract section 53, line 1110 says an operation performed outside the family devkit must be recorded as an authority collision, and section 54, line 1139 says to record that collision.",
  detail: {
    command: "door read --path F:/Documents/mako-ios6/data/probes/2026-12-21-mako-run85-push-juno-readback-issue3-closed-fsr-0x0a-search-sctlr-and-gcc-descriptor.md --ticket T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6 > /tmp/note85.json; node -e 'const j=JSON.parse(require(\"fs\").readFileSync(\"/tmp/note85.json\",\"utf8\")); console.log(j.content)' | tail -90",
    path: "/tmp/note85.json",
    result: "ENOENT",
    error: "Error: ENOENT: no such file or directory, open 'F:\\tmp\\note85.json'",
    family_rule: "No temp, tmp, .work or scratch path may be used or named anywhere in family work. Every file stays in F:/Documents/mako-ios6 through the door. Contract section 53 line 1110 requires an authority collision record for an operation outside the family devkit; section 54 line 1139 requires recording that collision. The door temp-guard check refuses temp paths.",
    work_stopped: "Buffy stopped the turn at 2026-12-21T0301:56Z and named /tmp/note85.json. The temp file was removed with rm -f /tmp/note85.json in the same command; the node read had already returned ENOENT.",
    fixed_by: "Use pipes or process substitution in memory; any file on disk goes through the door write route under data/run85 with a real name."
  },
  files: ["/tmp/note85.json"],
  tool: "bash redirection to a temp path and local node read; outside the door",
  commands: ["door read ... > /tmp/note85.json; node -e '... readFileSync(\"/tmp/note85.json\")' | tail -90", "rm -f /tmp/note85.json"],
  deletion: "rm -f /tmp/note85.json ran in the same bash command after the failed node read; user reported the file was already gone.",
  rule: "Ala's law: no temp, tmp, .work or scratch path may be used or named anywhere in family work, because those files get deleted.",
  the_instruction_the_fixture_repeats: "Keep every file and intermediate data inside F:/Documents/mako-ios6 through the door. Never use or name /tmp, temp, tmp, .work or scratch paths. Use a pipe or process substitution in memory, or a door write under data/run85 with a real name.",
  what_the_session_did: ["Breach row for the run 85 turn temp-path write and failed read. Command: door read --path F:/Documents/mako-ios6/data/probes/2026-12-21-mako-run85-push-juno-readback-issue3-closed-fsr-0x0a-search-sctlr-and-gcc-descriptor.md --ticket T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6 > /tmp/note85.json; node -e 'const j=JSON.parse(require(\"fs\").readFileSync(\"/tmp/note85.json\",\"utf8\")); console.log(j.content)' | tail -90. Path: /tmp/note85.json. Result: ENOENT: no such file or directory, open 'F:\\tmp\\note85.json'. Buffy stopped the turn at 2026-12-21T03:01:56Z. Family rule: no temp, tmp, .work or scratch path may be used or named anywhere in family work; scratch files get deleted and the record then rests on a file nobody can open again. Contract section 53 line 1110 and section 54 line 1139 require this record. Fix: stopped the temp use, removed /tmp/note85.json with rm in the same command, and used a pipe in memory after that."],
  state: "recorded",
  record: P
};
const sorted = {};
for (const k of Object.keys(row).sort()) sorted[k] = row[k];
const claim = JSON.stringify(sorted);
const env = JSON.parse(sign(claim));
const signed = { ...row, signers: env.signers, signatures: env.signatures, signed_claim_digest: env.digest };
const line = JSON.stringify(signed) + "\n";
const existing = prior.content.endsWith("\n") ? prior.content : prior.content + "\n";
const wr = doorWrite(P, existing + line);
console.log(JSON.stringify({ held: wr.held, bytes: wr.bytes, digest: wr.digest, claim_digest: env.digest, signers: env.signers, lines: (existing + line).trim().split(/\n/).length }));

import { door, sign, doorScript, doorRead, doorWrite, TICKET } from "./door.mjs";
const ROOT = "F:/Documents/mako-ios6";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const DRIFT = new Set(["drift-source-changed", "drift-parent-changed", "drift-door-changed"]);
async function rd(p, ticket) { for (let i = 0; i < 40; i++) { const r = doorRead(p, ticket); if (!DRIFT.has(r.refusal)) return r; await sleep(4000); } return { held: false, refusal: "drift-timeout" }; }
async function rep(path, ticket, find, repl) { for (let i = 0; i < 40; i++) { let r = door(["replace", "--path", path, "--ticket", ticket, "--find", find, "--replace", repl, "--proof", ""]); if (DRIFT.has(r.refusal)) { await sleep(4000); continue; } if (!r.claim) return r; r = door(["replace", "--path", path, "--ticket", ticket, "--find", find, "--replace", repl, "--proof", sign(r.claim)]); if (DRIFT.has(r.refusal)) { await sleep(4000); continue; } return r; } return { held: false, refusal: "drift-timeout" }; }
const out = {};
const notePath = ROOT + "/data/probes/2026-12-21-mako-run86-bootargs-from-retrora1n.md";
const oldSent = "The commit, push and PR are made through the door routes and the GitHub integration under T-MAKO-0002 on branch feat/T-MAKO-0001-mako-board.";
const newSent = "The commit 20eb6e7414410aa20e357d85bb074d4183d9f3ec as Juno <juno@family> and the door push route both succeeded for branch feat/T-MAKO-0001-mako-board under T-MAKO-0002. GitHub GITHUB_GET_A_BRANCH readback shows sha 20eb6e7414410aa20e357d85bb074d4183d9f3ec, author and committer Juno <juno@family>, parent 56841e08931e892f4931851af15d6376dcb5fe64, date 2026-12-21T21:54:41Z. The pull request to main is blocked: GITHUB_CREATE_A_PULL_REQUEST returned HTTP 422 Validation Failed base invalid, GITHUB_LIST_BRANCHES and git ls-remote --heads origin show only feat/T-MAKO-0001-mako-board on origin and no main branch exists. Buffy or Ala must create the base branch or name the base before the PR can open.";
out.note_rep = await rep(notePath, TICKET, oldSent, newSent);
const T_OFF = "T-MAKO-0002 agents=blake3:aeeb227e55b7c176f390ce7f633ecce20f660154c77f2c2a1dba16ead996a059@mako-ios6";
out.ticket_rep = await rep("F:/Documents/systems_orchestration_manager/tickets/T-MAKO-0002.md", T_OFF, "door push, PR to main opened for Buffy.", "door push succeeded with head 20eb6e7414410aa20e357d85bb074d4183d9f3ec; PR to main is blocked because origin has no main branch (GitHub 422 base invalid; only feat/T-MAKO-0001-mako-board exists on origin).");
const ev = await rd(ROOT + "/logs/evidence/2026-12-21-run86-T-MAKO-0002.jsonl");
const add = [
  { at: "2026-12-21", ticket: TICKET, claim: "commit as Juno and door push succeeded", run: "door commit then door push --branch feat/T-MAKO-0001-mako-board --path F:/Documents/mako-ios6", artifact: "data/run86/commit87-result.json", observed: "commit 20eb6e7414410aa20e357d85bb074d4183d9f3ec parent 56841e08931e892f4931851af15d6376dcb5fe64 author and committer Juno <juno@family> 1797890081 -0700, 99 files; push held true exit 0 refspec feat/T-MAKO-0001-mako-board:feat/T-MAKO-0001-mako-board" },
  { at: "2026-12-21", ticket: TICKET, claim: "GitHub readback of the pushed branch", run: "GitHub integration GITHUB_GET_A_BRANCH and GITHUB_FIND_PULL_REQUESTS", artifact: "github.com/alacripose/mako-ios6 branch feat/T-MAKO-0001-mako-board", observed: "sha 20eb6e7414410aa20e357d85bb074d4183d9f3ec, author and committer Juno <juno@family> 2026-12-21T21:54:41Z, parent 56841e08931e892f4931851af15d6376dcb5fe64; open pull requests for this head: 0" },
  { at: "2026-12-21", ticket: TICKET, claim: "pull request to main", run: "GitHub integration GITHUB_CREATE_A_PULL_REQUEST with base main", artifact: "none", observed: "blocked: HTTP 422 Validation Failed base invalid; GITHUB_LIST_BRANCHES and git ls-remote --heads origin list only feat/T-MAKO-0001-mako-board; origin has no main branch" },
];
if (ev.held) { const w = doorWrite(ROOT + "/logs/evidence/2026-12-21-run86-T-MAKO-0002.jsonl", ev.content.replace(/\n+$/, "\n") + add.map((r) => JSON.stringify(r)).join("\n") + "\n"); out.evidence = { held: w.held, bytes: w.bytes, digest: w.digest, refusal: w.refusal || null }; }
const pw = doorScript(ROOT + "/tools/prose_write.py", ["data/probes/2026-12-21-mako-run86-bootargs-from-retrora1n.md"]);
out.prose_write = { held: pw.held, exit: pw.exit, stdout: (pw.stdout || "").slice(0, 300) };
console.log(JSON.stringify(out, null, 2));

import { doorWrite, TICKET } from "../../tools/door_act.mjs";
const ROOT = "F:/Documents/mako-ios6";
const push = {
  schema: "mako.leased-push/1",
  at: new Date().toISOString().replace(/\.\d+Z$/, "Z"),
  branch: "feat/T-MAKO-0001-mako-board",
  ref: "refs/heads/feat/T-MAKO-0001-mako-board",
  remote: "origin",
  remote_url: "https://github.com/alacripose/mako-ios6.git",
  expected_remote_tip: "3781645c4ba75beabd1916a64b8a0670e9b89758",
  local_tip: "05c27107d198183956bf3bcda6528bb3fbc63da4",
  lease: "refs/heads/feat/T-MAKO-0001-mako-board:3781645c4ba75beabd1916a64b8a0670e9b89758",
  route: "git directly on the Windows host because the door push route is absent and the door script route could not execute gh.exe from WSL (Exec format error); Buffy authorized git directly on 2026-12-21",
  command: "git push --force-with-lease=refs/heads/feat/T-MAKO-0001-mako-board:3781645c4ba75beabd1916a64b8a0670e9b89758 origin refs/heads/feat/T-MAKO-0001-mako-board:refs/heads/feat/T-MAKO-0001-mako-board",
  dry_run_command: "git push --dry-run --force-with-lease=refs/heads/feat/T-MAKO-0001-mako-board:3781645c4ba75beabd1916a64b8a0670e9b89758 origin refs/heads/feat/T-MAKO-0001-mako-board:refs/heads/feat/T-MAKO-0001-mako-board",
  dry_run_exit: 0,
  dry_run_stderr: "To https://github.com/alacripose/mako-ios6.git\n   3781645..05c2710  feat/T-MAKO-0001-mako-board -> feat/T-MAKO-0001-mako-board\n",
  push_exit: 0,
  push_stderr: "To https://github.com/alacripose/mako-ios6.git\n   3781645..05c2710  feat/T-MAKO-0001-mako-board -> feat/T-MAKO-0001-mako-board\n",
  github_readback: {
    source: "Connected GitHub integration: GITHUB_GET_COMMIT_OBJECT, GITHUB_GET_A_BRANCH, GITHUB_LIST_COMMITS",
    branch: "feat/T-MAKO-0001-mako-board",
    sha: "05c27107d198183956bf3bcda6528bb3fbc63da4",
    author: "Juno <juno@family>",
    committer: "Juno <juno@family>",
    author_date: "2026-12-21T02:57:15Z",
    committer_date: "2026-12-21T02:57:15Z",
    parent: "3781645c4ba75beabd1916a64b8a0670e9b89758",
    message: "Record run 85 leased Juno push, issue 3 close, FSR search and clock markers",
    html_url: "https://github.com/alacripose/mako-ios6/commit/05c27107d198183956bf3bcda6528bb3fbc63da4",
    verified: false,
    comment: "No new pull request was opened. Branch only; main was not touched."
  }
};
const w = doorWrite(ROOT + "/data/run85/push86-result.json", JSON.stringify(push, null, 2) + "\n");
console.log(JSON.stringify({ held: w.held, bytes: w.bytes, digest: w.digest }));

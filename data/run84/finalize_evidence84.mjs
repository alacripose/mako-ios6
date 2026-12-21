import { doorRead, doorWrite, TICKET } from "../../tools/door_act.mjs";
const ROOT = "F:/Documents/mako-ios6";
const rewrite = {
  schema: "mako.commit-rewrite/1",
  branch: "feat/T-MAKO-0001-mako-board",
  reason: "Door commit route defaults name to Buffy and email to buffy@family when --name/--email are not supplied; issue alacripose/mako-ios6#3 records Ala words and the before/after.",
  method: "Project tool tools/rewrite_juno_commits.py run through the devkit script route with T-MAKO-0001; rewrote commit objects only, preserving trees, messages and timestamps, then updated refs/heads/feat/T-MAKO-0001-mako-board only.",
  commits: [
    {
      old: "7a49fd44e75846b51e324cebba578aa0c1d68c95",
      new: "4f58843bb11c5881797904a72b84b31aceb38bc0",
      tree: "768aa117ffc71e913ea0f16a20297d5be18dbbae",
      parent: "ec08078654f70b5964d89276667d1cecf714ac6e",
      author_before: "Buffy <buffy@family> 1797806584 -0700",
      committer_before: "Buffy <buffy@family> 1797806584 -0700",
      author_after: "Juno <juno@family> 1797806584 -0700",
      committer_after: "Juno <juno@family> 1797806584 -0700",
      message: "Record run 81 mapping order quote, clock markers, raw serial fault, temp-path breach and gate"
    },
    {
      old: "ddae092fe4c4b1db820979254c84abcff7a69bd4",
      new: "c9eb99e15e55df661efef289314bc88c29e2ebd4",
      tree: "3bd0edbe3aba2307dd33e9858133f7999e5f53af",
      parent: "4f58843bb11c5881797904a72b84b31aceb38bc0",
      author_before: "Buffy <buffy@family> 1797809318 -0700",
      committer_before: "Buffy <buffy@family> 1797809318 -0700",
      author_after: "Juno <juno@family> 1797809318 -0700",
      committer_after: "Juno <juno@family> 1797809318 -0700",
      message: "Record run 82 Leo device route, direct DFSR and both L1 table probe, phone dark no boot"
    }
  ],
  refs_before: {
    "refs/heads/feat/T-MAKO-0001-mako-board": "ddae092fe4c4b1db820979254c84abcff7a69bd4",
    "refs/remotes/origin/feat/T-MAKO-0001-mako-board": "ddae092fe4c4b1db820979254c84abcff7a69bd4",
    "refs/heads/master": "061f09224a207f0727ac0763e6c6a89c73c6c25f"
  },
  refs_after: {
    "refs/heads/feat/T-MAKO-0001-mako-board": "c9eb99e15e55df661efef289314bc88c29e2ebd4",
    "refs/remotes/origin/feat/T-MAKO-0001-mako-board": "ddae092fe4c4b1db820979254c84abcff7a69bd4",
    "refs/heads/master": "061f09224a207f0727ac0763e6c6a89c73c6c25f"
  },
  main_or_master_untouched: true,
  pushed: false,
  verified_at: new Date().toISOString()
};
let wr = doorWrite(ROOT + "/data/run84/rewrite-result.json", JSON.stringify(rewrite, null, 2) + "\n");
const paths = [
  "data/run84/marlowe-poll-result.json",
  "data/run84/rewrite-result.json",
  "data/run84/sanity84.json",
  "data/run84/marlowe-poll-console.txt",
  "data/run83/lifestream-juno-response.txt",
  "data/run83/collab-juno-response.txt",
  "data/run83/decode_final_output.txt",
  "data/run83/decode_seg_43_57.txt",
  "data/run83/decode_seg_49_60.txt",
  "data/run83/decode_seg_58_72.txt",
  "data/run83/decode83_final.py",
  "artifacts/obs/run83-return.json",
  "artifacts/obs/run83-preboot.json",
  "artifacts/receipts/boot-image-run83.json"
];
const meta = {};
for (const p of paths) {
  const r = doorRead(ROOT + "/" + p, TICKET);
  meta[p] = { held: r.held, bytes: r.bytes, digest: r.digest };
}
const OFF = "T-JUNO-0001 agents=blake3:ff9144c4b0adc28cc1aeed44eeca47f3533b143e346366d639c1502298a2b66a@systems_orchestration_manager";
for (const p of [
  "F:/Documents/systems_orchestration_manager/logs/authority/2026-12-21-juno-marlowe-request-sent.jsonl",
  "F:/Documents/systems_orchestration_manager/logs/authority/2026-12-21-juno-name-row.jsonl",
  "F:/Documents/systems_orchestration_manager/tickets/T-JUNO-0001.md",
  "F:/Documents/systems_orchestration_manager/workspace.transcript.jsonl",
  "F:/Documents/systems_orchestration_manager/orchestration-devkit/workspace.transcript.jsonl"
]) {
  const r = doorRead(p, OFF);
  meta[p] = { held: r.held, bytes: r.bytes, digest: r.digest };
}
const mw = doorWrite(ROOT + "/data/run84/metadata84.json", JSON.stringify(meta, null, 2) + "\n");
console.log(JSON.stringify({ rewrite_write: { held: wr.held, digest: wr.digest }, meta_write: { held: mw.held, digest: mw.digest }, meta }, null, 2));

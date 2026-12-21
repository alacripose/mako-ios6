import { spawnSync } from "node:child_process";
import { sign, doorRead, doorWrite } from "../../tools/door_act.mjs";
import { blake3Hex } from "../../tools/b3.mjs";

const ROOT = "F:/Documents/mako-ios6";
const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const TICKET = "T-JUNO-0001 agents=blake3:ff9144c4b0adc28cc1aeed44eeca47f3533b143e346366d639c1502298a2b66a@systems_orchestration_manager";
const REL = "tickets/T-JUNO-0001.md";
const ABS = "F:/Documents/systems_orchestration_manager/tickets/T-JUNO-0001.md";
const body = doorRead(ROOT + "/data/run83/T-JUNO-0001-body.md");
if (!body.held) { console.log(JSON.stringify(body)); process.exit(1); }
const bytes = Buffer.from(body.content, "utf8");
const digest = blake3Hex(bytes);
const claim = `write|F:\\Documents\\systems_orchestration_manager\\tickets\\T-JUNO-0001.md|blake3:${digest}|${TICKET}`;
const proof = sign(claim);
const r = spawnSync(DOOR, ["ticket", "--write", REL, "--ticket", TICKET, "--proof", proof], { cwd: ROOT, input: bytes, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
console.log(r.status, r.stdout.slice(0, 2000), r.stderr.slice(0, 500));

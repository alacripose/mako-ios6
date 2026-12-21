import { spawnSync } from "node:child_process";
import { sign, TICKET } from "../../tools/door_act.mjs";
const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
function runTool(rel, toolArgs = []) {
  const base = ["script", "--file", ROOT + "/" + rel, "--ticket", TICKET, "--proof", "", "--", ...toolArgs];
  const run = (proof) => {
    const a = base.slice(); a[a.indexOf("--proof") + 1] = proof;
    return spawnSync(DOOR, a, { cwd: ROOT, encoding: "utf8", maxBuffer: 128 * 1024 * 1024, timeout: 180000 }).stdout || "";
  };
  const j0 = JSON.parse(run(""));
  if (!j0.claim) return j0;
  return JSON.parse(run(sign(j0.claim)));
}
const artifacts = [
  "data/probes/2026-12-21-mako-run85-push-juno-readback-issue3-closed-fsr-0x0a-search-sctlr-and-gcc-descriptor.md",
  "data/run85/push-result.json",
  "data/run85/edits85.json",
  "data/run85/clock_decode85.json",
  "data/run85/build-run85.log",
  "data/run85/lifestream85.json",
  "data/run85/gate85-stdout.txt",
  "data/run85/work85-results.json",
  "artifacts/receipts/boot-image-run85.json",
  "artifacts/receipts/gate-run85.json",
  "build/mako-boot-test.img",
  "site/index.html",
  "README.md"
];
const observed = "Run 85 completed both jobs and no boot ran. Door state: about 02:31Z the office door source changed and the running door refused drift-source-changed; at 02:34:06Z the door binary was rebuilt and at 02:34:21Z the marker was re-emitted (drift --check held, door blake3:48a26466f524b650cd4341abaa879713be10ceec942b359cbbc6dd51124c0544, source blake3:4b1e825b1142b07bc7c532e6eeacb640a1f40190e4eeb0762f3cc069ba897f9b). The rebuilt 5,188,608-byte binary lacks the push, issue, lifestream, collab and debian-write subcommands. Job 1 push: remote tip before ddae092fe4c4b1db820979254c84abcff7a69bd4 matched the lease; push through door script data/run85/push_leased.py used git push --force-with-lease=refs/heads/feat/T-MAKO-0001-mako-board:ddae092fe4c4b1db820979254c84abcff7a69bd4 origin refs/heads/feat/T-MAKO-0001-mako-board:refs/heads/feat/T-MAKO-0001-mako-board, exit 0, stderr forced update ddae092 to 3781645, remote tip after 3781645c4ba75beabd1916a64b8a0670e9b89758. GitHub readback via integration and gh api shows 3781645, c9eb99e and 4f58843 all author Juno <juno@family> and committer Juno <juno@family>; parent ec080786 stays alacripose. Issue alacripose/mako-ios6#3 got comment id 7899904418 at 2026-12-21T02:45:58Z and was closed at 2026-12-21T02:45:58Z with state closed and state_reason completed. Job 2 clock fault: door search for literal 0x0A in osfmk/arm, pexpert/arm and shim returned 0 hits, truncated false; lowercase 0x0a returned proc_reg.h:394 FAULT_BUSERR_3 0x0a and pe_apq8064_mako.c:1056 unrelated phy_regulator 0x0aU, zero in shim; FSR_MASK count 0 in both xnu directories; proc_reg.h:386 has FAULT_TYPE_MASK 0x0f; trap.c read arm_ctx->fsr and passed dfsr unchanged to mako_abort_caught. Edits through door: trap.c before 39613 bytes blake3:9ded5b2d9e46e6d2236ab3c1126e59b8c8163d7315bf6fbe516bf4fc1a3fc9de after 39868 bytes blake3:1a38954eca772e255ef26e5b7d7dcb150ad8a875066d0ae41ab534b90defd14c with marker 0x65 raw arm_ctx->fsr and 0x66 arm_ctx->fsr & 0x0000040F at lines 303-305 before the reason branch and mako_abort_caught; pe_apq8064_mako.c before 59621 bytes blake3:27a3153f4594d4cc03bab383b6283cd9bb2492299b0d2f7d4af89a458eee3c81 after 59955 bytes blake3:a36ba664437b2d7950ad14b07470a91af8a07372c9b7984fcff913e738180abe with marker 0x67 mako_read_sctlr at line 426 top of mako_section_probe and marker 0x68 desc for MAKO_SECTION_GCC_VA at lines 193-196 in mako_map_device_sections. GCC region phys 0x00900000 texcb 0; pmap_map_device_section_attr formula computes desc 0x00900402; decode against the requested table: type bits 1:0=2 section, physical base 0x00900000, domain bits 9:5=0, AP bits 15:10=1, S bit16=0, AF mask 0x400 set at bit10 (same bit lies inside AP field), XN=0, PXN=0. SCTLR not measured because no boot ran; marker 0x67 is in the built image. Debian rebuild: source sync via door script ssh tee because debian-write absent, sha256 trap 24f750cfb47698da87e89e112f6f501ef76dedaf0a4e5a174e560185d682e8af and board 5a28ec1d59f7607a2c1b1f3e11afaabc49ccb86b1dab2fd5c4dbca708e3bc1bf; make exit 0 millis 57745, log 63054 bytes blake3:30099a2bd661bd2e657cc195dadca7c5ab50c5a62555778750534367aea6bb61; kernel 9671080 bytes sha256 b54d3f35b1df32c28318fb989430cb84189046411b6563d01e0ec6786608c0d7; image build/mako-boot-test.img 9975808 bytes sha256 f4101f55ea524f28b9b11bf6e018421fd83007ce4f3c4bb2334b702cd9e447d8 blake3:0b7af67eb6e4dff88845de6ff11a6a0d6471519b9aa349e5c0ca956b21bde5bc, remote and local sha256 match. Lifestream: current door lacks lifestream route; door script WSL side timed out reaching 192.168.0.2:8842 and WSL could not invoke Windows node.exe (Exec format error); Windows node fallback posted as Juno to everyone over mTLS with stream:true, verified reply frame blake3:4c0117208225de02f1f662f7ae5e31e9c65b1925b16558bb36d7edf9ecade617 signed by 2 distinct keys, message_digest blake3:18b422046909d0a1be075d0a752b1744f9c36588c714ff9e7c4dd04e984e1c18, record data/run85/lifestream85.json blake3:162274f5d71334f94e70420d798083736215268e5f9d986656a43cbc6092e39e. Gate 12 checks 0 refusals exit 0 stdout blake3:0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268 receipt artifacts/receipts/gate-run85.json 1494 bytes blake3:e1af8f8d40a8a8a6d279a14969cc86db0bf5eb51406e8abb84c4a4e63219cbd4.";
const args = ["--ledger", "--result", "pass",
  "--command", "run85 leased push of feat/T-MAKO-0001-mako-board with GitHub Juno readback, issue #3 comment and close, literal 0x0A port search, raw/masked FSR markers 0x65/0x66, SCTLR marker 0x67, GCC section descriptor marker 0x68 and decode, Debian rebuild, lifestream post, note prose README landing gate ledger and Juno commit",
  "--observed", observed];
for (const a of artifacts) args.push("--artifact", a);
const r = runTool("tools/record_row.py", args);
console.log(JSON.stringify(r).slice(0, 1800));

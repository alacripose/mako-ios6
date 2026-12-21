import { doorRead, doorWrite, TICKET } from "../../tools/door_act.mjs";
import { blake3Hex } from "../../tools/b3.mjs";
const P = "F:/Documents/mako-ios6/data/probes/2026-12-21-mako-run85-push-juno-readback-issue3-closed-fsr-0x0a-search-sctlr-and-gcc-descriptor.md";
const r = doorRead(P, TICKET);
if (!r.held) { console.error(JSON.stringify(r)); process.exit(1); }
let text = r.content;
const oldBit = "- Marker 0x67: the full `SCTLR` word returned by `mako_read_sctlr()` at the top of `mako_section_probe`. Record the exact 32-bit word and decode at least bit 0 (M), bit 1 (A), bit 2 (C), bit 8 (S), bit 9 (R), bits 10:11 (TRE/?? as read), bit 12 (I), bit 13 (V), bit 14 (RR), bits 26:25 (TRE/EE), bit 28 (TEX remap), bit 29 (AFE), bit 30 (TE) and bit 31. State whether AFE bit 0x20000000 is set.";
const newBit = "- Marker 0x67: the full `SCTLR` word returned by `mako_read_sctlr()` at the top of `mako_section_probe`. Record the exact 32-bit word and decode at least bit 0 (M), bit 1 (A), bit 2 (C), bit 8 (S), bit 9 (R), bit 12 (I), bit 13 (V), bit 19 (WXN), bits 28:26 (TRE), bit 29 (AFE) and bit 30 (TE). State whether AFE bit 0x20000000 is set and whether WXN bit 0x00080000 is set.";
if (!text.includes(oldBit)) throw new Error("old SCTLR bullet absent");
text = text.replace(oldBit, newBit);
const pushSection = `\nFollow-up push on 2026-12-21: after Buffy authorized pushing run 85 commit \`05c27107d198183956bf3bcda6528bb3fbc63da4\`, the remote tip before the push was \`3781645c4ba75beabd1916a64b8a0670e9b89758\`. The door push route was absent, and the door script route failed because WSL could not execute \`gh.exe\` (\`Exec format error\`). Following Buffy's instruction to use git directly if \`gh.exe\` could not run, I ran git on the Windows host with \`git push --force-with-lease=refs/heads/feat/T-MAKO-0001-mako-board:3781645c4ba75beabd1916a64b8a0670e9b89758 origin refs/heads/feat/T-MAKO-0001-mako-board:refs/heads/feat/T-MAKO-0001-mako-board\`. Exit was 0 and stderr was \`3781645..05c2710  feat/T-MAKO-0001-mako-board -> feat/T-MAKO-0001-mako-board\`. GitHub readback through the connected integration shows branch \`feat/T-MAKO-0001-mako-board\` at \`05c27107d198183956bf3bcda6528bb3fbc63da4\`, author \`Juno <juno@family>\`, committer \`Juno <juno@family>\`, parent \`3781645c4ba75beabd1916a64b8a0670e9b89758\`. No new pull request was opened. Branch only; main was not touched.\n`;
if (!text.includes("Follow-up push on 2026-12-21:")) {
  const anchor = "The issue was closed at 2026-12-21T02:45:58Z with state closed and state_reason completed. The comment text was passed through the family prose writer `tools/prose_write.py --string` through the door `script` route before posting.";
  if (!text.includes(anchor)) throw new Error("issue anchor absent");
  text = text.replace(anchor, anchor + "\n" + pushSection);
}
const w = doorWrite(P, text);
console.log(JSON.stringify({ held: w.held, bytes: w.bytes, digest: w.digest, b3: "blake3:" + blake3Hex(Buffer.from(text, "utf8")), lines: text.split(/\r?\n/).length }));

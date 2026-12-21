import { doorRead, doorWrite, TICKET } from "../../tools/door_act.mjs";
import { blake3Hex } from "../../tools/b3.mjs";
const P = "F:/Documents/mako-ios6/data/probes/2026-12-21-mako-run85-push-juno-readback-issue3-closed-fsr-0x0a-search-sctlr-and-gcc-descriptor.md";
const r = doorRead(P, TICKET);
if (!r.held) { console.error(JSON.stringify(r)); process.exit(1); }
let text = r.content;
const before = "No /tmp, /var/tmp or.work path was used in run 85. No heredoc was used.";
const after = "Before the breach recorded in logs/authority/2026-12-21-run85-temp-path-breach.jsonl, no temp path was used in the run 85 build and instrumentation work. On 2026-12-21T03:00Z, after run 85 was committed, I wrote door read output to /tmp/note85.json and the following node read failed with ENOENT. Buffy stopped the turn at 2026-12-21T03:01:56Z. The collision row and breach row are recorded in logs/authority/2026-12-21-run85-temp-path-breach.jsonl through the door. No heredoc was used.";
if (!text.includes(before)) throw new Error("old temp sentence absent");
text = text.replace(before, after);
const routeNeedle = "File reads, writes, search, gate and commit used the door.";
const routeLine = "A line for the record: the `push`, `issue`, `lifestream`, `collab` and `debian-write` routes were absent from the door at that time, during the 02:34Z swap; Buffy confirmed on 2026-12-21 that this was a fault in the swap, not a design, and said not to rerun the push or the lifestream post.";
if (!text.includes(routeLine)) {
  if (!text.includes(routeNeedle)) throw new Error("route needle absent");
  text = text.replace(routeNeedle, routeNeedle + " " + routeLine);
}
const bootNeedle = "the next boot is needed to read markers 0x65, 0x66, 0x67 and 0x68.";
const bootReplace = "the next boot is needed to read markers 0x65, 0x66, 0x67 and 0x68. The boot itself waits for Ala's hand. Markers 0x65, 0x66, 0x67 and 0x68 stay in place and ready.";
if (!text.includes(bootReplace)) {
  if (!text.includes(bootNeedle)) throw new Error("boot needle absent");
  text = text.replace(bootNeedle, bootReplace);
}
const checklist = `## What a reader must collect from the next boot

The boot waits for Ala's hand. Markers 0x65, 0x66, 0x67 and 0x68 stay in the image and need no further edit. A reader must collect these exact values from the next boot:

- Marker 0x65: the full raw \`arm_ctx->fsr\` word at the top of the abort path in \`trap.c\` before port code touches it. Record the exact 32-bit word. Decode bits 3:0 (fault status), bit 10 (write/read or FnS), bits 12:11 (FS/domain) and the full value.
- Marker 0x66: the full masked word \`arm_ctx->fsr & 0x0000040F\` from the same abort path. Compare it with 0x65. State whether raw == masked, whether bits 3:0 are \`0x0A\`, and whether bit 10 is set or clear.
- Marker 0x67: the full \`SCTLR\` word returned by \`mako_read_sctlr()\` at the top of \`mako_section_probe\`. Record the exact 32-bit word and decode at least bit 0 (M), bit 1 (A), bit 2 (C), bit 8 (S), bit 9 (R), bits 10:11 (TRE/?? as read), bit 12 (I), bit 13 (V), bit 14 (RR), bits 26:25 (TRE/EE), bit 28 (TEX remap), bit 29 (AFE), bit 30 (TE) and bit 31. State whether AFE bit 0x20000000 is set.
- Marker 0x68: the exact \`desc\` word written by \`mako_map_device_sections\` for the GCC clock section \`MAKO_SECTION_GCC_VA\` at physical base \`0x00900000\`. Expect \`0x00900402\` from \`pmap_map_device_section_attr\`; record the actual word, compare it with the expectation, and compare it with the earlier marker values for the same section.

If a marker does not appear, record that absence and the last marker seen. Do not fill in a value from the build formula; only the boot capture gives the measured word.

`;
const ssdf = "## SSDF practice in the record";
if (!text.includes("## What a reader must collect from the next boot")) {
  if (!text.includes(ssdf)) throw new Error("ssdf heading absent");
  text = text.replace(ssdf, checklist + ssdf);
}
const w = doorWrite(P, text);
console.log(JSON.stringify({ held: w.held, bytes: w.bytes, digest: w.digest, old_digest: r.digest, b3: "blake3:" + blake3Hex(Buffer.from(text, "utf8")), lines: text.split(/\r?\n/).length }));

import { doorRead, doorWrite, TICKET } from "../../tools/door_act.mjs";
import { blake3Hex } from "../../tools/b3.mjs";

const ROOT = "F:/Documents/mako-ios6";
const trapPath = ROOT + "/sources/xnu-hd2/xnu/osfmk/arm/trap.c";
const boardPath = ROOT + "/sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c";

function replaceOnce(label, text, find, replacement) {
  const count = text.split(find).length - 1;
  if (count !== 1) throw new Error(label + " expected one match, found " + count);
  return text.replace(find, replacement);
}

const trapRead = doorRead(trapPath, TICKET);
if (!trapRead.held) throw new Error("trap read refused " + JSON.stringify(trapRead).slice(0, 300));
const trapOldDigest = trapRead.digest;
const trapOldText = trapRead.content;
const trapNewText = replaceOnce(
  "trap sleh_abort marker",
  trapOldText,
  [
    "#if BOARD_CONFIG_APQ8064_MAKO\r\n",
    "    extern volatile uint32_t mako_abort_catch_active;\r\n",
    "    extern volatile uint32_t mako_abort_resume_pc;\r\n",
    "    extern void mako_abort_caught(uint32_t fsr, uint32_t far);\r\n",
    "#endif\r\n",
  ].join(""),
  [
    "#if BOARD_CONFIG_APQ8064_MAKO\r\n",
    "    extern volatile uint32_t mako_abort_catch_active;\r\n",
    "    extern volatile uint32_t mako_abort_resume_pc;\r\n",
    "    extern void mako_abort_caught(uint32_t fsr, uint32_t far);\r\n",
    "    extern void mako_xnu_marker_value(uint32_t tag, uint32_t value);\r\n",
    "    /* Run 85: log raw and masked FSR before port code touches them. */\r\n",
    "    mako_xnu_marker_value(0x65U, arm_ctx->fsr);\r\n",
    "    mako_xnu_marker_value(0x66U, arm_ctx->fsr & 0x0000040FU);\r\n",
    "#endif\r\n",
  ].join("")
);
if (trapNewText === trapOldText) throw new Error("trap unchanged");
const trapWrite = doorWrite(trapPath, trapNewText);
if (!trapWrite.held) throw new Error("trap write refused " + JSON.stringify(trapWrite).slice(0, 300));
const trapBack = doorRead(trapPath, TICKET);

const boardRead = doorRead(boardPath, TICKET);
if (!boardRead.held) throw new Error("board read refused " + JSON.stringify(boardRead).slice(0, 300));
const boardOldDigest = boardRead.digest;
const boardOldText = boardRead.content;
let boardNewText = replaceOnce(
  "board SCTLR marker",
  boardOldText,
  [
    "    page_va = 0xC00F5000U;\r\n",
    "    page_desc = 0x02002016U;\r\n",
    "    page_aborted = 0U;\r\n",
    "    mako_marker_word(0xB9U, (uint32_t)gPhysBase);\r\n",
  ].join(""),
  [
    "    page_va = 0xC00F5000U;\r\n",
    "    page_desc = 0x02002016U;\r\n",
    "    page_aborted = 0U;\r\n",
    "    /* Run 85: dump SCTLR before section mapping and the GCC clock reads. */\r\n",
    "    mako_marker_word(0x67U, mako_read_sctlr());\r\n",
    "    mako_marker_word(0xB9U, (uint32_t)gPhysBase);\r\n",
  ].join("")
);
boardNewText = replaceOnce(
  "board GCC descriptor marker",
  boardNewText,
  [
    "            if ((existing & 0x3U) != 0x2U || (existing & 0xFFF00000U) != (regions[i].phys & 0xFFF00000U)) {\r\n",
    "                panic(\"mako device section map conflict\");\r\n",
    "            }\r\n",
    "        }\r\n",
  ].join(""),
  [
    "            if ((existing & 0x3U) != 0x2U || (existing & 0xFFF00000U) != (regions[i].phys & 0xFFF00000U)) {\r\n",
    "                panic(\"mako device section map conflict\");\r\n",
    "            }\r\n",
    "            /* Run 85: record the exact GCC section descriptor the route writes. */\r\n",
    "            if (regions[i].virt == MAKO_SECTION_GCC_VA) {\r\n",
    "                mako_marker_word(0x68U, desc);\r\n",
    "            }\r\n",
    "        }\r\n",
  ].join("")
);
if (boardNewText === boardOldText) throw new Error("board unchanged");
const boardWrite = doorWrite(boardPath, boardNewText);
if (!boardWrite.held) throw new Error("board write refused " + JSON.stringify(boardWrite).slice(0, 300));
const boardBack = doorRead(boardPath, TICKET);

const result = {
  schema: "mako.run85-edits/1",
  at: new Date().toISOString(),
  ticket: TICKET,
  files: [
    {
      path: "sources/xnu-hd2/xnu/osfmk/arm/trap.c",
      before: { bytes: trapRead.bytes, digest: trapOldDigest, sha256: null },
      after: { bytes: trapBack.bytes, digest: trapBack.digest, blake3: "blake3:" + blake3Hex(Buffer.from(trapBack.content, "utf8")), sha256: null },
      write: { held: trapWrite.held, digest: trapWrite.digest },
    },
    {
      path: "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c",
      before: { bytes: boardRead.bytes, digest: boardOldDigest },
      after: { bytes: boardBack.bytes, digest: boardBack.digest, blake3: "blake3:" + blake3Hex(Buffer.from(boardBack.content, "utf8")) },
      write: { held: boardWrite.held, digest: boardWrite.digest },
    },
  ],
  markers: {
    "0x65": "trap.c sleh_abort top raw arm_ctx->fsr",
    "0x66": "trap.c sleh_abort top arm_ctx->fsr & 0x0000040F",
    "0x67": "pe_apq8064_mako.c mako_section_probe top mako_read_sctlr()",
    "0x68": "pe_apq8064_mako.c mako_map_device_sections desc for MAKO_SECTION_GCC_VA",
  },
};
const wr = doorWrite(ROOT + "/data/run85/edits85.json", JSON.stringify(result, null, 2) + "\n");
console.log(JSON.stringify(result, null, 2));
console.log("record", JSON.stringify({ held: wr.held, digest: wr.digest }));

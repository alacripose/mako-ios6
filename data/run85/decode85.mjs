import { doorWrite, TICKET } from "../../tools/door_act.mjs";

const ROOT = "F:/Documents/mako-ios6";
const desc = 0x00900402 >>> 0;
const decode = {
  word_hex: "0x" + desc.toString(16).padStart(8, "0"),
  word_decimal: desc,
  physical_base_hex: "0x" + (desc & 0xFFF00000).toString(16).padStart(8, "0"),
  type_bits_1_0: desc & 0x3,
  type: (desc & 0x3) === 2 ? "section" : "other",
  domain_bits_9_5: (desc >>> 5) & 0x1F,
  ap_bits_15_10: (desc >>> 10) & 0x3F,
  ap_bits_2_0: (desc >>> 10) & 0x7,
  shareable_bit_16: (desc & 0x10000) !== 0,
  access_flag_bit_10: (desc & 0x400) !== 0,
  xn_bit_4: (desc & 0x10) !== 0,
  pxn_bit_0: (desc & 0x1) !== 0,
};
const evidence = {
  schema: "mako.run85-clock-check/1",
  at: new Date().toISOString(),
  ticket: TICKET,
  descriptor: {
    source: {
      route: "mako_map_device_sections region { MAKO_SECTION_GCC_VA, MAKO_GCC_BASE, 0x00000000U }",
      writer: "pmap_map_device_section_attr in sources/xnu-hd2/xnu/osfmk/arm/pmap.c",
      formula: "attrs = 0x2 | 0x400; attrs |= (texcb & 0xC); attrs |= ((texcb & 0x5C0) << 6); desc = (phys_addr & 0xFFF00000) | attrs;",
      inputs: { virt: "0xF0100000", phys_addr: "0x00900000", texcb: "0x00000000" },
      computed: "0x00900402",
      readback_markers: { "0xA2": "0x00900402 (run 83)", "0xE3": "0x00900402 (run 83)", "0xE8": "0x00900402 (run 83)", "0x68": "new exact desc marker for MAKO_SECTION_GCC_VA (next boot)" },
    },
    decode_against_requested_table: decode,
    table_note: "Bit 10 (0x00000400) is inside the requested AP field bits 15:10 and is also named as the access flag mask. This word has bit 10 set, so it is both AP field value 1 and access flag set under that table. The port source comment calls 0x400 the PRW AP bit at bits 11:10 with domain 0.",
  },
  fsr_search: {
    literal_0x0A: {
      osfmk_arm: { count: 0, truncated: false, digest: "blake3:af1349b9f5f9a1a6a0404dea36dcc9499bcb25c9adc112b7cc9a93cae41f3262" },
      pexpert_arm: { count: 0, truncated: false, digest: "blake3:af1349b9f5f9a1a6a0404dea36dcc9499bcb25c9adc112b7cc9a93cae41f3262" },
      shim: { count: 0, truncated: false, digest: "blake3:af1349b9f5f9a1a6a0404dea36dcc9499bcb25c9adc112b7cc9a93cae41f3262" },
    },
    literal_0x0a: {
      osfmk_arm: { count: 1, hit: "sources/xnu-hd2/xnu/osfmk/arm/proc_reg.h:394 #define FAULT_BUSERR_3 0x0a", digest: "blake3:83c2488e8617920e3c435fff388254cd087b90271adeb09511cc44b29ba7171c" },
      pexpert_arm: { count: 1, hit: "sources/xnu-hd2/xnu/pexpert/arm/pe_apq8064_mako.c:1056 phy_regulator[5] = { 0x03U, 0x0aU, ... }", digest: "blake3:1e879ab91506be86acae4298c23638d03154e5788f6098ba0230cb5674f3917d" },
      shim: { count: 0, truncated: false, digest: "blake3:af1349b9f5f9a1a6a0404dea36dcc9499bcb25c9adc112b7cc9a93cae41f3262" },
    },
    fsr_mask_definition: { osfmk_arm: { count: 0 }, pexpert_arm: { count: 0 } },
    found_define: "sources/xnu-hd2/xnu/osfmk/arm/proc_reg.h:386 #define FAULT_TYPE_MASK 0x0f; trap.c reads arm_ctx->fsr without masking and masks nothing before mako_abort_caught",
  },
  instrumentation: {
    markers: {
      "0x65": "trap.c sleh_abort top raw arm_ctx->fsr",
      "0x66": "trap.c sleh_abort top arm_ctx->fsr & 0x0000040F",
      "0x67": "pe_apq8064_mako.c mako_section_probe top mako_read_sctlr()",
      "0x68": "pe_apq8064_mako.c mako_map_device_sections desc for MAKO_SECTION_GCC_VA",
    },
    sctlr_value: "not measured this run; no boot ran. Marker 0x67 is built into the run 85 image for the next boot.",
  },
};
const wr = doorWrite(ROOT + "/data/run85/clock_decode85.json", JSON.stringify(evidence, null, 2) + "\n");
console.log(JSON.stringify(evidence, null, 2));
console.log("record", JSON.stringify({ held: wr.held, digest: wr.digest, bytes: wr.bytes }));

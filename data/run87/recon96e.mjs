import { doorWrite, drun } from "./door95.mjs";
const T6M = "T-MAKO-0006 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6";
const dir = "/home/alacrity/mako-toolchain/src/xnu-hd2/xnu";
const script = [
  "echo \"=== ENV ===\"",
  "env | sort",
  "echo \"=== ROOT_BASHRC ===\"",
  "grep -nE \"CC|CXX|LD=|STRIP|XCRUN|xcrun|toolchain|export\" /root/.bashrc /root/.profile /etc/profile /etc/bash.bashrc 2>/dev/null | head -40",
  "echo \"=== MAKE_QP_VARS ===\"",
  "make -C " + dir + " TARGET_CONFIGS=\"debug arm apq8064_mako\" DEFAULT_TARGET=build -qp 2>/dev/null | grep -E \"^(CC|CXX|KCC|KC\\+\\+|LD|STRIP|NM|AR|RANLIB|LIPO|OTOOL|LIBTOOL|MIG|MIGCC|UNIFDEF|HOST_CC|HOST_FLEX|HOST_BISON|HOST_GM4|XCRUN|CAT|SDKROOT)[[:space:]]*[:?+]?=\" | head -60",
  "echo \"=== MAKE_QP_ORIGIN ===\"",
  "make -C " + dir + " TARGET_CONFIGS=\"debug arm apq8064_mako\" DEFAULT_TARGET=build -qp 2>/dev/null | grep -A4 -E \"^origin CC$|^origin KCC$|^origin STRIP$|^origin LD$|^origin XCRUN$\" | head -60",
  "echo \"=== MAKE_QP_VARS_FULL ===\"",
  "make -C " + dir + " TARGET_CONFIGS=\"debug arm apq8064_mako\" DEFAULT_TARGET=build -qp 2>/dev/null | grep -B1 -A3 -E \"^CC[[:space:]]*:?=\" | head -40",
  "echo \"=== MAKE_DATABASE_VARS ===\"",
  "make -C " + dir + " TARGET_CONFIGS=\"debug arm apq8064_mako\" DEFAULT_TARGET=build -p -f /dev/null 2>/dev/null | head -5",
  "echo \"=== WHICH_C ===\"",
  "command -v c; command -v S; command -v nostdlib; ls -la /usr/bin/c /usr/bin/S 2>&1",
  "echo \"=== TOOLCHAIN_ENVSH ===\"",
  "ls /home/alacrity/mako-toolchain/*.sh /home/alacrity/mako-toolchain/mako-ios6/tools /home/alacrity/mako-toolchain/mako-ios6/shim 2>&1 | head -40"
].join("; ");
const r = drun("/bin/bash", ["-c", script], T6M);
const combined = "=== STDOUT ===\n" + (r.stdout || "") + "\n=== STDERR ===\n" + (r.stderr || "") + "\n";
const w = doorWrite("F:/Documents/mako-ios6/data/run87/recon96e.log", combined, "utf8", T6M);
console.log(JSON.stringify({ held: r.held, refusal: r.refusal || null, exit: r.exit, log: { held: w.held, bytes: w.bytes, digest: w.digest, refusal: w.refusal || null, detail: w.detail || null }, stderr: (r.stderr || "").slice(0, 800) }, null, 2));
process.exit(0);

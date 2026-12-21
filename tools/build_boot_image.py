#!/usr/bin/env python3
import argparse, hashlib, json, os, struct, subprocess

LINK_BASE = 0x80001000
BOOT_VIRT_BASE = 0x80000000
LOAD_BASE = 0x80300000
KERNEL_OFFSET = 0x1000
PAGE = 2048
CMDLINE = "console=ttyHSL0,115200,n8 androidboot.hardware=mako lpj=67677 user_debug=31 vmalloc=340M buildvariant=userdebug debug=0x14e msgbuf=1048576 keepsyms=1 amfi_get_out_of_my_way=1 cs_enforcement_disable=1"  # T-MAKO-0002: appended args from epf78tv/retrora1n tools/device.py:43 (GPL-2.0, credit); parse sites osfmk/arm/model_dep.c:436,287 and bsd/kern/bsd_init.c:1187
TAGS_ADDR = 0x80200100
RAMDISK_ADDR = 0x81800000
SECOND_ADDR = 0x81100000

def align_up(v, a):
    return (v + a - 1) // a * a

def parse_macho(path):
    d = open(path, "rb").read()
    magic, cputype, cpusubtype, filetype, ncmds, sizeofcmds, flags = struct.unpack_from("<7I", d, 0)
    if magic != 0xfeedface:
        raise SystemExit("not 32-bit LE Mach-O: 0x%08x" % magic)
    off = 28
    segs = []
    symtab = None
    for _ in range(ncmds):
        cmd, cmdsize = struct.unpack_from("<II", d, off)
        if cmd == 1:
            name = d[off + 8:off + 24].split(b"\x00", 1)[0].decode("ascii", "replace")
            vmaddr, vmsize, fileoff, filesize = struct.unpack_from("<IIII", d, off + 24)
            segs.append({"name": name, "vmaddr": vmaddr, "vmsize": vmsize, "fileoff": fileoff, "filesize": filesize})
        elif cmd == 2:
            symtab = struct.unpack_from("<IIII", d, off + 8)
        off += cmdsize
    if symtab is None:
        raise SystemExit("no LC_SYMTAB")
    symoff, nsyms, stroff, strsize = symtab
    entry = None
    for i in range(nsyms):
        n_strx, n_type, n_sect, n_desc, n_value = struct.unpack_from("<IBBHI", d, symoff + i * 12)
        end = d.find(b"\x00", stroff + n_strx)
        name = d[stroff + n_strx:end].decode("ascii", "replace")
        if name == "__start":
            entry = n_value
            break
    if entry is None:
        raise SystemExit("no __start")
    return d, segs, entry
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--kernel", required=True)
    ap.add_argument("--asm", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    d, segs, entry = parse_macho(args.kernel)
    base = min(s["vmaddr"] for s in segs if s["vmsize"] > 0)
    end = max(s["vmaddr"] + s["vmsize"] for s in segs if s["vmsize"] > 0)
    if base != LINK_BASE:
        raise SystemExit("base 0x%08x" % base)
    image_size = end - base
    kernel_phys = LOAD_BASE + KERNEL_OFFSET
    phys_base = kernel_phys - (LINK_BASE - BOOT_VIRT_BASE)
    if (phys_base & 0xFFFFF) or (BOOT_VIRT_BASE & 0xFFFFF):
        raise SystemExit("physBase and virtBase are not 1MB aligned")
    if phys_base < 0x80200000 or kernel_phys < 0x80200000:
        raise SystemExit("kernel below first RAM bank")
    entry_phys = kernel_phys + (entry - base)
    bootargs_phys = align_up(kernel_phys + image_size, 0x1000)
    top_phys = align_up(bootargs_phys + 0x1000, 0x4000)
    mem_size = 0x08000000
    if phys_base + mem_size > 0x88800000:
        raise SystemExit("memSize outside first RAM bank")
    if not (kernel_phys <= entry_phys < kernel_phys + image_size):
        raise SystemExit("entry outside image")
    if not (bootargs_phys <= bootargs_phys + 0x1000 <= top_phys < phys_base + mem_size):
        raise SystemExit("bootargs outside memory")
    flat = bytearray(image_size)
    for s in segs:
        if s["filesize"]:
            pos = s["vmaddr"] - base
            if pos < 0 or pos + s["filesize"] > image_size:
                raise SystemExit("segment outside: " + s["name"])
            flat[pos:pos + s["filesize"]] = d[s["fileoff"]:s["fileoff"] + s["filesize"]]
    workdir = os.path.dirname(os.path.abspath(args.out))
    os.makedirs(workdir, exist_ok=True)
    obj = os.path.join(workdir, "mako_boot.o")
    elf = os.path.join(workdir, "mako_boot.elf")
    tbin = os.path.join(workdir, "mako_boot.bin")
    subprocess.run(["arm-linux-gnueabihf-as", "--defsym", "ENTRY_PHYS=0x%08x" % entry_phys, "--defsym", "BOOTARGS_PHYS=0x%08x" % bootargs_phys, "-o", obj, args.asm], check=True)
    subprocess.run(["arm-linux-gnueabihf-ld", "-Ttext=0x0", "-e", "_start", "-o", elf, obj], check=True)
    subprocess.run(["arm-linux-gnueabihf-objcopy", "-O", "binary", "-j", ".text", elf, tbin], check=True)
    tramp = open(tbin, "rb").read()
    if len(tramp) > KERNEL_OFFSET:
        raise SystemExit("trampoline too large")
    ba = bytearray(0x1000)
    struct.pack_into("<H", ba, 0, 1)
    struct.pack_into("<H", ba, 2, 2)
    struct.pack_into("<I", ba, 4, BOOT_VIRT_BASE)
    struct.pack_into("<I", ba, 8, phys_base)
    struct.pack_into("<I", ba, 12, mem_size)
    struct.pack_into("<I", ba, 16, top_phys)
    struct.pack_into("<I", ba, 44, 0)
    struct.pack_into("<I", ba, 48, 0)
    struct.pack_into("<I", ba, 52, 0)
    cmd = CMDLINE.encode("ascii")
    ba[56:56 + len(cmd)] = cmd
    ba_off = bootargs_phys - LOAD_BASE
    total = ba_off + 0x1000
    blob = bytearray(total)
    blob[0:len(tramp)] = tramp
    blob[KERNEL_OFFSET:KERNEL_OFFSET + image_size] = flat
    blob[ba_off:ba_off + 0x1000] = ba
    hdr = bytearray(PAGE)
    hdr[0:8] = b"ANDROID!"
    struct.pack_into("<I", hdr, 8, len(blob))
    struct.pack_into("<I", hdr, 12, LOAD_BASE)
    struct.pack_into("<I", hdr, 16, 0)
    struct.pack_into("<I", hdr, 20, RAMDISK_ADDR)
    struct.pack_into("<I", hdr, 24, 0)
    struct.pack_into("<I", hdr, 28, SECOND_ADDR)
    struct.pack_into("<I", hdr, 32, TAGS_ADDR)
    struct.pack_into("<I", hdr, 36, PAGE)
    hdr[48:56] = b"mako-xnu"
    hdr[64:64 + len(cmd)] = cmd
    pad = (-len(blob)) % PAGE
    img = bytes(hdr) + bytes(blob) + b"\x00" * pad
    open(args.out, "wb").write(img)
    out = {"schema": "mako.boot-image/1", "kernel": os.path.abspath(args.kernel), "kernel_bytes": len(d), "kernel_sha256": hashlib.sha256(d).hexdigest(), "segments": segs, "base": "0x%08x" % base, "end": "0x%08x" % end, "flat_image_bytes": image_size, "link_base": "0x%08x" % LINK_BASE, "boot_virt_base": "0x%08x" % BOOT_VIRT_BASE, "boot_phys_base": "0x%08x" % phys_base, "load_base": "0x%08x" % LOAD_BASE, "kernel_offset": "0x%08x" % KERNEL_OFFSET, "kernel_phys": "0x%08x" % kernel_phys, "entry_va": "0x%08x" % entry, "entry_phys": "0x%08x" % entry_phys, "bootargs_phys": "0x%08x" % bootargs_phys, "bootargs_virt_after_mmu": "0x%08x" % (BOOT_VIRT_BASE + bootargs_phys - phys_base), "top_of_kernel_data_phys": "0x%08x" % top_phys, "mem_size": "0x%08x" % mem_size, "trampoline_bytes": len(tramp), "trampoline_sha256": hashlib.sha256(tramp).hexdigest(), "header": {"magic": "ANDROID!", "kernel_size": len(blob), "kernel_addr": "0x%08x" % LOAD_BASE, "ramdisk_size": 0, "ramdisk_addr": "0x%08x" % RAMDISK_ADDR, "second_size": 0, "second_addr": "0x%08x" % SECOND_ADDR, "tags_addr": "0x%08x" % TAGS_ADDR, "page_size": PAGE, "cmdline": CMDLINE}, "image": {"path": os.path.abspath(args.out), "bytes": len(img), "sha256": hashlib.sha256(img).hexdigest()}}
    print(json.dumps(out, indent=2))
if __name__ == "__main__":
    main()


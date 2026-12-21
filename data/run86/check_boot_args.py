import json, struct, hashlib
IMG = "/mnt/f/Documents/mako-ios6/build/mako-boot-test.img"
src = json.load(open("/mnt/f/Documents/mako-ios6/data/run86/boot86-build.json"))
build = json.loads(src["build"]["stdout"])
data = open(IMG, "rb").read()
out = {"image": IMG, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
out["header_magic"] = data[:8].decode("ascii")
ksize, kaddr, rsize, raddr, ssize, saddr, taddr, page = struct.unpack_from("<8I", data, 8)
out["header"] = {"kernel_size": ksize, "kernel_addr": hex(kaddr), "ramdisk_size": rsize, "second_size": ssize, "tags_addr": hex(taddr), "page_size": page}
hdr_cmd = data[64:64 + 512].split(b"\x00", 1)[0].decode("ascii")
out["header_cmdline"] = hdr_cmd
out["header_cmdline_bytes"] = len(hdr_cmd)
load_base = int(build["load_base"], 16)
bootargs_phys = int(build["bootargs_phys"], 16)
ba_off = page + (bootargs_phys - load_base)
out["bootargs_phys"] = hex(bootargs_phys)
out["bootargs_file_offset"] = hex(ba_off)
ver, pad = struct.unpack_from("<HH", data, ba_off)
virt, phys, memsize, topmem = struct.unpack_from("<4I", data, ba_off + 4)
out["boot_args"] = {"version": ver, "pad": pad, "virtBase": hex(virt), "physBase": hex(phys), "memSize": hex(memsize), "topOfKernelData": hex(topmem)}
ba_cmd = data[ba_off + 56:ba_off + 0x1000].split(b"\x00", 1)[0].decode("ascii")
out["boot_args_cmdline"] = ba_cmd
out["boot_args_cmdline_bytes"] = len(ba_cmd)
out["match_header"] = (hdr_cmd == ba_cmd)
out["match_build_receipt"] = (ba_cmd == build["header"]["cmdline"])
out["args"] = ba_cmd.split(" ")
print(json.dumps(out, indent=2))

import zipfile, json, struct
IPSW = "/mnt/f/Documents/mako-ios6/images/iPhone4,1_6.1.3_10B329_Restore.ipsw"
with zipfile.ZipFile(IPSW) as z:
    data = z.read("kernelcache.release.n94")
out = {"bytes": len(data)}
out["first64"] = data[:64].hex()
off = 0x14
tags = []
while off + 8 <= len(data):
    tag = data[off:off+4].decode("latin1")
    ln = struct.unpack_from("<I", data, off+4)[0]
    tags.append((hex(off), tag, ln, data[off+8:off+24].hex()))
    if ln == 0 or off + 8 + ln > len(data): break
    off = off + 8 + ln
out["tags"] = tags
out["end_off"] = hex(off)
out["at_end_hex"] = data[off:off+64].hex()
out["nested_3gmI"] = data.find(b"3gmI", 16)
out["kw"] = data.find(b"kernel")
print(json.dumps(out, indent=2))

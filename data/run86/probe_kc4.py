import zipfile, json, struct, zlib, gzip, bz2, lzma
IPSW = "/mnt/f/Documents/mako-ios6/images/iPhone4,1_6.1.3_10B329_Restore.ipsw"
with zipfile.ZipFile(IPSW) as z:
    data = z.read("kernelcache.release.n94")
out = {}
off = 0x14
tags = []
while off + 8 <= len(data):
    tag = data[off:off+4][::-1].decode("latin1")
    ln = struct.unpack_from("<I", data, off+4)[0]
    tags.append([hex(off), tag, ln])
    if ln < 8 or off + ln > len(data): break
    off = off + ln
out["tags"] = tags
payload_off = 0x34 + 8
payload = data[payload_off:0x34 + struct.unpack_from("<I", data, 0x38)[0]]
out["payload_len"] = len(payload)
out["u32_0"] = struct.unpack_from("<I", payload, 0)[0]
blob = payload[4:]
res = {}
for name, fn in [("zlib", zlib.decompress), ("gzip", gzip.decompress), ("bz2", bz2.decompress), ("lzma", lzma.decompress)]:
    try:
        d = fn(blob)
        res[name] = {"ok": True, "len": len(d), "head": d[:16].hex()}
    except Exception as e:
        res[name] = str(e)[:80]
out["decompress"] = res
try:
    dc = zlib.decompressobj()
    d = dc.decompress(blob)
    out["zlib_obj"] = {"len": len(d), "head": d[:16].hex()}
except Exception as e:
    out["zlib_obj"] = str(e)[:80]
left = (data[0x34 + struct.unpack_from("<I", data, 0x38)[0]:])[:64]
out["after_data_hex"] = left.hex()
out["after_data_ascii"] = "".join(chr(b) if 32 <= b < 127 else "." for b in left)
print(json.dumps(out, indent=2))

import zipfile, json, struct
IPSW = "/mnt/f/Documents/mako-ios6/images/iPhone4,1_6.1.3_10B329_Restore.ipsw"
with zipfile.ZipFile(IPSW) as z:
    data = z.read("kernelcache.release.n94")
out = {"bytes": len(data)}
off = 16
tags = []
while off + 8 <= len(data):
    tag = data[off:off+4].decode("latin1")
    ln = struct.unpack_from("<I", data, off+4)[0]
    tags.append((hex(off), tag, ln, data[off+8:off+8+32].hex()))
    if ln < 8 or off + ln > len(data): break
    off += ln
out["tags"] = tags
out["nested_3gmI"] = data.find(b"3gmI", 16)
out["complzss"] = data.find(b"complzss")
for pos, tag, ln, head in tags:
    if tag == "ATAD":
        payload_off = int(pos,16) + 8
        payload = data[payload_off:payload_off+ln-8]
        out["payload_bytes"] = len(payload)
        out["payload_head_hex"] = payload[:64].hex()
        out["payload_head_ascii"] = "".join(chr(b) if 32 <= b < 127 else "." for b in payload[:64])
print(json.dumps(out, indent=2))

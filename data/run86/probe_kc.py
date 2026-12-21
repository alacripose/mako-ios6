import zipfile, json
IPSW = "/mnt/f/Documents/mako-ios6/images/iPhone4,1_6.1.3_10B329_Restore.ipsw"
NAME = "kernelcache.release.n94"
with zipfile.ZipFile(IPSW) as z:
    info = z.getinfo(NAME)
    data = z.read(NAME)
out = {"name": NAME, "bytes": len(data), "head_hex": data[:80].hex(), "head_ascii": "".join(chr(b) if 32 <= b < 127 else "." for b in data[:80])}
out["complzss_at"] = data.find(b"complzss")
out["lzss_at"] = data.find(b"lzss")
out["macho_le"] = data.find(b"\xce\xfa\xed\xfe")
out["macho_be"] = data.find(b"\xfe\xed\xfa\xce")
out["img3_magic"] = data[:4].hex()
print(json.dumps(out, indent=2))

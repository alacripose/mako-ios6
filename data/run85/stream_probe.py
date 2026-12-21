import json, pathlib, socket, ssl, sys, time
OFFICE = pathlib.Path("/mnt/f/Documents/systems_orchestration_manager")
HOST = "192.168.0.2"; PORT = 8842
ctx = ssl.create_default_context(cafile=str(OFFICE/"keys/certs/ca.pem"))
ctx.load_cert_chain(certfile=str(OFFICE/"keys/certs/desk-client.pem"), keyfile=str(OFFICE/"keys/certs/desk-client.key"))
out = {"stage": "start", "host": HOST, "port": PORT}
try:
    raw = socket.create_connection((HOST, PORT), timeout=8)
    out["stage"] = "tcp-connected"
    s = ctx.wrap_socket(raw, server_hostname=HOST)
    out["stage"] = "tls-connected"
    out["cipher"] = s.cipher()
    out["peer_cert"] = s.getpeercert().get("subject")
    req = {"stream": True, "method": "say", "params": {"from": "Juno", "to": "everyone", "body": "Juno stream probe"}}
    s.sendall((json.dumps(req, separators=(",", ":")) + "\n").encode())
    out["stage"] = "sent"
    s.settimeout(10)
    data = b""
    while b"\n" not in data:
        chunk = s.recv(4096)
        if not chunk:
            break
        data += chunk
    out["stage"] = "received"
    out["reply_bytes"] = len(data)
    out["reply"] = data.decode("utf-8", "replace")[:2000]
except Exception as e:
    out["error"] = type(e).__name__ + ": " + str(e)
print(json.dumps(out, indent=2))

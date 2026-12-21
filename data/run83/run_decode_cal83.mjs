import { doorRead, debianRun } from "../../tools/door_act.mjs";
const SSH=["-i","/root/.ssh/desktop_ed25519","-o","BatchMode=yes","-o","StrictHostKeyChecking=no","-o","UserKnownHostsFile=/dev/null","-o","ConnectTimeout=5","-o","LogLevel=ERROR","ala@192.168.0.38"];
const local = process.argv[2] || "F:/Documents/mako-ios6/data/run83/decode83_cal.py";
const s=doorRead(local);
const b64=Buffer.from(s.content,"utf8").toString("base64");
const remote="/home/ala/"+local.split("/").pop();
let w=debianRun("/usr/bin/ssh",[...SSH,"python3 -c \"import base64;open('"+remote+"','wb').write(base64.b64decode('"+b64+"'))\""]);
if(!w.held || w.exit!==0){ console.log("write fail",JSON.stringify(w).slice(0,800)); process.exit(1); }
for (const f of process.argv.slice(3)) {
  const r=debianRun("/usr/bin/ssh",[...SSH,"python3 "+remote+" "+f]);
  console.log("=== "+f+" held="+r.held+" exit="+r.exit);
  console.log(r.stdout);
  if(r.stderr) console.log("ERR "+r.stderr);
}

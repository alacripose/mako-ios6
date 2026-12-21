import { doorRead, debianRun } from "../../tools/door_act.mjs";
const ROOT="F:/Documents/mako-ios6";
const SSH=["-i","/root/.ssh/desktop_ed25519","-o","BatchMode=yes","-o","StrictHostKeyChecking=no","-o","UserKnownHostsFile=/dev/null","-o","ConnectTimeout=5","-o","LogLevel=ERROR","ala@192.168.0.38"];
const s=doorRead(ROOT+"/data/run83/calibrate83.py");
const b64=Buffer.from(s.content,"utf8").toString("base64");
const frame=process.argv[2]||"/home/ala/run83-t45.933.jpg";
const cmd="python3 -c \"import base64;open('/home/ala/calibrate83.py','wb').write(base64.b64decode('"+b64+"'))\" && python3 /home/ala/calibrate83.py "+frame;
const r=debianRun("/usr/bin/ssh",[...SSH,cmd]);
console.log(r.held, r.exit, r.stdout, r.stderr);

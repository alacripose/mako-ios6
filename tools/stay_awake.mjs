import { debianRun, doorWrite } from "./door_act.mjs";
import { blake3Hex } from "./b3.mjs";

const SSH = ["-E","/dev/stdout","-i","/root/.ssh/desktop_ed25519","-o","BatchMode=yes","-o","StrictHostKeyChecking=no","-o","UserKnownHostsFile=/dev/null","-o","ConnectTimeout=5","-o","LogLevel=ERROR","ala@192.168.0.38"];
const NL = String.fromCharCode(10);
const CONN_UUID = "fb844c38-8267-4498-876c-45fed5190d1b";
const steps = [];

function run(cmd) { return debianRun("/usr/bin/ssh", [...SSH, cmd]); }
function b64(text) { return Buffer.from(text, "utf8").toString("base64"); }
function step(name, cmd, extra) {
  const r = run(cmd);
  const row = { name, cmd, held: r.held, refusal: r.refusal || null, exit: r.exit, stdout: r.stdout || "", stderr: r.stderr || "" };
  if (extra) Object.assign(row, extra);
  steps.push(row);
  console.log(JSON.stringify({ name, held: row.held, exit: row.exit, stdout: row.stdout.slice(0, 2000) }));
  return r;
}

step("before-host", "hostname; uptime; date -Is");
step("before-targets", "systemctl is-enabled sleep.target suspend.target hibernate.target hybrid-sleep.target 2>&1");
step("before-logind", "busctl get-property org.freedesktop.login1 /org/freedesktop/login1 org.freedesktop.login1.Manager IdleAction 2>&1; busctl get-property org.freedesktop.login1 /org/freedesktop/login1 org.freedesktop.login1.Manager HandleLidSwitch 2>&1; busctl get-property org.freedesktop.login1 /org/freedesktop/login1 org.freedesktop.login1.Manager HandleLidSwitchExternalPower 2>&1");
step("before-lxqt", "cat /home/ala/.config/lxqt/lxqt-powermanagement.conf 2>&1");
step("before-procs", "pgrep -a -u ala -x lxqt-powermanag 2>&1; pgrep -a -u ala -x xscreensaver 2>&1");
step("before-xset", "DISPLAY=:0 XAUTHORITY=/home/ala/.Xauthority xset q 2>&1");
step("before-wifi", "nmcli -t -f 802-11-wireless.powersave connection show " + CONN_UUID + " 2>&1");

const lxqtConf = [
  "[General]",
  "__userfile__=true",
  "backlightIdleness=0",
  "backlightIdlenessOnBatteryDischarging=true",
  "disableIdlenessWhenFullscreen=false",
  "enableBatteryWatcher=true",
  "enableExtMonLidClosedActions=false",
  "enableIdlenessBacklightWatcher=false",
  "enableIdlenessWatcher=false",
  "enableLidWatcher=true",
  "iconType=1",
  "idlenessACAction=-1",
  "idlenessBatteryAction=-1",
  "idlenessAction=-1",
  "lidClosedAcAction=-1",
  "lidClosedAction=-1",
  "lidClosedExtMonAcAction=-1",
  "lidClosedExtMonAction=-1",
  "powerLowAction=-1",
  "powerLowLevel=5",
  "powerLowWarning=30",
  "runCheckLevel=1",
  "showIcon=true",
  "useThemeIcons=true"
].join(NL) + NL;
step("write-lxqt", "printf %s " + b64(lxqtConf) + " | base64 -d > /home/ala/.config/lxqt/lxqt-powermanagement.conf", { file: "/home/ala/.config/lxqt/lxqt-powermanagement.conf", bytes: Buffer.byteLength(lxqtConf), blake3: blake3Hex(Buffer.from(lxqtConf, "utf8")) });

step("mkdir-autostart", "mkdir -p /home/ala/.config/autostart");
const xsOverride = [
  "[Desktop Entry]",
  "Type=Application",
  "Name=XScreenSaver",
  "Exec=xscreensaver -no-splash",
  "Hidden=true"
].join(NL) + NL;
step("write-xs-override", "printf %s " + b64(xsOverride) + " | base64 -d > /home/ala/.config/autostart/lxqt-xscreensaver-autostart.desktop", { file: "/home/ala/.config/autostart/lxqt-xscreensaver-autostart.desktop", bytes: Buffer.byteLength(xsOverride), blake3: blake3Hex(Buffer.from(xsOverride, "utf8")) });
const x11Auto = [
  "[Desktop Entry]",
  "Type=Application",
  "Name=Stay Awake X11",
  "Exec=env DISPLAY=:0 XAUTHORITY=/home/ala/.Xauthority xset s off s noblank -dpms",
  "OnlyShowIn=LXQt;"
].join(NL) + NL;
step("write-x11-autostart", "printf %s " + b64(x11Auto) + " | base64 -d > /home/ala/.config/autostart/stay-awake-x11.desktop", { file: "/home/ala/.config/autostart/stay-awake-x11.desktop", bytes: Buffer.byteLength(x11Auto), blake3: blake3Hex(Buffer.from(x11Auto, "utf8")) });

step("xset-now", "DISPLAY=:0 XAUTHORITY=/home/ala/.Xauthority xset s off s noblank -dpms 2>&1");
step("xscreensaver-exit", "DISPLAY=:0 XAUTHORITY=/home/ala/.Xauthority xscreensaver-command -exit 2>&1");
step("xscreensaver-stop", "pkill -u ala -x xscreensaver 2>&1; sleep 1; pgrep -a -u ala -x xscreensaver 2>&1");

step("lxqt-restart", "pkill -u ala -x lxqt-powermanag 2>&1; sleep 1; nohup env HOME=/home/ala USER=ala LOGNAME=ala DISPLAY=:0 XAUTHORITY=/home/ala/.Xauthority XDG_RUNTIME_DIR=/run/user/1000 DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/1000/bus /usr/bin/lxqt-powermanagement >/dev/null 2>&1 < /dev/null & echo restart-requested");
step("lxqt-after-restart", "sleep 1; pgrep -a -u ala -x lxqt-powermanag 2>&1");

step("wifi-powersave-set", "nmcli connection modify " + CONN_UUID + " 802-11-wireless.powersave 2 2>&1");
step("wifi-powersave-read", "nmcli -t -f 802-11-wireless.powersave connection show " + CONN_UUID + " 2>&1");


step("after-targets", "systemctl is-enabled sleep.target suspend.target hibernate.target hybrid-sleep.target 2>&1");
step("after-logind", "busctl get-property org.freedesktop.login1 /org/freedesktop/login1 org.freedesktop.login1.Manager IdleAction 2>&1; busctl get-property org.freedesktop.login1 /org/freedesktop/login1 org.freedesktop.login1.Manager HandleLidSwitch 2>&1; busctl get-property org.freedesktop.login1 /org/freedesktop/login1 org.freedesktop.login1.Manager HandleLidSwitchExternalPower 2>&1");
step("after-lxqt", "cat /home/ala/.config/lxqt/lxqt-powermanagement.conf 2>&1");
step("after-xset", "DISPLAY=:0 XAUTHORITY=/home/ala/.Xauthority xset q 2>&1");
step("after-procs", "pgrep -a -u ala -x lxqt-powermanag 2>&1; pgrep -a -u ala -x xscreensaver 2>&1");
step("after-inhibit", "systemd-inhibit --list --no-pager 2>&1");
step("after-wifi", "nmcli -t -f 802-11-wireless.powersave connection show " + CONN_UUID + " 2>&1");

const receipt = {
  schema: "mako.debian-fleex-stay-awake/1",
  at: new Date().toISOString(),
  host: "debian-fleex",
  address: "192.168.0.38",
  login: "ala",
  route: "door debian-run -> /usr/bin/ssh ala@192.168.0.38",
  files_set: [
    "/home/ala/.config/lxqt/lxqt-powermanagement.conf",
    "/home/ala/.config/autostart/lxqt-xscreensaver-autostart.desktop",
    "/home/ala/.config/autostart/stay-awake-x11.desktop",
  ],
  settings: {
    lxqt_idleness_watcher: false,
    lxqt_idleness_backlight_watcher: false,
    lxqt_lid_watcher: true,
    lxqt_idleness_ac_action: -1,
    lxqt_lid_closed_ac_action: -1,
    lxqt_lid_closed_action: -1,
    xscreensaver_autostart_hidden: true,
    x11_blanking: "xset s off s noblank -dpms",
    wifi_powersave_profile: "2 (nmcli reads disable)",
  },
  root_setup: {
    receipt: "artifacts/receipts/debian-fleex-stay-awake-root.json",
    note: "Root settings were applied separately; this tool records user-level settings and readback."
  },
  steps
};
const text = JSON.stringify(receipt, null, 2) + NL;
const w = doorWrite("F:/Documents/mako-ios6/artifacts/receipts/debian-fleex-stay-awake.json", text);
console.log(JSON.stringify({ receipt: { held: w.held, refusal: w.refusal, bytes: w.bytes, digest: w.digest } }));

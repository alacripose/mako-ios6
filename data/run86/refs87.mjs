import { door, TICKET } from "./door.mjs";
const r = door(["run", "--ticket", TICKET, "--program", "git.exe", "--", "-C", "F:/Documents/mako-ios6", "ls-remote", "--heads", "origin"]);
console.log("ls-remote", (r.stdout || "").slice(0, 800), r.stderr || r.refusal || "");
const b = door(["run", "--ticket", TICKET, "--program", "git.exe", "--", "-C", "F:/Documents/mako-ios6", "branch", "-a", "-v"]);
console.log("branches", (b.stdout || "").slice(0, 800));
const s = door(["run", "--ticket", TICKET, "--program", "git.exe", "--", "-C", "F:/Documents/mako-ios6", "remote", "show", "origin"]);
console.log("remote", (s.stdout || "").slice(0, 600));

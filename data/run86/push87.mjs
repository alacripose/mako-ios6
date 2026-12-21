import { door, TICKET } from "./door.mjs";
const args = ["push", "--branch", "feat/T-MAKO-0001-mako-board", "--ticket", TICKET, "--path", "F:/Documents/mako-ios6"];
let r = null;
for (let i = 0; i < 40; i++) { r = door(args); if (!r.refusal || !/^drift-/.test(r.refusal)) break; await new Promise((res) => setTimeout(res, 4000)); }
console.log(JSON.stringify(r, null, 2).slice(0, 1800));

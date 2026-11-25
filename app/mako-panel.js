// The workbench window's panel: stages, refusals and the device line.
//
// The panel reads one receipt from its own origin. It never runs adb: the workbench tool owns the
// refusal codes, and a page that measures the device would be a second authority beside it.
const STATUS = "/api/mako/status.json";
const MEASURE = "/api/mako/measure";

const panel = {
  last: { stages: [], device: {}, workbench: "" },
  timer: 0,
  base: "",

  close() {
    if (this.timer) window.clearInterval(this.timer);
    this.timer = 0;
  },

  async fetchJson(path) {
    const reply = await fetch(path, { cache: "no-store" });
    return reply.ok ? reply.json() : null;
  },

  async load() {
    const report = await this.fetchJson(STATUS);
    if (report) {
      this.last = {
        stages: report.stages || [],
        device: report.device_status || {},
        workbench: report.workbench || "",
        at: report.at || "",
        next: report.next || "",
      };
    }
    this.paint();
    return this.last;
  },

  paint() {
    const table = document.querySelector("#mako-table");
    if (!table) return;
    const stages = this.last.stages || [];
    const state = document.querySelector("#mako-state");
    if (state) {
      const passed = stages.filter((row) => row.state === "passed").length;
      state.textContent = !stages.length ? "reading" : `${passed} of ${stages.length} measured`;
    }
    const deviceNode = document.querySelector("#mako-device");
    if (deviceNode) {
      const device = this.last.device || {};
      const refusal = device.refusal && device.refusal.code;
      const facts = device.facts || {};
      deviceNode.textContent = device.device
        ? `${device.device.serial} · ${device.device.model || device.device.codename} · Android ${facts["ro.build.version.release"] || "?"}`
        : (refusal || "device —");
      deviceNode.dataset.refused = String(Boolean(refusal));
    }
    table.textContent = "";
    if (!stages.length) {
      const row = document.createElement("div");
      row.className = "mako-row";
      const spin = document.createElement("span");
      spin.className = "mako-spinner";
      const label = document.createElement("span");
      label.textContent = "reading the workbench…";
      row.append(spin, label);
      table.append(row);
      return;
    }
    for (const stage of stages) {
      const line = document.createElement("div");
      line.className = "mako-row";
      line.id = `mako-${stage.stage}`;
      line.dataset.state = stage.state;
      const name = document.createElement("span");
      name.className = "mako-stage";
      name.textContent = stage.stage;
      const chip = document.createElement("span");
      chip.className = "mako-chip";
      chip.textContent = stage.state;
      const code = document.createElement("span");
      code.textContent = stage.code || "";
      const detail = document.createElement("span");
      detail.textContent = stage.detail || "";
      const evidence = document.createElement("span");
      evidence.textContent = (stage.evidence || []).join(", ") || "—";
      line.append(name, chip, code, detail, evidence);
      table.append(line);
    }
  },

  async measure() {
    const state = document.querySelector("#mako-state");
    if (state) state.textContent = "measuring";
    const spin = document.querySelector("#mako-spinner");
    if (spin) spin.hidden = false;
    try {
      await fetch(MEASURE, { method: "POST", cache: "no-store" });
    } catch (error) {
      // The workbench names its own refusals; the page does not invent a code for a failed read.
    }
    if (spin) spin.hidden = true;
    await this.load();
  },

  async boot() {
    this.base = document.documentElement.dataset.packageApp || "";
    document.body.dataset.windowMode = "mako";
    document.documentElement.dataset.packageApp = "mako";
    const node = document.querySelector("#mako-panel");
    if (node) node.hidden = false;
    await this.load();
    const measure = document.querySelector("#mako-measure");
    if (measure && !measure.dataset.wired) {
      measure.dataset.wired = "1";
      measure.addEventListener("click", () => this.measure());
    }
    this.timer = window.setInterval(() => {
      if (document.body.dataset.windowMode === "mako") this.load();
    }, 2500);
  },

  state() {
    const stages = this.last.stages || [];
    return JSON.stringify({
      window: document.body.dataset.windowMode || "",
      package: document.documentElement.dataset.packageApp || "",
      base: this.base || "",
      stages: stages.length,
      passed: stages.filter((row) => row.state === "passed").length,
      refused: stages.filter((row) => row.state === "refused")
        .map((row) => `${row.stage}:${row.code}`),
      next: this.last.next || "",
      workbench: Boolean(this.last.workbench),
    });
  },
};

window.__popitMako = panel;

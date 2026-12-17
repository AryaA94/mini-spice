// One small animated drawing per project, from that project's own subject. Static markup written here, never user data.
(() => {
  // a small animated drawing that fits each project's subject (static markup written here, never user data)
  const W = (d, extra = "") => '<path class="m-line ' + extra + '" d="' + d + '"/>';
  const sq = (y, n = 6) => { let d = "M0 " + y; for (let i = 0; i < n; i++) d += " h10 v-14 h10 v14"; return d; };
  const MOTIFS = {
    "mini-spice": '<svg viewBox="0 0 200 100">' + W("M10 88 C 60 86, 70 20, 190 14", 'draw') + '<path d="M10 90H190M10 10V90" class="m-axis"/></svg>',
    "cnc-tool-wear": '<svg viewBox="0 0 200 100"><g class="grow"><path class="m-line" d="M0 50 q8-34 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0"/></g><path d="M0 50H200" class="m-axis"/></svg>',
    "gcode-sim": '<svg viewBox="0 0 200 100"><path class="m-line draw slow" d="M20 20H140V80H20Z M110 50a18 18 0 1 0 36 0a18 18 0 1 0-36 0"/><circle class="m-dot tool" r="4"/></svg>',
    "led-matrix": '<svg viewBox="0 0 100 100">' + [0, 1, 2].map((r) => [0, 1, 2].map((c) => '<circle class="m-led" cx="' + (25 + c * 25) + '" cy="' + (25 + r * 25) + '" r="7" style="animation-delay:' + ((r * 3 + c) * 0.18) + 's"/>').join("")).join("") + '</svg>',
    "epaper-display": '<svg viewBox="0 0 200 100"><rect x="30" y="12" width="140" height="76" rx="6" class="m-axis"/>' + Array.from({ length: 28 }, (_, i) => '<rect class="m-px" x="' + (38 + (i % 7) * 18) + '" y="' + (20 + Math.floor(i / 7) * 16) + '" width="14" height="12" style="animation-delay:' + ((i * 37) % 11) * 0.12 + 's"/>').join("") + '</svg>',
    "spi-master-verif": '<svg viewBox="0 0 200 100"><g class="scroll"><path class="m-line" d="' + sq(30, 12) + '"/><path class="m-line alt" d="M0 80 h20 v-14 h30 v14 h20 v-14 h10 v14 h30 v-14 h20 v14 h30 v-14 h20 v14 h30 v-14 h20 v14 h40"/></g></svg>',
    "can-isotp-c": '<svg viewBox="0 0 200 100">' + [0, 1, 2, 3].map((i) => '<rect class="m-frame" x="' + (-40 + i * 52) + '" y="36" width="40" height="28" rx="4" style="animation-delay:' + i * 0.45 + 's"/>').join("") + '<path d="M0 50H200" class="m-axis"/></svg>',
    "rf-test-harness": '<svg viewBox="0 0 200 100">' + W("M10 70 C 50 70, 70 28, 100 26 S 150 30, 190 74", 'draw') + '<circle class="m-dot sweep" r="4"/></svg>',
    "power-systems-toolkit": '<svg viewBox="0 0 200 100"><g class="scroll slow"><path class="m-line" d="M0 50 q12-40 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0"/><path class="m-line alt" d="M-8 50 q12-40 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0" transform="translate(8 0)"/><path class="m-line alt2" d="M-17 50 q12-40 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0" transform="translate(17 0)"/></g></svg>',
    "asset-reliability-dashboard": '<svg viewBox="0 0 200 100">' + W("M10 88 C 80 86, 130 70, 190 12", 'draw') + '<path d="M10 90H190M10 10V90" class="m-axis"/></svg>',
    "model-opt-bench": '<svg viewBox="0 0 200 100"><rect class="m-bar" x="40" y="14" width="40" height="74" rx="3"/><rect class="m-bar small" x="120" y="14" width="40" height="74" rx="3"/><path d="M20 90H180" class="m-axis"/></svg>',
    "dxf-takeoff": '<svg viewBox="0 0 200 100"><path class="m-line" d="M30 70 L60 24 L130 18 L170 62 L100 84Z"/><path class="m-line draw slow alt" d="M30 92 H170"/><path d="M30 88v8M170 88v8" class="m-axis"/></svg>',
    "envi-daq": '<svg viewBox="0 0 200 100"><rect x="20" y="42" width="160" height="16" rx="8" class="m-axis"/><rect class="m-fill" x="20" y="42" width="160" height="16" rx="8"/></svg>',
    "noise-floor": '<svg viewBox="0 0 200 100"><path class="m-axis" d="M0 20 q25-8 50 0 t50 0 t50 0 t50 0"/><circle class="m-dot sink" cx="100" r="5"/><path d="M0 92 q25-6 50 0 t50 0 t50 0 t50 0" class="m-axis"/></svg>',
    "westerndle": '<svg viewBox="0 0 200 100"><circle class="m-ring" cx="100" cy="62" r="10"/><circle class="m-ring r2" cx="100" cy="62" r="10"/><path class="m-pin" d="M100 62 l-9-26 a14 14 0 1 1 18 0Z"/></svg>',
    "arcadia": '<svg viewBox="0 0 200 100">' + [0, 1, 2, 3].map((i) => '<rect class="m-tile" x="' + (28 + i * 36) + '" y="34" width="30" height="30" rx="6" style="animation-delay:' + i * 0.25 + 's"/>').join("") + '</svg>',
    "purple-plow": '<svg viewBox="0 0 200 100">' + Array.from({ length: 14 }, (_, i) => '<circle class="m-snow" cx="' + (10 + i * 14) + '" r="2.2" style="animation-delay:' + ((i * 53) % 9) * 0.25 + 's"/>').join("") + '<path d="M0 90H200" class="m-axis"/></svg>',
    "wfr-swan-mount": '<svg viewBox="0 0 100 100"><g class="spin"><circle cx="50" cy="50" r="22" class="m-axis"/>' + Array.from({ length: 8 }, (_, i) => '<rect x="46" y="22" width="8" height="12" class="m-gear" transform="rotate(' + i * 45 + ' 50 50)"/>').join("") + '<circle cx="50" cy="50" r="8" class="m-axis"/></g></svg>',
    "buck-converter": '<svg viewBox="0 0 200 100"><path class="m-line draw" d="M0 70 h14 v-40 h14 v40 h14 v-40 h14 v40 h14 v-40 h14 v40 h14 v-40 h14 v40 h14 v-40 h14 v40 h14 v-40 h14 v40"/></svg>',
    "line-follower": '<svg viewBox="0 0 200 100"><path class="m-axis" d="M10 70 C 50 70, 60 20, 100 30 S 150 90, 190 40"/><circle class="m-dot follow" r="5"/></svg>',
  };
  window.MOTIFS = MOTIFS;
})();

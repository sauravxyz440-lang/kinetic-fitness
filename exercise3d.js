// Kinetic 3D Exercise Form Viewer v5 — Sculpted athletic mannequin, motion arcs,
// oriented 3D gym props, live rep/tempo HUD, and on-canvas muscle callout labels.

const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const vLerp = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vScale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const vLen = (a) => Math.hypot(a[0], a[1], a[2]);
const vNorm = (a) => {
  const l = vLen(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const vCross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
function vDot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

function jointAngleDeg(a, vertex, b) {
  const u = vNorm(vSub(a, vertex));
  const v = vNorm(vSub(b, vertex));
  const c = Math.max(-1, Math.min(1, vDot(u, v)));
  return Math.round((Math.acos(c) * 180) / Math.PI);
}

// Live 3D protractor arcs for EVERY exercise (a -> vertex -> b)
const JOINT_PROTRACTORS = {
  'barbell-bench-press':    [{ a: 'rSh', v: 'rEl', b: 'rWr', name: 'Elbow', target: '75°–90° bot', min: 70, max: 175 }],
  'incline-db-press':       [{ a: 'rSh', v: 'rEl', b: 'rWr', name: 'Elbow', target: '30° bench', min: 70, max: 175 }],
  'push-ups':               [{ a: 'head', v: 'pelvis', b: 'rAn', name: 'Body', target: '180°', min: 162, max: 185 }, { a: 'rSh', v: 'rEl', b: 'rWr', name: 'Elbow', target: '45° tuck', min: 70, max: 180 }],
  'cable-chest-fly':        [{ a: 'rSh', v: 'rEl', b: 'rWr', name: 'Elbow', target: '150°–160°', min: 135, max: 175 }],
  'pull-ups':               [{ a: 'rSh', v: 'rEl', b: 'rWr', name: 'Elbow', target: '45°–180°', min: 40, max: 180 }],
  'barbell-row':            [{ a: 'chest', v: 'pelvis', b: 'rKn', name: 'Hip', target: '~130° hinge', min: 95, max: 145 }, { a: 'rSh', v: 'rEl', b: 'rWr', name: 'Elbow', target: '70°–90° top', min: 65, max: 175 }],
  'lat-pulldown':           [{ a: 'rSh', v: 'rEl', b: 'rWr', name: 'Elbow', target: '60°–175°', min: 55, max: 180 }],
  'single-arm-db-row':      [{ a: 'rSh', v: 'rEl', b: 'rWr', name: 'Elbow', target: '80°–90° top', min: 70, max: 175 }],
  'back-squat':             [{ a: 'rHip', v: 'rKn', b: 'rAn', name: 'Knee', target: '80°–95° bot', min: 75, max: 180 }, { a: 'chest', v: 'pelvis', b: 'rKn', name: 'Hip', target: 'Neutral', min: 65, max: 180 }],
  'romanian-deadlift':      [{ a: 'chest', v: 'pelvis', b: 'rKn', name: 'Hip', target: '75°–90° bot', min: 70, max: 180 }, { a: 'rHip', v: 'rKn', b: 'rAn', name: 'Knee', target: '155°–165°', min: 145, max: 178 }],
  'bulgarian-split-squat':  [{ a: 'lHip', v: 'lKn', b: 'lAn', name: 'Front Knee', target: '85°–95° bot', min: 75, max: 180 }],
  'leg-press':              [{ a: 'rHip', v: 'rKn', b: 'rAn', name: 'Knee', target: '85°–172°', min: 80, max: 174 }],
  'overhead-press':         [{ a: 'rSh', v: 'rEl', b: 'rWr', name: 'Elbow', target: '90°→178°', min: 75, max: 180 }],
  'lateral-raise':          [{ a: 'pelvis', v: 'rSh', b: 'rEl', name: 'Arm Raise', target: '≤90°', min: 0, max: 96 }],
  'face-pull':              [{ a: 'rSh', v: 'rEl', b: 'rWr', name: 'Elbow', target: '85°–95°', min: 70, max: 175 }],
  'db-bicep-curl':          [{ a: 'rSh', v: 'rEl', b: 'rWr', name: 'Elbow', target: '35°–175°', min: 30, max: 180 }],
  'tricep-rope-pushdown':   [{ a: 'rSh', v: 'rEl', b: 'rWr', name: 'Elbow', target: '90°→178°', min: 75, max: 180 }],
  'hammer-curl':            [{ a: 'rSh', v: 'rEl', b: 'rWr', name: 'Elbow', target: '40°–175°', min: 35, max: 180 }],
  'hanging-knee-raise':     [{ a: 'chest', v: 'pelvis', b: 'rKn', name: 'Hip', target: '70°–90° top', min: 60, max: 180 }],
  'plank-hold':             [{ a: 'head', v: 'pelvis', b: 'rAn', name: 'Body Line', target: '175°–180°', min: 165, max: 185 }, { a: 'rSh', v: 'rEl', b: 'rWr', name: 'Arm', target: '90°', min: 75, max: 115 }],
  'kb-swing':               [{ a: 'chest', v: 'pelvis', b: 'rKn', name: 'Hip Snap', target: '90°→178°', min: 80, max: 182 }],
  'burpees':                [{ a: 'rHip', v: 'rKn', b: 'rAn', name: 'Knee', target: 'Soft land', min: 75, max: 180 }],
  'mountain-climbers':      [{ a: 'head', v: 'pelvis', b: 'rAn', name: 'Plank', target: '175°–180°', min: 160, max: 185 }],
  'world-greatest-stretch': [{ a: 'lHip', v: 'lKn', b: 'lAn', name: 'Lunge Knee', target: '90°', min: 75, max: 110 }],
  'cat-cow-thoracic':       [{ a: 'pelvis', v: 'chest', b: 'head', name: 'Spine', target: 'Full Wave', min: 110, max: 185 }],
};

function repWave(t) {
  const s = 0.5 - 0.5 * Math.cos(t * TAU);
  return Math.pow(s, 0.92);
}

function hexToRgb(hex, fallback = [163, 230, 53]) {
  const clean = String(hex || '').trim().replace('#', '');
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (clean.length === 6) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return fallback;
}

function rgbStr(rgb, a = 1) {
  return `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${a})`;
}

function mixRgb(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function shadeRgb(rgb, factor) {
  return [
    Math.min(255, Math.max(0, rgb[0] * factor)),
    Math.min(255, Math.max(0, rgb[1] * factor)),
    Math.min(255, Math.max(0, rgb[2] * factor)),
  ];
}

function rotX(p, rad) {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
}

function readThemeColors() {
  const cs = getComputedStyle(document.documentElement);
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  const accentHex = cs.getPropertyValue('--accent').trim() || (isLight ? '#3f7d12' : '#a3e635');
  const accent = hexToRgb(accentHex);
  const secondary = isLight ? [14, 116, 144] : [34, 211, 238];
  const stabilizer = isLight ? [180, 83, 9] : [251, 191, 36];
  const body = isLight ? [116, 128, 122] : [132, 146, 140];
  const head = isLight ? [92, 106, 99] : [154, 169, 161];
  const visor = isLight ? [32, 42, 37] : [26, 33, 30];
  const prop = isLight ? [52, 60, 56] : [70, 80, 75];
  const propMetal = isLight ? [126, 138, 132] : [206, 216, 210];
  const bench = isLight ? [46, 56, 50] : [38, 45, 41];
  const bgTop = isLight ? '#eef3ef' : '#131b17';
  const bgBot = isLight ? '#d8e2da' : '#070a08';
  const grid = isLight ? 'rgba(16, 28, 19, 0.08)' : 'rgba(255, 255, 255, 0.055)';
  const shadow = isLight ? 'rgba(16, 28, 19, 0.22)' : 'rgba(0, 0, 0, 0.52)';
  const labelBg = isLight ? 'rgba(255, 255, 255, 0.90)' : 'rgba(10, 15, 12, 0.84)';
  const labelInk = isLight ? '#111a14' : '#f3f7f4';
  return {
    isLight, accent, secondary, stabilizer, body, head, visor,
    prop, propMetal, bench, bgTop, bgBot, grid, shadow, labelBg, labelInk,
  };
}

// Explicit anatomical part roles per exercise so muscle glow matches REAL biomechanics
const PART_MAP = {
  'barbell-bench-press':    { p: ['pec', 'chest'], s: ['delt', 'upperArm', 'forearm'], st: ['core', 'thigh'] },
  'incline-db-press':       { p: ['pec', 'chest'], s: ['delt', 'upperArm'], st: ['core', 'thigh'] },
  'push-ups':               { p: ['pec', 'chest'], s: ['delt', 'upperArm', 'core'], st: ['glute', 'thigh'] },
  'cable-chest-fly':        { p: ['pec', 'chest'], s: ['delt'], st: ['core', 'thigh'] },
  'pull-ups':               { p: ['back', 'chest'], s: ['upperArm', 'forearm'], st: ['core', 'delt'] },
  'barbell-row':            { p: ['back', 'chest'], s: ['upperArm', 'forearm', 'delt'], st: ['core', 'glute', 'thigh'] },
  'lat-pulldown':           { p: ['back', 'chest'], s: ['upperArm', 'forearm'], st: ['core'] },
  'single-arm-db-row':      { p: ['back', 'chest'], s: ['upperArm', 'forearm', 'delt'], st: ['core', 'glute'] },
  'back-squat':             { p: ['thigh', 'glute'], s: ['shin', 'core'], st: ['back', 'chest'] },
  'romanian-deadlift':      { p: ['thigh', 'glute'], s: ['back', 'forearm'], st: ['core', 'shin'] },
  'bulgarian-split-squat':  { p: ['thigh', 'glute'], s: ['shin', 'core'], st: ['forearm'] },
  'leg-press':              { p: ['thigh', 'glute'], s: ['shin'], st: ['core'] },
  'overhead-press':         { p: ['delt', 'upperArm'], s: ['pec', 'core'], st: ['glute', 'thigh'] },
  'lateral-raise':          { p: ['delt'], s: ['upperArm'], st: ['core'] },
  'face-pull':              { p: ['delt', 'back'], s: ['upperArm', 'forearm'], st: ['core'] },
  'db-bicep-curl':          { p: ['upperArm'], s: ['forearm'], st: ['delt', 'core'] },
  'tricep-rope-pushdown':   { p: ['upperArm'], s: ['forearm'], st: ['core', 'delt'] },
  'hammer-curl':            { p: ['upperArm', 'forearm'], s: ['delt'], st: ['core'] },
  'hanging-knee-raise':     { p: ['core'], s: ['thigh', 'forearm'], st: ['back', 'delt'] },
  'plank-hold':             { p: ['core'], s: ['delt', 'glute'], st: ['thigh', 'pec'] },
  'kb-swing':               { p: ['glute', 'thigh'], s: ['back', 'core', 'delt'], st: ['forearm'] },
  'burpees':                { p: ['thigh', 'pec', 'core'], s: ['glute', 'delt', 'upperArm'], st: ['shin'] },
  'mountain-climbers':      { p: ['core', 'thigh'], s: ['delt', 'pec'], st: ['glute'] },
  'world-greatest-stretch': { p: ['glute', 'thigh', 'back'], s: ['core', 'delt'], st: ['shin'] },
  'cat-cow-thoracic':       { p: ['back', 'core'], s: ['delt', 'glute'], st: ['upperArm'] },
};

function roleForPart(exerciseId, part) {
  const m = PART_MAP[exerciseId];
  if (!m) return 'body';
  if (m.p.includes(part)) return 'primary';
  if (m.s.includes(part)) return 'secondary';
  if (m.st.includes(part)) return 'stabilizer';
  return 'body';
}

// Base skeleton builders
function standingPose() {
  return {
    pelvis: [0, 0.94, 0],
    chest: [0, 1.33, 0],
    neck: [0, 1.47, 0],
    head: [0, 1.63, 0],
    faceDir: [0, 0, 1],
    lSh: [-0.21, 1.42, 0],
    rSh: [0.21, 1.42, 0],
    lEl: [-0.27, 1.13, 0],
    rEl: [0.27, 1.13, 0],
    lWr: [-0.26, 0.86, 0.05],
    rWr: [0.26, 0.86, 0.05],
    lHip: [-0.11, 0.92, 0],
    rHip: [0.11, 0.92, 0],
    lKn: [-0.12, 0.50, 0.02],
    rKn: [0.12, 0.50, 0.02],
    lAn: [-0.12, 0.08, 0],
    rAn: [0.12, 0.08, 0],
    lFt: [-0.12, 0.04, 0.14],
    rFt: [0.12, 0.04, 0.14],
  };
}

function plankPose(hipDrop = 0) {
  return {
    pelvis: [0, 0.34 - hipDrop, -0.05],
    chest: [0, 0.39, 0.34],
    neck: [0, 0.41, 0.48],
    head: [0, 0.43, 0.62],
    faceDir: [0, -0.85, 0.5],
    lSh: [-0.19, 0.36, 0.38],
    rSh: [0.19, 0.36, 0.38],
    lEl: [-0.23, 0.18, 0.36],
    rEl: [0.23, 0.18, 0.36],
    lWr: [-0.23, 0.06, 0.38],
    rWr: [0.23, 0.06, 0.38],
    lHip: [-0.10, 0.33 - hipDrop, -0.07],
    rHip: [0.10, 0.33 - hipDrop, -0.07],
    lKn: [-0.11, 0.21, -0.45],
    rKn: [0.11, 0.21, -0.45],
    lAn: [-0.11, 0.08, -0.82],
    rAn: [0.11, 0.08, -0.82],
    lFt: [-0.11, 0.03, -0.88],
    rFt: [0.11, 0.03, -0.88],
  };
}

function benchLiePose(benchTopY = 0.45) {
  return {
    pelvis: [0, benchTopY + 0.09, -0.08],
    chest: [0, benchTopY + 0.11, 0.28],
    neck: [0, benchTopY + 0.10, 0.42],
    head: [0, benchTopY + 0.14, 0.56],
    faceDir: [0, 1, 0],
    lSh: [-0.20, benchTopY + 0.09, 0.32],
    rSh: [0.20, benchTopY + 0.09, 0.32],
    lEl: [-0.36, benchTopY + 0.04, 0.22],
    rEl: [0.36, benchTopY + 0.04, 0.22],
    lWr: [-0.34, benchTopY + 0.34, 0.24],
    rWr: [0.34, benchTopY + 0.34, 0.24],
    lHip: [-0.11, benchTopY + 0.08, -0.10],
    rHip: [0.11, benchTopY + 0.08, -0.10],
    lKn: [-0.20, benchTopY + 0.02, -0.44],
    rKn: [0.20, benchTopY + 0.02, -0.44],
    lAn: [-0.22, 0.08, -0.50],
    rAn: [0.22, 0.08, -0.50],
    lFt: [-0.22, 0.04, -0.64],
    rFt: [0.22, 0.04, -0.64],
  };
}

// Compute movement path arcs & kinematics for all 25 exercises
function evaluateExercise(exerciseId, phase) {
  const w = repWave(phase);
  const p = standingPose();
  const props = [];
  const trails = []; // arrays of 3D points showing motion path
  let label = w > 0.7 ? 'Peak Position' : w < 0.2 ? 'Starting Setup' : 'Controlled Tempo';

  switch (exerciseId) {
    case 'barbell-bench-press': {
      const b = benchLiePose(0.45);
      const press = 1 - w;
      b.lEl = [lerp(-0.38, -0.30, press), lerp(0.48, 0.76, press), lerp(0.22, 0.30, press)];
      b.rEl = [lerp(0.38, 0.30, press), lerp(0.48, 0.76, press), lerp(0.22, 0.30, press)];
      b.lWr = [-0.36, lerp(0.68, 1.00, press), lerp(0.24, 0.32, press)];
      b.rWr = [0.36, lerp(0.68, 1.00, press), lerp(0.24, 0.32, press)];
      props.push({ type: 'bench', topY: 0.45 });
      props.push({ type: 'barbell', l: b.lWr, r: b.rWr, plateR: 0.18 });
      trails.push([[0, 0.68, 0.24], [0, 1.00, 0.32]]);
      label = press < 0.25 ? 'Lower to Mid-Chest' : press > 0.8 ? 'Full Lockout' : phase < 0.5 ? 'Lower Slowly (2s)' : 'Drive Up & Back';
      return { pose: b, props, trails, label, defaultYaw: 0.82, defaultPitch: 0.34 };
    }
    case 'incline-db-press': {
      const ang = 0.52;
      const backOrigin = [0, 0.44, -0.05];
      const lift = (pt) => vAdd(backOrigin, rotX(pt, -ang));
      const b = benchLiePose(0.45);
      b.chest = lift([0, 0.10, 0.35]);
      b.neck = lift([0, 0.10, 0.50]);
      b.head = lift([0, 0.14, 0.64]);
      b.faceDir = vNorm([0, Math.cos(ang), Math.sin(ang)]);
      b.lSh = vAdd(b.chest, [-0.20, 0.01, -0.02]);
      b.rSh = vAdd(b.chest, [0.20, 0.01, -0.02]);
      const press = 1 - w;
      b.lEl = vAdd(b.lSh, [lerp(-0.18, -0.05, press), lerp(-0.08, 0.20, press), lerp(-0.06, 0.05, press)]);
      b.rEl = vAdd(b.rSh, [lerp(0.18, 0.05, press), lerp(-0.08, 0.20, press), lerp(-0.06, 0.05, press)]);
      b.lWr = vAdd(b.lSh, [lerp(-0.22, -0.06, press), lerp(0.14, 0.45, press), lerp(0.02, 0.08, press)]);
      b.rWr = vAdd(b.rSh, [lerp(0.22, 0.06, press), lerp(0.14, 0.45, press), lerp(0.02, 0.08, press)]);
      props.push({ type: 'inclineBench', topY: 0.44, angle: ang });
      props.push({ type: 'dumbbell', pos: b.lWr });
      props.push({ type: 'dumbbell', pos: b.rWr });
      trails.push([vAdd(b.lSh, [-0.22, 0.14, 0.02]), vAdd(b.lSh, [-0.06, 0.45, 0.08])]);
      trails.push([vAdd(b.rSh, [0.22, 0.14, 0.02]), vAdd(b.rSh, [0.06, 0.45, 0.08])]);
      label = press < 0.25 ? 'Deep Upper-Chest Stretch' : press > 0.8 ? 'Press Up & Slightly In' : 'Controlled Arc';
      return { pose: b, props, trails, label, defaultYaw: 0.88, defaultPitch: 0.34 };
    }
    case 'push-ups': {
      const k = w;
      const b = plankPose(0);
      const drop = 0.24 * k;
      b.pelvis = [0, 0.34 - drop * 0.55, -0.05];
      b.chest = [0, 0.39 - drop, 0.34];
      b.neck = [0, 0.41 - drop, 0.48];
      b.head = [0, 0.43 - drop, 0.62];
      b.lSh = [-0.20, 0.36 - drop, 0.38];
      b.rSh = [0.20, 0.36 - drop, 0.38];
      b.lEl = [lerp(-0.23, -0.34, k), lerp(0.20, 0.14, k), lerp(0.36, 0.26, k)];
      b.rEl = [lerp(0.23, 0.34, k), lerp(0.20, 0.14, k), lerp(0.36, 0.26, k)];
      b.lWr = [-0.26, 0.04, 0.38];
      b.rWr = [0.26, 0.04, 0.38];
      b.lHip = [-0.10, 0.33 - drop * 0.55, -0.07];
      b.rHip = [0.10, 0.33 - drop * 0.55, -0.07];
      b.lKn = [-0.11, 0.20 - drop * 0.25, -0.45];
      b.rKn = [0.11, 0.20 - drop * 0.25, -0.45];
      props.push({ type: 'mat' });
      trails.push([[0, 0.15, 0.34], [0, 0.39, 0.34]]);
      label = k > 0.78 ? 'Chest Near Floor' : k < 0.2 ? 'Rigid Plank Top' : phase < 0.5 ? '2s Lowering' : 'Press Powerfully';
      return { pose: b, props, trails, label, defaultYaw: 1.02, defaultPitch: 0.3 };
    }
    case 'cable-chest-fly': {
      p.chest = [0, 1.33, 0.06];
      p.neck = [0, 1.46, 0.09];
      p.head = [0, 1.61, 0.12];
      p.lFt = [-0.14, 0.04, 0.28];
      p.lAn = [-0.14, 0.08, 0.16];
      p.rAn = [0.14, 0.08, -0.14];
      p.rFt = [0.14, 0.04, -0.02];
      const squeeze = w;
      const spreadX = lerp(0.56, 0.10, squeeze);
      const fwdZ = lerp(0.08, 0.48, squeeze);
      p.lEl = [-lerp(0.45, 0.26, squeeze), 1.24, lerp(-0.02, 0.28, squeeze)];
      p.rEl = [lerp(0.45, 0.26, squeeze), 1.24, lerp(-0.02, 0.28, squeeze)];
      p.lWr = [-spreadX, 1.22, fwdZ];
      p.rWr = [spreadX, 1.22, fwdZ];
      props.push({ type: 'cableLine', from: [-0.95, 1.38, -0.25], to: p.lWr });
      props.push({ type: 'cableLine', from: [0.95, 1.38, -0.25], to: p.rWr });
      const arcL = [], arcR = [];
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        arcL.push([-lerp(0.56, 0.10, t), 1.22, lerp(0.08, 0.48, t) + Math.sin(t * Math.PI) * 0.06]);
        arcR.push([lerp(0.56, 0.10, t), 1.22, lerp(0.08, 0.48, t) + Math.sin(t * Math.PI) * 0.06]);
      }
      trails.push(arcL, arcR);
      label = squeeze > 0.78 ? 'Squeeze Inner Chest' : squeeze < 0.2 ? 'Wide Stretch' : 'Sweep Wide Arc';
      return { pose: p, props, trails, label, defaultYaw: 0.45, defaultPitch: 0.22 };
    }
    case 'pull-ups': {
      const barY = 2.08;
      const pull = w;
      const liftY = lerp(0.0, 0.56, pull);
      p.pelvis = [0, 0.78 + liftY, 0];
      p.chest = [0, 1.16 + liftY, -0.02];
      p.neck = [0, 1.30 + liftY, -0.02];
      p.head = [0, 1.46 + liftY, 0.0];
      p.lSh = [-0.21, 1.25 + liftY, 0];
      p.rSh = [0.21, 1.25 + liftY, 0];
      p.lWr = [-0.34, barY, 0];
      p.rWr = [0.34, barY, 0];
      p.lEl = [lerp(-0.31, -0.44, pull), lerp(1.66, 1.56, pull), lerp(0.02, 0.14, pull)];
      p.rEl = [lerp(0.31, 0.44, pull), lerp(1.66, 1.56, pull), lerp(0.02, 0.14, pull)];
      p.lHip = [-0.11, 0.76 + liftY, 0];
      p.rHip = [0.11, 0.76 + liftY, 0];
      p.lKn = [-0.11, 0.40 + liftY, lerp(-0.02, -0.08, pull)];
      p.rKn = [0.11, 0.40 + liftY, lerp(-0.02, -0.08, pull)];
      p.lAn = [-0.10, 0.12 + liftY, lerp(-0.14, -0.26, pull)];
      p.rAn = [0.10, 0.12 + liftY, lerp(-0.14, -0.26, pull)];
      p.lFt = [-0.10, 0.08 + liftY, lerp(-0.05, -0.18, pull)];
      p.rFt = [0.10, 0.08 + liftY, lerp(-0.05, -0.18, pull)];
      props.push({ type: 'pullupBar', y: barY });
      trails.push([[0, 1.16, -0.02], [0, 1.72, -0.02]]);
      label = pull > 0.78 ? 'Chin Over Bar' : pull < 0.2 ? 'Active Dead Hang' : phase < 0.5 ? 'Drive Elbows Down' : 'Control Descent';
      return { pose: p, props, trails, label, defaultYaw: 0.48, defaultPitch: 0.18 };
    }
    case 'barbell-row': {
      const pull = w;
      p.pelvis = [0, 0.86, -0.12];
      p.chest = [0, 1.13, 0.22];
      p.neck = [0, 1.21, 0.34];
      p.head = [0, 1.32, 0.46];
      p.faceDir = vNorm([0, -0.45, 0.9]);
      p.lSh = [-0.21, 1.17, 0.26];
      p.rSh = [0.21, 1.17, 0.26];
      p.lKn = [-0.13, 0.48, 0.05];
      p.rKn = [0.13, 0.48, 0.05];
      p.lEl = [-0.27, lerp(0.92, 1.14, pull), lerp(0.28, 0.04, pull)];
      p.rEl = [0.27, lerp(0.92, 1.14, pull), lerp(0.28, 0.04, pull)];
      p.lWr = [-0.30, lerp(0.60, 0.95, pull), lerp(0.32, 0.18, pull)];
      p.rWr = [0.30, lerp(0.60, 0.95, pull), lerp(0.32, 0.18, pull)];
      props.push({ type: 'barbell', l: p.lWr, r: p.rWr, plateR: 0.15 });
      trails.push([[0, 0.60, 0.32], [0, 0.95, 0.18]]);
      label = pull > 0.78 ? 'Pull to Lower Ribs' : pull < 0.2 ? 'Flat-Back Hinge' : 'Squeeze Back Tight';
      return { pose: p, props, trails, label, defaultYaw: 1.0, defaultPitch: 0.24 };
    }
    case 'lat-pulldown': {
      const pull = w;
      p.pelvis = [0, 0.56, 0];
      p.chest = [0, 0.96, -0.05 - pull * 0.05];
      p.neck = [0, 1.10, -0.06 - pull * 0.06];
      p.head = [0, 1.26, -0.05 - pull * 0.06];
      p.lSh = [-0.21, 1.05, -0.04 - pull * 0.05];
      p.rSh = [0.21, 1.05, -0.04 - pull * 0.05];
      p.lKn = [-0.14, 0.54, 0.36];
      p.rKn = [0.14, 0.54, 0.36];
      p.lAn = [-0.14, 0.08, 0.36];
      p.rAn = [0.14, 0.08, 0.36];
      p.lFt = [-0.14, 0.04, 0.50];
      p.rFt = [0.14, 0.04, 0.50];
      const barY = lerp(1.66, 1.02, pull);
      p.lWr = [-0.36, barY, lerp(0.06, 0.14, pull)];
      p.rWr = [0.36, barY, lerp(0.06, 0.14, pull)];
      p.lEl = [lerp(-0.31, -0.40, pull), lerp(1.36, 0.88, pull), lerp(0.04, 0.08, pull)];
      p.rEl = [lerp(0.31, 0.40, pull), lerp(1.36, 0.88, pull), lerp(0.04, 0.08, pull)];
      props.push({ type: 'seat', y: 0.46 });
      props.push({ type: 'barbell', l: p.lWr, r: p.rWr, plateR: 0, radius: 0.02 });
      props.push({ type: 'cableLine', from: [0, 2.1, 0.08], to: [0, barY, lerp(0.06, 0.14, pull)] });
      trails.push([[0, 1.02, 0.14], [0, 1.66, 0.06]]);
      label = pull > 0.78 ? 'Pull to Upper Chest' : pull < 0.2 ? 'Full Lat Stretch' : 'Elbows Down';
      return { pose: p, props, trails, label, defaultYaw: 0.65, defaultPitch: 0.2 };
    }
    case 'single-arm-db-row': {
      const pull = w;
      p.pelvis = [0, 0.82, -0.10];
      p.chest = [0, 0.90, 0.28];
      p.neck = [0, 0.92, 0.42];
      p.head = [0, 0.98, 0.56];
      p.faceDir = vNorm([0, -0.6, 0.8]);
      p.lSh = [-0.20, 0.88, 0.30];
      p.rSh = [0.20, 0.88, 0.30];
      p.lEl = [-0.22, 0.68, 0.34];
      p.lWr = [-0.20, 0.47, 0.36];
      p.lKn = [-0.14, 0.48, -0.05];
      p.lAn = [-0.14, 0.46, -0.44];
      p.lFt = [-0.14, 0.38, -0.50];
      p.rKn = [0.22, 0.44, -0.02];
      p.rAn = [0.24, 0.08, -0.10];
      p.rFt = [0.24, 0.04, 0.04];
      p.rEl = [0.27, lerp(0.66, 0.96, pull), lerp(0.30, 0.06, pull)];
      p.rWr = [0.28, lerp(0.38, 0.80, pull), lerp(0.32, 0.12, pull)];
      props.push({ type: 'bench', topY: 0.44 });
      props.push({ type: 'dumbbell', pos: p.rWr });
      trails.push([[0.28, 0.38, 0.32], [0.28, 0.58, 0.25], [0.28, 0.80, 0.12]]);
      label = pull > 0.78 ? 'Row Toward Hip' : pull < 0.2 ? 'Full Scapular Stretch' : 'Keep Hips Square';
      return { pose: p, props, trails, label, defaultYaw: 1.12, defaultPitch: 0.25 };
    }
    case 'back-squat': {
      const sq = w;
      p.pelvis = [0, lerp(0.94, 0.48, sq), lerp(0, -0.16, sq)];
      p.chest = [0, lerp(1.33, 0.84, sq), lerp(0, 0.08, sq)];
      p.neck = [0, lerp(1.47, 0.96, sq), lerp(0, 0.14, sq)];
      p.head = [0, lerp(1.63, 1.12, sq), lerp(0, 0.18, sq)];
      p.lSh = vAdd(p.chest, [-0.21, 0.09, -0.02]);
      p.rSh = vAdd(p.chest, [0.21, 0.09, -0.02]);
      p.lEl = vAdd(p.lSh, [-0.14, -0.22, -0.08]);
      p.rEl = vAdd(p.rSh, [0.14, -0.22, -0.08]);
      p.lWr = vAdd(p.lSh, [-0.18, 0.06, -0.10]);
      p.rWr = vAdd(p.rSh, [0.18, 0.06, -0.10]);
      p.lHip = vAdd(p.pelvis, [-0.12, -0.02, 0]);
      p.rHip = vAdd(p.pelvis, [0.12, -0.02, 0]);
      p.lKn = [-lerp(0.14, 0.24, sq), lerp(0.50, 0.44, sq), lerp(0.02, 0.26, sq)];
      p.rKn = [lerp(0.14, 0.24, sq), lerp(0.50, 0.44, sq), lerp(0.02, 0.26, sq)];
      p.lAn = [-0.18, 0.08, 0];
      p.rAn = [0.18, 0.08, 0];
      p.lFt = [-0.22, 0.04, 0.14];
      p.rFt = [0.22, 0.04, 0.14];
      const barCenter = vAdd(p.chest, [0, 0.13, -0.12]);
      props.push({ type: 'barbell', l: vAdd(barCenter, [-0.55, 0, 0]), r: vAdd(barCenter, [0.55, 0, 0]), plateR: 0.19 });
      trails.push([[0, 1.46, -0.12], [0, 0.97, -0.04]]);
      label = sq > 0.78 ? 'Hit Depth · Neutral Spine' : sq < 0.2 ? 'Tall Brace & Breathe' : phase < 0.5 ? 'Sit Between Hips' : 'Drive Midfoot Up';
      return { pose: p, props, trails, label, defaultYaw: 0.85, defaultPitch: 0.2 };
    }
    case 'romanian-deadlift': {
      const h = w;
      p.pelvis = [0, lerp(0.94, 0.86, h), lerp(0, -0.22, h)];
      p.chest = [0, lerp(1.33, 1.00, h), lerp(0, 0.24, h)];
      p.neck = [0, lerp(1.47, 1.04, h), lerp(0, 0.36, h)];
      p.head = [0, lerp(1.63, 1.11, h), lerp(0, 0.48, h)];
      p.faceDir = vNorm([0, -0.45 * h, 1]);
      p.lSh = vAdd(p.chest, [-0.20, 0.02, 0.03]);
      p.rSh = vAdd(p.chest, [0.20, 0.02, 0.03]);
      p.lKn = [-0.13, lerp(0.50, 0.48, h), lerp(0.02, -0.02, h)];
      p.rKn = [0.13, lerp(0.50, 0.48, h), lerp(0.02, -0.02, h)];
      p.lEl = [p.lSh[0] - 0.03, lerp(1.12, 0.72, h), lerp(0.04, 0.22, h)];
      p.rEl = [p.rSh[0] + 0.03, lerp(1.12, 0.72, h), lerp(0.04, 0.22, h)];
      p.lWr = [-0.25, lerp(0.82, 0.42, h), lerp(0.10, 0.16, h)];
      p.rWr = [0.25, lerp(0.82, 0.42, h), lerp(0.10, 0.16, h)];
      props.push({ type: 'barbell', l: p.lWr, r: p.rWr, plateR: 0.17 });
      trails.push([[0, 0.82, 0.10], [0, 0.42, 0.16]]);
      label = h > 0.78 ? 'Deep Hamstring Stretch' : h < 0.2 ? 'Stand Tall · Glutes On' : 'Push Hips Straight Back';
      return { pose: p, props, trails, label, defaultYaw: 1.08, defaultPitch: 0.2 };
    }
    case 'bulgarian-split-squat': {
      const sq = w;
      p.pelvis = [0, lerp(0.88, 0.46, sq), lerp(0.05, 0.02, sq)];
      p.chest = [0, lerp(1.26, 0.84, sq), lerp(0.10, 0.15, sq)];
      p.neck = [0, lerp(1.40, 0.98, sq), lerp(0.12, 0.18, sq)];
      p.head = [0, lerp(1.56, 1.14, sq), lerp(0.13, 0.20, sq)];
      p.lSh = vAdd(p.chest, [-0.20, 0.08, 0]);
      p.rSh = vAdd(p.chest, [0.20, 0.08, 0]);
      p.lEl = vAdd(p.lSh, [-0.04, -0.26, 0]);
      p.rEl = vAdd(p.rSh, [0.04, -0.26, 0]);
      p.lWr = vAdd(p.lSh, [-0.05, -0.52, 0.04]);
      p.rWr = vAdd(p.rSh, [0.05, -0.52, 0.04]);
      p.lHip = vAdd(p.pelvis, [-0.11, -0.02, 0.03]);
      p.lKn = [-0.12, lerp(0.48, 0.44, sq), lerp(0.24, 0.34, sq)];
      p.lAn = [-0.12, 0.08, 0.32];
      p.lFt = [-0.12, 0.04, 0.46];
      p.rHip = vAdd(p.pelvis, [0.11, -0.02, -0.02]);
      p.rKn = [0.12, lerp(0.54, 0.18, sq), -0.18];
      p.rAn = [0.12, 0.46, -0.54];
      p.rFt = [0.12, 0.44, -0.62];
      props.push({ type: 'backBox', y: 0.42, z: -0.66 });
      props.push({ type: 'dumbbell', pos: p.lWr });
      props.push({ type: 'dumbbell', pos: p.rWr });
      trails.push([[0, 0.88, 0.05], [0, 0.46, 0.02]]);
      label = sq > 0.78 ? 'Deep Front-Leg Load' : sq < 0.2 ? 'Tall Split Stance' : 'Drive Front Foot';
      return { pose: p, props, trails, label, defaultYaw: 1.05, defaultPitch: 0.22 };
    }
    case 'leg-press': {
      const ext = 1 - w;
      p.pelvis = [0, 0.50, -0.18];
      p.chest = [0, 0.80, -0.44];
      p.neck = [0, 0.90, -0.52];
      p.head = [0, 1.04, -0.56];
      p.lSh = vAdd(p.chest, [-0.19, 0.08, 0.04]);
      p.rSh = vAdd(p.chest, [0.19, 0.08, 0.04]);
      p.lEl = [-0.26, 0.62, -0.32];
      p.rEl = [0.26, 0.62, -0.32];
      p.lWr = [-0.26, 0.52, -0.10];
      p.rWr = [0.26, 0.52, -0.10];
      p.lHip = [-0.11, 0.50, -0.14];
      p.rHip = [0.11, 0.50, -0.14];
      const footZ = lerp(0.28, 0.62, ext);
      const footY = lerp(0.92, 1.24, ext);
      p.lKn = [-0.14, lerp(0.84, 0.92, ext), lerp(-0.08, 0.24, ext)];
      p.rKn = [0.14, lerp(0.84, 0.92, ext), lerp(-0.08, 0.24, ext)];
      p.lAn = [-0.16, footY, footZ];
      p.rAn = [0.16, footY, footZ];
      p.lFt = [-0.16, footY + 0.14, footZ - 0.06];
      p.rFt = [0.16, footY + 0.14, footZ - 0.06];
      props.push({ type: 'seat', y: 0.44, back: true });
      props.push({ type: 'sled', y: footY + 0.08, z: footZ + 0.06 });
      trails.push([[0, 0.92, 0.34], [0, 1.24, 0.68]]);
      label = ext < 0.25 ? '90° Bend · Hips Down' : ext > 0.8 ? 'Soft Knee Finish' : 'Press Smoothly';
      return { pose: p, props, trails, label, defaultYaw: 1.15, defaultPitch: 0.22 };
    }
    case 'overhead-press': {
      const pr = w;
      p.lEl = [-0.28, lerp(1.22, 1.66, pr), lerp(0.18, 0.02, pr)];
      p.rEl = [0.28, lerp(1.22, 1.66, pr), lerp(0.18, 0.02, pr)];
      p.lWr = [-0.30, lerp(1.44, 1.96, pr), lerp(0.14, 0.02, pr)];
      p.rWr = [0.30, lerp(1.44, 1.96, pr), lerp(0.14, 0.02, pr)];
      p.head = [0, 1.63, lerp(0, -0.05, Math.sin(pr * Math.PI))];
      props.push({ type: 'barbell', l: p.lWr, r: p.rWr, plateR: 0.14 });
      trails.push([[0, 1.44, 0.14], [0, 1.96, 0.02]]);
      label = pr > 0.78 ? 'Stack Overhead' : pr < 0.2 ? 'Front Rack Brace' : 'Press Vertically';
      return { pose: p, props, trails, label, defaultYaw: 0.58, defaultPitch: 0.16 };
    }
    case 'lateral-raise': {
      const up = w;
      p.lEl = [-lerp(0.27, 0.50, up), lerp(1.13, 1.40, up), lerp(0.02, 0.12, up)];
      p.rEl = [lerp(0.27, 0.50, up), lerp(1.13, 1.40, up), lerp(0.02, 0.12, up)];
      p.lWr = [-lerp(0.28, 0.74, up), lerp(0.88, 1.38, up), lerp(0.06, 0.22, up)];
      p.rWr = [lerp(0.28, 0.74, up), lerp(0.88, 1.38, up), lerp(0.06, 0.22, up)];
      props.push({ type: 'dumbbell', pos: p.lWr });
      props.push({ type: 'dumbbell', pos: p.rWr });
      const arcL = [], arcR = [];
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        arcL.push([-lerp(0.28, 0.74, t), lerp(0.88, 1.38, t), lerp(0.06, 0.22, t)]);
        arcR.push([lerp(0.28, 0.74, t), lerp(0.88, 1.38, t), lerp(0.06, 0.22, t)]);
      }
      trails.push(arcL, arcR);
      label = up > 0.78 ? 'Stop at Shoulder Height' : up < 0.2 ? 'Relaxed Traps' : 'Lead With Elbows';
      return { pose: p, props, trails, label, defaultYaw: 0.3, defaultPitch: 0.18 };
    }
    case 'face-pull': {
      const pull = w;
      p.lEl = [-lerp(0.22, 0.44, pull), lerp(1.40, 1.46, pull), lerp(0.32, -0.02, pull)];
      p.rEl = [lerp(0.22, 0.44, pull), lerp(1.40, 1.46, pull), lerp(0.32, -0.02, pull)];
      p.lWr = [-lerp(0.10, 0.38, pull), lerp(1.42, 1.62, pull), lerp(0.56, 0.06, pull)];
      p.rWr = [lerp(0.10, 0.38, pull), lerp(1.42, 1.62, pull), lerp(0.56, 0.06, pull)];
      props.push({ type: 'cableLine', from: [0, 1.62, 1.25], to: vLerp(p.lWr, p.rWr, 0.5) });
      trails.push([[0, 1.42, 0.56], [0, 1.62, 0.06]]);
      label = pull > 0.78 ? 'External Rotation Hold' : pull < 0.2 ? 'Reach Forward' : 'Pull Toward Nose';
      return { pose: p, props, trails, label, defaultYaw: 0.78, defaultPitch: 0.2 };
    }
    case 'db-bicep-curl':
    case 'hammer-curl': {
      const c = w;
      p.lEl = [-0.26, 1.13, lerp(0, 0.06, c)];
      p.rEl = [0.26, 1.13, lerp(0, 0.06, c)];
      p.lWr = [-0.26, lerp(0.86, 1.35, c), lerp(0.05, 0.18, c)];
      p.rWr = [0.26, lerp(0.86, 1.35, c), lerp(0.05, 0.18, c)];
      props.push({ type: 'dumbbell', pos: p.lWr });
      props.push({ type: 'dumbbell', pos: p.rWr });
      const arcR = [];
      for (let i = 0; i <= 7; i++) {
        const t = i / 7;
        arcR.push([0.26, lerp(0.86, 1.35, t), lerp(0.05, 0.18, t) + Math.sin(t * Math.PI) * 0.12]);
      }
      trails.push(arcR);
      label = c > 0.78 ? 'Squeeze at Top' : c < 0.2 ? 'Full Extension' : 'Keep Elbows Pinned';
      return { pose: p, props, trails, label, defaultYaw: 0.62, defaultPitch: 0.18 };
    }
    case 'tricep-rope-pushdown': {
      const ext = w;
      p.chest = [0, 1.33, 0.06];
      p.head = [0, 1.61, 0.10];
      p.lSh = [-0.21, 1.42, 0.06];
      p.rSh = [0.21, 1.42, 0.06];
      p.lEl = [-0.23, 1.13, 0.14];
      p.rEl = [0.23, 1.13, 0.14];
      p.lWr = [-lerp(0.10, 0.24, ext), lerp(1.26, 0.84, ext), lerp(0.32, 0.22, ext)];
      p.rWr = [lerp(0.10, 0.24, ext), lerp(1.26, 0.84, ext), lerp(0.32, 0.22, ext)];
      props.push({ type: 'cableLine', from: [0, 2.05, 0.36], to: vLerp(p.lWr, p.rWr, 0.5) });
      trails.push([[0.12, 1.26, 0.32], [0.24, 0.84, 0.22]]);
      label = ext > 0.78 ? 'Split Rope · Full Lock' : ext < 0.2 ? '90° Hinge Top' : 'Lock Elbows at Sides';
      return { pose: p, props, trails, label, defaultYaw: 0.78, defaultPitch: 0.2 };
    }
    case 'hanging-knee-raise': {
      const barY = 2.10;
      const lift = w;
      p.pelvis = [0, lerp(0.84, 0.90, lift), lerp(0, 0.12, lift)];
      p.chest = [0, 1.24, 0];
      p.neck = [0, 1.38, 0];
      p.head = [0, 1.54, 0];
      p.lWr = [-0.28, barY, 0];
      p.rWr = [0.28, barY, 0];
      p.lEl = [-0.25, 1.74, 0];
      p.rEl = [0.25, 1.74, 0];
      p.lHip = vAdd(p.pelvis, [-0.11, -0.02, 0]);
      p.rHip = vAdd(p.pelvis, [0.11, -0.02, 0]);
      p.lKn = [-0.12, lerp(0.46, 0.98, lift), lerp(0.02, 0.44, lift)];
      p.rKn = [0.12, lerp(0.46, 0.98, lift), lerp(0.02, 0.44, lift)];
      p.lAn = [-0.12, lerp(0.10, 0.62, lift), lerp(0, 0.28, lift)];
      p.rAn = [0.12, lerp(0.10, 0.62, lift), lerp(0, 0.28, lift)];
      p.lFt = [-0.12, lerp(0.06, 0.58, lift), lerp(0.10, 0.36, lift)];
      p.rFt = [0.12, lerp(0.06, 0.58, lift), lerp(0.10, 0.36, lift)];
      props.push({ type: 'pullupBar', y: barY });
      trails.push([[0.12, 0.46, 0.02], [0.12, 0.72, 0.34], [0.12, 0.98, 0.44]]);
      label = lift > 0.78 ? 'Curl Pelvis Up' : lift < 0.2 ? 'Dead-Still Hang' : 'Control Descent';
      return { pose: p, props, trails, label, defaultYaw: 0.96, defaultPitch: 0.16 };
    }
    case 'plank-hold': {
      const breath = Math.sin(phase * TAU) * 0.015;
      const b = plankPose(breath);
      props.push({ type: 'mat' });
      label = 'Brace Core · Breathe Steady';
      return { pose: b, props, trails, label, defaultYaw: 1.06, defaultPitch: 0.28 };
    }
    case 'kb-swing': {
      const snap = w;
      p.pelvis = [0, lerp(0.84, 0.94, snap), lerp(-0.22, 0.04, snap)];
      p.chest = [0, lerp(1.06, 1.33, snap), lerp(0.20, 0, snap)];
      p.neck = [0, lerp(1.14, 1.47, snap), lerp(0.32, 0, snap)];
      p.head = [0, lerp(1.24, 1.63, snap), lerp(0.44, 0, snap)];
      p.lSh = vAdd(p.chest, [-0.20, 0.04, 0]);
      p.rSh = vAdd(p.chest, [0.20, 0.04, 0]);
      p.lKn = [-0.16, lerp(0.48, 0.50, snap), lerp(0.06, 0.01, snap)];
      p.rKn = [0.16, lerp(0.48, 0.50, snap), lerp(0.06, 0.01, snap)];
      const bellY = lerp(0.44, 1.24, snap);
      const bellZ = lerp(-0.18, 0.62, snap);
      p.lEl = [-0.14, lerp(0.76, 1.28, snap), lerp(0.02, 0.34, snap)];
      p.rEl = [0.14, lerp(0.76, 1.28, snap), lerp(0.02, 0.34, snap)];
      p.lWr = [-0.05, bellY, bellZ];
      p.rWr = [0.05, bellY, bellZ];
      props.push({ type: 'kettlebell', pos: [0, bellY - 0.08, bellZ + 0.04] });
      const arc = [];
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        arc.push([0, lerp(0.36, 1.16, t) - Math.sin(t * Math.PI) * 0.14, lerp(-0.14, 0.66, t) + Math.sin(t * Math.PI) * 0.1]);
      }
      trails.push(arc);
      label = snap > 0.78 ? 'Crisp Hip Snap' : snap < 0.2 ? 'Load Hips Back' : 'Float the Bell';
      return { pose: p, props, trails, label, defaultYaw: 1.08, defaultPitch: 0.22 };
    }
    case 'burpees': {
      if (phase < 0.38) {
        const k = phase / 0.38;
        const b = plankPose(0);
        const drop = 0.22 * Math.sin(k * Math.PI);
        b.chest = [0, 0.39 - drop, 0.34];
        b.head = [0, 0.43 - drop, 0.62];
        b.lSh = [-0.20, 0.36 - drop, 0.38];
        b.rSh = [0.20, 0.36 - drop, 0.38];
        props.push({ type: 'mat' });
        label = 'Chest to Floor Plank';
        return { pose: b, props, trails, label, defaultYaw: 1.05, defaultPitch: 0.28 };
      }
      if (phase < 0.65) {
        const k = (phase - 0.38) / 0.27;
        p.pelvis = [0, lerp(0.38, 0.90, k), -0.05];
        p.chest = [0, lerp(0.68, 1.30, k), lerp(0.24, 0, k)];
        p.head = [0, lerp(0.92, 1.60, k), lerp(0.32, 0, k)];
        p.lSh = vAdd(p.chest, [-0.20, 0.08, 0]);
        p.rSh = vAdd(p.chest, [0.20, 0.08, 0]);
        p.lKn = [-0.14, 0.46, lerp(0.24, 0.04, k)];
        p.rKn = [0.14, 0.46, lerp(0.24, 0.04, k)];
        props.push({ type: 'mat' });
        label = 'Pop Feet Forward';
        return { pose: p, props, trails, label, defaultYaw: 1.05, defaultPitch: 0.28 };
      }
      const k = Math.sin(((phase - 0.65) / 0.35) * Math.PI);
      const jumpY = k * 0.24;
      Object.keys(p).forEach((key) => {
        if (key !== 'faceDir') p[key] = [p[key][0], p[key][1] + jumpY, p[key][2]];
      });
      p.lEl = [-0.22, 1.64 + jumpY, 0.02];
      p.rEl = [0.22, 1.64 + jumpY, 0.02];
      p.lWr = [-0.18, 1.94 + jumpY, 0.04];
      p.rWr = [0.18, 1.94 + jumpY, 0.04];
      props.push({ type: 'mat' });
      label = 'Explode & Land Softly';
      return { pose: p, props, trails, label, defaultYaw: 1.05, defaultPitch: 0.28 };
    }
    case 'mountain-climbers': {
      const alt = Math.sin(phase * TAU);
      const b = plankPose(0);
      b.lEl = [-0.21, 0.22, 0.38];
      b.rEl = [0.21, 0.22, 0.38];
      b.lWr = [-0.21, 0.04, 0.38];
      b.rWr = [0.21, 0.04, 0.38];
      const lDrive = Math.max(0, alt);
      const rDrive = Math.max(0, -alt);
      b.lKn = [-0.13, lerp(0.21, 0.28, lDrive), lerp(-0.45, 0.14, lDrive)];
      b.lAn = [-0.13, lerp(0.08, 0.12, lDrive), lerp(-0.82, -0.18, lDrive)];
      b.rKn = [0.13, lerp(0.21, 0.28, rDrive), lerp(-0.45, 0.14, rDrive)];
      b.rAn = [0.13, lerp(0.08, 0.12, rDrive), lerp(-0.82, -0.18, rDrive)];
      props.push({ type: 'mat' });
      label = 'Drive Knees · Flat Hips';
      return { pose: b, props, trails, label, defaultYaw: 1.1, defaultPitch: 0.28 };
    }
    case 'world-greatest-stretch': {
      const open = w;
      p.pelvis = [0, 0.44, -0.05];
      p.chest = [0, 0.68, 0.28];
      p.neck = [0, 0.74, 0.42];
      p.head = [0, 0.84, 0.54];
      p.faceDir = vNorm([-0.6 * open, 0.2 * open, 0.9]);
      p.lSh = [-0.18, 0.70, 0.30];
      p.rSh = [0.18, 0.70, 0.30];
      p.lHip = [-0.12, 0.44, -0.02];
      p.lKn = [-0.16, 0.42, 0.40];
      p.lAn = [-0.16, 0.08, 0.42];
      p.lFt = [-0.16, 0.04, 0.56];
      p.rHip = [0.12, 0.44, -0.08];
      p.rKn = [0.14, 0.26, -0.44];
      p.rAn = [0.14, 0.08, -0.82];
      p.rFt = [0.14, 0.03, -0.88];
      p.rEl = [0.22, 0.38, 0.34];
      p.rWr = [0.22, 0.05, 0.36];
      p.lEl = [lerp(-0.18, -0.26, open), lerp(0.38, 1.02, open), lerp(0.32, 0.22, open)];
      p.lWr = [lerp(-0.12, -0.28, open), lerp(0.22, 1.38, open), lerp(0.34, 0.16, open)];
      props.push({ type: 'mat' });
      trails.push([[-0.12, 0.22, 0.34], [-0.28, 0.82, 0.25], [-0.28, 1.38, 0.16]]);
      label = open > 0.78 ? 'Open Chest Skyward' : open < 0.2 ? 'Drop Elbow to Ankle' : 'Rotate & Exhale';
      return { pose: p, props, trails, label, defaultYaw: 0.96, defaultPitch: 0.25 };
    }
    case 'cat-cow-thoracic': {
      const cat = Math.sin(phase * TAU);
      const spineCurve = cat * 0.14;
      p.pelvis = [0, 0.54, -0.34];
      p.chest = [0, 0.56 + spineCurve, 0.08];
      p.neck = [0, 0.58 + spineCurve * 0.5, 0.28];
      p.head = [0, cat > 0 ? 0.48 : 0.68, 0.42];
      p.faceDir = vNorm([0, cat > 0 ? -0.5 : 0.5, 0.85]);
      p.lSh = [-0.19, 0.56 + spineCurve * 0.4, 0.18];
      p.rSh = [0.19, 0.56 + spineCurve * 0.4, 0.18];
      p.lEl = [-0.19, 0.32, 0.20];
      p.rEl = [0.19, 0.32, 0.20];
      p.lWr = [-0.19, 0.04, 0.22];
      p.rWr = [0.19, 0.04, 0.22];
      p.lHip = [-0.13, 0.54, -0.34];
      p.rHip = [0.13, 0.54, -0.34];
      p.lKn = [-0.14, 0.08, -0.34];
      p.rKn = [0.14, 0.08, -0.34];
      p.lAn = [-0.14, 0.08, -0.72];
      p.rAn = [0.14, 0.08, -0.72];
      p.lFt = [-0.14, 0.05, -0.78];
      p.rFt = [0.14, 0.05, -0.78];
      props.push({ type: 'mat' });
      label = cat > 0.35 ? 'Cat — Exhale & Round' : cat < -0.35 ? 'Cow — Inhale & Lift' : 'Flow Segment by Segment';
      return { pose: p, props, trails, label, defaultYaw: 1.18, defaultPitch: 0.24 };
    }
    default:
      return { pose: p, props, trails, label, defaultYaw: 0.55, defaultPitch: 0.2 };
  }
}

export function mountExercise3D(container, exercise) {
  const initialEval = evaluateExercise(exercise.id, 0);
  let yaw = initialEval.defaultYaw;
  let pitch = initialEval.defaultPitch;
  let distance = 3.15;
  let playing = true;
  let showLabels = true;
  let showAngles = true;
  let speed = 1;
  let phase = 0;
  let repCount = 1;
  let prevPhase = 0;
  let lastTs = performance.now();
  let rafId = null;
  let dragging = false;
  let dragX = 0;
  let dragY = 0;

  const mw = exercise.musclesWorked || {};

  container.innerHTML = `
    <div class="viewer3d-stage" id="v3d-stage">
      <canvas class="viewer3d-canvas" id="v3d-canvas" aria-label="Interactive 3D form model for ${exercise.name}"></canvas>
      <div class="viewer3d-hud-top">
        <div class="viewer3d-hud-left">
          <span class="viewer3d-badge">3D STUDIO</span>
          <span class="viewer3d-rep" id="v3d-rep">REP 1</span>
        </div>
        <span class="viewer3d-phase" id="v3d-phase">${initialEval.label}</span>
      </div>
      <div class="viewer3d-hint" aria-hidden="true">Drag to rotate 360°</div>
    </div>
    <div class="viewer3d-controls">
      <button type="button" class="btn btn-primary btn-sm" id="v3d-play" aria-label="Pause 3D animation">Pause</button>
      <div class="viewer3d-scrub-wrap">
        <label class="sr-only" for="v3d-scrub">Animation phase</label>
        <input type="range" id="v3d-scrub" min="0" max="100" value="0" />
      </div>
      <select id="v3d-speed" class="select viewer3d-speed" aria-label="Playback speed">
        <option value="0.5">0.5×</option>
        <option value="1" selected>1×</option>
        <option value="1.5">1.5×</option>
      </select>
      <button type="button" class="btn btn-secondary btn-sm" id="v3d-angles-btn" aria-pressed="true" aria-label="Toggle live joint angles">Angles</button>
      <button type="button" class="btn btn-secondary btn-sm" id="v3d-labels-btn" aria-pressed="true" aria-label="Toggle body part labels">Labels</button>
    </div>
    <div class="viewer3d-angles" role="group" aria-label="Camera angle presets">
      <button type="button" class="chip viewer3d-angle-btn" data-yaw="0" data-pitch="0.16">Front</button>
      <button type="button" class="chip viewer3d-angle-btn" data-yaw="0.72" data-pitch="0.22">3/4 View</button>
      <button type="button" class="chip viewer3d-angle-btn" data-yaw="1.52" data-pitch="0.18">Side</button>
      <button type="button" class="chip viewer3d-angle-btn" data-yaw="3.14" data-pitch="0.18">Back</button>
      <span class="viewer3d-legend">
        <span class="v3d-dot primary"></span> Main
        <span class="v3d-dot secondary"></span> Support
        <span class="v3d-dot stabilizer"></span> Stabilizer
      </span>
    </div>
  `;

  const canvas = container.querySelector('#v3d-canvas');
  const stage = container.querySelector('#v3d-stage');
  const ctx = canvas.getContext('2d');
  const phaseEl = container.querySelector('#v3d-phase');
  const repEl = container.querySelector('#v3d-rep');
  const playBtn = container.querySelector('#v3d-play');
  const labelsBtn = container.querySelector('#v3d-labels-btn');
  const anglesBtn = container.querySelector('#v3d-angles-btn');
  const scrubEl = container.querySelector('#v3d-scrub');
  const speedEl = container.querySelector('#v3d-speed');

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = 560;
  let height = 315;

  function resize() {
    const rect = stage.getBoundingClientRect();
    width = Math.max(260, Math.round(rect.width));
    height = Math.max(180, Math.round(rect.height));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  function buildCamera(target = [0, 0.88, 0]) {
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const pos = [
      target[0] + distance * cp * sy,
      target[1] + distance * sp,
      target[2] + distance * cp * cy,
    ];
    const forward = vNorm(vSub(target, pos));
    const right = vNorm(vCross(forward, [0, 1, 0]));
    const up = vCross(right, forward);
    const focal = Math.min(width, height) * 1.15;
    const project = (pt) => {
      const rel = vSub(pt, pos);
      const z = vDot(rel, forward);
      if (z <= 0.1) return null;
      const x = vDot(rel, right);
      const y = vDot(rel, up);
      const scale = focal / z;
      return { x: width / 2 + x * scale, y: height / 2 - y * scale, z, scale };
    };
    return { pos, forward, right, up, focal, project };
  }

  function renderFrame() {
    const colors = readThemeColors();
    const { pose, props, trails, label } = evaluateExercise(exercise.id, phase);
    if (phaseEl && phaseEl.textContent !== label) phaseEl.textContent = label;
    if (repEl) repEl.textContent = `REP ${repCount}`;

    const pulse = 0.85 + 0.15 * Math.sin(performance.now() * 0.005);

    // Rich radial studio backdrop
    const bg = ctx.createRadialGradient(width * 0.5, height * 0.3, 18, width * 0.5, height * 0.52, width * 0.72);
    bg.addColorStop(0, colors.bgTop);
    bg.addColorStop(1, colors.bgBot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const cam = buildCamera([0, 0.88, 0]);

    // Glowing studio floor ring + subtle grid
    ctx.strokeStyle = colors.grid;
    ctx.lineWidth = 1;
    for (let i = -3; i <= 3; i += 1) {
      const a = cam.project([i * 0.5, 0, -1.5]);
      const b = cam.project([i * 0.5, 0, 1.5]);
      if (a && b) {
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      const c = cam.project([-1.5, 0, i * 0.5]);
      const d = cam.project([1.5, 0, i * 0.5]);
      if (c && d) {
        ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
      }
    }

    // Subtle circular platform ring
    const ringPts = [];
    for (let i = 0; i <= 36; i++) {
      const ang = (i / 36) * TAU;
      const pt = cam.project([Math.cos(ang) * 0.92, 0.004, Math.sin(ang) * 0.92]);
      if (pt) ringPts.push(pt);
    }
    if (ringPts.length > 2) {
      ctx.save();
      ctx.strokeStyle = rgbStr(colors.accent, colors.isLight ? 0.25 : 0.22);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(ringPts[0].x, ringPts[0].y);
      for (let i = 1; i < ringPts.length; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    // Contact shadow beneath athlete
    const shCenter = cam.project([pose.pelvis[0], 0.006, pose.pelvis[2] * 0.35]);
    if (shCenter) {
      ctx.save();
      const sGrad = ctx.createRadialGradient(shCenter.x, shCenter.y, 4, shCenter.x, shCenter.y, shCenter.scale * 0.56);
      sGrad.addColorStop(0, colors.shadow);
      sGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.ellipse(shCenter.x, shCenter.y, shCenter.scale * 0.56, shCenter.scale * 0.19, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    const drawables = [];
    const colorForRole = (role) => {
      if (role === 'primary') return colors.accent;
      if (role === 'secondary') return colors.secondary;
      if (role === 'stabilizer') return mixRgb(colors.body, colors.stabilizer, 0.72);
      if (role === 'head') return colors.head;
      if (role === 'visor') return colors.visor;
      if (role === 'prop') return colors.prop;
      if (role === 'metal') return colors.propMetal;
      if (role === 'bench') return colors.bench;
      return colors.body;
    };

    const addTaper = (a, b, rA, rB, role) => {
      const pa = cam.project(a);
      const pb = cam.project(b);
      if (!pa || !pb) return;
      drawables.push({
        type: 'taper',
        z: (pa.z + pb.z) / 2,
        pa, pb,
        ra: Math.max(2, rA * pa.scale),
        rb: Math.max(2, rB * pb.scale),
        baseColor: colorForRole(role),
        role,
      });
    };

    const addSphere = (pt, r, role, zBias = 0) => {
      const p0 = cam.project(pt);
      if (!p0) return;
      drawables.push({
        type: 'sphere',
        z: p0.z + zBias,
        p: p0,
        r: Math.max(2.5, r * p0.scale),
        baseColor: colorForRole(role),
        role,
      });
    };

    const addQuad = (pts, fillStyle, zBias = 0, strokeStyle = null) => {
      const projs = pts.map((pt) => cam.project(pt));
      if (projs.some((q) => !q)) return;
      const z = projs.reduce((s, q) => s + q.z, 0) / projs.length + zBias;
      drawables.push({ type: 'quad', z, projs, fillStyle, strokeStyle });
    };

    const addDisc = (center, axis, r, color) => {
      const n = vNorm(axis);
      const ref = Math.abs(n[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0];
      const u = vNorm(vCross(n, ref));
      const v = vCross(n, u);
      const pts = [];
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * TAU;
        pts.push(vAdd(center, vAdd(vScale(u, Math.cos(ang) * r), vScale(v, Math.sin(ang) * r))));
      }
      addQuad(pts, rgbStr(color, 0.96), -0.01, rgbStr(shadeRgb(color, 1.35), 0.7));
    };

    // Props
    for (const pr of props) {
      if (pr.type === 'mat') {
        addQuad(
          [[-0.44, 0.008, -1.0], [0.44, 0.008, -1.0], [0.44, 0.008, 0.86], [-0.44, 0.008, 0.86]],
          rgbStr(colors.accent, colors.isLight ? 0.14 : 0.08),
          0.1,
          rgbStr(colors.accent, 0.25),
        );
      } else if (pr.type === 'bench') {
        const y = pr.topY;
        addQuad([[-0.18, y, -0.45], [0.18, y, -0.45], [0.18, y, 0.62], [-0.18, y, 0.62]], rgbStr(colors.bench, 0.96), 0.05);
        addTaper([0, 0.02, -0.35], [0, y, -0.35], 0.036, 0.036, 'prop');
        addTaper([0, 0.02, 0.50], [0, y, 0.50], 0.036, 0.036, 'prop');
        addTaper([-0.20, 0.02, -0.35], [0.20, 0.02, -0.35], 0.028, 0.028, 'prop');
        addTaper([-0.20, 0.02, 0.50], [0.20, 0.02, 0.50], 0.028, 0.028, 'prop');
      } else if (pr.type === 'inclineBench') {
        const y = pr.topY;
        const backOrigin = [0, y, -0.05];
        const lift = (pt) => vAdd(backOrigin, rotX(pt, -pr.angle));
        addQuad([[-0.18, y, -0.42], [0.18, y, -0.42], [0.18, y, -0.05], [-0.18, y, -0.05]], rgbStr(colors.bench, 0.96), 0.05);
        addQuad([lift([-0.18, 0, 0]), lift([0.18, 0, 0]), lift([0.18, 0, 0.72]), lift([-0.18, 0, 0.72])], rgbStr(colors.bench, 0.96), 0.05);
        addTaper([0, 0.02, -0.32], [0, y, -0.32], 0.036, 0.036, 'prop');
        addTaper([0, 0.02, 0.48], lift([0, 0, 0.55]), 0.036, 0.036, 'prop');
      } else if (pr.type === 'seat') {
        addQuad([[-0.22, pr.y, -0.22], [0.22, pr.y, -0.22], [0.22, pr.y, 0.24], [-0.22, pr.y, 0.24]], rgbStr(colors.bench, 0.96), 0.05);
        addTaper([0, 0.02, 0], [0, pr.y, 0], 0.04, 0.04, 'prop');
        if (pr.back) {
          addQuad([[-0.20, pr.y, -0.22], [0.20, pr.y, -0.22], [0.20, 1.05, -0.60], [-0.20, 1.05, -0.60]], rgbStr(colors.bench, 0.92), 0.06);
        }
      } else if (pr.type === 'backBox') {
        addQuad([[-0.24, pr.y, pr.z - 0.14], [0.24, pr.y, pr.z - 0.14], [0.24, pr.y, pr.z + 0.14], [-0.24, pr.y, pr.z + 0.14]], rgbStr(colors.bench, 0.94), 0.05);
        addTaper([-0.18, 0.02, pr.z], [-0.18, pr.y, pr.z], 0.032, 0.032, 'prop');
        addTaper([0.18, 0.02, pr.z], [0.18, pr.y, pr.z], 0.032, 0.032, 'prop');
      } else if (pr.type === 'sled') {
        addQuad([[-0.32, pr.y - 0.18, pr.z], [0.32, pr.y - 0.18, pr.z], [0.32, pr.y + 0.24, pr.z - 0.18], [-0.32, pr.y + 0.24, pr.z - 0.18]], rgbStr(colors.prop, 0.88), -0.02, rgbStr(colors.propMetal, 0.45));
      } else if (pr.type === 'barbell') {
        const dir = vNorm(vSub(pr.r, pr.l));
        const ext = pr.plateR > 0 ? 0.34 : 0.14;
        const barL = vAdd(pr.l, vScale(dir, -ext));
        const barR = vAdd(pr.r, vScale(dir, ext));
        addTaper(barL, barR, pr.radius || 0.020, pr.radius || 0.020, 'metal');
        if (pr.plateR > 0) {
          addDisc(vAdd(pr.l, vScale(dir, -0.22)), dir, pr.plateR, colors.prop);
          addDisc(vAdd(pr.l, vScale(dir, -0.26)), dir, pr.plateR * 0.72, shadeRgb(colors.prop, 0.85));
          addDisc(vAdd(pr.r, vScale(dir, 0.22)), dir, pr.plateR, colors.prop);
          addDisc(vAdd(pr.r, vScale(dir, 0.26)), dir, pr.plateR * 0.72, shadeRgb(colors.prop, 0.85));
        }
      } else if (pr.type === 'dumbbell') {
        addTaper(vAdd(pr.pos, [-0.075, 0, 0]), vAdd(pr.pos, [0.075, 0, 0]), 0.016, 0.016, 'metal');
        addDisc(vAdd(pr.pos, [-0.068, 0, 0]), [1, 0, 0], 0.056, colors.prop);
        addDisc(vAdd(pr.pos, [0.068, 0, 0]), [1, 0, 0], 0.056, colors.prop);
      } else if (pr.type === 'kettlebell') {
        addSphere(pr.pos, 0.095, 'prop');
        addTaper(vAdd(pr.pos, [-0.055, 0.065, 0]), vAdd(pr.pos, [0.055, 0.065, 0]), 0.02, 0.02, 'metal');
      } else if (pr.type === 'pullupBar') {
        addTaper([-0.68, pr.y, 0], [0.68, pr.y, 0], 0.026, 0.026, 'metal');
        addTaper([-0.68, 0.02, 0], [-0.68, pr.y, 0], 0.032, 0.032, 'prop');
        addTaper([0.68, 0.02, 0], [0.68, pr.y, 0], 0.032, 0.032, 'prop');
      } else if (pr.type === 'cableLine') {
        const pa = cam.project(pr.from);
        const pb = cam.project(pr.to);
        if (pa && pb) {
          drawables.push({ type: 'line', z: (pa.z + pb.z) / 2, pa, pb, color: rgbStr(colors.propMetal, 0.78) });
        }
        addSphere(pr.from, 0.035, 'prop');
      }
    }

    // Motion Path Arcs (dashed glowing guide)
    for (const trail of trails) {
      const pts = trail.map((pt) => cam.project(pt)).filter(Boolean);
      if (pts.length >= 2) {
        drawables.push({ type: 'trail', z: -999, pts, color: rgbStr(colors.accent, 0.75) });
      }
    }

    // Sculpted Athletic Mannequin (V-taper torso, delts, biceps, quads, calves, visor head)
    const id = exercise.id;
    const midHip = vLerp(pose.lHip, pose.rHip, 0.5);
    const midSh = vLerp(pose.lSh, pose.rSh, 0.5);
    const waist = vLerp(pose.pelvis, pose.chest, 0.44);

    // Core, Pelvis & V-Taper Chest
    addTaper(pose.lHip, pose.rHip, 0.092, 0.092, roleForPart(id, 'glute'));
    addTaper(midHip, waist, 0.118, 0.105, roleForPart(id, 'core'));
    addTaper(waist, pose.chest, 0.106, 0.152, roleForPart(id, 'chest'));
    addTaper(pose.lSh, pose.rSh, 0.068, 0.068, roleForPart(id, 'back'));

    // Pec pads (gives clear chest definition & front/back cue)
    const chestDir = vNorm(vCross(vSub(pose.rSh, pose.lSh), vSub(pose.chest, pose.pelvis)));
    const pecOff = vScale(chestDir, 0.055);
    addSphere(vAdd(vLerp(pose.chest, pose.lSh, 0.38), pecOff), 0.068, roleForPart(id, 'pec'));
    addSphere(vAdd(vLerp(pose.chest, pose.rSh, 0.38), pecOff), 0.068, roleForPart(id, 'pec'));

    // Neck, sculpted head & directional visor strip
    addTaper(midSh, pose.neck, 0.052, 0.044, 'body');
    addSphere(pose.head, 0.108, 'head');
    const fd = vNorm(pose.faceDir || [0, 0, 1]);
    addSphere(vAdd(pose.head, vScale(fd, 0.072)), 0.054, 'visor', -0.02);

    // Arms (sculpted taper: shoulder → bicep → elbow → forearm → wrist)
    addSphere(pose.lSh, 0.068, roleForPart(id, 'delt'));
    addSphere(pose.rSh, 0.068, roleForPart(id, 'delt'));
    addTaper(pose.lSh, pose.lEl, 0.058, 0.046, roleForPart(id, 'upperArm'));
    addTaper(pose.rSh, pose.rEl, 0.058, 0.046, roleForPart(id, 'upperArm'));
    addSphere(pose.lEl, 0.044, roleForPart(id, 'upperArm'));
    addSphere(pose.rEl, 0.044, roleForPart(id, 'upperArm'));
    addTaper(pose.lEl, pose.lWr, 0.044, 0.032, roleForPart(id, 'forearm'));
    addTaper(pose.rEl, pose.rWr, 0.044, 0.032, roleForPart(id, 'forearm'));
    addSphere(pose.lWr, 0.034, 'body');
    addSphere(pose.rWr, 0.034, 'body');

    // Legs (sculpted taper: quad → knee → calf → ankle → shoe)
    addTaper(pose.lHip, pose.lKn, 0.088, 0.062, roleForPart(id, 'thigh'));
    addTaper(pose.rHip, pose.rKn, 0.088, 0.062, roleForPart(id, 'thigh'));
    addSphere(pose.lKn, 0.058, roleForPart(id, 'thigh'));
    addSphere(pose.rKn, 0.058, roleForPart(id, 'thigh'));
    addTaper(pose.lKn, pose.lAn, 0.058, 0.038, roleForPart(id, 'shin'));
    addTaper(pose.rKn, pose.rAn, 0.058, 0.038, roleForPart(id, 'shin'));
    addTaper(pose.lAn, pose.lFt, 0.042, 0.036, 'prop');
    addTaper(pose.rAn, pose.rFt, 0.042, 0.036, 'prop');

    drawables.sort((a, b) => b.z - a.z);

    for (const d of drawables) {
      if (d.type === 'quad') {
        ctx.fillStyle = d.fillStyle;
        ctx.beginPath();
        ctx.moveTo(d.projs[0].x, d.projs[0].y);
        for (let i = 1; i < d.projs.length; i += 1) ctx.lineTo(d.projs[i].x, d.projs[i].y);
        ctx.closePath();
        ctx.fill();
        if (d.strokeStyle) {
          ctx.strokeStyle = d.strokeStyle;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      } else if (d.type === 'line') {
        ctx.strokeStyle = d.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(d.pa.x, d.pa.y);
        ctx.lineTo(d.pb.x, d.pb.y);
        ctx.stroke();
      } else if (d.type === 'trail') {
        ctx.save();
        ctx.strokeStyle = d.color;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(d.pts[0].x, d.pts[0].y);
        for (let i = 1; i < d.pts.length; i++) ctx.lineTo(d.pts[i].x, d.pts[i].y);
        ctx.stroke();
        ctx.restore();
      } else if (d.type === 'taper') {
        const dx = d.pb.x - d.pa.x;
        const dy = d.pb.y - d.pa.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;

        // Primary muscle glowing aura
        if (d.role === 'primary') {
          ctx.save();
          ctx.strokeStyle = rgbStr(d.baseColor, 0.22 * pulse);
          ctx.lineWidth = d.ra + d.rb + 9;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(d.pa.x, d.pa.y);
          ctx.lineTo(d.pb.x, d.pb.y);
          ctx.stroke();
          ctx.restore();
        }

        const rMax = Math.max(d.ra, d.rb);
        const grad = ctx.createLinearGradient(
          d.pa.x + nx * rMax,
          d.pa.y + ny * rMax,
          d.pa.x - nx * rMax,
          d.pa.y - ny * rMax,
        );
        grad.addColorStop(0, rgbStr(shadeRgb(d.baseColor, 1.24)));
        grad.addColorStop(0.48, rgbStr(d.baseColor));
        grad.addColorStop(1, rgbStr(shadeRgb(d.baseColor, 0.52)));

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(d.pa.x + nx * d.ra, d.pa.y + ny * d.ra);
        ctx.lineTo(d.pb.x + nx * d.rb, d.pb.y + ny * d.rb);
        ctx.lineTo(d.pb.x - nx * d.rb, d.pb.y - ny * d.rb);
        ctx.lineTo(d.pa.x - nx * d.ra, d.pa.y - ny * d.ra);
        ctx.closePath();
        ctx.fill();

        // Rounded joint caps
        ctx.beginPath(); ctx.arc(d.pa.x, d.pa.y, d.ra, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(d.pb.x, d.pb.y, d.rb, 0, TAU); ctx.fill();
      } else if (d.type === 'sphere') {
        if (d.role === 'primary') {
          ctx.save();
          ctx.fillStyle = rgbStr(d.baseColor, 0.2 * pulse);
          ctx.beginPath();
          ctx.arc(d.p.x, d.p.y, d.r + 5, 0, TAU);
          ctx.fill();
          ctx.restore();
        }
        const grad = ctx.createRadialGradient(
          d.p.x - d.r * 0.32,
          d.p.y - d.r * 0.36,
          d.r * 0.1,
          d.p.x,
          d.p.y,
          d.r,
        );
        grad.addColorStop(0, rgbStr(shadeRgb(d.baseColor, 1.38)));
        grad.addColorStop(0.62, rgbStr(d.baseColor));
        grad.addColorStop(1, rgbStr(shadeRgb(d.baseColor, 0.46)));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(d.p.x, d.p.y, d.r, 0, TAU);
        ctx.fill();
      }
    }

    // Crisp on-canvas muscle callout labels pointing directly to body parts
    if (showLabels && mw.callouts && mw.callouts.length) {
      const anchorMap = {
        chest: pose.chest,
        back: pose.chest,
        core: waist,
        glute: pose.pelvis,
        delt: pose.rSh,
        upperArm: vLerp(pose.lSh, pose.lEl, 0.52),
        forearm: vLerp(pose.rEl, pose.rWr, 0.55),
        thigh: vLerp(pose.lHip, pose.lKn, 0.55),
        shin: vLerp(pose.rKn, pose.rAn, 0.52),
      };
      ctx.save();
      ctx.font = '700 10.5px "Segoe UI", system-ui, sans-serif';
      const placed = [];
      const items = mw.callouts.slice(0, 3).map((c, idx) => {
        const pt3 = anchorMap[c.part];
        if (!pt3) return null;
        const p2 = cam.project(pt3);
        if (!p2) return null;
        const side = idx === 1 ? -1 : 1;
        const tw = ctx.measureText(c.label).width;
        const pw = tw + 18;
        const ph = 21;
        const halfW = pw / 2;
        const offsetX = idx === 2 ? side * 86 : side * 74;
        const lx = Math.max(halfW + 10, Math.min(width - halfW - 10, p2.x + offsetX));
        const ly = Math.max(48, Math.min(height - 32, p2.y + (idx === 0 ? -24 : idx === 1 ? 0 : 28)));
        return { c, p2, lx, ly, pw, ph, dotColor: c.tier === 'primary' ? colors.accent : c.tier === 'secondary' ? colors.secondary : colors.stabilizer };
      }).filter(Boolean);

      // Push any overlapping label pills apart vertically
      items.sort((a, b) => a.ly - b.ly);
      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const a = items[i];
          const b = items[j];
          const dx = Math.abs(a.lx - b.lx);
          const minDx = (a.pw + b.pw) / 2 + 8;
          const dy = Math.abs(a.ly - b.ly);
          const minDy = (a.ph + b.ph) / 2 + 6;
          if (dx < minDx && dy < minDy) {
            b.ly = Math.min(height - 32, a.ly + minDy);
          }
        }
      }

      for (const item of items) {
        const { c, p2, lx, ly, pw, ph, dotColor } = item;
        ctx.strokeStyle = rgbStr(dotColor, 0.85);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(p2.x, p2.y);
        ctx.lineTo(lx, ly);
        ctx.stroke();

        ctx.fillStyle = rgbStr(dotColor, 1);
        ctx.beginPath();
        ctx.arc(p2.x, p2.y, 3.2, 0, TAU);
        ctx.fill();

        const px = lx - pw / 2;
        const py = ly - ph / 2;
        ctx.fillStyle = colors.labelBg;
        ctx.strokeStyle = rgbStr(dotColor, 0.85);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(px, py, pw, ph, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = colors.labelInk;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.label, lx, ly + 0.5);
      }
      ctx.restore();
    }

    // Real-time 3D Joint Angle Protractor Arcs & Degree Readouts
    if (showAngles) {
      const specs = JOINT_PROTRACTORS[exercise.id] || [];
      ctx.save();
      ctx.font = '800 10.5px ui-monospace, Consolas, monospace';
      specs.forEach((sp, idx) => {
        const ptA = pose[sp.a];
        const ptV = pose[sp.v];
        const ptB = pose[sp.b];
        if (!ptA || !ptV || !ptB) return;
        const pA = cam.project(ptA);
        const pV = cam.project(ptV);
        const pB = cam.project(ptB);
        if (!pA || !pV || !pB) return;

        const deg = jointAngleDeg(ptA, ptV, ptB);
        const inRange = deg >= sp.min && deg <= sp.max;
        const arcColor = inRange ? colors.accent : colors.stabilizer;

        const ang1 = Math.atan2(pA.y - pV.y, pA.x - pV.x);
        const ang2 = Math.atan2(pB.y - pV.y, pB.x - pV.x);
        let diff = ang2 - ang1;
        while (diff > Math.PI) diff -= TAU;
        while (diff < -Math.PI) diff += TAU;
        const r = Math.min(34, Math.max(18, 0.24 * pV.scale));

        // Translucent angle wedge
        ctx.fillStyle = rgbStr(arcColor, 0.22);
        ctx.strokeStyle = rgbStr(arcColor, 0.95);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(pV.x, pV.y);
        ctx.arc(pV.x, pV.y, r, ang1, ang1 + diff, diff < 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Crisp degree badge near outer arc bisector
        const midAng = ang1 + diff / 2;
        const text = `${sp.name} ${deg}°`;
        const tw = ctx.measureText(text).width;
        const pw = tw + 14;
        const ph = 19;
        const bx = Math.max(pw / 2 + 8, Math.min(width - pw / 2 - 8, pV.x + Math.cos(midAng) * (r + 28)));
        const by = Math.max(46, Math.min(height - 26, pV.y + Math.sin(midAng) * (r + 22) + idx * 4));

        ctx.fillStyle = colors.labelBg;
        ctx.strokeStyle = rgbStr(arcColor, 0.92);
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(bx - pw / 2, by - ph / 2, pw, ph, 9);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = rgbStr(arcColor, 1);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, bx, by + 0.5);
      });
      ctx.restore();
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    if (playing) {
      prevPhase = phase;
      phase = (phase + dt * 0.34 * speed) % 1;
      if (phase < prevPhase) repCount += 1;
      if (scrubEl && document.activeElement !== scrubEl) {
        scrubEl.value = String(Math.round(phase * 100));
      }
    }
    renderFrame();
    rafId = requestAnimationFrame(loop);
  }

  const onPointerDown = (e) => {
    dragging = true;
    dragX = e.clientX;
    dragY = e.clientY;
    stage.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragX;
    const dy = e.clientY - dragY;
    dragX = e.clientX;
    dragY = e.clientY;
    yaw -= dx * 0.011;
    pitch = Math.max(0.02, Math.min(1.05, pitch + dy * 0.008));
  };
  const onPointerUp = () => { dragging = false; };

  stage.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Pause' : 'Play';
    playBtn.setAttribute('aria-label', playing ? 'Pause 3D animation' : 'Play 3D animation');
  });

  labelsBtn.addEventListener('click', () => {
    showLabels = !showLabels;
    labelsBtn.setAttribute('aria-pressed', String(showLabels));
    labelsBtn.classList.toggle('btn-secondary', showLabels);
    labelsBtn.classList.toggle('btn-ghost', !showLabels);
    renderFrame();
  });

  anglesBtn.addEventListener('click', () => {
    showAngles = !showAngles;
    anglesBtn.setAttribute('aria-pressed', String(showAngles));
    anglesBtn.classList.toggle('btn-secondary', showAngles);
    anglesBtn.classList.toggle('btn-ghost', !showAngles);
    renderFrame();
  });

  scrubEl.addEventListener('input', (e) => {
    playing = false;
    playBtn.textContent = 'Play';
    playBtn.setAttribute('aria-label', 'Play 3D animation');
    phase = Number(e.target.value) / 100;
    renderFrame();
  });

  speedEl.addEventListener('change', (e) => {
    speed = Number(e.target.value) || 1;
  });

  container.querySelectorAll('.viewer3d-angle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      yaw = Number(btn.dataset.yaw);
      pitch = Number(btn.dataset.pitch);
      renderFrame();
    });
  });

  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    },
  };
}

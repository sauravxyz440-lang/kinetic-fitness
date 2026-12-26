// Kinetic 3D Exercise Form Viewer — Zero-dependency real-time 3D articulated mannequin
// Renders depth-sorted, studio-shaded 3D capsules, target muscle highlights, and 3D gym props.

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
const vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// Smooth repetition wave: 0 -> 1 -> 0 with brief realistic pauses
function repWave(t) {
  const s = 0.5 - 0.5 * Math.cos(t * TAU);
  return Math.pow(s, 0.92);
}

// Parse hex color into [r, g, b]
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

function shadeRgb(rgb, factor) {
  return [
    Math.min(255, Math.max(0, rgb[0] * factor)),
    Math.min(255, Math.max(0, rgb[1] * factor)),
    Math.min(255, Math.max(0, rgb[2] * factor)),
  ];
}

// Read live theme + accent colors from CSS custom properties
function readThemeColors() {
  const cs = getComputedStyle(document.documentElement);
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  const accentHex = cs.getPropertyValue('--accent').trim() || (isLight ? '#3f7d12' : '#a3e635');
  const accent = hexToRgb(accentHex);
  const secondary = isLight ? [14, 116, 144] : [34, 211, 238];
  const body = isLight ? [120, 134, 126] : [132, 148, 139];
  const head = isLight ? [102, 116, 108] : [156, 172, 162];
  const prop = isLight ? [60, 68, 63] : [76, 86, 80];
  const propMetal = isLight ? [140, 150, 145] : [196, 206, 200];
  const bench = isLight ? [52, 62, 56] : [42, 49, 45];
  const bgTop = isLight ? '#edf2ee' : '#101613';
  const bgBot = isLight ? '#dde5de' : '#080b09';
  const grid = isLight ? 'rgba(16, 28, 19, 0.09)' : 'rgba(255, 255, 255, 0.065)';
  const shadow = isLight ? 'rgba(16, 28, 19, 0.18)' : 'rgba(0, 0, 0, 0.45)';
  return { isLight, accent, secondary, body, head, prop, propMetal, bench, bgTop, bgBot, grid, shadow };
}

// Map bone names to muscle groups for automatic primary/secondary highlight
function muscleForPart(part, primary, secondary = []) {
  const has = (m) => primary === m || secondary.includes(m);
  const weight = (muscles) => {
    if (muscles.includes(primary)) return 'primary';
    if (muscles.some((m) => secondary.includes(m))) return 'secondary';
    return 'body';
  };
  if (part === 'torsoUpper') return weight(['Chest', 'Back']);
  if (part === 'torsoLower') return weight(['Core', 'Back']);
  if (part === 'upperArm') return weight(['Shoulders', 'Arms']);
  if (part === 'forearm') return weight(['Arms']);
  if (part === 'thigh') return weight(['Legs', 'Cardio']);
  if (part === 'shin') return weight(['Legs']);
  if (part === 'pelvis') return weight(['Legs', 'Core', 'Mobility']);
  return has('Mobility') && part === 'spine' ? 'primary' : 'body';
}

// Rotate point around X axis centered at origin
function rotX(p, rad) {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
}

// Helper: build upright standing skeleton base
function standingPose() {
  return {
    pelvis: [0, 0.94, 0],
    chest: [0, 1.33, 0],
    neck: [0, 1.47, 0],
    head: [0, 1.63, 0],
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

// Helper: build prone plank skeleton base (facing down along +Z)
function plankPose(hipDrop = 0) {
  const yBase = 0.06;
  return {
    pelvis: [0, 0.34 - hipDrop, -0.05],
    chest: [0, 0.39, 0.34],
    neck: [0, 0.41, 0.48],
    head: [0, 0.43, 0.62],
    lSh: [-0.19, 0.36, 0.38],
    rSh: [0.19, 0.36, 0.38],
    lEl: [-0.23, 0.18, 0.36],
    rEl: [0.23, 0.18, 0.36],
    lWr: [-0.23, yBase, 0.38],
    rWr: [0.23, yBase, 0.38],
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

// Helper: build supine bench skeleton (head toward +Z, feet toward -Z)
function benchLiePose(benchTopY = 0.45) {
  return {
    pelvis: [0, benchTopY + 0.09, -0.08],
    chest: [0, benchTopY + 0.11, 0.28],
    neck: [0, benchTopY + 0.10, 0.42],
    head: [0, benchTopY + 0.14, 0.56],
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

// Exercise-specific 3D kinematics & props for ALL 25 exercises
function evaluateExercise(exerciseId, phase) {
  const w = repWave(phase); // 0 = start/rest, 1 = peak/bottom
  const p = standingPose();
  const props = []; // { type, ... }
  let label = w > 0.7 ? 'Peak Position' : w < 0.2 ? 'Starting Setup' : 'Controlled Tempo';

  switch (exerciseId) {
    case 'barbell-bench-press': {
      const b = benchLiePose(0.45);
      const press = 1 - w; // 0 = bar on chest, 1 = lockout
      b.lEl = [lerp(-0.38, -0.30, press), lerp(0.48, 0.76, press), lerp(0.22, 0.30, press)];
      b.rEl = [lerp(0.38, 0.30, press), lerp(0.48, 0.76, press), lerp(0.22, 0.30, press)];
      b.lWr = [-0.36, lerp(0.68, 1.00, press), lerp(0.24, 0.32, press)];
      b.rWr = [0.36, lerp(0.68, 1.00, press), lerp(0.24, 0.32, press)];
      props.push({ type: 'bench', topY: 0.45 });
      props.push({ type: 'barbell', l: b.lWr, r: b.rWr, plateR: 0.17 });
      label = press < 0.25 ? 'Lower to Mid-Chest' : press > 0.8 ? 'Full Lockout' : phase < 0.5 ? 'Lowering (2s)' : 'Press Up';
      return { pose: b, props, label, defaultYaw: 0.85, defaultPitch: 0.36 };
    }

    case 'incline-db-press': {
      const ang = 0.52; // ~30 deg
      const backOrigin = [0, 0.44, -0.05];
      const lift = (pt) => vAdd(backOrigin, rotX(pt, -ang));
      const b = benchLiePose(0.45);
      b.chest = lift([0, 0.10, 0.35]);
      b.neck = lift([0, 0.10, 0.50]);
      b.head = lift([0, 0.14, 0.64]);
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
      label = press < 0.25 ? 'Deep Upper-Chest Stretch' : press > 0.8 ? 'Press Overhead & Slightly In' : 'Control Tempo';
      return { pose: b, props, label, defaultYaw: 0.9, defaultPitch: 0.34 };
    }

    case 'push-ups': {
      const k = w; // 1 = bottom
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
      label = k > 0.78 ? 'Chest Near Floor' : k < 0.2 ? 'Rigid Plank Top' : phase < 0.5 ? '2s Lowering' : 'Press Up';
      return { pose: b, props, label, defaultYaw: 1.05, defaultPitch: 0.32 };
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
      label = squeeze > 0.78 ? 'Squeeze at Center' : squeeze < 0.2 ? 'Open Chest Stretch' : 'Hug the Tree Arc';
      return { pose: p, props, label, defaultYaw: 0.45, defaultPitch: 0.22 };
    }

    case 'pull-ups': {
      const barY = 2.08;
      const pull = w; // 1 = chin over bar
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
      label = pull > 0.78 ? 'Chin Over Bar' : pull < 0.2 ? 'Active Dead Hang' : phase < 0.5 ? 'Drive Elbows Down' : 'Control Descent';
      return { pose: p, props, label, defaultYaw: 0.45, defaultPitch: 0.18 };
    }

    case 'barbell-row': {
      const pull = w;
      p.pelvis = [0, 0.86, -0.12];
      p.chest = [0, 1.13, 0.22];
      p.neck = [0, 1.21, 0.34];
      p.head = [0, 1.32, 0.46];
      p.lSh = [-0.21, 1.17, 0.26];
      p.rSh = [0.21, 1.17, 0.26];
      p.lKn = [-0.13, 0.48, 0.05];
      p.rKn = [0.13, 0.48, 0.05];
      p.lEl = [-0.27, lerp(0.92, 1.14, pull), lerp(0.28, 0.04, pull)];
      p.rEl = [0.27, lerp(0.92, 1.14, pull), lerp(0.28, 0.04, pull)];
      p.lWr = [-0.30, lerp(0.60, 0.95, pull), lerp(0.32, 0.18, pull)];
      p.rWr = [0.30, lerp(0.60, 0.95, pull), lerp(0.32, 0.18, pull)];
      props.push({ type: 'barbell', l: p.lWr, r: p.rWr, plateR: 0.15 });
      label = pull > 0.78 ? 'Pull to Lower Ribs' : pull < 0.2 ? 'Flat-Back Hinge' : 'Squeeze Shoulder Blades';
      return { pose: p, props, label, defaultYaw: 1.0, defaultPitch: 0.25 };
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
      label = pull > 0.78 ? 'Pull to Upper Chest' : pull < 0.2 ? 'Full Lat Stretch' : 'Elbows Down';
      return { pose: p, props, label, defaultYaw: 0.65, defaultPitch: 0.2 };
    }

    case 'single-arm-db-row': {
      const pull = w;
      p.pelvis = [0, 0.82, -0.10];
      p.chest = [0, 0.90, 0.28];
      p.neck = [0, 0.92, 0.42];
      p.head = [0, 0.98, 0.56];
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
      label = pull > 0.78 ? 'Row Toward Hip' : pull < 0.2 ? 'Full Scapular Stretch' : 'Keep Hips Square';
      return { pose: p, props, label, defaultYaw: 1.15, defaultPitch: 0.26 };
    }

    case 'back-squat': {
      const sq = w; // 1 = bottom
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
      label = sq > 0.78 ? 'Hit Depth · Neutral Spine' : sq < 0.2 ? 'Tall Brace & Breathe' : phase < 0.5 ? 'Sit Between Hips' : 'Drive Midfoot Up';
      return { pose: p, props, label, defaultYaw: 0.85, defaultPitch: 0.2 };
    }

    case 'romanian-deadlift': {
      const h = w; // 1 = deep hip hinge
      p.pelvis = [0, lerp(0.94, 0.86, h), lerp(0, -0.22, h)];
      p.chest = [0, lerp(1.33, 1.00, h), lerp(0, 0.24, h)];
      p.neck = [0, lerp(1.47, 1.04, h), lerp(0, 0.36, h)];
      p.head = [0, lerp(1.63, 1.11, h), lerp(0, 0.48, h)];
      p.lSh = vAdd(p.chest, [-0.20, 0.02, 0.03]);
      p.rSh = vAdd(p.chest, [0.20, 0.02, 0.03]);
      p.lKn = [-0.13, lerp(0.50, 0.48, h), lerp(0.02, -0.02, h)];
      p.rKn = [0.13, lerp(0.50, 0.48, h), lerp(0.02, -0.02, h)];
      p.lEl = [p.lSh[0] - 0.03, lerp(1.12, 0.72, h), lerp(0.04, 0.22, h)];
      p.rEl = [p.rSh[0] + 0.03, lerp(1.12, 0.72, h), lerp(0.04, 0.22, h)];
      p.lWr = [-0.25, lerp(0.82, 0.42, h), lerp(0.10, 0.16, h)];
      p.rWr = [0.25, lerp(0.82, 0.42, h), lerp(0.10, 0.16, h)];
      props.push({ type: 'barbell', l: p.lWr, r: p.rWr, plateR: 0.17 });
      label = h > 0.78 ? 'Hamstring Stretch' : h < 0.2 ? 'Stand Tall · Glutes On' : 'Push Hips Back';
      return { pose: p, props, label, defaultYaw: 1.08, defaultPitch: 0.2 };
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
      label = sq > 0.78 ? 'Deep Front-Leg Load' : sq < 0.2 ? 'Tall Split Stance' : 'Drive Front Foot';
      return { pose: p, props, label, defaultYaw: 1.05, defaultPitch: 0.22 };
    }

    case 'leg-press': {
      const ext = 1 - w; // 0 = bent, 1 = extended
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
      label = ext < 0.25 ? '90° Bend · Hips Down' : ext > 0.8 ? 'Soft Knee Finish' : 'Press Smoothly';
      return { pose: p, props, label, defaultYaw: 1.15, defaultPitch: 0.22 };
    }

    case 'overhead-press': {
      const pr = w;
      p.lEl = [-0.28, lerp(1.22, 1.66, pr), lerp(0.18, 0.02, pr)];
      p.rEl = [0.28, lerp(1.22, 1.66, pr), lerp(0.18, 0.02, pr)];
      p.lWr = [-0.30, lerp(1.44, 1.96, pr), lerp(0.14, 0.02, pr)];
      p.rWr = [0.30, lerp(1.44, 1.96, pr), lerp(0.14, 0.02, pr)];
      p.head = [0, 1.63, lerp(0, -0.05, Math.sin(pr * Math.PI))];
      props.push({ type: 'barbell', l: p.lWr, r: p.rWr, plateR: 0.14 });
      label = pr > 0.78 ? 'Stack Overhead' : pr < 0.2 ? 'Front Rack Brace' : 'Press Vertically';
      return { pose: p, props, label, defaultYaw: 0.55, defaultPitch: 0.16 };
    }

    case 'lateral-raise': {
      const up = w;
      p.lEl = [-lerp(0.27, 0.50, up), lerp(1.13, 1.40, up), lerp(0.02, 0.12, up)];
      p.rEl = [lerp(0.27, 0.50, up), lerp(1.13, 1.40, up), lerp(0.02, 0.12, up)];
      p.lWr = [-lerp(0.28, 0.74, up), lerp(0.88, 1.38, up), lerp(0.06, 0.22, up)];
      p.rWr = [lerp(0.28, 0.74, up), lerp(0.88, 1.38, up), lerp(0.06, 0.22, up)];
      props.push({ type: 'dumbbell', pos: p.lWr });
      props.push({ type: 'dumbbell', pos: p.rWr });
      label = up > 0.78 ? 'Stop at Shoulder Height' : up < 0.2 ? 'Relaxed Traps' : 'Lead With Elbows';
      return { pose: p, props, label, defaultYaw: 0.25, defaultPitch: 0.18 };
    }

    case 'face-pull': {
      const pull = w;
      p.lEl = [-lerp(0.22, 0.44, pull), lerp(1.40, 1.46, pull), lerp(0.32, -0.02, pull)];
      p.rEl = [lerp(0.22, 0.44, pull), lerp(1.40, 1.46, pull), lerp(0.32, -0.02, pull)];
      p.lWr = [-lerp(0.10, 0.38, pull), lerp(1.42, 1.62, pull), lerp(0.56, 0.06, pull)];
      p.rWr = [lerp(0.10, 0.38, pull), lerp(1.42, 1.62, pull), lerp(0.56, 0.06, pull)];
      props.push({ type: 'cableLine', from: [0, 1.62, 1.25], to: vLerp(p.lWr, p.rWr, 0.5) });
      label = pull > 0.78 ? 'External Rotation Hold' : pull < 0.2 ? 'Reach Forward' : 'Pull Toward Nose';
      return { pose: p, props, label, defaultYaw: 0.75, defaultPitch: 0.2 };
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
      label = c > 0.78 ? 'Squeeze at Top' : c < 0.2 ? 'Full Extension' : 'Keep Elbows Pinned';
      return { pose: p, props, label, defaultYaw: 0.55, defaultPitch: 0.18 };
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
      label = ext > 0.78 ? 'Split Rope · Full Lock' : ext < 0.2 ? '90° Hinge Top' : 'Lock Elbows at Sides';
      return { pose: p, props, label, defaultYaw: 0.75, defaultPitch: 0.2 };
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
      label = lift > 0.78 ? 'Curl Pelvis Up' : lift < 0.2 ? 'No Swing Start' : 'Control Descent';
      return { pose: p, props, label, defaultYaw: 0.95, defaultPitch: 0.16 };
    }

    case 'plank-hold': {
      const breath = Math.sin(phase * TAU) * 0.014;
      const b = plankPose(breath);
      props.push({ type: 'mat' });
      label = 'Brace Core · Breathe Steady';
      return { pose: b, props, label, defaultYaw: 1.08, defaultPitch: 0.28 };
    }

    case 'kb-swing': {
      const snap = w; // 0 = back hinge, 1 = tall hip snap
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
      label = snap > 0.78 ? 'Crisp Hip Snap' : snap < 0.2 ? 'Load Hips Back' : 'Float the Bell';
      return { pose: p, props, label, defaultYaw: 1.08, defaultPitch: 0.22 };
    }

    case 'burpees': {
      // 3-phase cycle: plank/floor -> squat -> jump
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
        return { pose: b, props, label, defaultYaw: 1.05, defaultPitch: 0.28 };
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
        return { pose: p, props, label, defaultYaw: 1.05, defaultPitch: 0.28 };
      }
      const k = Math.sin(((phase - 0.65) / 0.35) * Math.PI);
      const jumpY = k * 0.24;
      Object.keys(p).forEach((key) => {
        p[key] = [p[key][0], p[key][1] + jumpY, p[key][2]];
      });
      p.lEl = [-0.22, 1.64 + jumpY, 0.02];
      p.rEl = [0.22, 1.64 + jumpY, 0.02];
      p.lWr = [-0.18, 1.94 + jumpY, 0.04];
      p.rWr = [0.18, 1.94 + jumpY, 0.04];
      props.push({ type: 'mat' });
      label = 'Explode & Land Softly';
      return { pose: p, props, label, defaultYaw: 1.05, defaultPitch: 0.28 };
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
      return { pose: b, props, label, defaultYaw: 1.1, defaultPitch: 0.28 };
    }

    case 'world-greatest-stretch': {
      const open = w; // 0 = elbow drop, 1 = sky reach rotation
      p.pelvis = [0, 0.44, -0.05];
      p.chest = [0, 0.68, 0.28];
      p.neck = [0, 0.74, 0.42];
      p.head = [0, 0.84, 0.54];
      p.lSh = [-0.18, 0.70, 0.30];
      p.rSh = [0.18, 0.70, 0.30];
      // Front left leg bent forward, back right leg straight
      p.lHip = [-0.12, 0.44, -0.02];
      p.lKn = [-0.16, 0.42, 0.40];
      p.lAn = [-0.16, 0.08, 0.42];
      p.lFt = [-0.16, 0.04, 0.56];
      p.rHip = [0.12, 0.44, -0.08];
      p.rKn = [0.14, 0.26, -0.44];
      p.rAn = [0.14, 0.08, -0.82];
      p.rFt = [0.14, 0.03, -0.88];
      // Right hand planted, left arm rotates skyward
      p.rEl = [0.22, 0.38, 0.34];
      p.rWr = [0.22, 0.05, 0.36];
      p.lEl = [lerp(-0.18, -0.26, open), lerp(0.38, 1.02, open), lerp(0.32, 0.22, open)];
      p.lWr = [lerp(-0.12, -0.28, open), lerp(0.22, 1.38, open), lerp(0.34, 0.16, open)];
      props.push({ type: 'mat' });
      label = open > 0.78 ? 'Open Chest Skyward' : open < 0.2 ? 'Drop Elbow to Ankle' : 'Breathe Into Rotation';
      return { pose: p, props, label, defaultYaw: 0.95, defaultPitch: 0.26 };
    }

    case 'cat-cow-thoracic': {
      const cat = Math.sin(phase * TAU); // +1 rounded cat, -1 arched cow
      const spineCurve = cat * 0.14;
      p.pelvis = [0, 0.54, -0.34];
      p.chest = [0, 0.56 + spineCurve, 0.08];
      p.neck = [0, 0.58 + spineCurve * 0.5, 0.28];
      p.head = [0, cat > 0 ? 0.48 : 0.68, 0.42];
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
      label = cat > 0.35 ? 'Cat — Exhale & Round' : cat < -0.35 ? 'Cow — Inhale & Lift' : 'Flow Smoothly';
      return { pose: p, props, label, defaultYaw: 1.18, defaultPitch: 0.24 };
    }

    default:
      return { pose: p, props, label, defaultYaw: 0.55, defaultPitch: 0.2 };
  }
}

export function mountExercise3D(container, exercise) {
  const initialEval = evaluateExercise(exercise.id, 0);
  let yaw = initialEval.defaultYaw;
  let pitch = initialEval.defaultPitch;
  let distance = 3.25;
  let playing = true;
  let speed = 1;
  let phase = 0;
  let lastTs = performance.now();
  let rafId = null;
  let dragging = false;
  let dragX = 0;
  let dragY = 0;

  container.innerHTML = `
    <div class="viewer3d-stage" id="v3d-stage">
      <canvas class="viewer3d-canvas" id="v3d-canvas" aria-label="Interactive 3D form model for ${exercise.name}"></canvas>
      <div class="viewer3d-hud-top">
        <span class="viewer3d-badge">3D LIVE</span>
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
    </div>
    <div class="viewer3d-angles" role="group" aria-label="Camera angle presets">
      <button type="button" class="chip viewer3d-angle-btn" data-yaw="0" data-pitch="0.16">Front</button>
      <button type="button" class="chip viewer3d-angle-btn" data-yaw="0.72" data-pitch="0.22">3/4 View</button>
      <button type="button" class="chip viewer3d-angle-btn" data-yaw="1.52" data-pitch="0.18">Side</button>
      <button type="button" class="chip viewer3d-angle-btn" data-yaw="3.14" data-pitch="0.18">Back</button>
      <span class="viewer3d-legend">
        <span class="v3d-dot primary"></span> ${exercise.muscle}
        ${exercise.secondary?.length ? `<span class="v3d-dot secondary"></span> ${exercise.secondary[0]}` : ''}
      </span>
    </div>
  `;

  const canvas = container.querySelector('#v3d-canvas');
  const stage = container.querySelector('#v3d-stage');
  const ctx = canvas.getContext('2d');
  const phaseEl = container.querySelector('#v3d-phase');
  const playBtn = container.querySelector('#v3d-play');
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

  // Camera projection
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
    const focal = Math.min(width, height) * 1.12;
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
    const { pose, props, label } = evaluateExercise(exercise.id, phase);
    if (phaseEl && phaseEl.textContent !== label) phaseEl.textContent = label;

    // Background gradient
    const bg = ctx.createRadialGradient(width * 0.5, height * 0.35, 20, width * 0.5, height * 0.5, width * 0.72);
    bg.addColorStop(0, colors.bgTop);
    bg.addColorStop(1, colors.bgBot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const cam = buildCamera([0, 0.88, 0]);

    // Draw 3D studio floor grid
    ctx.strokeStyle = colors.grid;
    ctx.lineWidth = 1;
    const gridN = 3;
    for (let i = -gridN; i <= gridN; i += 1) {
      const a = cam.project([i * 0.5, 0, -gridN * 0.5]);
      const b = cam.project([i * 0.5, 0, gridN * 0.5]);
      if (a && b) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      const c = cam.project([-gridN * 0.5, 0, i * 0.5]);
      const d = cam.project([gridN * 0.5, 0, i * 0.5]);
      if (c && d) {
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(d.x, d.y);
        ctx.stroke();
      }
    }

    // Contact shadow ellipse beneath athlete
    const shCenter = cam.project([pose.pelvis[0], 0.005, pose.pelvis[2] * 0.4]);
    if (shCenter) {
      ctx.save();
      ctx.fillStyle = colors.shadow;
      ctx.beginPath();
      ctx.ellipse(shCenter.x, shCenter.y, shCenter.scale * 0.48, shCenter.scale * 0.16, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    // Collect depth-sorted drawables
    const drawables = [];
    const lightDir = vNorm([0.5, 0.85, 0.65]);

    const colorForRole = (role) => {
      if (role === 'primary') return colors.accent;
      if (role === 'secondary') return colors.secondary;
      if (role === 'head') return colors.head;
      if (role === 'prop') return colors.prop;
      if (role === 'metal') return colors.propMetal;
      if (role === 'bench') return colors.bench;
      return colors.body;
    };

    const addCapsule = (a, b, r, role) => {
      const pa = cam.project(a);
      const pb = cam.project(b);
      if (!pa || !pb) return;
      const z = (pa.z + pb.z) / 2;
      const dir = vNorm(vSub(b, a));
      const lit = 0.62 + 0.42 * Math.abs(vDot(vCross(dir, [0, 0, 1]), lightDir) + 0.35);
      drawables.push({
        type: 'capsule',
        z,
        pa,
        pb,
        ra: Math.max(2, r * pa.scale),
        rb: Math.max(2, r * pb.scale),
        baseColor: colorForRole(role),
        lit: Math.min(1.22, Math.max(0.55, lit)),
        role,
      });
    };

    const addSphere = (pt, r, role) => {
      const p0 = cam.project(pt);
      if (!p0) return;
      drawables.push({
        type: 'sphere',
        z: p0.z,
        p: p0,
        r: Math.max(2.5, r * p0.scale),
        baseColor: colorForRole(role),
        role,
      });
    };

    const addQuad = (pts, fillStyle, zBias = 0) => {
      const projs = pts.map((pt) => cam.project(pt));
      if (projs.some((q) => !q)) return;
      const z = projs.reduce((s, q) => s + q.z, 0) / projs.length + zBias;
      drawables.push({ type: 'quad', z, projs, fillStyle });
    };

    // Props
    for (const pr of props) {
      if (pr.type === 'mat') {
        addQuad(
          [
            [-0.42, 0.008, -1.0],
            [0.42, 0.008, -1.0],
            [0.42, 0.008, 0.85],
            [-0.42, 0.008, 0.85],
          ],
          colors.isLight ? 'rgba(63,125,18,0.14)' : 'rgba(163,230,53,0.09)',
          0.1,
        );
      } else if (pr.type === 'bench') {
        const y = pr.topY;
        addQuad([[-0.18, y, -0.45], [0.18, y, -0.45], [0.18, y, 0.62], [-0.18, y, 0.62]], rgbStr(colors.bench, 0.96), 0.05);
        addCapsule([0, 0.02, -0.35], [0, y, -0.35], 0.04, 'prop');
        addCapsule([0, 0.02, 0.50], [0, y, 0.50], 0.04, 'prop');
        addCapsule([-0.18, 0.02, -0.35], [0.18, 0.02, -0.35], 0.03, 'prop');
        addCapsule([-0.18, 0.02, 0.50], [0.18, 0.02, 0.50], 0.03, 'prop');
      } else if (pr.type === 'inclineBench') {
        const y = pr.topY;
        const backOrigin = [0, y, -0.05];
        const lift = (pt) => vAdd(backOrigin, rotX(pt, -pr.angle));
        addQuad([[-0.18, y, -0.42], [0.18, y, -0.42], [0.18, y, -0.05], [-0.18, y, -0.05]], rgbStr(colors.bench, 0.96), 0.05);
        addQuad([lift([-0.18, 0, 0]), lift([0.18, 0, 0]), lift([0.18, 0, 0.72]), lift([-0.18, 0, 0.72])], rgbStr(colors.bench, 0.96), 0.05);
        addCapsule([0, 0.02, -0.32], [0, y, -0.32], 0.04, 'prop');
        addCapsule([0, 0.02, 0.48], lift([0, 0, 0.55]), 0.04, 'prop');
      } else if (pr.type === 'seat') {
        addQuad([[-0.22, pr.y, -0.22], [0.22, pr.y, -0.22], [0.22, pr.y, 0.24], [-0.22, pr.y, 0.24]], rgbStr(colors.bench, 0.96), 0.05);
        addCapsule([0, 0.02, 0], [0, pr.y, 0], 0.04, 'prop');
        if (pr.back) {
          addQuad([[-0.20, pr.y, -0.22], [0.20, pr.y, -0.22], [0.20, 1.05, -0.60], [-0.20, 1.05, -0.60]], rgbStr(colors.bench, 0.92), 0.06);
        }
      } else if (pr.type === 'backBox') {
        addQuad([[-0.24, pr.y, pr.z - 0.14], [0.24, pr.y, pr.z - 0.14], [0.24, pr.y, pr.z + 0.14], [-0.24, pr.y, pr.z + 0.14]], rgbStr(colors.bench, 0.94), 0.05);
        addCapsule([-0.18, 0.02, pr.z], [-0.18, pr.y, pr.z], 0.035, 'prop');
        addCapsule([0.18, 0.02, pr.z], [0.18, pr.y, pr.z], 0.035, 'prop');
      } else if (pr.type === 'sled') {
        addQuad([[-0.32, pr.y - 0.18, pr.z], [0.32, pr.y - 0.18, pr.z], [0.32, pr.y + 0.24, pr.z - 0.18], [-0.32, pr.y + 0.24, pr.z - 0.18]], rgbStr(colors.prop, 0.85), -0.02);
      } else if (pr.type === 'barbell') {
        const dir = vNorm(vSub(pr.r, pr.l));
        const ext = pr.plateR > 0 ? 0.30 : 0.14;
        const barL = vAdd(pr.l, vScale(dir, -ext));
        const barR = vAdd(pr.r, vScale(dir, ext));
        addCapsule(barL, barR, pr.radius || 0.022, 'metal');
        if (pr.plateR > 0) {
          addSphere(vAdd(pr.l, vScale(dir, -0.22)), pr.plateR * 0.65, 'prop');
          addSphere(vAdd(pr.r, vScale(dir, 0.22)), pr.plateR * 0.65, 'prop');
        }
      } else if (pr.type === 'dumbbell') {
        addSphere(vAdd(pr.pos, [-0.07, 0, 0]), 0.055, 'prop');
        addSphere(vAdd(pr.pos, [0.07, 0, 0]), 0.055, 'prop');
        addCapsule(vAdd(pr.pos, [-0.06, 0, 0]), vAdd(pr.pos, [0.06, 0, 0]), 0.02, 'metal');
      } else if (pr.type === 'kettlebell') {
        addSphere(pr.pos, 0.095, 'prop');
        addCapsule(vAdd(pr.pos, [-0.06, 0.07, 0]), vAdd(pr.pos, [0.06, 0.07, 0]), 0.022, 'metal');
      } else if (pr.type === 'pullupBar') {
        addCapsule([-0.68, pr.y, 0], [0.68, pr.y, 0], 0.028, 'metal');
        addCapsule([-0.68, 0.02, 0], [-0.68, pr.y, 0], 0.032, 'prop');
        addCapsule([0.68, 0.02, 0], [0.68, pr.y, 0], 0.032, 'prop');
      } else if (pr.type === 'cableLine') {
        const pa = cam.project(pr.from);
        const pb = cam.project(pr.to);
        if (pa && pb) {
          drawables.push({ type: 'line', z: (pa.z + pb.z) / 2, pa, pb, color: rgbStr(colors.propMetal, 0.72) });
        }
      }
    }

    // Athletic Mannequin Bones (with target muscle coloring)
    const pri = exercise.muscle;
    const sec = exercise.secondary || [];
    const midHip = vLerp(pose.lHip, pose.rHip, 0.5);
    const midSh = vLerp(pose.lSh, pose.rSh, 0.5);

    addCapsule(pose.lHip, pose.rHip, 0.085, muscleForPart('pelvis', pri, sec));
    addCapsule(midHip, vLerp(pose.pelvis, pose.chest, 0.5), 0.11, muscleForPart('torsoLower', pri, sec));
    addCapsule(vLerp(pose.pelvis, pose.chest, 0.5), pose.chest, 0.135, muscleForPart('torsoUpper', pri, sec));
    addCapsule(pose.lSh, pose.rSh, 0.072, muscleForPart('torsoUpper', pri, sec));
    addCapsule(midSh, pose.neck, 0.055, 'body');
    addSphere(pose.head, 0.105, 'head');

    // Arms
    addCapsule(pose.lSh, pose.lEl, 0.054, muscleForPart('upperArm', pri, sec));
    addCapsule(pose.rSh, pose.rEl, 0.054, muscleForPart('upperArm', pri, sec));
    addCapsule(pose.lEl, pose.lWr, 0.044, muscleForPart('forearm', pri, sec));
    addCapsule(pose.rEl, pose.rWr, 0.044, muscleForPart('forearm', pri, sec));

    // Legs
    addCapsule(pose.lHip, pose.lKn, 0.078, muscleForPart('thigh', pri, sec));
    addCapsule(pose.rHip, pose.rKn, 0.078, muscleForPart('thigh', pri, sec));
    addCapsule(pose.lKn, pose.lAn, 0.056, muscleForPart('shin', pri, sec));
    addCapsule(pose.rKn, pose.rAn, 0.056, muscleForPart('shin', pri, sec));
    addCapsule(pose.lAn, pose.lFt, 0.042, 'body');
    addCapsule(pose.rAn, pose.rFt, 0.042, 'body');

    // Joint spheres for polished mannequin silhouette
    [pose.lSh, pose.rSh].forEach((j) => addSphere(j, 0.062, muscleForPart('upperArm', pri, sec)));
    [pose.lEl, pose.rEl].forEach((j) => addSphere(j, 0.044, muscleForPart('forearm', pri, sec)));
    [pose.lWr, pose.rWr].forEach((j) => addSphere(j, 0.036, 'body'));
    [pose.lKn, pose.rKn].forEach((j) => addSphere(j, 0.058, muscleForPart('thigh', pri, sec)));

    // Sort far-to-near (painter's algorithm)
    drawables.sort((a, b) => b.z - a.z);

    for (const d of drawables) {
      if (d.type === 'quad') {
        ctx.fillStyle = d.fillStyle;
        ctx.beginPath();
        ctx.moveTo(d.projs[0].x, d.projs[0].y);
        for (let i = 1; i < d.projs.length; i += 1) ctx.lineTo(d.projs[i].x, d.projs[i].y);
        ctx.closePath();
        ctx.fill();
      } else if (d.type === 'line') {
        ctx.strokeStyle = d.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(d.pa.x, d.pa.y);
        ctx.lineTo(d.pb.x, d.pb.y);
        ctx.stroke();
      } else if (d.type === 'capsule') {
        const dx = d.pb.x - d.pa.x;
        const dy = d.pb.y - d.pa.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const r = (d.ra + d.rb) / 2;

        // Subtle glowing halo on primary target muscle
        if (d.role === 'primary') {
          ctx.save();
          ctx.strokeStyle = rgbStr(d.baseColor, 0.25);
          ctx.lineWidth = r * 2 + 8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(d.pa.x, d.pa.y);
          ctx.lineTo(d.pb.x, d.pb.y);
          ctx.stroke();
          ctx.restore();
        }

        const grad = ctx.createLinearGradient(
          d.pa.x + nx * r,
          d.pa.y + ny * r,
          d.pa.x - nx * r,
          d.pa.y - ny * r,
        );
        grad.addColorStop(0, rgbStr(shadeRgb(d.baseColor, d.lit * 1.15)));
        grad.addColorStop(0.5, rgbStr(shadeRgb(d.baseColor, d.lit * 0.96)));
        grad.addColorStop(1, rgbStr(shadeRgb(d.baseColor, d.lit * 0.56)));

        ctx.strokeStyle = grad;
        ctx.lineWidth = r * 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(d.pa.x, d.pa.y);
        ctx.lineTo(d.pb.x, d.pb.y);
        ctx.stroke();
      } else if (d.type === 'sphere') {
        const grad = ctx.createRadialGradient(
          d.p.x - d.r * 0.3,
          d.p.y - d.r * 0.35,
          d.r * 0.12,
          d.p.x,
          d.p.y,
          d.r,
        );
        grad.addColorStop(0, rgbStr(shadeRgb(d.baseColor, 1.32)));
        grad.addColorStop(0.65, rgbStr(d.baseColor));
        grad.addColorStop(1, rgbStr(shadeRgb(d.baseColor, 0.5)));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(d.p.x, d.p.y, d.r, 0, TAU);
        ctx.fill();
      }
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    if (playing) {
      phase = (phase + dt * 0.34 * speed) % 1;
      if (scrubEl && document.activeElement !== scrubEl) {
        scrubEl.value = String(Math.round(phase * 100));
      }
    }
    renderFrame();
    rafId = requestAnimationFrame(loop);
  }

  // Orbit pointer interactions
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
  const onPointerUp = () => {
    dragging = false;
  };
  stage.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Pause' : 'Play';
    playBtn.setAttribute('aria-label', playing ? 'Pause 3D animation' : 'Play 3D animation');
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

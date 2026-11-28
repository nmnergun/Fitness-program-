// Hareket çizimleri: her hareket için başlangıç (a) ve bitiş (b) pozu.
// Çizim alanı 120×100, zemin y=92. Figür iki poz arasında yumuşakça animasyon yapar;
// başlangıç pozu soluk olarak arkada kalır.
const toe = (A, d = 6) => [A[0] + d, A[1]];
// Yandan görünüm: H baş, S omuz, P kalça, K diz, A ayak bileği, E dirsek, W bilek
const side = ({H, S, P, K, A, E, W, toeDir = 6}) => ({head: H, lines: [[S, P], [P, K, A, toe(A, toeDir)], [S, E, W]]});
// Önden görünüm: kollar iki yana
const front = ({H, hipY = 56, L, R, legs}) => ({
  head: H,
  lines: [[[52, 30], [68, 30]], [[60, 27], [60, hipY]], [[55, hipY], [65, hipY]], [[52, 30], ...L], [[68, 30], ...R], ...legs]
});
const standLegs = [[[55, 56], [54, 74], [53, 92]], [[65, 56], [66, 74], [67, 92]]];

const FLOOR = '<line x1="6" y1="92" x2="114" y2="92" class="eq-floor"/>';
const rect = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" class="eq"/>`;
const line = (x1, y1, x2, y2, cls = 'eq') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>`;

const EX = {
  'Barbell Squat': {
    a: side({H: [52, 20], S: [52, 30], P: [52, 58], K: [54, 75], A: [52, 92], E: [43, 35], W: [49, 28]}),
    b: side({H: [55, 31], S: [50, 40], P: [37, 66], K: [59, 70], A: [52, 92], E: [41, 45], W: [47, 38]}),
    dyn: [{t: 'plate', at: 'W'}], eq: FLOOR
  },
  'Bench Press': {
    a: {head: [26, 54], lines: [[[34, 57], [64, 58]], [[64, 58], [84, 58], [88, 90], [94, 90]], [[38, 57], [40, 43], [41, 29]]]},
    b: {head: [26, 54], lines: [[[34, 57], [64, 58]], [[64, 58], [84, 58], [88, 90], [94, 90]], [[38, 57], [32, 63], [41, 48]]]},
    dyn: [{t: 'plate', at: [[41, 29], [41, 48]]}],
    eq: FLOOR + rect(18, 62, 66, 5) + line(26, 67, 26, 92) + line(76, 67, 76, 92)
  },
  'Seated Cable Row': {
    a: side({H: [42, 30], S: [41, 40], P: [38, 70], K: [62, 62], A: [84, 72], E: [56, 47], W: [72, 54], toeDir: 4}),
    b: side({H: [38, 30], S: [38, 40], P: [38, 70], K: [62, 62], A: [84, 72], E: [26, 50], W: [46, 52], toeDir: 4}),
    cable: [108, 54], dyn: [{t: 'db', at: 'W'}],
    eq: FLOOR + rect(26, 72, 30, 5) + line(90, 62, 90, 80) + rect(104, 20, 10, 72)
  },
  'Romanian Deadlift': {
    a: side({H: [52, 20], S: [52, 30], P: [52, 58], K: [53, 75], A: [52, 92], E: [53, 44], W: [54, 57]}),
    b: side({H: [78, 40], S: [70, 45], P: [44, 58], K: [50, 75], A: [52, 92], E: [70, 59], W: [69, 73]}),
    dyn: [{t: 'plate', at: 'W'}], eq: FLOOR
  },
  'Lateral Raise': {
    a: front({H: [60, 18], L: [[50, 44], [49, 57]], R: [[70, 44], [71, 57]], legs: standLegs}),
    b: front({H: [60, 18], L: [[39, 30], [26, 30]], R: [[81, 30], [94, 30]], legs: standLegs}),
    dyn: [{t: 'db', at: [[49, 57], [26, 30]]}, {t: 'db', at: [[71, 57], [94, 30]]}], eq: FLOOR
  },
  'Cable Crunch': {
    a: {head: [68, 32], lines: [[[64, 41], [58, 66]], [[58, 66], [58, 90], [38, 91]], [[64, 41], [72, 45], [68, 35]]]},
    b: {head: [88, 64], lines: [[[80, 58], [58, 66]], [[58, 66], [58, 90], [38, 91]], [[80, 58], [85, 70], [88, 62]]]},
    cable: [100, 4], eq: FLOOR + rect(96, 2, 14, 90)
  },
  'Leg Press': {
    a: {head: [20, 43], lines: [[[25, 52], [37, 78]], [[37, 78], [58, 64], [76, 46]], [[25, 52], [34, 66], [42, 74]]]},
    b: {head: [20, 43], lines: [[[25, 52], [37, 78]], [[37, 78], [46, 54], [61, 61]], [[25, 52], [34, 66], [42, 74]]]},
    dyn: [{t: 'pad', at: [[79, 49], [64, 64]], ang: -45}],
    eq: FLOOR + line(16, 50, 32, 84, 'eq thick') + line(32, 84, 50, 84, 'eq thick') + line(40, 84, 40, 92) + line(64, 92, 100, 40, 'eq-floor')
  },
  'Lat Pulldown': {
    a: side({H: [48, 30], S: [48, 40], P: [50, 68], K: [70, 68], A: [72, 90], E: [54, 25], W: [58, 11]}),
    b: side({H: [47, 30], S: [48, 40], P: [50, 68], K: [70, 68], A: [72, 90], E: [42, 50], W: [56, 38]}),
    cable: [58, 0], dyn: [{t: 'pad', at: 'W', ang: 0, len: 22}],
    eq: FLOOR + rect(38, 70, 26, 5) + line(50, 75, 50, 92) + line(66, 62, 78, 62, 'eq thick')
  },
  'Incline Dumbbell Press': {
    a: {head: [23, 37], lines: [[[28, 46], [46, 70]], [[46, 70], [66, 70], [70, 92], [76, 92]], [[28, 46], [41, 36], [53, 27]]]},
    b: {head: [23, 37], lines: [[[28, 46], [46, 70]], [[46, 70], [66, 70], [70, 92], [76, 92]], [[28, 46], [22, 60], [35, 45]]]},
    dyn: [{t: 'db', at: 'W'}],
    eq: FLOOR + line(18, 40, 40, 76, 'eq thick') + line(40, 76, 62, 76, 'eq thick') + line(44, 76, 44, 92)
  },
  'Seated Leg Curl': {
    a: side({H: [40, 28], S: [40, 38], P: [44, 66], K: [66, 66], A: [88, 66], E: [46, 52], W: [54, 62], toeDir: 0}),
    b: side({H: [40, 28], S: [40, 38], P: [44, 66], K: [66, 66], A: [62, 88], E: [46, 52], W: [54, 62], toeDir: 0}),
    dyn: [{t: 'roll', at: [[88, 70], [66, 88]]}],
    eq: FLOOR + rect(30, 68, 36, 5) + line(30, 30, 30, 70, 'eq thick') + line(46, 73, 46, 92) + `<circle cx="68" cy="61" r="4" class="eq"/>`
  },
  'Shoulder Press': {
    a: side({H: [47, 30], S: [50, 40], P: [50, 68], K: [70, 68], A: [72, 90], E: [44, 50], W: [55, 32]}),
    b: side({H: [47, 30], S: [50, 40], P: [50, 68], K: [70, 68], A: [72, 90], E: [53, 24], W: [55, 9]}),
    dyn: [{t: 'db', at: 'W'}],
    eq: FLOOR + rect(36, 70, 26, 5) + line(42, 34, 42, 70, 'eq thick') + line(50, 75, 50, 92)
  },
  'Biceps Curl': {
    a: side({H: [56, 20], S: [56, 30], P: [56, 58], K: [57, 75], A: [56, 92], E: [56, 44], W: [58, 58]}),
    b: side({H: [56, 20], S: [56, 30], P: [56, 58], K: [57, 75], A: [56, 92], E: [56, 44], W: [67, 34]}),
    dyn: [{t: 'db', at: 'W'}], eq: FLOOR
  },
  'Pallof Press': {
    a: side({H: [58, 21], S: [57, 31], P: [55, 58], K: [61, 75], A: [56, 92], E: [56, 46], W: [66, 42]}),
    b: side({H: [58, 21], S: [57, 31], P: [55, 58], K: [61, 75], A: [56, 92], E: [72, 37], W: [86, 40]}),
    cable: [12, 42], dyn: [{t: 'db', at: 'W'}], eq: FLOOR + rect(4, 20, 10, 72)
  },
  'Hack Squat': {
    a: side({H: [34, 19], S: [37, 28], P: [44, 56], K: [52, 74], A: [62, 90], E: [43, 37], W: [39, 28]}),
    b: side({H: [23, 36], S: [26, 45], P: [32, 72], K: [54, 66], A: [62, 90], E: [32, 54], W: [28, 45]}),
    eq: FLOOR + line(14, 80, 42, 6, 'eq thick') + line(56, 92, 80, 86, 'eq thick')
  },
  'Chest-Supported Row': {
    a: side({H: [63, 37], S: [56, 44], P: [36, 64], K: [26, 77], A: [20, 92], E: [58, 58], W: [60, 72]}),
    b: side({H: [63, 37], S: [56, 44], P: [36, 64], K: [26, 77], A: [20, 92], E: [44, 46], W: [51, 59]}),
    dyn: [{t: 'db', at: 'W'}],
    eq: FLOOR + line(34, 72, 62, 46, 'eq thick') + line(42, 66, 42, 92) + line(30, 92, 54, 92, 'eq thick')
  },
  'Machine Chest Press': {
    a: side({H: [42, 30], S: [41, 40], P: [40, 70], K: [60, 70], A: [62, 92], E: [30, 47], W: [50, 42]}),
    b: side({H: [42, 30], S: [41, 40], P: [40, 70], K: [60, 70], A: [62, 92], E: [57, 41], W: [73, 41]}),
    dyn: [{t: 'pad', at: 'W', ang: 90, len: 10}],
    eq: FLOOR + rect(26, 72, 28, 5) + line(32, 32, 32, 72, 'eq thick') + line(40, 77, 40, 92)
  },
  'Hip Thrust': {
    a: {head: [24, 55], lines: [[[32, 60], [50, 82]], [[50, 82], [70, 66], [72, 92], [78, 92]], [[32, 60], [40, 72], [50, 76]]]},
    b: {head: [25, 53], lines: [[[32, 60], [55, 62]], [[55, 62], [74, 62], [72, 92], [78, 92]], [[32, 60], [43, 60], [55, 56]]]},
    dyn: [{t: 'plate', at: [[50, 75], [55, 55]], r: 7}],
    eq: FLOOR + rect(10, 62, 24, 30)
  },
  'Reverse Pec Deck': {
    a: front({H: [60, 18], hipY: 60, L: [[52, 38], [57, 34]], R: [[68, 38], [63, 34]], legs: [[[55, 60], [53, 76], [53, 92]], [[65, 60], [67, 76], [67, 92]]]}),
    b: front({H: [60, 18], hipY: 60, L: [[40, 31], [27, 32]], R: [[80, 31], [93, 32]], legs: [[[55, 60], [53, 76], [53, 92]], [[65, 60], [67, 76], [67, 92]]]}),
    dyn: [{t: 'db', at: [[57, 34], [27, 32]]}, {t: 'db', at: [[63, 34], [93, 32]]}],
    eq: FLOOR + rect(46, 62, 28, 5) + line(60, 67, 60, 92)
  },
  'Triceps Pushdown': {
    a: side({H: [52, 20], S: [52, 30], P: [52, 58], K: [54, 75], A: [52, 92], E: [54, 46], W: [66, 37]}),
    b: side({H: [53, 20], S: [52, 30], P: [52, 58], K: [54, 75], A: [52, 92], E: [54, 46], W: [61, 63]}),
    cable: [70, 2], eq: FLOOR + line(60, 2, 80, 2, 'eq thick')
  },
  'Hanging Knee Raise': {
    a: side({H: [55, 19], S: [60, 26], P: [60, 54], K: [61, 72], A: [60, 90], E: [60, 17], W: [60, 7], toeDir: 3}),
    b: side({H: [55, 19], S: [60, 26], P: [60, 54], K: [80, 51], A: [82, 72], E: [60, 17], W: [60, 7], toeDir: 4}),
    eq: line(30, 6, 90, 6, 'eq thick') + line(30, 6, 30, 92) + line(90, 6, 90, 92) + FLOOR
  }
};

const DUR = '2.8s';
const anim = (attr, a, b) => a === b ? '' : `<animate attributeName="${attr}" values="${a};${b};${a}" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="${DUR}" repeatCount="indefinite"/>`;
const pts = l => l.map(p => p.join(',')).join(' ');
const wrist = pose => { const arm = pose.lines[2]; return arm[arm.length - 1]; };

function figure(pose, ghost, other) {
  const cls = ghost ? 'fig ghost' : 'fig';
  let s = `<g class="${cls}"><circle cx="${pose.head[0]}" cy="${pose.head[1]}" r="6">`;
  if (other) s += anim('cx', pose.head[0], other.head[0]) + anim('cy', pose.head[1], other.head[1]);
  s += '</circle>';
  pose.lines.forEach((l, i) => {
    s += `<polyline points="${pts(l)}">${other ? anim('points', pts(l), pts(other.lines[i])) : ''}</polyline>`;
  });
  return s + '</g>';
}

function dynEl(d, ex) {
  const [pa, pb] = d.at === 'W' ? [wrist(ex.a), wrist(ex.b)] : d.at;
  const move = (x, y) => anim(x, pa[0], pb[0]) + anim(y, pa[1], pb[1]);
  if (d.t === 'plate') return `<circle class="eqa ring" cx="${pa[0]}" cy="${pa[1]}" r="${d.r || 6}">${move('cx', 'cy')}</circle>`;
  if (d.t === 'db') return `<circle class="eqa fill" cx="${pa[0]}" cy="${pa[1]}" r="3.4">${move('cx', 'cy')}</circle>`;
  if (d.t === 'roll') return `<circle class="eqa ring" cx="${pa[0]}" cy="${pa[1]}" r="4">${move('cx', 'cy')}</circle>`;
  if (d.t === 'pad') {
    const len = d.len || 16, r = (d.ang || 0) * Math.PI / 180, dx = Math.cos(r) * len / 2, dy = Math.sin(r) * len / 2;
    const f = (p, s) => (p + s).toFixed(1);
    return `<line class="eqa thick" x1="${f(pa[0], -dx)}" y1="${f(pa[1], -dy)}" x2="${f(pa[0], dx)}" y2="${f(pa[1], dy)}">`
      + anim('x1', f(pa[0], -dx), f(pb[0], -dx)) + anim('y1', f(pa[1], -dy), f(pb[1], -dy))
      + anim('x2', f(pa[0], dx), f(pb[0], dx)) + anim('y2', f(pa[1], dy), f(pb[1], dy)) + '</line>';
  }
  return '';
}

export function exerciseFigure(name, size = 'sm') {
  const ex = EX[name];
  if (!ex) return '';
  const wa = wrist(ex.a), wb = wrist(ex.b);
  const cable = ex.cable ? `<line class="cable" x1="${ex.cable[0]}" y1="${ex.cable[1]}" x2="${wa[0]}" y2="${wa[1]}">${anim('x2', wa[0], wb[0])}${anim('y2', wa[1], wb[1])}</line>` : '';
  return `<svg class="ex-fig ${size}" viewBox="0 0 120 100" role="img" aria-label="${name} hareket çizimi">`
    + (ex.eq || '') + figure(ex.a, true) + cable + figure(ex.a, false, ex.b)
    + (ex.dyn || []).map(d => dynEl(d, ex)).join('') + '</svg>';
}

// Whole-cube rotations as face relabellings (conjugations): a symmetry of the
// cube's state space. Relabelling the faces by a rotation R maps a cube C to
// R(C); a solution of R(C) maps back through R^-1, move for move, same length.
// Also the inverse cube: solving C^-1 and inverting its moves solves C.
// Pure: no clock, no environment, no I/O. (Geometry: facelet positions in 3D,
// faces U R F D L B, rows read as the face is seen from outside.)

export const FACES = 'URFDLB';

const NORMALS = [
  [0, 1, 0],
  [1, 0, 0],
  [0, 0, 1],
  [0, -1, 0],
  [-1, 0, 0],
  [0, 0, -1],
];

function posOf(f, r, c) {
  switch (f) {
    case 0: return [c - 1, 1, r - 1];
    case 1: return [1, 1 - r, 1 - c];
    case 2: return [c - 1, 1 - r, 1];
    case 3: return [c - 1, -1, 1 - r];
    case 4: return [-1, 1 - r, c - 1];
    default: return [1 - c, 1 - r, -1];
  }
}

const posToIdx = new Map();
for (let f = 0; f < 6; f++) {
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) posToIdx.set(f + '|' + posOf(f, r, c).join(','), [r, c]);
  }
}
const normalToFace = new Map(NORMALS.map((n, i) => [n.join(','), i]));
const mul = (M, v) => [0, 1, 2].map((i) => M[i][0] * v[0] + M[i][1] * v[1] + M[i][2] * v[2]);
const matMul = (A, B) =>
  [0, 1, 2].map((i) => [0, 1, 2].map((j) => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j]));
const matKey = (M) => M.flat().join(',');
const RX = [
  [1, 0, 0],
  [0, 0, -1],
  [0, 1, 0],
];
const RY = [
  [0, 0, 1],
  [0, 1, 0],
  [-1, 0, 0],
];

/** The 24 rotations of the cube, each {perm, faceMap}: perm[new] = old facelet index, faceMap[old face] = new face. */
export const ROTATIONS = (() => {
  const seen = new Set();
  const queue = [
    [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
  ];
  const out = [];
  while (queue.length > 0) {
    const M = queue.pop();
    if (seen.has(matKey(M))) continue;
    seen.add(matKey(M));
    const perm = new Array(54);
    for (let f = 0; f < 6; f++) {
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const nf = normalToFace.get(mul(M, NORMALS[f]).join(','));
          const [nr, nc] = posToIdx.get(nf + '|' + mul(M, posOf(f, r, c)).join(','));
          perm[nf * 9 + nr * 3 + nc] = f * 9 + r * 3 + c;
        }
      }
    }
    out.push({ perm, faceMap: NORMALS.map((n) => normalToFace.get(mul(M, n).join(','))) });
    queue.push(matMul(RX, M), matMul(RY, M));
  }
  return out;
})();

/** The facelet string of the cube relabelled by rotation `rot`. */
export function rotateFacelets(s, rot) {
  const out = new Array(54);
  for (let nw = 0; nw < 54; nw++) out[nw] = FACES[rot.faceMap[FACES.indexOf(s[rot.perm[nw]])]];
  return out.join('');
}

/** A move list on the relabelled cube, mapped back to the original cube's faces. */
export function unrotateMoves(moves, rot) {
  const inv = new Array(6);
  rot.faceMap.forEach((nf, of) => {
    inv[nf] = of;
  });
  return moves.map((m) => inv[(m / 3) | 0] * 3 + (m % 3));
}

/** The inverse of a move list: reversed, each move inverted. */
export function invertMoves(moves) {
  return moves
    .slice()
    .reverse()
    .map((m) => ((m / 3) | 0) * 3 + (m % 3 === 0 ? 2 : m % 3 === 2 ? 0 : 1));
}

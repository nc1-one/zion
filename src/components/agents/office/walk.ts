// Where things stand in the 3D office, and how people walk between them:
// aisle points, what blocks the way, and the shortest route between two points.

export type P = { x: number; z: number };
export type AgentSpot = "coord" | "care" | "desk" | "content" | "reports";
export type Target = AgentSpot | "people" | "out";

export const SEAT: Record<AgentSpot, P> = {
  coord: { x: -3.2, z: -0.4 },
  care: { x: -0.85, z: -1.5 },
  desk: { x: 1.65, z: -1.5 },
  content: { x: -0.85, z: 1.0 },
  reports: { x: 1.65, z: 1.0 },
};
export const TEAM: P = { x: 4.2, z: -0.35 };
export const INBOX: P = { x: -5.1, z: 0.75 };
export const DONE: P = { x: 5.95, z: 0.95 };
export const BACK = -3.3;
export const COFFEE: P = { x: 4.4, z: BACK + 0.3 };
export const SHELF: P = { x: -4.6, z: BACK + 0.2 };

// Aisle points. Edges join points with a clear straight line between them.
const NODES: Record<string, P> = {
  bl: { x: -1.95, z: -2.3 },
  bm: { x: 0.4, z: -2.3 },
  br: { x: 2.75, z: -2.3 },
  ml: { x: -1.95, z: 0.08 },
  mm: { x: 0.4, z: 0.08 },
  mr: { x: 2.75, z: 0.08 },
  cb: { x: 0.4, z: -1.6 },
  vb: { x: 0.4, z: -0.95 },
  cf: { x: 0.4, z: 1.0 },
  vf: { x: 0.4, z: 1.55 },
  ce: { x: -2.2, z: -0.45 },
  ta: { x: 2.9, z: 1.05 },
  td: { x: 4.2, z: 1.05 },
  dd: { x: 4.95, z: 1.0 },
  coffee: { x: COFFEE.x, z: -2.35 },
  shelf: { x: SHELF.x + 0.2, z: -2.35 },
  window: { x: -2.7, z: -2.45 },
};
const EDGES: [string, string][] = [
  ["bl", "bm"], ["bm", "br"], ["ml", "mm"], ["mm", "mr"], ["bl", "ml"], ["br", "mr"],
  ["cb", "bm"], ["cb", "vb"], ["vb", "mm"], ["cf", "mm"], ["cf", "vf"],
  ["ce", "ml"], ["ce", "bl"], ["mr", "ta"], ["ta", "td"], ["td", "dd"],
  ["coffee", "br"], ["shelf", "bl"], ["window", "bl"],
];
const LINKS: Record<string, string[]> = {};
for (const [a, b] of EDGES) {
  (LINKS[a] ??= []).push(b);
  (LINKS[b] ??= []).push(a);
}

// The aisle point each seat is left and reached by.
const EXIT: Record<AgentSpot, string> = { coord: "ce", care: "cb", desk: "cb", content: "cf", reports: "cf" };

// Where someone stands to hand work to a desk, and which way they face.
// Facing is the turn from +z: 0 faces the camera side, PI faces the back wall.
export const DROP: Record<Target, { node: string; face: number }> = {
  coord: { node: "ml", face: -Math.PI / 2 },
  care: { node: "vb", face: -Math.PI / 2 },
  desk: { node: "vb", face: Math.PI / 2 },
  content: { node: "vf", face: -Math.PI / 2 },
  reports: { node: "vf", face: Math.PI / 2 },
  people: { node: "td", face: Math.PI },
  out: { node: "dd", face: Math.PI / 2 },
};

// Places to stretch their legs, and a desk to visit for a chat.
export const WANDER: { node: string; face: number }[] = [
  { node: "coffee", face: Math.PI },
  { node: "shelf", face: Math.PI },
  { node: "window", face: Math.PI },
  { node: "vb", face: Math.PI / 2 },
  { node: "vf", face: -Math.PI / 2 },
  { node: "td", face: Math.PI },
];

// Desks, chairs, counters, and plants, as [x0, z0, x1, z1].
const BLOCKS: [number, number, number, number][] = [
  ...(["care", "desk", "content", "reports"] as const).map((s): [number, number, number, number] => [SEAT[s].x - 0.6, SEAT[s].z - 0.3, SEAT[s].x + 0.6, SEAT[s].z + 0.84]),
  [-3.8, -0.7, -2.6, 0.44],
  [TEAM.x - 1.05, TEAM.z - 0.3, TEAM.x + 1.05, TEAM.z + 0.84],
  [INBOX.x - 0.55, INBOX.z - 0.3, INBOX.x + 0.55, INBOX.z + 0.3],
  [DONE.x - 0.55, DONE.z - 0.3, DONE.x + 0.55, DONE.z + 0.3],
  [COFFEE.x - 0.6, BACK, COFFEE.x + 0.6, COFFEE.z + 0.25],
  [SHELF.x - 0.6, BACK, SHELF.x + 0.6, SHELF.z + 0.18],
];
const PAD = 0.18;

// Where a dropped person may land: inside the room and in view.
export const BOUNDS = { x0: -5.9, x1: 6.7, z0: -2.7, z1: 2.4 };

export const node = (id: string) => NODES[id];
export const exitOf = (spot: AgentSpot) => NODES[EXIT[spot]];

// Does the segment a→b pass through a block? (Liang–Barsky clipping.)
function blocked(a: P, b: P) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  return BLOCKS.some(([x0, z0, x1, z1]) => {
    let t0 = 0;
    let t1 = 1;
    const edges: [number, number][] = [
      [-dx, a.x - (x0 - PAD)],
      [dx, x1 + PAD - a.x],
      [-dz, a.z - (z0 - PAD)],
      [dz, z1 + PAD - a.z],
    ];
    for (const [p, q] of edges) {
      if (p === 0) {
        if (q < 0) return false;
      } else {
        const r = q / p;
        if (p < 0) t0 = Math.max(t0, r);
        else t1 = Math.min(t1, r);
        if (t0 > t1) return false;
      }
    }
    return t1 - t0 > 0.02;
  });
}

// Moves a point out of any block it is inside, and into the room.
export function free(p: P): P {
  let { x, z } = p;
  x = Math.min(Math.max(x, BOUNDS.x0), BOUNDS.x1);
  z = Math.min(Math.max(z, BOUNDS.z0), BOUNDS.z1);
  for (const [x0, z0, x1, z1] of BLOCKS) {
    const a = x0 - PAD;
    const b = x1 + PAD;
    const c = z0 - PAD;
    const d = z1 + PAD;
    if (x > a && x < b && z > c && z < d) {
      const out = [
        { x: a - 0.01, z, k: x - a },
        { x: b + 0.01, z, k: b - x },
        { x, z: c - 0.01, k: z - c },
        { x, z: d + 0.01, k: d - z },
      ].sort((m, n) => m.k - n.k)[0];
      x = out.x;
      z = out.z;
    }
  }
  return { x, z };
}

const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.z - b.z);

// Shortest route between aisle points (Dijkstra; the graph is tiny).
function route(from: string, to: string): { path: string[]; length: number } {
  const best: Record<string, number> = { [from]: 0 };
  const prev: Record<string, string> = {};
  const open = new Set([from]);
  while (open.size) {
    let here = "";
    for (const id of open) if (!here || best[id] < best[here]) here = id;
    open.delete(here);
    if (here === to) break;
    for (const next of LINKS[here] ?? []) {
      const cost = best[here] + dist(NODES[here], NODES[next]);
      if (cost < (best[next] ?? Infinity)) {
        best[next] = cost;
        prev[next] = here;
        open.add(next);
      }
    }
  }
  const path = [to];
  while (path[0] !== from && prev[path[0]]) path.unshift(prev[path[0]]);
  if (path[0] !== from) return { path: [from, to], length: Infinity };
  return { path, length: best[to] };
}

// From anywhere in the room: the aisle point to join, reachable in a straight
// line, that makes the whole walk to `to` shortest.
function join(from: P, to: string) {
  let best = { path: [to], length: Infinity };
  for (const id of Object.keys(NODES)) {
    if (blocked(from, NODES[id])) continue;
    const r = route(id, to);
    const length = dist(from, NODES[id]) + r.length;
    if (length < best.length) best = { path: r.path, length };
  }
  return best.path;
}

// The points to walk through from where someone is to an aisle point.
// Seated people leave by their seat's exit; anyone else joins the nearest aisle.
export function plan(from: P, seated: AgentSpot | null, to: string): P[] {
  const ids = seated ? route(EXIT[seated], to).path : join(from, to);
  const points = ids.map((id) => NODES[id]);
  if (!seated && dist(from, points[0]) < 0.05) points.shift();
  return points;
}

// The way back to a seat: to its exit, then into the chair.
export function planHome(from: P, seated: AgentSpot | null, spot: AgentSpot): P[] {
  if (seated === spot) return [];
  if (dist(from, SEAT[spot]) < 0.7) return [SEAT[spot]];
  return [...plan(from, seated, EXIT[spot]), SEAT[spot]];
}

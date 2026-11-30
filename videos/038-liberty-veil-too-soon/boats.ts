// Where the boats of the harbor lie: steamboats and a few grey warships around Bedloe's Island, kept out of the lens
// paths of the water shots. Shared by world.ts (the hulls) and cast.ts (their smoke and steam puffs).
import { rng } from "../../src/engine/paint";
import { ISL, CITY_Z, WY } from "./story";

export type Boat = { x: number; z: number; yaw: number; len: number; war: boolean };
/** camera positions (x, z) of the shots out on the water: boats stay off the line from each to the island */
const LENSES: [number, number][] = [[78, 150], [46, 92], [84, 118], [-40, 86]];
const segDist = (px: number, pz: number, ax: number, az: number, bx: number, bz: number) => {
  const dx = bx - ax, dz = bz - az, u = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(px - ax - u * dx, pz - az - u * dz);
};
export const BOATS: Boat[] = (() => {
  const r = rng(3886), out: Boat[] = [];
  for (let i = 0; out.length < 34 && i < 600; i++) {
    const a = r() * Math.PI * 2, d = ISL + 16 + r() * 170, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (z < CITY_Z + 30) continue;
    if (LENSES.some(([cx, cz]) => segDist(x, z, cx, cz, 0, 0) < 11 || Math.hypot(x - cx, z - cz) < 16)) continue;
    if (out.some((o) => Math.hypot(o.x - x, o.z - z) < 16)) continue;
    const war = out.length % 7 === 3;
    out.push({ x, z, yaw: r() * Math.PI * 2, len: war ? 30 + r() * 6 : 12 + r() * 8, war });
  }
  return out;
})();
/** the steamboat that passes the statue in the last shot: x at time t (seconds), fixed z */
export const PASS_Z = 52;
export const passX = (t: number) => -36 + (t - 62.6) * 3.4;

/** funnel top of a boat (world), where its smoke and steam come out */
export const funnelTop = (o: Boat, k = 0): [number, number, number] => {
  const x = -o.len * 0.12 + k * o.len * 0.18;
  return [o.x + x * Math.cos(o.yaw), WY + 6.8, o.z - x * Math.sin(o.yaw)];
};

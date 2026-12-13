export function groundHeightAt(x: number, z: number): number {
  // Flatten crash/landing zone around (0, -16) and center combat basin
  const distToPad = Math.hypot(x, z + 16);
  const flatFactor = smoothstep(distToPad, 8, 24);

  const gentleWaves =
    Math.sin(x * 0.055) * Math.cos(z * 0.055) * 1.15 +
    Math.sin(x * 0.13 + z * 0.09) * 0.42;

  // Natural crater rim rising outside playable radius (64m+)
  const r = Math.hypot(x, z);
  const rim = Math.max(0, r - 64) * 0.48 + Math.max(0, r - 85) * 0.9;

  return gentleWaves * flatFactor + rim;
}

export function marsGroundHeightAt(x: number, z: number): number {
  // Flatten Ares-01 Futuristic Base & Mars Starship landing compound
  const distToBase = Math.hypot(x, z + 15);
  const flatFactor = smoothstep(distToBase, 11, 27);

  const dunes =
    Math.sin(x * 0.048 + 0.7) * Math.cos(z * 0.052) * 1.25 +
    Math.sin(x * 0.11 - z * 0.08) * 0.48;

  // Natural Martian canyon rim rising outside playable basin (64m+)
  const r = Math.hypot(x, z);
  const canyonRim = Math.max(0, r - 64) * 0.56 + Math.max(0, r - 84) * 1.05;

  return dunes * flatFactor + canyonRim;
}

export function andromedaGroundHeightAt(x: number, z: number): number {
  // Flat science outpost landing zone around (0, -16) and central plaza
  const distToLz = Math.hypot(x, z + 16);
  const flatFactor = smoothstep(distToLz, 11, 28);

  // Glacial valleys + terraced lush greenery knolls across a vast basin
  const hills =
    Math.sin(x * 0.044 + 0.3) * Math.cos(z * 0.041 - 0.4) * 1.55 +
    Math.sin(x * 0.11 + z * 0.085) * 0.52 +
    Math.cos(x * 0.022 - z * 0.025) * 0.85;

  // Shallow carved glacial lake depressions
  const lakeA = 1 - smoothstep(Math.hypot(x + 34, z + 30), 6, 15);
  const lakeB = 1 - smoothstep(Math.hypot(x - 38, z + 26), 5, 14);
  const lakeC = 1 - smoothstep(Math.hypot(x + 14, z - 48), 6, 16);
  const lakeDip = (lakeA + lakeB + lakeC) * -1.45;

  // Towering crystalline mountain ring rising outside expanded playable basin (92m+)
  const r = Math.hypot(x, z);
  const peakRim = Math.max(0, r - 92) * 0.62 + Math.max(0, r - 114) * 1.15;

  return hills * flatFactor + lakeDip + peakRim;
}

function smoothstep(x: number, min: number, max: number): number {
  if (x <= min) return 0;
  if (x >= max) return 1;
  const t = (x - min) / (max - min);
  return t * t * (3 - 2 * t);
}

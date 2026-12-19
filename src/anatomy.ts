export type Anatomy = {
  // The height of the shoulder joint and distance between shoulders and hips
  // set leg leverage, stride length and the lean of the back.
  stand: number;
  span: number;
  chest: number;
  depth: number;
  waist: number;
  rise: number;
  reach: number;
  neck: number;
  skull: number;
  cheek: number;
  snout: number;
  bridge: number;
  ankle: number;
  paw: number;
  foot: number;
  scale: number;
};

export const frames: Anatomy[] = [
  // Husky. Deep chest, substantial wrists, pronounced double coat.
  {
    stand: 0.76,
    span: 0.81,
    chest: 0.326,
    depth: 0.34,
    waist: 0.82,
    rise: 0.468,
    reach: 0.235,
    neck: 0.269,
    skull: 1.04,
    cheek: 1.03,
    snout: 0.542,
    bridge: 0.169,
    ankle: 0.068,
    paw: 0.104,
    foot: 0.133,
    scale: 1.03,
  },
  // Vizsla. Lean and high on the leg, long neck, square muzzle.
  {
    stand: 0.825,
    span: 0.854,
    chest: 0.268,
    depth: 0.309,
    waist: 0.698,
    rise: 0.482,
    reach: 0.265,
    neck: 0.197,
    skull: 0.88,
    cheek: 0.99,
    snout: 0.634,
    bridge: 0.159,
    ankle: 0.057,
    paw: 0.086,
    foot: 0.125,
    scale: 1.045,
  },
  // Whippet. Sprinter's deep keel, tucked abdomen and long arched loin.
  {
    stand: 0.864,
    span: 0.898,
    chest: 0.215,
    depth: 0.305,
    waist: 0.52,
    rise: 0.538,
    reach: 0.279,
    neck: 0.16,
    skull: 0.758,
    cheek: 0.864,
    snout: 0.717,
    bridge: 0.132,
    ankle: 0.044,
    paw: 0.075,
    foot: 0.114,
    scale: 0.98,
  },
  // Mini schnauzer. Compact square stance, furnishings on the legs.
  {
    stand: 0.621,
    span: 0.704,
    chest: 0.261,
    depth: 0.287,
    waist: 0.85,
    rise: 0.376,
    reach: 0.198,
    neck: 0.197,
    skull: 0.929,
    cheek: 0.943,
    snout: 0.532,
    bridge: 0.187,
    ankle: 0.085,
    paw: 0.102,
    foot: 0.126,
    scale: 0.86,
  },
  // Golden retriever. Round ribs, feathered chest and limbs.
  {
    stand: 0.765,
    span: 0.842,
    chest: 0.316,
    depth: 0.334,
    waist: 0.8,
    rise: 0.456,
    reach: 0.236,
    neck: 0.24,
    skull: 1.01,
    cheek: 1.01,
    snout: 0.574,
    bridge: 0.182,
    ankle: 0.073,
    paw: 0.103,
    foot: 0.13,
    scale: 1.048,
  },
  // Corgi. Sturdy short legs and generous hindquarters.
  {
    stand: 0.497,
    span: 0.835,
    chest: 0.305,
    depth: 0.311,
    waist: 0.95,
    rise: 0.34,
    reach: 0.197,
    neck: 0.248,
    skull: 1.046,
    cheek: 1.031,
    snout: 0.503,
    bridge: 0.151,
    ankle: 0.083,
    paw: 0.111,
    foot: 0.131,
    scale: 0.928,
  },
  // Border collie. Longer body and silky ruff.
  {
    stand: 0.752,
    span: 0.862,
    chest: 0.284,
    depth: 0.316,
    waist: 0.763,
    rise: 0.448,
    reach: 0.253,
    neck: 0.221,
    skull: 0.938,
    cheek: 0.98,
    snout: 0.59,
    bridge: 0.155,
    ankle: 0.058,
    paw: 0.091,
    foot: 0.126,
    scale: 0.995,
  },
  // Dachshund. Long rib cage, low elbows, pronounced forefeet.
  {
    stand: 0.418,
    span: 1.038,
    chest: 0.232,
    depth: 0.255,
    waist: 0.78,
    rise: 0.323,
    reach: 0.207,
    neck: 0.163,
    skull: 0.803,
    cheek: 0.91,
    snout: 0.699,
    bridge: 0.151,
    ankle: 0.068,
    paw: 0.093,
    foot: 0.124,
    scale: 0.881,
  },
];

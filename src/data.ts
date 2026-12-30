export const scents = [
  {
    name: "After Hours",
    notes: ["Black tea", "Tobacco leaf · Labdanum", "Amber · Sandalwood"],
    key: ["Black tea", "Tobacco leaf", "Amber"],
    color: "#8f2307",
    story:
      "The last cup of tea, steeped a little too long. Its bitterness catches on the dry edge of tobacco leaf. Hours later, a trace of amber still warms the inside of a cuff.",
  },
  {
    name: "Petrichor",
    notes: ["Bergamot", "Mineral accord · Violet leaf", "Oakmoss · Vetiver"],
    key: ["Bergamot", "Oakmoss", "Vetiver"],
    color: "#627315",
    story:
      "A broken stem, a stone turned over after rain. Bergamot cuts through the mineral chill of violet leaf before vetiver draws the scent down into damp earth.",
  },
  {
    name: "Solstice",
    notes: ["Fig leaf", "Neroli · Coconut milk", "Iris · Sandalwood"],
    key: ["Fig leaf", "Neroli", "Sandalwood"],
    color: "#db8a23",
    story:
      "Noon on a limestone terrace. The milky sap of fig leaf meets the faint bitterness of orange blossom. Iris and sandalwood leave the dry, soft imprint of sun on linen.",
  },
  {
    name: "Static",
    notes: ["Juniper · Aldehydes", "Ozone · Metallic accords", "White musk"],
    key: ["Juniper", "Ozone", "White musk"],
    color: "#adbdcd",
    story:
      "The instant before a storm breaks. Juniper snaps against a cold metallic accord. As the air clears, white musk settles almost imperceptibly against the skin.",
  },
];
export const questions = [
  [
    "Where do you linger?",
    "A bar after closing",
    "A path through wet woods",
    "A courtyard at noon",
    "A rooftop before a storm",
  ],
  [
    "Choose a texture.",
    "Brushed velvet",
    "Cool stone",
    "Washed linen",
    "Polished steel",
  ],
  [
    "What should remain on skin?",
    "A curl of smoke",
    "Green, earthy roots",
    "Soft, milky woods",
    "A clean mineral trace",
  ],
];
export const sizes = [30, 50, 100],
  prices = [95, 145, 215];
export type Item = { id: number; size: number; qty: number };

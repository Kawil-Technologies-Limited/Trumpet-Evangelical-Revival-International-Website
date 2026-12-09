// TERIn's regions (confirmed Dec 2026; Vision 2050 strategic plan: 5 in Uganda, 1 in the DR Congo, 1 in South Sudan).
// Shared by src/_data/leadership.js and src/_data/congregations.js. (Data files must only have a default export.)
export const regionNames = {
  acholi: "Acholi Region",
  lango: "Lango Region",
  bunyoro: "Bunyoro Region",
  "west-nile": "West Nile Region",
  madi: "Madi Region",
  drc: "Democratic Republic of Congo",
  "south-sudan": "South Sudan",
};

// "Lira City Revival Camp"; the head office keeps its own name
export const campName = (b) => (b.hq ? b.name : `${b.name} Revival Camp`);

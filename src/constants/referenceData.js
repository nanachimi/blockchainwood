// ─── REFERENCE DATA (Cameroon forestry) ─────────────────────
export const ESSENCES = [
  { code: "ASS", nom: "Assamela (Pericopsis elata)", dme: 100, fob: 350000, cites: true },
  { code: "AYO", nom: "Ayous (Triplochiton scleroxylon)", dme: 80, fob: 120000, cites: false },
  { code: "SAP", nom: "Sapelli (Entandrophragma cylindricum)", dme: 100, fob: 280000, cites: false },
  { code: "IRO", nom: "Iroko (Milicia excelsa)", dme: 100, fob: 250000, cites: false },
  { code: "AZO", nom: "Azobé (Lophira alata)", dme: 60, fob: 180000, cites: false },
  { code: "MOA", nom: "Moabi (Baillonella toxisperma)", dme: 100, fob: 300000, cites: false },
  { code: "BUB", nom: "Bubinga (Guibourtia tessmannii)", dme: 80, fob: 450000, cites: true },
  { code: "PAD", nom: "Padouk (Pterocarpus soyauxii)", dme: 60, fob: 200000, cites: false },
];

export const UFA_LIST = [
  { id: "UFA-10-005", nom: "UFA 10-005", region: "Est", superficie: 85000, titulaire: "STBK" },
  { id: "UFA-09-021", nom: "UFA 09-021", region: "Sud", superficie: 67000, titulaire: "FIPCAM" },
  { id: "UFA-10-039", nom: "UFA 10-039", region: "Est", superficie: 120000, titulaire: "LOREMA" },
  { id: "FC-DIMAKO", nom: "Forêt Communale Dimako", region: "Est", superficie: 16000, titulaire: "Commune de Dimako" },
];

export const CITES_QUOTA = { plafond_grumes: 45000, plafond_debites: 15200, annee: 2026 };

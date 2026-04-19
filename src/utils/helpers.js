// ─── UTILITY FUNCTIONS ──────────────────────────────────────
export const uid = () => Math.random().toString(36).slice(2, 10);

export const ts = () => new Date().toISOString();

export const sha256 = (s) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h).toString(16).padStart(16, "0") + uid() + uid() + uid();
};

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export const fmtVol = (v) => v.toFixed(2) + " m\u00B3";

export const fmtMoney = (v) =>
  new Intl.NumberFormat("fr-FR").format(Math.round(v)) + " FCFA";

export const calcVolume = (longueur, dGros, dPetit) => {
  const rG = dGros / 200,
    rP = dPetit / 200;
  return (Math.PI * longueur * (rG * rG + rP * rP + rG * rP)) / 3;
};

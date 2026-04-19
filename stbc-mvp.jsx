import { useState, useEffect, useReducer, useCallback, useRef } from "react";

// ═══════════════════════════════════════════════════════════════
// STBC MVP — Système de Traçabilité du Bois du Cameroun
// Full functional prototype with offline event store, blockchain
// simulation, DF10/LVG digital forms, CITES quotas, tax engine
// ═══════════════════════════════════════════════════════════════

// ─── DESIGN TOKENS ──────────────────────────────────────────
const T = {
  bg: "#06100c",
  bg2: "#0c1a14",
  card: "#0f1f18",
  cardHover: "#142a20",
  border: "#1a3328",
  borderActive: "#2a5c40",
  accent: "#34d67b",
  accentDim: "#1fa355",
  accentGlow: "rgba(52,214,123,0.12)",
  warn: "#e6a23c",
  danger: "#e64545",
  info: "#3b9ae1",
  purple: "#9b6dff",
  cyan: "#22d3ee",
  text: "#e4f0ea",
  textSoft: "#94b8a4",
  textDim: "#5a7f6a",
  white: "#fff",
};

const font = "'Source Code Pro', 'Fira Code', 'Cascadia Code', monospace";
const fontBody = "'DM Sans', 'Nunito Sans', system-ui, sans-serif";

// ─── REFERENCE DATA (Cameroon forestry) ─────────────────────
const ESSENCES = [
  { code: "ASS", nom: "Assamela (Pericopsis elata)", dme: 100, fob: 350000, cites: true },
  { code: "AYO", nom: "Ayous (Triplochiton scleroxylon)", dme: 80, fob: 120000, cites: false },
  { code: "SAP", nom: "Sapelli (Entandrophragma cylindricum)", dme: 100, fob: 280000, cites: false },
  { code: "IRO", nom: "Iroko (Milicia excelsa)", dme: 100, fob: 250000, cites: false },
  { code: "AZO", nom: "Azobé (Lophira alata)", dme: 60, fob: 180000, cites: false },
  { code: "MOA", nom: "Moabi (Baillonella toxisperma)", dme: 100, fob: 300000, cites: false },
  { code: "BUB", nom: "Bubinga (Guibourtia tessmannii)", dme: 80, fob: 450000, cites: true },
  { code: "PAD", nom: "Padouk (Pterocarpus soyauxii)", dme: 60, fob: 200000, cites: false },
];

const UFA_LIST = [
  { id: "UFA-10-005", nom: "UFA 10-005", region: "Est", superficie: 85000, titulaire: "STBK" },
  { id: "UFA-09-021", nom: "UFA 09-021", region: "Sud", superficie: 67000, titulaire: "FIPCAM" },
  { id: "UFA-10-039", nom: "UFA 10-039", region: "Est", superficie: 120000, titulaire: "LOREMA" },
  { id: "FC-DIMAKO", nom: "Forêt Communale Dimako", region: "Est", superficie: 16000, titulaire: "Commune de Dimako" },
];

const CITES_QUOTA = { plafond_grumes: 45000, plafond_debites: 15200, annee: 2026 };

// ─── UTILITY FUNCTIONS ──────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 10);
const ts = () => new Date().toISOString();
const sha256 = (s) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; }
  return Math.abs(h).toString(16).padStart(16, "0") + uid() + uid() + uid();
};
const fmtDate = (d) => new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const fmtVol = (v) => v.toFixed(2) + " m³";
const fmtMoney = (v) => new Intl.NumberFormat("fr-FR").format(Math.round(v)) + " FCFA";

const calcVolume = (longueur, dGros, dPetit) => {
  const rG = dGros / 200, rP = dPetit / 200;
  return Math.PI * longueur * (rG * rG + rP * rP + rG * rP) / 3;
};

// ─── INITIAL STATE ──────────────────────────────────────────
const initialState = {
  arbres: [],
  abattages: [],
  grumes: [],
  transports: [],
  checkpoints: [],
  entreesUsine: [],
  colisDebites: [],
  exports: [],
  eventLog: [],
  blockchain: [],
  syncQueue: [],
  syncedCount: 0,
  isOnline: false,
  citesConsumed: 0,
  taxes: [],
};

// generate demo data
function generateDemoData() {
  const arbres = [];
  const abattages = [];
  const grumes = [];
  const transports = [];
  const entreesUsine = [];
  const eventLog = [];
  const blockchain = [];
  const taxes = [];
  let citesConsumed = 0;

  // 12 trees inventoried
  for (let i = 0; i < 12; i++) {
    const ess = ESSENCES[i % ESSENCES.length];
    const ufa = UFA_LIST[i % UFA_LIST.length];
    const diam = ess.dme + Math.floor(Math.random() * 40);
    const arbre = {
      id: uid(),
      numero: `${ufa.id}-AAC1-${String(i + 1).padStart(3, "0")}`,
      essence: ess.code,
      diametre: diam,
      gps: { lat: 3.5 + Math.random() * 2, lon: 13 + Math.random() * 2 },
      ufa: ufa.id,
      tagRfid: `RF-${uid().toUpperCase()}`,
      statut: i < 8 ? "abattu" : "inventorie",
      dateInventaire: ts(),
    };
    arbres.push(arbre);

    if (i < 8) {
      const ab = {
        id: uid(),
        arbreId: arbre.id,
        arbreNumero: arbre.numero,
        essence: ess.code,
        diametre: diam - Math.floor(Math.random() * 5),
        gps: arbre.gps,
        date: ts(),
        equipe: "Équipe Abattage " + ((i % 3) + 1),
        df10Ligne: i + 1,
        hash: sha256(JSON.stringify(arbre)),
        statut: "enregistre",
      };
      abattages.push(ab);

      const nbBilles = 1 + Math.floor(Math.random() * 3);
      for (let b = 0; b < nbBilles; b++) {
        const longueur = 4 + Math.random() * 8;
        const dGros = diam - b * 8 + Math.random() * 5;
        const dPetit = dGros - 10 - Math.random() * 15;
        const vol = calcVolume(longueur, dGros, dPetit);
        if (ess.cites) citesConsumed += vol;
        const grume = {
          id: uid(),
          abattageId: ab.id,
          arbreNumero: arbre.numero,
          etiquette: `${arbre.numero}/${String.fromCharCode(65 + b)}`,
          essence: ess.code,
          longueur: +longueur.toFixed(2),
          diamGros: +dGros.toFixed(1),
          diamPetit: +dPetit.toFixed(1),
          volume: +vol.toFixed(3),
          statut: i < 4 ? "en_usine" : i < 6 ? "en_transit" : "parc_foret",
          tagRfid: `RF-${uid().toUpperCase()}`,
          qrCode: `QR-${uid().toUpperCase()}`,
        };
        grumes.push(grume);

        // create transport for some
        if (i < 6) {
          const tr = transports.find(t => t.abattageRef === ab.id);
          if (!tr) {
            transports.push({
              id: uid(),
              type: "LVG",
              abattageRef: ab.id,
              grumes: [grume.id],
              origine: ufa.nom,
              destination: i < 4 ? "Usine STBK Douala" : "Parc de Rupture Bertoua",
              transporteur: "Trans-Cam SARL",
              immatriculation: `LT-${1000 + Math.floor(Math.random() * 9000)}-CM`,
              dateDepart: ts(),
              checkpoints: i < 4 ? [
                { lieu: "PCFC Bertoua", date: ts(), agent: "Agent Mbarga", visa: true },
                { lieu: "PCFC Ayos", date: ts(), agent: "Agent Ntonga", visa: true },
              ] : [],
              statut: i < 4 ? "arrive" : "en_route",
            });
          } else {
            tr.grumes.push(grume.id);
          }
        }

        // mill entry for first 4
        if (i < 4) {
          entreesUsine.push({
            id: uid(),
            grumeId: grume.id,
            etiquette: grume.etiquette,
            usine: "Usine STBK Douala",
            date: ts(),
            lvRef: transports[transports.length - 1]?.id,
            volumeSousEcorce: +(vol * 0.85).toFixed(3),
            zoneStock: `Zone ${ess.code}-${ufa.id.slice(-3)}`,
            essence: ess.code,
          });
        }
      }

      // blockchain events
      blockchain.push({
        index: blockchain.length,
        timestamp: ts(),
        type: "ABATTAGE",
        ref: ab.id,
        hash: ab.hash,
        prevHash: blockchain.length > 0 ? blockchain[blockchain.length - 1].hash : "0".repeat(64),
        data: { arbre: arbre.numero, essence: ess.code, diametre: diam },
      });

      // taxes
      const taxAbattage = ab.diametre > 0 ? grumes.filter(g => g.abattageId === ab.id).reduce((s, g) => s + g.volume, 0) * ess.fob * 0.025 : 0;
      if (taxAbattage > 0) {
        taxes.push({ type: "Taxe d'abattage", ref: arbre.numero, montant: taxAbattage, essence: ess.code, date: ts() });
      }
    }

    eventLog.push({
      id: uid(),
      timestamp: ts(),
      type: arbre.statut === "abattu" ? "ABATTAGE" : "INVENTAIRE",
      actor: "Agent terrain",
      ref: arbre.numero,
      synced: Math.random() > 0.3,
      hash: sha256(arbre.id),
    });
  }

  return { ...initialState, arbres, abattages, grumes, transports, entreesUsine, eventLog, blockchain, taxes, citesConsumed: +citesConsumed.toFixed(2), syncedCount: eventLog.filter(e => e.synced).length };
}

// ─── REDUCER ────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case "INIT_DEMO": return generateDemoData();

    case "ADD_ARBRE": {
      const arbre = { ...action.payload, id: uid(), statut: "inventorie", dateInventaire: ts(), tagRfid: `RF-${uid().toUpperCase()}` };
      const evt = { id: uid(), timestamp: ts(), type: "INVENTAIRE", actor: action.payload.agent || "Agent terrain", ref: arbre.numero, synced: false, hash: sha256(JSON.stringify(arbre)) };
      return { ...state, arbres: [...state.arbres, arbre], eventLog: [...state.eventLog, evt], syncQueue: [...state.syncQueue, evt] };
    }

    case "ABATTRE": {
      const arbre = state.arbres.find(a => a.id === action.payload.arbreId);
      if (!arbre) return state;
      const ess = ESSENCES.find(e => e.code === arbre.essence);
      const ab = {
        id: uid(), arbreId: arbre.id, arbreNumero: arbre.numero, essence: arbre.essence,
        diametre: action.payload.diametre || arbre.diametre, gps: arbre.gps, date: ts(),
        equipe: action.payload.equipe || "Équipe 1", df10Ligne: state.abattages.length + 1,
        hash: sha256(JSON.stringify({ ...arbre, date: ts() })), statut: "enregistre",
      };
      const nbBilles = action.payload.nbBilles || 2;
      const newGrumes = [];
      let citesAdd = 0;
      for (let b = 0; b < nbBilles; b++) {
        const lon = 4 + Math.random() * 8;
        const dG = arbre.diametre - b * 8;
        const dP = dG - 12;
        const vol = calcVolume(lon, dG, dP);
        if (ess?.cites) citesAdd += vol;
        newGrumes.push({
          id: uid(), abattageId: ab.id, arbreNumero: arbre.numero,
          etiquette: `${arbre.numero}/${String.fromCharCode(65 + b)}`,
          essence: arbre.essence, longueur: +lon.toFixed(2), diamGros: +dG.toFixed(1), diamPetit: +dP.toFixed(1),
          volume: +vol.toFixed(3), statut: "parc_foret", tagRfid: `RF-${uid().toUpperCase()}`, qrCode: `QR-${uid().toUpperCase()}`,
        });
      }
      const bc = {
        index: state.blockchain.length, timestamp: ts(), type: "ABATTAGE", ref: ab.id, hash: ab.hash,
        prevHash: state.blockchain.length > 0 ? state.blockchain[state.blockchain.length - 1].hash : "0".repeat(64),
        data: { arbre: arbre.numero, essence: arbre.essence, diametre: ab.diametre },
      };
      const taxVol = newGrumes.reduce((s, g) => s + g.volume, 0);
      const newTax = { type: "Taxe d'abattage", ref: arbre.numero, montant: taxVol * (ess?.fob || 150000) * 0.025, essence: arbre.essence, date: ts() };
      const evt = { id: uid(), timestamp: ts(), type: "ABATTAGE", actor: ab.equipe, ref: arbre.numero, synced: false, hash: ab.hash };
      return {
        ...state,
        arbres: state.arbres.map(a => a.id === arbre.id ? { ...a, statut: "abattu" } : a),
        abattages: [...state.abattages, ab],
        grumes: [...state.grumes, ...newGrumes],
        blockchain: [...state.blockchain, bc],
        taxes: [...state.taxes, newTax],
        eventLog: [...state.eventLog, evt],
        syncQueue: [...state.syncQueue, evt],
        citesConsumed: +(state.citesConsumed + citesAdd).toFixed(2),
      };
    }

    case "CREATE_TRANSPORT": {
      const tr = {
        id: uid(), type: "LVG", grumes: action.payload.grumeIds,
        origine: action.payload.origine, destination: action.payload.destination,
        transporteur: action.payload.transporteur || "Trans-Cam SARL",
        immatriculation: action.payload.immat || `LT-${1000 + Math.floor(Math.random() * 9000)}-CM`,
        dateDepart: ts(), checkpoints: [], statut: "en_route",
      };
      const evt = { id: uid(), timestamp: ts(), type: "TRANSPORT_DEPART", actor: "Resp. Parc", ref: tr.id, synced: false, hash: sha256(JSON.stringify(tr)) };
      return {
        ...state,
        transports: [...state.transports, tr],
        grumes: state.grumes.map(g => tr.grumes.includes(g.id) ? { ...g, statut: "en_transit" } : g),
        eventLog: [...state.eventLog, evt],
        syncQueue: [...state.syncQueue, evt],
      };
    }

    case "ADD_CHECKPOINT": {
      const { transportId, lieu, agent } = action.payload;
      const cp = { lieu, date: ts(), agent, visa: true };
      return {
        ...state,
        transports: state.transports.map(t => t.id === transportId ? { ...t, checkpoints: [...t.checkpoints, cp] } : t),
        eventLog: [...state.eventLog, { id: uid(), timestamp: ts(), type: "CHECKPOINT", actor: agent, ref: transportId, synced: false, hash: sha256(JSON.stringify(cp)) }],
      };
    }

    case "TOGGLE_ONLINE": return { ...state, isOnline: !state.isOnline };

    case "SYNC": {
      const toSync = state.syncQueue.length;
      if (toSync === 0 || !state.isOnline) return state;
      return {
        ...state,
        eventLog: state.eventLog.map(e => ({ ...e, synced: true })),
        syncQueue: [],
        syncedCount: state.syncedCount + toSync,
      };
    }

    default: return state;
  }
}

// ─── SHARED UI COMPONENTS ───────────────────────────────────

const Badge = ({ color, children }) => (
  <span style={{ display: "inline-block", padding: "2px 10px", borderRadius: 99, fontSize: 10, fontWeight: 700, fontFamily: font, background: color + "22", color, border: `1px solid ${color}44`, letterSpacing: 0.5 }}>
    {children}
  </span>
);

const Stat = ({ label, value, color = T.accent, sub }) => (
  <div style={{ padding: "14px 16px", background: T.card, borderRadius: 10, border: `1px solid ${T.border}`, minWidth: 130 }}>
    <div style={{ color: T.textDim, fontSize: 9, fontFamily: font, textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 6 }}>{label}</div>
    <div style={{ color, fontSize: 22, fontWeight: 800, fontFamily: font }}>{value}</div>
    {sub && <div style={{ color: T.textSoft, fontSize: 10, marginTop: 4 }}>{sub}</div>}
  </div>
);

const SectionTitle = ({ icon, children }) => (
  <h2 style={{ display: "flex", alignItems: "center", gap: 10, color: T.text, fontSize: 15, fontWeight: 700, fontFamily: font, margin: "0 0 16px 0", letterSpacing: -0.3 }}>
    <span style={{ fontSize: 18 }}>{icon}</span> {children}
  </h2>
);

const statusColors = {
  inventorie: T.info, abattu: T.warn, parc_foret: T.purple, en_transit: T.warn, en_usine: T.accent, exporte: T.cyan,
  en_route: T.warn, arrive: T.accent, enregistre: T.accent,
};

const Btn = ({ onClick, children, color = T.accent, small, disabled }) => (
  <button disabled={disabled} onClick={onClick} style={{
    padding: small ? "5px 12px" : "8px 18px", border: `1px solid ${color}66`, borderRadius: 6,
    background: disabled ? T.bg2 : color + "18", color: disabled ? T.textDim : color,
    fontSize: small ? 10 : 12, fontWeight: 600, fontFamily: font, cursor: disabled ? "default" : "pointer",
    transition: "all 0.15s",
  }}>
    {children}
  </button>
);

const Table = ({ columns, data, onRowClick }) => (
  <div style={{ overflowX: "auto", borderRadius: 8, border: `1px solid ${T.border}` }}>
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, fontFamily: font }}>
      <thead>
        <tr style={{ background: T.bg2 }}>
          {columns.map((c, i) => (
            <th key={i} style={{ padding: "8px 12px", textAlign: "left", color: T.textDim, fontWeight: 600, fontSize: 9, textTransform: "uppercase", letterSpacing: 1, borderBottom: `1px solid ${T.border}` }}>
              {c.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, ri) => (
          <tr key={ri} onClick={() => onRowClick?.(row)} style={{ cursor: onRowClick ? "pointer" : "default", background: ri % 2 === 0 ? "transparent" : T.bg2 + "66", transition: "background 0.1s" }}
            onMouseEnter={e => e.currentTarget.style.background = T.cardHover}
            onMouseLeave={e => e.currentTarget.style.background = ri % 2 === 0 ? "transparent" : T.bg2 + "66"}>
            {columns.map((c, ci) => (
              <td key={ci} style={{ padding: "7px 12px", borderBottom: `1px solid ${T.border}22`, color: T.textSoft }}>
                {c.render ? c.render(row) : row[c.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// ─── PAGE: DASHBOARD ────────────────────────────────────────
function DashboardPage({ state }) {
  const totalVol = state.grumes.reduce((s, g) => s + g.volume, 0);
  const citesEss = state.grumes.filter(g => ESSENCES.find(e => e.code === g.essence)?.cites);
  const citesVol = citesEss.reduce((s, g) => s + g.volume, 0);
  const citesPct = (citesVol / CITES_QUOTA.plafond_grumes * 100).toFixed(1);
  const totalTaxes = state.taxes.reduce((s, t) => s + t.montant, 0);
  const essenceStats = ESSENCES.map(e => {
    const gs = state.grumes.filter(g => g.essence === e.code);
    return { ...e, count: gs.length, volume: gs.reduce((s, g) => s + g.volume, 0) };
  }).filter(e => e.count > 0).sort((a, b) => b.volume - a.volume);

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: 20 }}>
        <Stat label="Arbres inventoriés" value={state.arbres.length} color={T.info} />
        <Stat label="Abattages" value={state.abattages.length} color={T.warn} />
        <Stat label="Grumes" value={state.grumes.length} sub={fmtVol(totalVol)} />
        <Stat label="Transports" value={state.transports.length} color={T.purple} />
        <Stat label="En usine" value={state.entreesUsine.length} color={T.cyan} />
        <Stat label="Taxes dues" value={fmtMoney(totalTaxes)} color={T.warn} sub="Taxe d'abattage" />
      </div>

      {/* CITES Gauge */}
      <div style={{ padding: 16, background: T.card, borderRadius: 10, border: `1px solid ${T.border}`, marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <span style={{ color: T.text, fontSize: 12, fontWeight: 700, fontFamily: font }}>Quota CITES — Pericopsis elata {CITES_QUOTA.annee}</span>
          <Badge color={+citesPct > 80 ? T.danger : +citesPct > 50 ? T.warn : T.accent}>{citesPct}% utilisé</Badge>
        </div>
        <div style={{ height: 16, background: T.bg, borderRadius: 8, overflow: "hidden", position: "relative" }}>
          <div style={{
            width: `${Math.min(+citesPct, 100)}%`, height: "100%", borderRadius: 8,
            background: +citesPct > 80 ? `linear-gradient(90deg, ${T.warn}, ${T.danger})` : `linear-gradient(90deg, ${T.accentDim}, ${T.accent})`,
            transition: "width 0.6s ease",
          }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
          <span style={{ color: T.textDim, fontSize: 10, fontFamily: font }}>{fmtVol(citesVol)} consommés</span>
          <span style={{ color: T.textDim, fontSize: 10, fontFamily: font }}>Plafond: {fmtVol(CITES_QUOTA.plafond_grumes)} grumes</span>
        </div>
      </div>

      {/* Essence breakdown */}
      <div style={{ padding: 16, background: T.card, borderRadius: 10, border: `1px solid ${T.border}`, marginBottom: 16 }}>
        <div style={{ color: T.text, fontSize: 12, fontWeight: 700, fontFamily: font, marginBottom: 12 }}>Volume par essence</div>
        {essenceStats.map((e, i) => {
          const pct = totalVol > 0 ? (e.volume / totalVol * 100) : 0;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span style={{ width: 36, color: T.textSoft, fontSize: 10, fontFamily: font, fontWeight: 700 }}>{e.code}</span>
              <div style={{ flex: 1, height: 14, background: T.bg, borderRadius: 4, overflow: "hidden" }}>
                <div style={{ width: `${pct}%`, height: "100%", background: e.cites ? T.warn : T.accent, borderRadius: 4, transition: "width 0.4s" }} />
              </div>
              <span style={{ width: 80, textAlign: "right", color: T.textSoft, fontSize: 10, fontFamily: font }}>{fmtVol(e.volume)}</span>
              <span style={{ width: 40, textAlign: "right", color: T.textDim, fontSize: 9, fontFamily: font }}>{e.count} gr.</span>
              {e.cites && <Badge color={T.warn}>CITES</Badge>}
            </div>
          );
        })}
      </div>

      {/* Blockchain ledger preview */}
      <div style={{ padding: 16, background: T.card, borderRadius: 10, border: `1px solid ${T.border}` }}>
        <div style={{ color: T.text, fontSize: 12, fontWeight: 700, fontFamily: font, marginBottom: 12 }}>Registre Blockchain — derniers blocs</div>
        {state.blockchain.slice(-5).reverse().map((b, i) => (
          <div key={i} style={{ display: "flex", gap: 12, padding: "8px 0", borderBottom: i < 4 ? `1px solid ${T.border}22` : "none", alignItems: "center" }}>
            <span style={{ color: T.accent, fontFamily: font, fontSize: 11, fontWeight: 700, width: 30 }}>#{b.index}</span>
            <Badge color={b.type === "ABATTAGE" ? T.warn : T.info}>{b.type}</Badge>
            <span style={{ color: T.textSoft, fontSize: 10, fontFamily: font, flex: 1 }}>{b.data?.arbre || b.ref}</span>
            <span style={{ color: T.textDim, fontSize: 9, fontFamily: font }}>{b.hash.slice(0, 16)}…</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── PAGE: INVENTAIRE & ABATTAGE ────────────────────────────
function InventairePage({ state, dispatch }) {
  const [showForm, setShowForm] = useState(false);
  const [sel, setSel] = useState(null);
  const [form, setForm] = useState({ ufa: UFA_LIST[0].id, essence: ESSENCES[0].code, diametre: 110, lat: 4.05, lon: 13.72 });

  const handleAdd = () => {
    const ufa = UFA_LIST.find(u => u.id === form.ufa);
    dispatch({
      type: "ADD_ARBRE",
      payload: {
        numero: `${form.ufa}-AAC1-${String(state.arbres.length + 1).padStart(3, "0")}`,
        essence: form.essence, diametre: +form.diametre,
        gps: { lat: +form.lat, lon: +form.lon }, ufa: form.ufa,
      },
    });
    setShowForm(false);
  };

  const handleAbattre = (arbre) => {
    const ess = ESSENCES.find(e => e.code === arbre.essence);
    if (arbre.diametre < ess.dme) {
      alert(`⛔ DME non respecté! Diamètre ${arbre.diametre}cm < DME ${ess.dme}cm pour ${ess.nom}`);
      return;
    }
    if (ess.cites) {
      const estVol = calcVolume(8, arbre.diametre, arbre.diametre - 15) * 2;
      if (state.citesConsumed + estVol > CITES_QUOTA.plafond_grumes) {
        alert(`⛔ QUOTA CITES DÉPASSÉ! Restant: ${fmtVol(CITES_QUOTA.plafond_grumes - state.citesConsumed)}`);
        return;
      }
    }
    dispatch({ type: "ABATTRE", payload: { arbreId: arbre.id, equipe: "Équipe Abattage 1", nbBilles: 2 } });
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <SectionTitle icon="🌲">Inventaire & Abattage (DF10 numérique)</SectionTitle>
        <Btn onClick={() => setShowForm(!showForm)}>{showForm ? "✕ Annuler" : "+ Nouvel Arbre"}</Btn>
      </div>

      {showForm && (
        <div style={{ padding: 18, background: T.card, borderRadius: 10, border: `1px solid ${T.borderActive}`, marginBottom: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
            {[
              { label: "UFA / Titre", value: form.ufa, key: "ufa", type: "select", options: UFA_LIST.map(u => ({ v: u.id, l: u.nom })) },
              { label: "Essence", value: form.essence, key: "essence", type: "select", options: ESSENCES.map(e => ({ v: e.code, l: `${e.code} — ${e.nom.split("(")[0].trim()}` })) },
              { label: "Diamètre (cm)", value: form.diametre, key: "diametre", type: "number" },
            ].map((f, i) => (
              <div key={i}>
                <label style={{ display: "block", color: T.textDim, fontSize: 9, fontFamily: font, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>{f.label}</label>
                {f.type === "select" ? (
                  <select value={f.value} onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                    style={{ width: "100%", padding: "8px 10px", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 6, color: T.text, fontSize: 11, fontFamily: font }}>
                    {f.options.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
                  </select>
                ) : (
                  <input type="number" value={f.value} onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                    style={{ width: "100%", padding: "8px 10px", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 6, color: T.text, fontSize: 11, fontFamily: font, boxSizing: "border-box" }} />
                )}
              </div>
            ))}
          </div>
          <Btn onClick={handleAdd}>Enregistrer dans l'inventaire</Btn>
        </div>
      )}

      <Table
        columns={[
          { label: "N° Arbre", key: "numero", render: r => <span style={{ color: T.accent, fontWeight: 700 }}>{r.numero}</span> },
          { label: "Essence", render: r => { const e = ESSENCES.find(x => x.code === r.essence); return <span>{r.essence} {e?.cites ? "🔸" : ""}</span>; } },
          { label: "Ø cm", key: "diametre" },
          { label: "UFA", key: "ufa" },
          { label: "GPS", render: r => <span style={{ fontSize: 9 }}>{r.gps.lat.toFixed(3)}, {r.gps.lon.toFixed(3)}</span> },
          { label: "Tag RFID", render: r => <span style={{ fontSize: 9 }}>{r.tagRfid}</span> },
          { label: "Statut", render: r => <Badge color={statusColors[r.statut] || T.textDim}>{r.statut}</Badge> },
          {
            label: "Action", render: r => r.statut === "inventorie" ? (
              <Btn small color={T.warn} onClick={(e) => { e.stopPropagation(); handleAbattre(r); }}>Abattre</Btn>
            ) : <span style={{ color: T.textDim, fontSize: 10 }}>✓ DF10</span>
          },
        ]}
        data={state.arbres}
      />
    </div>
  );
}

// ─── PAGE: GRUMES ───────────────────────────────────────────
function GrumesPage({ state, dispatch }) {
  const [selGrumes, setSelGrumes] = useState([]);
  const [showTransport, setShowTransport] = useState(false);

  const toggleSel = (id) => {
    setSelGrumes(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleTransport = () => {
    if (selGrumes.length === 0) return;
    dispatch({
      type: "CREATE_TRANSPORT",
      payload: { grumeIds: selGrumes, origine: "Parc Forêt UFA", destination: "Usine STBK Douala", transporteur: "Trans-Cam SARL" },
    });
    setSelGrumes([]);
    setShowTransport(false);
  };

  const parcForet = state.grumes.filter(g => g.statut === "parc_foret");

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <SectionTitle icon="🪵">Grumes & Billes ({state.grumes.length})</SectionTitle>
        {parcForet.length > 0 && (
          <Btn onClick={() => setShowTransport(!showTransport)} color={T.purple}>
            {showTransport ? "✕ Annuler" : `🚛 Créer LVG (${selGrumes.length} sel.)`}
          </Btn>
        )}
      </div>

      {showTransport && selGrumes.length > 0 && (
        <div style={{ padding: 14, background: T.card, borderRadius: 10, border: `1px solid ${T.purple}44`, marginBottom: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ color: T.textSoft, fontSize: 11, fontFamily: font }}>
            {selGrumes.length} grume(s) sélectionnée(s) — Volume: {fmtVol(state.grumes.filter(g => selGrumes.includes(g.id)).reduce((s, g) => s + g.volume, 0))}
          </span>
          <Btn onClick={handleTransport} color={T.purple}>Émettre Lettre de Voiture</Btn>
        </div>
      )}

      <Table
        columns={[
          {
            label: "", render: r => r.statut === "parc_foret" && showTransport ? (
              <input type="checkbox" checked={selGrumes.includes(r.id)} onChange={() => toggleSel(r.id)}
                style={{ accentColor: T.accent }} />
            ) : null
          },
          { label: "Étiquette", render: r => <span style={{ color: T.accent, fontWeight: 700, fontSize: 11 }}>{r.etiquette}</span> },
          { label: "Essence", key: "essence" },
          { label: "L (m)", render: r => r.longueur },
          { label: "Ø gros", render: r => r.diamGros },
          { label: "Ø petit", render: r => r.diamPetit },
          { label: "Vol.", render: r => <span style={{ fontWeight: 600 }}>{fmtVol(r.volume)}</span> },
          { label: "QR Code", render: r => <span style={{ fontSize: 9, color: T.textDim }}>{r.qrCode}</span> },
          { label: "Statut", render: r => <Badge color={statusColors[r.statut] || T.textDim}>{r.statut.replace("_", " ")}</Badge> },
        ]}
        data={state.grumes}
      />
    </div>
  );
}

// ─── PAGE: TRANSPORT ────────────────────────────────────────
function TransportPage({ state, dispatch }) {
  const handleCheckpoint = (trId) => {
    const lieux = ["PCFC Bertoua", "PCFC Ayos", "PCFC Nanga-Eboko", "PCFC Obala", "Entrée Douala"];
    const tr = state.transports.find(t => t.id === trId);
    const nextIdx = tr.checkpoints.length;
    if (nextIdx >= lieux.length) return;
    dispatch({ type: "ADD_CHECKPOINT", payload: { transportId: trId, lieu: lieux[nextIdx], agent: `Agent ${uid().slice(0, 4)}` } });
  };

  return (
    <div>
      <SectionTitle icon="🚛">Transport — Lettres de Voiture</SectionTitle>
      {state.transports.length === 0 ? (
        <div style={{ padding: 30, textAlign: "center", color: T.textDim, fontFamily: font }}>Aucun transport enregistré</div>
      ) : (
        state.transports.map((tr, i) => (
          <div key={i} style={{ padding: 16, background: T.card, borderRadius: 10, border: `1px solid ${T.border}`, marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ color: T.text, fontSize: 13, fontWeight: 700, fontFamily: font }}>LVG — {tr.immatriculation}</span>
                  <Badge color={statusColors[tr.statut]}>{tr.statut.replace("_", " ")}</Badge>
                </div>
                <div style={{ color: T.textSoft, fontSize: 10, fontFamily: font }}>
                  {tr.origine} → {tr.destination} · {tr.transporteur} · {tr.grumes.length} grume(s)
                </div>
              </div>
              {tr.statut === "en_route" && <Btn small onClick={() => handleCheckpoint(tr.id)}>+ Checkpoint</Btn>}
            </div>

            {tr.checkpoints.length > 0 && (
              <div style={{ marginTop: 10, paddingLeft: 12, borderLeft: `2px solid ${T.accent}44` }}>
                {tr.checkpoints.map((cp, ci) => (
                  <div key={ci} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 4, background: T.accent, flexShrink: 0 }} />
                    <span style={{ color: T.textSoft, fontSize: 10, fontFamily: font }}>{cp.lieu}</span>
                    <span style={{ color: T.textDim, fontSize: 9 }}>— {cp.agent}</span>
                    {cp.visa && <span style={{ color: T.accent, fontSize: 9 }}>✓ Visa</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

// ─── PAGE: USINE ────────────────────────────────────────────
function UsinePage({ state }) {
  const totalVolSE = state.entreesUsine.reduce((s, e) => s + e.volumeSousEcorce, 0);
  const byEssence = {};
  state.entreesUsine.forEach(e => {
    if (!byEssence[e.essence]) byEssence[e.essence] = { count: 0, vol: 0 };
    byEssence[e.essence].count++;
    byEssence[e.essence].vol += e.volumeSousEcorce;
  });

  return (
    <div>
      <SectionTitle icon="🏭">Entrée Usine — Carnet numérique</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: 16 }}>
        <Stat label="Grumes reçues" value={state.entreesUsine.length} color={T.cyan} />
        <Stat label="Volume sous écorce" value={fmtVol(totalVolSE)} color={T.accent} />
        <Stat label="TEU dues" value={fmtMoney(totalVolSE * 250000 * 0.0225)} color={T.warn} sub="2.25% val. FOB moy." />
      </div>

      {Object.entries(byEssence).length > 0 && (
        <div style={{ padding: 14, background: T.card, borderRadius: 10, border: `1px solid ${T.border}`, marginBottom: 16 }}>
          <div style={{ color: T.text, fontSize: 11, fontWeight: 700, fontFamily: font, marginBottom: 10 }}>Stock par essence</div>
          {Object.entries(byEssence).map(([code, d], i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: `1px solid ${T.border}22` }}>
              <span style={{ color: T.textSoft, fontSize: 11, fontFamily: font }}>{code}</span>
              <span style={{ color: T.textDim, fontSize: 10 }}>{d.count} grumes · {fmtVol(d.vol)}</span>
            </div>
          ))}
        </div>
      )}

      <Table
        columns={[
          { label: "Étiquette", render: r => <span style={{ color: T.cyan, fontWeight: 700 }}>{r.etiquette}</span> },
          { label: "Essence", key: "essence" },
          { label: "Usine", key: "usine" },
          { label: "Vol. sous écorce", render: r => fmtVol(r.volumeSousEcorce) },
          { label: "Zone stock", key: "zoneStock" },
          { label: "Date", render: r => fmtDate(r.date) },
        ]}
        data={state.entreesUsine}
      />
    </div>
  );
}

// ─── PAGE: TAXES ────────────────────────────────────────────
function TaxesPage({ state }) {
  const total = state.taxes.reduce((s, t) => s + t.montant, 0);
  const byType = {};
  state.taxes.forEach(t => { byType[t.type] = (byType[t.type] || 0) + t.montant; });

  return (
    <div>
      <SectionTitle icon="💰">Fiscalité Forestière</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, marginBottom: 16 }}>
        <Stat label="Total taxes calculées" value={fmtMoney(total)} color={T.warn} />
        {Object.entries(byType).map(([type, montant], i) => (
          <Stat key={i} label={type} value={fmtMoney(montant)} color={i === 0 ? T.accent : T.info} />
        ))}
      </div>

      <Table
        columns={[
          { label: "Type", render: r => <Badge color={T.warn}>{r.type}</Badge> },
          { label: "Référence", key: "ref" },
          { label: "Essence", key: "essence" },
          { label: "Montant", render: r => <span style={{ color: T.warn, fontWeight: 700 }}>{fmtMoney(r.montant)}</span> },
          { label: "Date", render: r => fmtDate(r.date) },
        ]}
        data={state.taxes}
      />

      <div style={{ marginTop: 16, padding: 14, background: T.card, borderRadius: 10, border: `1px solid ${T.border}` }}>
        <div style={{ color: T.text, fontSize: 11, fontWeight: 700, fontFamily: font, marginBottom: 8 }}>Barème fiscal appliqué</div>
        {[
          ["RFA (UFA)", "1 000 FCFA/ha/an"],
          ["Taxe d'abattage", "2,50% valeur FOB"],
          ["TEU", "2,25% valeur FOB (vol. sous écorce)"],
          ["Surtaxe export grumes", "3 000–4 000 FCFA/m³"],
          ["Droits de sortie", "17,50% valeur FOB"],
        ].map(([tax, rate], i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", borderBottom: `1px solid ${T.border}22` }}>
            <span style={{ color: T.textSoft, fontSize: 10, fontFamily: font }}>{tax}</span>
            <span style={{ color: T.textDim, fontSize: 10, fontFamily: font }}>{rate}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── PAGE: BLOCKCHAIN ───────────────────────────────────────
function BlockchainPage({ state }) {
  return (
    <div>
      <SectionTitle icon="⛓">Registre Blockchain — Hyperledger Fabric</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: 16 }}>
        <Stat label="Blocs" value={state.blockchain.length} />
        <Stat label="Événements" value={state.eventLog.length} color={T.info} />
        <Stat label="Synchronisés" value={state.syncedCount} color={T.accent} sub={`${state.syncQueue.length} en attente`} />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {state.blockchain.slice().reverse().map((b, i) => (
          <div key={i} style={{
            padding: "12px 16px", background: T.card, borderRadius: i === 0 ? "10px 10px 4px 4px" : i === state.blockchain.length - 1 ? "4px 4px 10px 10px" : 4,
            border: `1px solid ${T.border}`, borderLeft: `3px solid ${b.type === "ABATTAGE" ? T.warn : T.info}`,
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ color: T.accent, fontFamily: font, fontSize: 13, fontWeight: 800 }}>#{b.index}</span>
                <Badge color={b.type === "ABATTAGE" ? T.warn : T.info}>{b.type}</Badge>
                <span style={{ color: T.textSoft, fontSize: 11, fontFamily: font }}>{b.data?.arbre || ""} {b.data?.essence || ""}</span>
              </div>
              <span style={{ color: T.textDim, fontSize: 9, fontFamily: font }}>{fmtDate(b.timestamp)}</span>
            </div>
            <div style={{ marginTop: 6, display: "flex", gap: 20 }}>
              <span style={{ color: T.textDim, fontSize: 9, fontFamily: font }}>Hash: {b.hash.slice(0, 24)}…</span>
              <span style={{ color: T.textDim, fontSize: 9, fontFamily: font }}>Prev: {b.prevHash.slice(0, 16)}…</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── PAGE: EVENT LOG (Offline Sync) ─────────────────────────
function EventLogPage({ state, dispatch }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <SectionTitle icon="⚡">Journal d'événements & Synchronisation</SectionTitle>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div onClick={() => dispatch({ type: "TOGGLE_ONLINE" })} style={{
            display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 20, cursor: "pointer",
            background: state.isOnline ? T.accent + "22" : T.danger + "22", border: `1px solid ${state.isOnline ? T.accent : T.danger}44`,
          }}>
            <div style={{ width: 8, height: 8, borderRadius: 4, background: state.isOnline ? T.accent : T.danger, boxShadow: state.isOnline ? `0 0 8px ${T.accent}` : "none" }} />
            <span style={{ color: state.isOnline ? T.accent : T.danger, fontSize: 10, fontWeight: 700, fontFamily: font }}>
              {state.isOnline ? "EN LIGNE" : "HORS LIGNE"}
            </span>
          </div>
          <Btn onClick={() => dispatch({ type: "SYNC" })} disabled={!state.isOnline || state.syncQueue.length === 0} color={T.info}>
            Synchroniser ({state.syncQueue.length})
          </Btn>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: 16 }}>
        <Stat label="Événements totaux" value={state.eventLog.length} color={T.info} />
        <Stat label="Synchronisés" value={state.eventLog.filter(e => e.synced).length} />
        <Stat label="En attente" value={state.syncQueue.length} color={state.syncQueue.length > 0 ? T.warn : T.textDim} />
        <Stat label="Statut réseau" value={state.isOnline ? "Online" : "Offline"} color={state.isOnline ? T.accent : T.danger} />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {state.eventLog.slice().reverse().slice(0, 30).map((e, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 10, padding: "8px 14px",
            background: T.card, borderRadius: 6, border: `1px solid ${T.border}`,
          }}>
            <div style={{ width: 6, height: 6, borderRadius: 3, background: e.synced ? T.accent : T.warn, flexShrink: 0 }} />
            <Badge color={e.type === "ABATTAGE" ? T.warn : e.type === "INVENTAIRE" ? T.info : e.type === "TRANSPORT_DEPART" ? T.purple : T.cyan}>{e.type}</Badge>
            <span style={{ color: T.textSoft, fontSize: 10, fontFamily: font, flex: 1 }}>{e.ref}</span>
            <span style={{ color: T.textDim, fontSize: 9, fontFamily: font }}>{e.actor}</span>
            <span style={{ color: T.textDim, fontSize: 9, fontFamily: font }}>{e.hash.slice(0, 12)}…</span>
            <span style={{ color: e.synced ? T.accent : T.warn, fontSize: 9, fontWeight: 600 }}>{e.synced ? "✓ Sync" : "⏳ Queue"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN APP ───────────────────────────────────────────────
const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "◎" },
  { id: "inventaire", label: "Inventaire & DF10", icon: "🌲" },
  { id: "grumes", label: "Grumes & Billes", icon: "🪵" },
  { id: "transport", label: "Transport LVG", icon: "🚛" },
  { id: "usine", label: "Entrée Usine", icon: "🏭" },
  { id: "taxes", label: "Fiscalité", icon: "💰" },
  { id: "blockchain", label: "Blockchain", icon: "⛓" },
  { id: "events", label: "Sync & Events", icon: "⚡" },
];

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [page, setPage] = useState("dashboard");
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!initialized) {
      dispatch({ type: "INIT_DEMO" });
      setInitialized(true);
    }
  }, [initialized]);

  const renderPage = () => {
    switch (page) {
      case "dashboard": return <DashboardPage state={state} />;
      case "inventaire": return <InventairePage state={state} dispatch={dispatch} />;
      case "grumes": return <GrumesPage state={state} dispatch={dispatch} />;
      case "transport": return <TransportPage state={state} dispatch={dispatch} />;
      case "usine": return <UsinePage state={state} />;
      case "taxes": return <TaxesPage state={state} />;
      case "blockchain": return <BlockchainPage state={state} />;
      case "events": return <EventLogPage state={state} dispatch={dispatch} />;
      default: return <DashboardPage state={state} />;
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: T.bg, fontFamily: fontBody, color: T.text }}>
      {/* Sidebar */}
      <div style={{
        width: 220, flexShrink: 0, background: T.bg2, borderRight: `1px solid ${T.border}`,
        display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh", overflowY: "auto",
      }}>
        <div style={{ padding: "20px 16px 16px", borderBottom: `1px solid ${T.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: `linear-gradient(135deg, ${T.accent}, ${T.accentDim})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🌳</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, fontFamily: font, color: T.text, letterSpacing: -0.5 }}>STBC</div>
              <div style={{ fontSize: 8, color: T.textDim, fontFamily: font, letterSpacing: 0.5 }}>MVP v0.1</div>
            </div>
          </div>
        </div>

        {/* Network status */}
        <div style={{ padding: "10px 16px", borderBottom: `1px solid ${T.border}` }}>
          <div onClick={() => dispatch({ type: "TOGGLE_ONLINE" })} style={{
            display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", borderRadius: 6, cursor: "pointer",
            background: state.isOnline ? T.accent + "12" : T.danger + "12",
          }}>
            <div style={{ width: 7, height: 7, borderRadius: 4, background: state.isOnline ? T.accent : T.danger, boxShadow: state.isOnline ? `0 0 6px ${T.accent}` : "none" }} />
            <span style={{ fontSize: 9, fontFamily: font, color: state.isOnline ? T.accent : T.danger, fontWeight: 600 }}>
              {state.isOnline ? "CONNECTÉ" : "HORS LIGNE"}
            </span>
            {state.syncQueue.length > 0 && (
              <span style={{ marginLeft: "auto", fontSize: 9, fontFamily: font, color: T.warn }}>{state.syncQueue.length} ⏳</span>
            )}
          </div>
        </div>

        <nav style={{ flex: 1, padding: "8px 8px" }}>
          {NAV.map(n => (
            <button key={n.id} onClick={() => setPage(n.id)} style={{
              display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 12px", border: "none", borderRadius: 6, marginBottom: 2, cursor: "pointer",
              background: page === n.id ? T.accent + "18" : "transparent",
              color: page === n.id ? T.accent : T.textSoft,
              fontSize: 11, fontFamily: font, fontWeight: page === n.id ? 700 : 400, textAlign: "left",
              transition: "all 0.15s",
              borderLeft: page === n.id ? `2px solid ${T.accent}` : "2px solid transparent",
            }}>
              <span style={{ fontSize: 14, width: 20, textAlign: "center" }}>{n.icon}</span>
              {n.label}
            </button>
          ))}
        </nav>

        <div style={{ padding: "12px 16px", borderTop: `1px solid ${T.border}` }}>
          <div style={{ color: T.textDim, fontSize: 8, fontFamily: font, lineHeight: 1.6 }}>
            MINFOF · Cameroun<br />
            Blockchain: Hyperledger Fabric 2.5<br />
            {state.blockchain.length} blocs · {state.eventLog.length} événements
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Topbar */}
        <div style={{
          padding: "12px 24px", borderBottom: `1px solid ${T.border}`, background: T.bg2,
          display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 10,
        }}>
          <div>
            <span style={{ fontSize: 14, fontWeight: 700, fontFamily: font, color: T.text }}>
              {NAV.find(n => n.id === page)?.icon} {NAV.find(n => n.id === page)?.label}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {state.syncQueue.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 12, background: T.warn + "18", border: `1px solid ${T.warn}33` }}>
                <span style={{ color: T.warn, fontSize: 10, fontFamily: font, fontWeight: 600 }}>{state.syncQueue.length} en attente de sync</span>
              </div>
            )}
            <Btn small onClick={() => dispatch({ type: "SYNC" })} disabled={!state.isOnline || state.syncQueue.length === 0} color={T.info}>
              ↑ Sync
            </Btn>
          </div>
        </div>

        {/* Page content */}
        <div style={{ flex: 1, padding: 24, overflowY: "auto" }}>
          {renderPage()}
        </div>
      </div>
    </div>
  );
}

import { ESSENCES, UFA_LIST } from "../constants/referenceData";
import { uid, ts, sha256, calcVolume } from "../utils/helpers";
import { initialState } from "./initialState";

// Total number of trees to generate
const NB_ARBRES = 56;

// Proportions for realistic demo
const NB_ABATTUS = 38;       // 38 felled out of 56
const NB_EN_USINE = 16;      // first 16 abattus → en_usine
const NB_EN_TRANSIT = 10;    // next 10 abattus → en_transit
// remaining 12 abattus → parc_foret

// Generate a random date in the last 90 days
function rndDate() {
  const now = Date.now();
  const offset = Math.floor(Math.random() * 90) * 86400000;
  return new Date(now - offset).toISOString();
}

// Random GPS coordinates within Cameroon forest zones
function rndGps() {
  // East/South regions: lat 2.5–5.5, lon 12–15.5
  return {
    lat: +(2.5 + Math.random() * 3).toFixed(5),
    lon: +(12 + Math.random() * 3.5).toFixed(5),
  };
}

export function generateDemoData() {
  const arbres = [];
  const abattages = [];
  const grumes = [];
  const transports = [];
  const entreesUsine = [];
  const eventLog = [];
  const blockchain = [];
  const taxes = [];
  let citesConsumed = 0;

  for (let i = 0; i < NB_ARBRES; i++) {
    const ess = ESSENCES[i % ESSENCES.length];
    const ufa = UFA_LIST[i % UFA_LIST.length];
    const diam = ess.dme + Math.floor(Math.random() * 50);
    const dateInv = rndDate();
    const gps = rndGps();

    const arbre = {
      id: uid(),
      numero: `${ufa.id}-AAC${1 + Math.floor(i / 14)}-${String((i % 14) + 1).padStart(3, "0")}`,
      essence: ess.code,
      diametre: diam,
      gps,
      ufa: ufa.id,
      tagRfid: `RF-${uid().toUpperCase()}`,
      statut: i < NB_ABATTUS ? "abattu" : "inventorie",
      dateInventaire: dateInv,
    };
    arbres.push(arbre);

    // ~60% of events are NOT synced → feeds the sync queue
    const isSynced = Math.random() > 0.6;

    if (i < NB_ABATTUS) {
      const dateAb = rndDate();
      const ab = {
        id: uid(),
        arbreId: arbre.id,
        arbreNumero: arbre.numero,
        essence: ess.code,
        diametre: diam - Math.floor(Math.random() * 5),
        gps,
        date: dateAb,
        equipe: "Équipe Abattage " + ((i % 5) + 1),
        df10Ligne: i + 1,
        hash: sha256(JSON.stringify(arbre) + dateAb),
        statut: "enregistre",
      };
      abattages.push(ab);

      // 1–3 logs per tree
      const nbBilles = 1 + Math.floor(Math.random() * 3);
      for (let b = 0; b < nbBilles; b++) {
        const longueur = 4 + Math.random() * 8;
        const dGros = diam - b * 8 + Math.random() * 5;
        const dPetit = dGros - 10 - Math.random() * 15;
        const vol = calcVolume(longueur, dGros, dPetit);
        if (ess.cites) citesConsumed += vol;

        let statut;
        if (i < NB_EN_USINE) statut = "en_usine";
        else if (i < NB_EN_USINE + NB_EN_TRANSIT) statut = "en_transit";
        else statut = "parc_foret";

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
          statut,
          tagRfid: `RF-${uid().toUpperCase()}`,
          qrCode: `QR-${uid().toUpperCase()}`,
        };
        grumes.push(grume);

        // Transports for en_transit and en_usine logs
        if (i < NB_EN_USINE + NB_EN_TRANSIT) {
          const tr = transports.find((t) => t.abattageRef === ab.id);
          if (!tr) {
            const dest =
              i < NB_EN_USINE
                ? "Usine STBK Douala"
                : "Parc de Rupture Bertoua";
            transports.push({
              id: uid(),
              type: "LVG",
              abattageRef: ab.id,
              grumes: [grume.id],
              origine: ufa.nom,
              destination: dest,
              transporteur:
                ["Trans-Cam SARL", "Logistique Forestière SA", "SOTREF"][i % 3],
              immatriculation: `LT-${1000 + Math.floor(Math.random() * 9000)}-CM`,
              dateDepart: rndDate(),
              checkpoints:
                i < NB_EN_USINE
                  ? [
                      { lieu: "PCFC Bertoua", date: rndDate(), agent: "Agent Mbarga", visa: true },
                      { lieu: "PCFC Ayos", date: rndDate(), agent: "Agent Ntonga", visa: true },
                    ]
                  : i < NB_EN_USINE + 5
                    ? [{ lieu: "PCFC Bertoua", date: rndDate(), agent: "Agent Ekotto", visa: true }]
                    : [],
              statut: i < NB_EN_USINE ? "arrive" : "en_route",
            });
          } else {
            tr.grumes.push(grume.id);
          }
        }

        // Mill entries for en_usine logs
        if (i < NB_EN_USINE) {
          entreesUsine.push({
            id: uid(),
            grumeId: grume.id,
            etiquette: grume.etiquette,
            usine: "Usine STBK Douala",
            date: rndDate(),
            lvRef: transports[transports.length - 1]?.id,
            volumeSousEcorce: +(vol * 0.85).toFixed(3),
            zoneStock: `Zone ${ess.code}-${ufa.id.slice(-3)}`,
            essence: ess.code,
          });
        }
      }

      // Blockchain block for each felling
      blockchain.push({
        index: blockchain.length,
        timestamp: dateAb,
        type: "ABATTAGE",
        ref: ab.id,
        hash: ab.hash,
        prevHash:
          blockchain.length > 0
            ? blockchain[blockchain.length - 1].hash
            : "0".repeat(64),
        data: { arbre: arbre.numero, essence: ess.code, diametre: diam },
      });

      // Tax per felling
      const taxAbattage =
        grumes
          .filter((g) => g.abattageId === ab.id)
          .reduce((s, g) => s + g.volume, 0) *
        ess.fob *
        0.025;
      if (taxAbattage > 0) {
        taxes.push({
          type: "Taxe d'abattage",
          ref: arbre.numero,
          montant: taxAbattage,
          essence: ess.code,
          date: dateAb,
        });
      }
    }

    // Event log entry (inventory or felling)
    const evt = {
      id: uid(),
      timestamp: arbre.dateInventaire,
      type: arbre.statut === "abattu" ? "ABATTAGE" : "INVENTAIRE",
      actor:
        arbre.statut === "abattu"
          ? `Équipe Abattage ${(i % 5) + 1}`
          : "Agent terrain",
      ref: arbre.numero,
      synced: isSynced,
      hash: sha256(arbre.id + arbre.dateInventaire),
    };
    eventLog.push(evt);
  }

  // Build syncQueue from unsynced events
  const syncQueue = eventLog.filter((e) => !e.synced);

  return {
    ...initialState,
    arbres,
    abattages,
    grumes,
    transports,
    entreesUsine,
    eventLog,
    blockchain,
    taxes,
    citesConsumed: +citesConsumed.toFixed(2),
    syncedCount: eventLog.filter((e) => e.synced).length,
    syncQueue,
  };
}

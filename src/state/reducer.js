import { ESSENCES } from "../constants/referenceData";
import { uid, ts, sha256, calcVolume } from "../utils/helpers";
import { generateDemoData } from "./demoData";

export function reducer(state, action) {
  switch (action.type) {
    case "INIT_DEMO":
      return generateDemoData();

    case "ADD_ARBRE": {
      const arbre = {
        ...action.payload,
        id: uid(),
        statut: "inventorie",
        dateInventaire: ts(),
        tagRfid: `RF-${uid().toUpperCase()}`,
      };
      const evt = {
        id: uid(),
        timestamp: ts(),
        type: "INVENTAIRE",
        actor: action.payload.agent || "Agent terrain",
        ref: arbre.numero,
        synced: false,
        hash: sha256(JSON.stringify(arbre)),
      };
      return {
        ...state,
        arbres: [...state.arbres, arbre],
        eventLog: [...state.eventLog, evt],
        syncQueue: [...state.syncQueue, evt],
      };
    }

    case "ABATTRE": {
      const arbre = state.arbres.find((a) => a.id === action.payload.arbreId);
      if (!arbre) return state;
      const ess = ESSENCES.find((e) => e.code === arbre.essence);
      const ab = {
        id: uid(),
        arbreId: arbre.id,
        arbreNumero: arbre.numero,
        essence: arbre.essence,
        diametre: action.payload.diametre || arbre.diametre,
        gps: arbre.gps,
        date: ts(),
        equipe: action.payload.equipe || "Équipe 1",
        df10Ligne: state.abattages.length + 1,
        hash: sha256(JSON.stringify({ ...arbre, date: ts() })),
        statut: "enregistre",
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
          id: uid(),
          abattageId: ab.id,
          arbreNumero: arbre.numero,
          etiquette: `${arbre.numero}/${String.fromCharCode(65 + b)}`,
          essence: arbre.essence,
          longueur: +lon.toFixed(2),
          diamGros: +dG.toFixed(1),
          diamPetit: +dP.toFixed(1),
          volume: +vol.toFixed(3),
          statut: "parc_foret",
          tagRfid: `RF-${uid().toUpperCase()}`,
          qrCode: `QR-${uid().toUpperCase()}`,
        });
      }
      const bc = {
        index: state.blockchain.length,
        timestamp: ts(),
        type: "ABATTAGE",
        ref: ab.id,
        hash: ab.hash,
        prevHash:
          state.blockchain.length > 0
            ? state.blockchain[state.blockchain.length - 1].hash
            : "0".repeat(64),
        data: { arbre: arbre.numero, essence: arbre.essence, diametre: ab.diametre },
      };
      const taxVol = newGrumes.reduce((s, g) => s + g.volume, 0);
      const newTax = {
        type: "Taxe d'abattage",
        ref: arbre.numero,
        montant: taxVol * (ess?.fob || 150000) * 0.025,
        essence: arbre.essence,
        date: ts(),
      };
      const evt = {
        id: uid(),
        timestamp: ts(),
        type: "ABATTAGE",
        actor: ab.equipe,
        ref: arbre.numero,
        synced: false,
        hash: ab.hash,
      };
      return {
        ...state,
        arbres: state.arbres.map((a) =>
          a.id === arbre.id ? { ...a, statut: "abattu" } : a
        ),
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
        id: uid(),
        type: "LVG",
        grumes: action.payload.grumeIds,
        origine: action.payload.origine,
        destination: action.payload.destination,
        transporteur: action.payload.transporteur || "Trans-Cam SARL",
        immatriculation:
          action.payload.immat ||
          `LT-${1000 + Math.floor(Math.random() * 9000)}-CM`,
        dateDepart: ts(),
        checkpoints: [],
        statut: "en_route",
      };
      const evt = {
        id: uid(),
        timestamp: ts(),
        type: "TRANSPORT_DEPART",
        actor: "Resp. Parc",
        ref: tr.id,
        synced: false,
        hash: sha256(JSON.stringify(tr)),
      };
      return {
        ...state,
        transports: [...state.transports, tr],
        grumes: state.grumes.map((g) =>
          tr.grumes.includes(g.id) ? { ...g, statut: "en_transit" } : g
        ),
        eventLog: [...state.eventLog, evt],
        syncQueue: [...state.syncQueue, evt],
      };
    }

    case "ADD_CHECKPOINT": {
      const { transportId, lieu, agent } = action.payload;
      const cp = { lieu, date: ts(), agent, visa: true };
      return {
        ...state,
        transports: state.transports.map((t) =>
          t.id === transportId
            ? { ...t, checkpoints: [...t.checkpoints, cp] }
            : t
        ),
        eventLog: [
          ...state.eventLog,
          {
            id: uid(),
            timestamp: ts(),
            type: "CHECKPOINT",
            actor: agent,
            ref: transportId,
            synced: false,
            hash: sha256(JSON.stringify(cp)),
          },
        ],
        syncQueue: [
          ...state.syncQueue,
          {
            id: uid(),
            timestamp: ts(),
            type: "CHECKPOINT",
            actor: agent,
            ref: transportId,
            synced: false,
            hash: sha256(JSON.stringify(cp)),
          },
        ],
      };
    }

    case "ARRIVEE_USINE": {
      const { transportId } = action.payload;
      const tr = state.transports.find((t) => t.id === transportId);
      if (!tr) return state;

      const newEntrees = [];
      const grumesArrivees = state.grumes.filter(
        (g) => tr.grumes.includes(g.id) && g.statut === "en_transit"
      );
      for (const grume of grumesArrivees) {
        newEntrees.push({
          id: uid(),
          grumeId: grume.id,
          etiquette: grume.etiquette,
          usine: tr.destination,
          date: ts(),
          lvRef: tr.id,
          volumeSousEcorce: +(grume.volume * 0.85).toFixed(3),
          zoneStock: `Zone ${grume.essence}-${uid().slice(0, 3).toUpperCase()}`,
          essence: grume.essence,
        });
      }

      const bc = {
        index: state.blockchain.length,
        timestamp: ts(),
        type: "ARRIVEE_USINE",
        ref: tr.id,
        hash: sha256(JSON.stringify({ transportId, date: ts() })),
        prevHash:
          state.blockchain.length > 0
            ? state.blockchain[state.blockchain.length - 1].hash
            : "0".repeat(64),
        data: {
          transport: tr.id,
          destination: tr.destination,
          nbGrumes: grumesArrivees.length,
        },
      };

      const evt = {
        id: uid(),
        timestamp: ts(),
        type: "ARRIVEE_USINE",
        actor: "Resp. Réception",
        ref: tr.id,
        synced: false,
        hash: bc.hash,
      };

      return {
        ...state,
        transports: state.transports.map((t) =>
          t.id === transportId ? { ...t, statut: "arrive" } : t
        ),
        grumes: state.grumes.map((g) =>
          tr.grumes.includes(g.id) ? { ...g, statut: "en_usine" } : g
        ),
        entreesUsine: [...state.entreesUsine, ...newEntrees],
        blockchain: [...state.blockchain, bc],
        eventLog: [...state.eventLog, evt],
        syncQueue: [...state.syncQueue, evt],
      };
    }

    case "TOGGLE_ONLINE":
      return {
        ...state,
        isOnline: !state.isOnline,
        // When user enables network, mark as network-enabled
        networkEnabled: !state.isOnline ? true : false,
      };

    case "SIGNAL_LOST":
      return { ...state, isOnline: false };

    case "SIGNAL_RESTORED":
      // Only auto-reconnect if user has enabled the network
      if (!state.networkEnabled) return state;
      return { ...state, isOnline: true };

    case "SYNC": {
      const toSync = state.syncQueue.length;
      if (toSync === 0 || !state.isOnline) return state;
      return {
        ...state,
        eventLog: state.eventLog.map((e) => ({ ...e, synced: true })),
        syncQueue: [],
        syncedCount: state.syncedCount + toSync,
      };
    }

    default:
      return state;
  }
}

import { useState, useEffect, useReducer, useRef, useCallback } from "react";
import { T, font, fontBody } from "./constants/theme";
import { initialState } from "./state/initialState";
import { reducer } from "./state/reducer";
import { ESSENCES, UFA_LIST } from "./constants/referenceData";
import { Btn } from "./components/ui/Btn";
import { DashboardPage } from "./pages/DashboardPage";
import { InventairePage } from "./pages/InventairePage";
import { GrumesPage } from "./pages/GrumesPage";
import { TransportPage } from "./pages/TransportPage";
import { UsinePage } from "./pages/UsinePage";
import { TaxesPage } from "./pages/TaxesPage";
import { BlockchainPage } from "./pages/BlockchainPage";
import { EventLogPage } from "./pages/EventLogPage";
import { ArchitecturePage } from "./pages/ArchitecturePage";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "◎" },
  { id: "inventaire", label: "Inventaire & DF10", icon: "🌲" },
  { id: "grumes", label: "Grumes & Billes", icon: "🪵" },
  { id: "transport", label: "Transport LVG", icon: "🚛" },
  { id: "usine", label: "Entrée Usine", icon: "🏭" },
  { id: "taxes", label: "Fiscalité", icon: "💰" },
  { id: "blockchain", label: "Blockchain", icon: "⛓" },
  { id: "events", label: "Sync & Events", icon: "⚡" },
  { id: "architecture", label: "Architecture", icon: "⬡" },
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

  // ─── Dynamic simulation when online ───
  // Simulates: inventory (add trees + fell), transport, checkpoints, mill arrivals
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    if (!state.isOnline) return;

    const timers = [];
    const schedule = (fn, minDelay, maxDelay) => {
      const ref = { current: null };
      const loop = () => {
        const delay = minDelay + Math.random() * (maxDelay - minDelay);
        ref.current = setTimeout(() => {
          if (!stateRef.current.isOnline) return;
          fn();
          loop();
        }, delay);
      };
      loop();
      timers.push(ref);
      return ref;
    };

    // ── 1. Add new trees (every 4–8s)
    schedule(() => {
      const s = stateRef.current;
      const ess = ESSENCES[Math.floor(Math.random() * ESSENCES.length)];
      const ufa = UFA_LIST[Math.floor(Math.random() * UFA_LIST.length)];
      const diam = ess.dme + Math.floor(Math.random() * 50);
      const num = `${ufa.id}-AAC${1 + Math.floor(Math.random() * 4)}-${String(
        s.arbres.length + 1
      ).padStart(3, "0")}`;
      dispatch({
        type: "ADD_ARBRE",
        payload: {
          numero: num,
          essence: ess.code,
          diametre: diam,
          gps: {
            lat: +(2.5 + Math.random() * 3).toFixed(5),
            lon: +(12 + Math.random() * 3.5).toFixed(5),
          },
          ufa: ufa.id,
          agent: ["Agent Mbarga", "Agent Ntonga", "Agent Ekotto", "Agent Bella"][
            Math.floor(Math.random() * 4)
          ],
        },
      });
    }, 4000, 8000);

    // ── 2. Fell trees (every 6–12s)
    schedule(() => {
      const s = stateRef.current;
      const inventoried = s.arbres.filter((a) => a.statut === "inventorie");
      if (inventoried.length > 0) {
        const target = inventoried[Math.floor(Math.random() * inventoried.length)];
        dispatch({
          type: "ABATTRE",
          payload: {
            arbreId: target.id,
            diametre: target.diametre - Math.floor(Math.random() * 5),
            nbBilles: 1 + Math.floor(Math.random() * 3),
            equipe: `Équipe Abattage ${1 + Math.floor(Math.random() * 5)}`,
          },
        });
      }
    }, 6000, 12000);

    // ── 3. Create transports for grumes at parc_foret (every 8–15s)
    schedule(() => {
      const s = stateRef.current;
      const parcForet = s.grumes.filter((g) => g.statut === "parc_foret");
      if (parcForet.length >= 2) {
        // Pick 2–4 grumes for a transport
        const nbGrumes = Math.min(2 + Math.floor(Math.random() * 3), parcForet.length);
        const selected = [];
        const pool = [...parcForet];
        for (let i = 0; i < nbGrumes; i++) {
          const idx = Math.floor(Math.random() * pool.length);
          selected.push(pool[idx].id);
          pool.splice(idx, 1);
        }
        const ufa = UFA_LIST[Math.floor(Math.random() * UFA_LIST.length)];
        const destinations = [
          "Usine STBK Douala",
          "Parc de Rupture Bertoua",
          "Scierie FIPCAM Mbalmayo",
          "Port de Kribi",
        ];
        dispatch({
          type: "CREATE_TRANSPORT",
          payload: {
            grumeIds: selected,
            origine: ufa.nom,
            destination: destinations[Math.floor(Math.random() * destinations.length)],
            transporteur: ["Trans-Cam SARL", "Logistique Forestière SA", "SOTREF"][
              Math.floor(Math.random() * 3)
            ],
            immat: `LT-${1000 + Math.floor(Math.random() * 9000)}-CM`,
          },
        });
      }
    }, 8000, 15000);

    // ── 4. Add checkpoints to en_route transports (every 7–14s)
    schedule(() => {
      const s = stateRef.current;
      const enRoute = s.transports.filter((t) => t.statut === "en_route");
      if (enRoute.length > 0) {
        const tr = enRoute[Math.floor(Math.random() * enRoute.length)];
        const checkpointLieux = [
          "PCFC Bertoua", "PCFC Ayos", "PCFC Mbalmayo",
          "PCFC Édéa", "PCFC Kribi", "Poste Forestier Lomié",
        ];
        const agents = [
          "Agent Mbarga", "Agent Ntonga", "Agent Ekotto",
          "Agent Bella", "Agent Fouda",
        ];
        dispatch({
          type: "ADD_CHECKPOINT",
          payload: {
            transportId: tr.id,
            lieu: checkpointLieux[Math.floor(Math.random() * checkpointLieux.length)],
            agent: agents[Math.floor(Math.random() * agents.length)],
          },
        });
      }
    }, 7000, 14000);

    // ── 5. Arrive transports at mill (every 12–20s)
    schedule(() => {
      const s = stateRef.current;
      // Only transports en_route with at least 2 checkpoints can arrive
      const ready = s.transports.filter(
        (t) => t.statut === "en_route" && t.checkpoints.length >= 2
      );
      if (ready.length > 0) {
        const tr = ready[Math.floor(Math.random() * ready.length)];
        dispatch({
          type: "ARRIVEE_USINE",
          payload: { transportId: tr.id },
        });
      }
    }, 12000, 20000);

    return () => {
      timers.forEach((ref) => clearTimeout(ref.current));
    };
  }, [state.isOnline]);

  const renderPage = () => {
    switch (page) {
      case "dashboard":
        return <DashboardPage state={state} />;
      case "inventaire":
        return <InventairePage state={state} dispatch={dispatch} />;
      case "grumes":
        return <GrumesPage state={state} dispatch={dispatch} />;
      case "transport":
        return <TransportPage state={state} dispatch={dispatch} />;
      case "usine":
        return <UsinePage state={state} />;
      case "taxes":
        return <TaxesPage state={state} />;
      case "blockchain":
        return <BlockchainPage state={state} />;
      case "events":
        return <EventLogPage state={state} dispatch={dispatch} />;
      case "architecture":
        return <ArchitecturePage />;
      default:
        return <DashboardPage state={state} />;
    }
  };

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: T.bg,
        fontFamily: fontBody,
        color: T.text,
      }}
    >
      {/* Sidebar */}
      <div
        style={{
          width: 220,
          flexShrink: 0,
          background: T.bg2,
          borderRight: `1px solid ${T.border}`,
          display: "flex",
          flexDirection: "column",
          position: "sticky",
          top: 0,
          height: "100vh",
          overflowY: "auto",
        }}
      >
        <div style={{ padding: "20px 16px 16px", borderBottom: `1px solid ${T.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: `linear-gradient(135deg, ${T.accent}, ${T.accentDim})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
              }}
            >
              🌳
            </div>
            <div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 800,
                  fontFamily: font,
                  color: T.text,
                  letterSpacing: -0.5,
                }}
              >
                STBC
              </div>
              <div
                style={{
                  fontSize: 8,
                  color: T.textDim,
                  fontFamily: font,
                  letterSpacing: 0.5,
                }}
              >
                MVP v0.1
              </div>
            </div>
          </div>
        </div>

        {/* Network status */}
        <div style={{ padding: "10px 16px", borderBottom: `1px solid ${T.border}` }}>
          <div
            onClick={() => dispatch({ type: "TOGGLE_ONLINE" })}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 10px",
              borderRadius: 6,
              cursor: "pointer",
              background: state.isOnline
                ? T.accent + "18"
                : state.networkEnabled
                  ? T.warn + "18"
                  : T.danger + "18",
              border: `1px solid ${
                state.isOnline
                  ? T.accent
                  : state.networkEnabled
                    ? T.warn
                    : T.danger
              }44`,
            }}
          >
            <div
              style={{
                width: 7,
                height: 7,
                borderRadius: 4,
                background: state.isOnline
                  ? T.accent
                  : state.networkEnabled
                    ? T.warn
                    : T.danger,
                boxShadow: state.isOnline ? `0 0 6px ${T.accent}` : "none",
                animation: state.networkEnabled && !state.isOnline ? "pulse 1s infinite" : "none",
              }}
            />
            <span
              style={{
                fontSize: 9,
                fontFamily: font,
                color: state.isOnline
                  ? T.accent
                  : state.networkEnabled
                    ? T.warn
                    : T.danger,
                fontWeight: 600,
              }}
            >
              {state.isOnline
                ? "CONNECTÉ"
                : state.networkEnabled
                  ? "SIGNAL PERDU"
                  : "HORS LIGNE"}
            </span>
            {state.syncQueue.length > 0 && (
              <span
                style={{
                  marginLeft: "auto",
                  fontSize: 9,
                  fontFamily: font,
                  color: T.warn,
                }}
              >
                {state.syncQueue.length} ⏳
              </span>
            )}
          </div>
        </div>

        <nav style={{ flex: 1, padding: "8px 8px" }}>
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => setPage(n.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                width: "100%",
                padding: "9px 12px",
                border: "none",
                borderRadius: 6,
                marginBottom: 2,
                cursor: "pointer",
                background: page === n.id ? T.accent + "18" : "transparent",
                color: page === n.id ? T.accent : T.textSoft,
                fontSize: 11,
                fontFamily: font,
                fontWeight: page === n.id ? 700 : 400,
                textAlign: "left",
                transition: "all 0.15s",
                borderLeft:
                  page === n.id
                    ? `2px solid ${T.accent}`
                    : "2px solid transparent",
              }}
            >
              <span style={{ fontSize: 14, width: 20, textAlign: "center" }}>
                {n.icon}
              </span>
              {n.label}
            </button>
          ))}
        </nav>

        <div style={{ padding: "12px 16px", borderTop: `1px solid ${T.border}` }}>
          <div
            style={{
              color: T.textDim,
              fontSize: 8,
              fontFamily: font,
              lineHeight: 1.6,
            }}
          >
            MINFOF · Cameroun
            <br />
            Blockchain: Hyperledger Fabric 2.5
            <br />
            {state.blockchain.length} blocs · {state.eventLog.length} événements
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Topbar */}
        <div
          style={{
            padding: "12px 24px",
            borderBottom: `1px solid ${T.border}`,
            background: T.bg2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            position: "sticky",
            top: 0,
            zIndex: 10,
          }}
        >
          <div>
            <span
              style={{
                fontSize: 14,
                fontWeight: 700,
                fontFamily: font,
                color: T.text,
              }}
            >
              {NAV.find((n) => n.id === page)?.icon}{" "}
              {NAV.find((n) => n.id === page)?.label}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {state.syncQueue.length > 0 && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 12px",
                  borderRadius: 12,
                  background: T.warn + "18",
                  border: `1px solid ${T.warn}33`,
                }}
              >
                <span
                  style={{
                    color: T.warn,
                    fontSize: 10,
                    fontFamily: font,
                    fontWeight: 600,
                  }}
                >
                  {state.syncQueue.length} en attente de sync
                </span>
              </div>
            )}
            <Btn
              small
              onClick={() => setPage("events")}
              disabled={!state.isOnline || state.syncQueue.length === 0}
              color={T.info}
            >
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

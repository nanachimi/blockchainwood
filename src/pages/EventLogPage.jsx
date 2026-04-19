import { useState, useEffect, useRef } from "react";
import { T, font } from "../constants/theme";
import { Badge } from "../components/ui/Badge";
import { Stat } from "../components/ui/Stat";
import { SectionTitle } from "../components/ui/SectionTitle";

// Helper: network type label from signal %
function getNetworkType(signal) {
  if (signal >= 70) return "3G";
  if (signal >= 45) return "2G";
  if (signal >= 15) return "GPRS";
  return "EDGE";
}

// Helper: signal bar rendering (4 bars)
function SignalBars({ strength }) {
  const bars = 4;
  const active = strength >= 70 ? 4 : strength >= 50 ? 3 : strength >= 30 ? 2 : strength > 0 ? 1 : 0;
  const color = active >= 3 ? T.accent : active === 2 ? T.warn : T.danger;
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 18 }}>
      {Array.from({ length: bars }).map((_, i) => (
        <div
          key={i}
          style={{
            width: 4,
            height: 6 + i * 4,
            borderRadius: 1,
            background: i < active ? color : T.border,
            transition: "background 0.3s, height 0.3s",
          }}
        />
      ))}
    </div>
  );
}

export function EventLogPage({ state, dispatch }) {
  const [syncing, setSyncing] = useState(false);
  const [logs, setLogs] = useState([]);
  const [progress, setProgress] = useState(0);
  const [signal, setSignal] = useState(0);
  const [bandwidth, setBandwidth] = useState(0);
  const [latency, setLatency] = useState(0);
  const [signalLost, setSignalLost] = useState(false);
  const signalRef = useRef(0);
  const signalLostRef = useRef(false);
  const logsRef = useRef(null);

  // Keep refs in sync for async access inside runSync
  useEffect(() => {
    signalRef.current = signal;
  }, [signal]);
  useEffect(() => {
    signalLostRef.current = signalLost;
  }, [signalLost]);

  // Live network simulation — runs continuously when networkEnabled
  // Dispatches SIGNAL_LOST / SIGNAL_RESTORED to global state
  useEffect(() => {
    if (!state.networkEnabled) {
      setSignal(0);
      setBandwidth(0);
      setLatency(0);
      setSignalLost(false);
      return;
    }

    let dropoutUntil = 0;
    let wasLost = false;

    const tick = () => {
      const now = Date.now();

      // Random signal dropout: ~8% chance every tick, lasts 3-8 seconds
      if (now < dropoutUntil) {
        setSignal(0);
        setBandwidth(0);
        setLatency(0);
        setSignalLost(true);
        if (!wasLost) {
          wasLost = true;
          dispatch({ type: "SIGNAL_LOST" });
        }
        return;
      }

      if (Math.random() < 0.08) {
        dropoutUntil = now + 3000 + Math.random() * 5000;
        setSignal(0);
        setBandwidth(0);
        setLatency(0);
        setSignalLost(true);
        if (!wasLost) {
          wasLost = true;
          dispatch({ type: "SIGNAL_LOST" });
        }
        return;
      }

      // Signal restored
      if (wasLost) {
        wasLost = false;
        dispatch({ type: "SIGNAL_RESTORED" });
      }
      setSignalLost(false);

      // Normal signal with jitter
      const base = 35 + Math.random() * 50;
      const jitter = (Math.random() - 0.5) * 20;
      const sig = Math.max(5, Math.min(95, base + jitter));
      setSignal(sig);

      const bw =
        sig > 60
          ? 15 + Math.random() * 35
          : sig > 35
            ? 4 + Math.random() * 14
            : 0.5 + Math.random() * 4;
      setBandwidth(bw);

      const lat =
        sig > 60
          ? 80 + Math.random() * 120
          : sig > 35
            ? 200 + Math.random() * 400
            : 500 + Math.random() * 1500;
      setLatency(lat);
    };

    tick();
    const id = setInterval(tick, 1500);
    return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.networkEnabled]);

  // Auto-scroll logs
  useEffect(() => {
    if (logsRef.current) logsRef.current.scrollTop = logsRef.current.scrollHeight;
  }, [logs]);

  const addLog = (msg, type = "info") =>
    setLogs((l) => [...l, { msg, type, ts: new Date().toLocaleTimeString() }]);

  // Wait for signal to come back (polls every 800ms)
  const waitForSignal = () =>
    new Promise((resolve) => {
      const check = () => {
        if (!signalLostRef.current && signalRef.current > 0) {
          resolve();
        } else {
          setTimeout(check, 800);
        }
      };
      check();
    });

  const runSync = async () => {
    if (state.syncQueue.length === 0 || syncing) return;
    setSyncing(true);
    setLogs([]);
    setProgress(0);

    const queue = [...state.syncQueue];
    const netType = getNetworkType(signalRef.current);
    let dropsCount = 0;

    addLog(
      `▶ Synchronisation démarrée — ${queue.length} événements`,
      "info"
    );
    addLog(
      `📡 Réseau détecté : ${netType} (signal ${Math.round(signalRef.current)}%, ${bandwidth.toFixed(1)} KB/s)`,
      "info"
    );
    addLog(`⚙ Compression gzip des données…`, "info");
    await new Promise((r) => setTimeout(r, 600));
    addLog(`✓ Données compressées (ratio 3.2:1)`, "ok");

    for (let i = 0; i < queue.length; i++) {
      const ev = queue[i];

      // Check for signal loss before each upload
      if (signalLostRef.current) {
        dropsCount++;
        addLog(`🔴 Signal perdu! Sync en pause…`, "error");
        await waitForSignal();
        const newNet = getNetworkType(signalRef.current);
        addLog(
          `📡 Signal retrouvé — ${newNet} (${Math.round(signalRef.current)}%) — reprise…`,
          "ok"
        );
        await new Promise((r) => setTimeout(r, 300));
      }

      // Upload delay depends on current signal
      const curSig = signalRef.current;
      const uploadDelay =
        curSig > 60
          ? 150 + Math.random() * 200
          : curSig > 35
            ? 300 + Math.random() * 500
            : 600 + Math.random() * 1000;

      addLog(`↑ Upload ${ev.type} ${ev.ref}…`, "info");
      await new Promise((r) => setTimeout(r, uploadDelay));

      // Mid-upload signal loss
      if (signalLostRef.current) {
        dropsCount++;
        addLog(`🔴 Connexion interrompue pendant l'upload!`, "error");
        addLog(`⏸ Mise en attente — tentative de reconnexion…`, "warn");
        await waitForSignal();
        addLog(
          `📡 Reconnecté (${getNetworkType(signalRef.current)}, ${Math.round(signalRef.current)}%) — retry ${ev.ref}…`,
          "ok"
        );
        await new Promise((r) => setTimeout(r, 200 + Math.random() * 400));
      }

      // Retry on weak signal
      const retryChance = curSig > 60 ? 0.05 : curSig > 35 ? 0.15 : 0.3;
      if (Math.random() < retryChance) {
        addLog(
          `⚠ Timeout (${Math.round(latency)}ms) — retry ${ev.ref}…`,
          "warn"
        );
        await new Promise((r) => setTimeout(r, 400 + Math.random() * 600));
        if (Math.random() < 0.1) {
          addLog(
            `⚠ Retry #2 — signal faible (${Math.round(signalRef.current)}%)…`,
            "warn"
          );
          await new Promise((r) => setTimeout(r, 500));
        }
      }

      addLog(
        `✓ ${ev.ref} synchronisé (${Math.round(latency)}ms)`,
        "ok"
      );
      setProgress(((i + 1) / queue.length) * 100);
    }

    // Final blockchain anchoring
    if (signalLostRef.current) {
      addLog(`🔴 Signal perdu avant ancrage blockchain…`, "error");
      await waitForSignal();
      addLog(`📡 Signal rétabli — ancrage en cours…`, "ok");
    }

    addLog(`⛓ Ancrage blockchain — soumission batch…`, "info");
    await new Promise((r) => setTimeout(r, 800));
    addLog(`⛓ Merkle root calculé — consensus RAFT 3/5`, "ok");
    await new Promise((r) => setTimeout(r, 400));
    addLog(
      `✓ Bloc #${state.blockchain.length} créé — ${queue.length} événements`,
      "ok"
    );

    const finalNet = getNetworkType(signalRef.current);
    addLog(
      `✓ Synchronisation terminée — ${finalNet}` +
        (dropsCount > 0
          ? ` (${dropsCount} coupure${dropsCount > 1 ? "s" : ""} réseau)`
          : ""),
      "ok"
    );

    dispatch({ type: "SYNC" });
    setSyncing(false);
  };

  return (
    <div>
      <SectionTitle icon="⚡">Protocole de Synchronisation</SectionTitle>

      {/* ── Network status panel ── */}
      <div
        style={{
          padding: 16,
          background: T.card,
          borderRadius: 10,
          border: `1px solid ${T.border}`,
          marginBottom: 16,
        }}
      >
        {/* Header with live signal % */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 14,
          }}
        >
          <span
            style={{
              color: T.text,
              fontSize: 13,
              fontWeight: 700,
              fontFamily: font,
            }}
          >
            État du réseau
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {state.isOnline && <SignalBars strength={signal} />}
            <span style={{ color: T.textDim, fontFamily: font, fontSize: 10 }}>
              {state.isOnline ? `${Math.round(signal)}%` : "Aucun signal"}
            </span>
          </div>
        </div>

        {/* Signal strength gauge */}
        {state.isOnline && (
          <div style={{ marginBottom: 14 }}>
            <div
              style={{
                height: 6,
                background: T.track,
                borderRadius: 3,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${signal}%`,
                  height: "100%",
                  borderRadius: 3,
                  background:
                    signal >= 60
                      ? T.accent
                      : signal >= 35
                        ? T.warn
                        : T.danger,
                  transition: "width 0.8s ease, background 0.5s",
                }}
              />
            </div>
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr",
            gap: 10,
            marginBottom: 14,
          }}
        >
          {/* Status */}
          <div
            style={{
              padding: 12,
              background: T.bg2,
              borderRadius: 8,
              border: `1px solid ${T.border}`,
            }}
          >
            <div
              style={{
                color: T.textDim,
                fontSize: 8,
                fontFamily: font,
                textTransform: "uppercase",
                letterSpacing: 1,
                marginBottom: 6,
              }}
            >
              Statut
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  background: state.isOnline
                    ? T.accent
                    : signalLost
                      ? T.warn
                      : T.danger,
                  boxShadow: state.isOnline
                    ? `0 0 8px ${T.accent}44`
                    : signalLost
                      ? `0 0 8px ${T.warn}44`
                      : "none",
                  transition: "background 0.3s",
                  animation: signalLost ? "pulse 1s infinite" : "none",
                }}
              />
              <span
                style={{
                  color: state.isOnline
                    ? T.accent
                    : signalLost
                      ? T.warn
                      : T.danger,
                  fontSize: 11,
                  fontWeight: 700,
                  fontFamily: font,
                }}
              >
                {state.isOnline
                  ? "EN LIGNE"
                  : signalLost
                    ? "SIGNAL PERDU"
                    : "HORS LIGNE"}
              </span>
            </div>
          </div>

          {/* Signal type (3G / 2G / GPRS) */}
          <div
            style={{
              padding: 12,
              background: T.bg2,
              borderRadius: 8,
              border: `1px solid ${T.border}`,
            }}
          >
            <div
              style={{
                color: T.textDim,
                fontSize: 8,
                fontFamily: font,
                textTransform: "uppercase",
                letterSpacing: 1,
                marginBottom: 6,
              }}
            >
              Réseau
            </div>
            <span
              style={{
                color: state.isOnline
                  ? signal >= 60
                    ? T.accent
                    : signal >= 35
                      ? T.warn
                      : T.danger
                  : T.textDim,
                fontSize: 15,
                fontWeight: 700,
                fontFamily: font,
                transition: "color 0.3s",
              }}
            >
              {state.isOnline ? getNetworkType(signal) : "—"}
            </span>
          </div>

          {/* Bandwidth */}
          <div
            style={{
              padding: 12,
              background: T.bg2,
              borderRadius: 8,
              border: `1px solid ${T.border}`,
            }}
          >
            <div
              style={{
                color: T.textDim,
                fontSize: 8,
                fontFamily: font,
                textTransform: "uppercase",
                letterSpacing: 1,
                marginBottom: 6,
              }}
            >
              Débit
            </div>
            <span
              style={{
                color: T.text,
                fontSize: 15,
                fontWeight: 700,
                fontFamily: font,
              }}
            >
              {state.isOnline
                ? `${bandwidth.toFixed(1)} KB/s`
                : "0"}
            </span>
          </div>

          {/* Latency */}
          <div
            style={{
              padding: 12,
              background: T.bg2,
              borderRadius: 8,
              border: `1px solid ${T.border}`,
            }}
          >
            <div
              style={{
                color: T.textDim,
                fontSize: 8,
                fontFamily: font,
                textTransform: "uppercase",
                letterSpacing: 1,
                marginBottom: 6,
              }}
            >
              Latence
            </div>
            <span
              style={{
                color: state.isOnline
                  ? latency < 200
                    ? T.accent
                    : latency < 500
                      ? T.warn
                      : T.danger
                  : T.textDim,
                fontSize: 15,
                fontWeight: 700,
                fontFamily: font,
              }}
            >
              {state.isOnline ? `${Math.round(latency)} ms` : "—"}
            </span>
          </div>

          {/* Queue */}
          <div
            style={{
              padding: 12,
              background: T.bg2,
              borderRadius: 8,
              border: `1px solid ${T.border}`,
            }}
          >
            <div
              style={{
                color: T.textDim,
                fontSize: 8,
                fontFamily: font,
                textTransform: "uppercase",
                letterSpacing: 1,
                marginBottom: 6,
              }}
            >
              File d'attente
            </div>
            <span
              style={{
                color:
                  state.syncQueue.length > 0 ? T.warn : T.accent,
                fontSize: 15,
                fontWeight: 700,
                fontFamily: font,
              }}
            >
              {state.syncQueue.length}
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={() => dispatch({ type: "TOGGLE_ONLINE" })}
            style={{
              flex: 1,
              padding: "10px 16px",
              border: `1.5px solid ${state.networkEnabled ? T.danger + "66" : T.accent + "66"}`,
              borderRadius: 8,
              background: state.networkEnabled ? T.danger + "14" : T.accent + "14",
              color: state.networkEnabled ? T.danger : T.accent,
              fontSize: 12,
              fontWeight: 700,
              fontFamily: font,
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            {state.networkEnabled
              ? "⏻ Désactiver le réseau"
              : "⏻ Activer le réseau"}
          </button>
          <button
            onClick={runSync}
            disabled={
              !state.isOnline || state.syncQueue.length === 0 || syncing
            }
            style={{
              flex: 1,
              padding: "10px 16px",
              border: `1.5px solid ${T.accent}66`,
              borderRadius: 8,
              background:
                !state.isOnline || state.syncQueue.length === 0 || syncing
                  ? T.bg2
                  : T.accent + "14",
              color:
                !state.isOnline || state.syncQueue.length === 0 || syncing
                  ? T.textDim
                  : T.accent,
              fontSize: 12,
              fontWeight: 700,
              fontFamily: font,
              cursor:
                !state.isOnline || state.syncQueue.length === 0 || syncing
                  ? "default"
                  : "pointer",
              transition: "all 0.2s",
            }}
          >
            {syncing
              ? "⏳ Synchronisation en cours…"
              : `↑ Synchroniser (${state.syncQueue.length})`}
          </button>
        </div>
      </div>

      {/* ── Progress bar ── */}
      {syncing && (
        <div
          style={{
            marginBottom: 16,
            padding: 14,
            background: T.card,
            borderRadius: 10,
            border: `1px solid ${T.accent}44`,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 8,
            }}
          >
            <span
              style={{
                color: T.text,
                fontSize: 11,
                fontWeight: 600,
                fontFamily: font,
              }}
            >
              Progression
            </span>
            <span
              style={{
                color: T.accent,
                fontSize: 11,
                fontWeight: 700,
                fontFamily: font,
              }}
            >
              {Math.round(progress)}%
            </span>
          </div>
          <div
            style={{
              height: 8,
              background: T.track,
              borderRadius: 4,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: "100%",
                background: `linear-gradient(90deg, ${T.accentDim}, ${T.accent})`,
                borderRadius: 4,
                transition: "width 0.3s",
              }}
            />
          </div>
        </div>
      )}

      {/* ── Live logs ── */}
      {logs.length > 0 && (
        <div
          ref={logsRef}
          style={{
            background: T.bg2,
            borderRadius: 10,
            border: `1px solid ${T.border}`,
            padding: 14,
            maxHeight: 280,
            overflowY: "auto",
            marginBottom: 16,
          }}
        >
          <div
            style={{
              color: T.text,
              fontSize: 11,
              fontWeight: 700,
              fontFamily: font,
              marginBottom: 8,
            }}
          >
            Journal de synchronisation
          </div>
          {logs.map((l, i) => (
            <div
              key={i}
              style={{
                fontFamily: font,
                fontSize: 10,
                color:
                  l.type === "ok"
                    ? T.accent
                    : l.type === "warn"
                      ? T.warn
                      : T.textSoft,
                marginBottom: 3,
                lineHeight: 1.6,
              }}
            >
              <span style={{ color: T.textDim }}>{l.ts}</span> {l.msg}
            </div>
          ))}
        </div>
      )}

      {/* ── Stats ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          gap: 10,
          marginBottom: 16,
        }}
      >
        <Stat
          label="Événements totaux"
          value={state.eventLog.length}
          color={T.info}
        />
        <Stat
          label="Synchronisés"
          value={state.eventLog.filter((e) => e.synced).length}
        />
        <Stat
          label="En attente"
          value={state.syncQueue.length}
          color={state.syncQueue.length > 0 ? T.warn : T.textDim}
        />
        <Stat
          label="Blocs blockchain"
          value={state.blockchain.length}
          color={T.purple}
        />
      </div>

      {/* ── Event log list ── */}
      <div
        style={{
          padding: 16,
          background: T.card,
          borderRadius: 10,
          border: `1px solid ${T.border}`,
        }}
      >
        <div
          style={{
            color: T.text,
            fontSize: 12,
            fontWeight: 700,
            fontFamily: font,
            marginBottom: 12,
          }}
        >
          Derniers événements
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {state.eventLog
            .slice()
            .reverse()
            .slice(0, 20)
            .map((e, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 12px",
                  background: T.bg2,
                  borderRadius: 6,
                  border: `1px solid ${T.border}`,
                }}
              >
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    background: e.synced ? T.accent : T.warn,
                    flexShrink: 0,
                  }}
                />
                <Badge
                  color={
                    e.type === "ABATTAGE"
                      ? T.warn
                      : e.type === "INVENTAIRE"
                        ? T.info
                        : e.type === "TRANSPORT_DEPART"
                          ? T.purple
                          : T.cyan
                  }
                >
                  {e.type}
                </Badge>
                <span
                  style={{
                    color: T.textSoft,
                    fontSize: 10,
                    fontFamily: font,
                    flex: 1,
                  }}
                >
                  {e.ref}
                </span>
                <span
                  style={{ color: T.textDim, fontSize: 9, fontFamily: font }}
                >
                  {e.actor}
                </span>
                <span
                  style={{ color: T.textDim, fontSize: 9, fontFamily: font }}
                >
                  {e.hash.slice(0, 12)}...
                </span>
                <span
                  style={{
                    color: e.synced ? T.accent : T.warn,
                    fontSize: 9,
                    fontWeight: 600,
                  }}
                >
                  {e.synced ? "✓ Sync" : "⏳ Queue"}
                </span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

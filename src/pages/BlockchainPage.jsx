import { T, font } from "../constants/theme";
import { fmtDate } from "../utils/helpers";
import { Badge } from "../components/ui/Badge";
import { Stat } from "../components/ui/Stat";
import { SectionTitle } from "../components/ui/SectionTitle";

export function BlockchainPage({ state }) {
  return (
    <div>
      <SectionTitle icon="⛓">
        Registre Blockchain — Hyperledger Fabric
      </SectionTitle>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          gap: 10,
          marginBottom: 16,
        }}
      >
        <Stat label="Blocs" value={state.blockchain.length} />
        <Stat label="Événements" value={state.eventLog.length} color={T.info} />
        <Stat
          label="Synchronisés"
          value={state.syncedCount}
          color={T.accent}
          sub={`${state.syncQueue.length} en attente`}
        />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {state.blockchain
          .slice()
          .reverse()
          .map((b, i) => (
            <div
              key={i}
              style={{
                padding: "12px 16px",
                background: T.card,
                borderRadius:
                  i === 0
                    ? "10px 10px 4px 4px"
                    : i === state.blockchain.length - 1
                      ? "4px 4px 10px 10px"
                      : 4,
                border: `1px solid ${T.border}`,
                borderLeft: `3px solid ${b.type === "ABATTAGE" ? T.warn : T.info}`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span
                    style={{
                      color: T.accent,
                      fontFamily: font,
                      fontSize: 13,
                      fontWeight: 800,
                    }}
                  >
                    #{b.index}
                  </span>
                  <Badge color={b.type === "ABATTAGE" ? T.warn : T.info}>
                    {b.type}
                  </Badge>
                  <span
                    style={{
                      color: T.textSoft,
                      fontSize: 11,
                      fontFamily: font,
                    }}
                  >
                    {b.data?.arbre || ""} {b.data?.essence || ""}
                  </span>
                </div>
                <span style={{ color: T.textDim, fontSize: 9, fontFamily: font }}>
                  {fmtDate(b.timestamp)}
                </span>
              </div>
              <div style={{ marginTop: 6, display: "flex", gap: 20 }}>
                <span style={{ color: T.textDim, fontSize: 9, fontFamily: font }}>
                  Hash: {b.hash.slice(0, 24)}...
                </span>
                <span style={{ color: T.textDim, fontSize: 9, fontFamily: font }}>
                  Prev: {b.prevHash.slice(0, 16)}...
                </span>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

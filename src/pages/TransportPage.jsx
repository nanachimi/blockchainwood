import { T, font, statusColors } from "../constants/theme";
import { uid } from "../utils/helpers";
import { Badge } from "../components/ui/Badge";
import { Btn } from "../components/ui/Btn";
import { SectionTitle } from "../components/ui/SectionTitle";

export function TransportPage({ state, dispatch }) {
  const handleCheckpoint = (trId) => {
    const lieux = [
      "PCFC Bertoua",
      "PCFC Ayos",
      "PCFC Nanga-Eboko",
      "PCFC Obala",
      "Entrée Douala",
    ];
    const tr = state.transports.find((t) => t.id === trId);
    const nextIdx = tr.checkpoints.length;
    if (nextIdx >= lieux.length) return;
    dispatch({
      type: "ADD_CHECKPOINT",
      payload: {
        transportId: trId,
        lieu: lieux[nextIdx],
        agent: `Agent ${uid().slice(0, 4)}`,
      },
    });
  };

  return (
    <div>
      <SectionTitle icon="🚛">Transport — Lettres de Voiture</SectionTitle>
      {state.transports.length === 0 ? (
        <div
          style={{
            padding: 30,
            textAlign: "center",
            color: T.textDim,
            fontFamily: font,
          }}
        >
          Aucun transport enregistré
        </div>
      ) : (
        state.transports.map((tr, i) => (
          <div
            key={i}
            style={{
              padding: 16,
              background: T.card,
              borderRadius: 10,
              border: `1px solid ${T.border}`,
              marginBottom: 12,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: 10,
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 4,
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
                    LVG — {tr.immatriculation}
                  </span>
                  <Badge color={statusColors[tr.statut]}>
                    {tr.statut.replace("_", " ")}
                  </Badge>
                </div>
                <div style={{ color: T.textSoft, fontSize: 10, fontFamily: font }}>
                  {tr.origine} → {tr.destination} · {tr.transporteur} ·{" "}
                  {tr.grumes.length} grume(s)
                </div>
              </div>
              {tr.statut === "en_route" && (
                <Btn small onClick={() => handleCheckpoint(tr.id)}>
                  + Checkpoint
                </Btn>
              )}
            </div>

            {tr.checkpoints.length > 0 && (
              <div
                style={{
                  marginTop: 10,
                  paddingLeft: 12,
                  borderLeft: `2px solid ${T.accent}44`,
                }}
              >
                {tr.checkpoints.map((cp, ci) => (
                  <div
                    key={ci}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      marginBottom: 6,
                    }}
                  >
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        background: T.accent,
                        flexShrink: 0,
                      }}
                    />
                    <span
                      style={{ color: T.textSoft, fontSize: 10, fontFamily: font }}
                    >
                      {cp.lieu}
                    </span>
                    <span style={{ color: T.textDim, fontSize: 9 }}>
                      — {cp.agent}
                    </span>
                    {cp.visa && (
                      <span style={{ color: T.accent, fontSize: 9 }}>✓ Visa</span>
                    )}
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

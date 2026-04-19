import { useState } from "react";
import { T, statusColors } from "../constants/theme";
import { fmtVol } from "../utils/helpers";
import { Badge } from "../components/ui/Badge";
import { Btn } from "../components/ui/Btn";
import { SectionTitle } from "../components/ui/SectionTitle";
import { Table } from "../components/ui/Table";

export function GrumesPage({ state, dispatch }) {
  const [selGrumes, setSelGrumes] = useState([]);
  const [showTransport, setShowTransport] = useState(false);

  const toggleSel = (id) => {
    setSelGrumes((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleTransport = () => {
    if (selGrumes.length === 0) return;
    dispatch({
      type: "CREATE_TRANSPORT",
      payload: {
        grumeIds: selGrumes,
        origine: "Parc Forêt UFA",
        destination: "Usine STBK Douala",
        transporteur: "Trans-Cam SARL",
      },
    });
    setSelGrumes([]);
    setShowTransport(false);
  };

  const parcForet = state.grumes.filter((g) => g.statut === "parc_foret");

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <SectionTitle icon="🪵">
          Grumes & Billes ({state.grumes.length})
        </SectionTitle>
        {parcForet.length > 0 && (
          <Btn
            onClick={() => setShowTransport(!showTransport)}
            color={T.purple}
          >
            {showTransport
              ? "✕ Annuler"
              : `🚛 Créer LVG (${selGrumes.length} sel.)`}
          </Btn>
        )}
      </div>

      {showTransport && selGrumes.length > 0 && (
        <div
          style={{
            padding: 14,
            background: T.card,
            borderRadius: 10,
            border: `1px solid ${T.purple}44`,
            marginBottom: 14,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            style={{
              color: T.textSoft,
              fontSize: 11,
              fontFamily: "'Source Code Pro', monospace",
            }}
          >
            {selGrumes.length} grume(s) sélectionnée(s) — Volume:{" "}
            {fmtVol(
              state.grumes
                .filter((g) => selGrumes.includes(g.id))
                .reduce((s, g) => s + g.volume, 0)
            )}
          </span>
          <Btn onClick={handleTransport} color={T.purple}>
            Émettre Lettre de Voiture
          </Btn>
        </div>
      )}

      <Table
        columns={[
          {
            label: "",
            render: (r) =>
              r.statut === "parc_foret" && showTransport ? (
                <input
                  type="checkbox"
                  checked={selGrumes.includes(r.id)}
                  onChange={() => toggleSel(r.id)}
                  style={{ accentColor: T.accent }}
                />
              ) : null,
          },
          {
            label: "Étiquette",
            render: (r) => (
              <span style={{ color: T.accent, fontWeight: 700, fontSize: 11 }}>
                {r.etiquette}
              </span>
            ),
          },
          { label: "Essence", key: "essence" },
          { label: "L (m)", render: (r) => r.longueur },
          { label: "Ø gros", render: (r) => r.diamGros },
          { label: "Ø petit", render: (r) => r.diamPetit },
          {
            label: "Vol.",
            render: (r) => (
              <span style={{ fontWeight: 600 }}>{fmtVol(r.volume)}</span>
            ),
          },
          {
            label: "QR Code",
            render: (r) => (
              <span style={{ fontSize: 9, color: T.textDim }}>{r.qrCode}</span>
            ),
          },
          {
            label: "Statut",
            render: (r) => (
              <Badge color={statusColors[r.statut] || T.textDim}>
                {r.statut.replace("_", " ")}
              </Badge>
            ),
          },
        ]}
        data={state.grumes}
      />
    </div>
  );
}

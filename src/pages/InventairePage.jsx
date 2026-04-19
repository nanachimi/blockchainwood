import { useState } from "react";
import { T, font, statusColors } from "../constants/theme";
import { ESSENCES, UFA_LIST, CITES_QUOTA } from "../constants/referenceData";
import { calcVolume, fmtVol } from "../utils/helpers";
import { Badge } from "../components/ui/Badge";
import { Btn } from "../components/ui/Btn";
import { SectionTitle } from "../components/ui/SectionTitle";
import { Table } from "../components/ui/Table";

export function InventairePage({ state, dispatch }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    ufa: UFA_LIST[0].id,
    essence: ESSENCES[0].code,
    diametre: 110,
    lat: 4.05,
    lon: 13.72,
  });

  const handleAdd = () => {
    dispatch({
      type: "ADD_ARBRE",
      payload: {
        numero: `${form.ufa}-AAC1-${String(state.arbres.length + 1).padStart(3, "0")}`,
        essence: form.essence,
        diametre: +form.diametre,
        gps: { lat: +form.lat, lon: +form.lon },
        ufa: form.ufa,
      },
    });
    setShowForm(false);
  };

  const handleAbattre = (arbre) => {
    const ess = ESSENCES.find((e) => e.code === arbre.essence);
    if (arbre.diametre < ess.dme) {
      alert(
        `DME non respecté! Diamètre ${arbre.diametre}cm < DME ${ess.dme}cm pour ${ess.nom}`
      );
      return;
    }
    if (ess.cites) {
      const estVol = calcVolume(8, arbre.diametre, arbre.diametre - 15) * 2;
      if (state.citesConsumed + estVol > CITES_QUOTA.plafond_grumes) {
        alert(
          `QUOTA CITES DÉPASSÉ! Restant: ${fmtVol(CITES_QUOTA.plafond_grumes - state.citesConsumed)}`
        );
        return;
      }
    }
    dispatch({
      type: "ABATTRE",
      payload: { arbreId: arbre.id, equipe: "Équipe Abattage 1", nbBilles: 2 },
    });
  };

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
        <SectionTitle icon="🌲">
          Inventaire & Abattage (DF10 numérique)
        </SectionTitle>
        <Btn onClick={() => setShowForm(!showForm)}>
          {showForm ? "✕ Annuler" : "+ Nouvel Arbre"}
        </Btn>
      </div>

      {showForm && (
        <div
          style={{
            padding: 18,
            background: T.card,
            borderRadius: 10,
            border: `1px solid ${T.borderActive}`,
            marginBottom: 16,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 12,
              marginBottom: 12,
            }}
          >
            {[
              {
                label: "UFA / Titre",
                value: form.ufa,
                key: "ufa",
                type: "select",
                options: UFA_LIST.map((u) => ({ v: u.id, l: u.nom })),
              },
              {
                label: "Essence",
                value: form.essence,
                key: "essence",
                type: "select",
                options: ESSENCES.map((e) => ({
                  v: e.code,
                  l: `${e.code} — ${e.nom.split("(")[0].trim()}`,
                })),
              },
              {
                label: "Diamètre (cm)",
                value: form.diametre,
                key: "diametre",
                type: "number",
              },
            ].map((f, i) => (
              <div key={i}>
                <label
                  style={{
                    display: "block",
                    color: T.textDim,
                    fontSize: 9,
                    fontFamily: font,
                    textTransform: "uppercase",
                    letterSpacing: 1,
                    marginBottom: 4,
                  }}
                >
                  {f.label}
                </label>
                {f.type === "select" ? (
                  <select
                    value={f.value}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      background: T.bg,
                      border: `1px solid ${T.border}`,
                      borderRadius: 6,
                      color: T.text,
                      fontSize: 11,
                      fontFamily: font,
                    }}
                  >
                    {f.options.map((o) => (
                      <option key={o.v} value={o.v}>
                        {o.l}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="number"
                    value={f.value}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      background: T.bg,
                      border: `1px solid ${T.border}`,
                      borderRadius: 6,
                      color: T.text,
                      fontSize: 11,
                      fontFamily: font,
                      boxSizing: "border-box",
                    }}
                  />
                )}
              </div>
            ))}
          </div>
          <Btn onClick={handleAdd}>Enregistrer dans l'inventaire</Btn>
        </div>
      )}

      <Table
        columns={[
          {
            label: "N° Arbre",
            key: "numero",
            render: (r) => (
              <span style={{ color: T.accent, fontWeight: 700 }}>{r.numero}</span>
            ),
          },
          {
            label: "Essence",
            render: (r) => {
              const e = ESSENCES.find((x) => x.code === r.essence);
              return (
                <span>
                  {r.essence} {e?.cites ? "🔸" : ""}
                </span>
              );
            },
          },
          { label: "Ø cm", key: "diametre" },
          { label: "UFA", key: "ufa" },
          {
            label: "GPS",
            render: (r) => (
              <span style={{ fontSize: 9 }}>
                {r.gps.lat.toFixed(3)}, {r.gps.lon.toFixed(3)}
              </span>
            ),
          },
          {
            label: "Tag RFID",
            render: (r) => <span style={{ fontSize: 9 }}>{r.tagRfid}</span>,
          },
          {
            label: "Statut",
            render: (r) => (
              <Badge color={statusColors[r.statut] || T.textDim}>
                {r.statut}
              </Badge>
            ),
          },
          {
            label: "Action",
            render: (r) =>
              r.statut === "inventorie" ? (
                <Btn
                  small
                  color={T.warn}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAbattre(r);
                  }}
                >
                  Abattre
                </Btn>
              ) : (
                <span style={{ color: T.textDim, fontSize: 10 }}>✓ DF10</span>
              ),
          },
        ]}
        data={state.arbres}
      />
    </div>
  );
}

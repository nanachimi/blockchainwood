import { T, font } from "../constants/theme";
import { fmtVol, fmtMoney, fmtDate } from "../utils/helpers";
import { Stat } from "../components/ui/Stat";
import { SectionTitle } from "../components/ui/SectionTitle";
import { Table } from "../components/ui/Table";

export function UsinePage({ state }) {
  const totalVolSE = state.entreesUsine.reduce(
    (s, e) => s + e.volumeSousEcorce,
    0
  );
  const byEssence = {};
  state.entreesUsine.forEach((e) => {
    if (!byEssence[e.essence]) byEssence[e.essence] = { count: 0, vol: 0 };
    byEssence[e.essence].count++;
    byEssence[e.essence].vol += e.volumeSousEcorce;
  });

  return (
    <div>
      <SectionTitle icon="🏭">Entrée Usine — Carnet numérique</SectionTitle>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          gap: 10,
          marginBottom: 16,
        }}
      >
        <Stat
          label="Grumes reçues"
          value={state.entreesUsine.length}
          color={T.cyan}
        />
        <Stat label="Volume sous écorce" value={fmtVol(totalVolSE)} color={T.accent} />
        <Stat
          label="TEU dues"
          value={fmtMoney(totalVolSE * 250000 * 0.0225)}
          color={T.warn}
          sub="2.25% val. FOB moy."
        />
      </div>

      {Object.entries(byEssence).length > 0 && (
        <div
          style={{
            padding: 14,
            background: T.card,
            borderRadius: 10,
            border: `1px solid ${T.border}`,
            marginBottom: 16,
          }}
        >
          <div
            style={{
              color: T.text,
              fontSize: 11,
              fontWeight: 700,
              fontFamily: font,
              marginBottom: 10,
            }}
          >
            Stock par essence
          </div>
          {Object.entries(byEssence).map(([code, d], i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "5px 0",
                borderBottom: `1px solid ${T.border}22`,
              }}
            >
              <span style={{ color: T.textSoft, fontSize: 11, fontFamily: font }}>
                {code}
              </span>
              <span style={{ color: T.textDim, fontSize: 10 }}>
                {d.count} grumes · {fmtVol(d.vol)}
              </span>
            </div>
          ))}
        </div>
      )}

      <Table
        columns={[
          {
            label: "Étiquette",
            render: (r) => (
              <span style={{ color: T.cyan, fontWeight: 700 }}>
                {r.etiquette}
              </span>
            ),
          },
          { label: "Essence", key: "essence" },
          { label: "Usine", key: "usine" },
          {
            label: "Vol. sous écorce",
            render: (r) => fmtVol(r.volumeSousEcorce),
          },
          { label: "Zone stock", key: "zoneStock" },
          { label: "Date", render: (r) => fmtDate(r.date) },
        ]}
        data={state.entreesUsine}
      />
    </div>
  );
}

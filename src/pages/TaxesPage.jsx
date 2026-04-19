import { T, font } from "../constants/theme";
import { fmtMoney, fmtDate } from "../utils/helpers";
import { Badge } from "../components/ui/Badge";
import { Stat } from "../components/ui/Stat";
import { SectionTitle } from "../components/ui/SectionTitle";
import { Table } from "../components/ui/Table";

export function TaxesPage({ state }) {
  const total = state.taxes.reduce((s, t) => s + t.montant, 0);
  const byType = {};
  state.taxes.forEach((t) => {
    byType[t.type] = (byType[t.type] || 0) + t.montant;
  });

  return (
    <div>
      <SectionTitle icon="💰">Fiscalité Forestière</SectionTitle>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: 10,
          marginBottom: 16,
        }}
      >
        <Stat label="Total taxes calculées" value={fmtMoney(total)} color={T.warn} />
        {Object.entries(byType).map(([type, montant], i) => (
          <Stat
            key={i}
            label={type}
            value={fmtMoney(montant)}
            color={i === 0 ? T.accent : T.info}
          />
        ))}
      </div>

      <Table
        columns={[
          {
            label: "Type",
            render: (r) => <Badge color={T.warn}>{r.type}</Badge>,
          },
          { label: "Référence", key: "ref" },
          { label: "Essence", key: "essence" },
          {
            label: "Montant",
            render: (r) => (
              <span style={{ color: T.warn, fontWeight: 700 }}>
                {fmtMoney(r.montant)}
              </span>
            ),
          },
          { label: "Date", render: (r) => fmtDate(r.date) },
        ]}
        data={state.taxes}
      />

      <div
        style={{
          marginTop: 16,
          padding: 14,
          background: T.card,
          borderRadius: 10,
          border: `1px solid ${T.border}`,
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
          Barème fiscal appliqué
        </div>
        {[
          ["RFA (UFA)", "1 000 FCFA/ha/an"],
          ["Taxe d'abattage", "2,50% valeur FOB"],
          ["TEU", "2,25% valeur FOB (vol. sous écorce)"],
          ["Surtaxe export grumes", "3 000–4 000 FCFA/m³"],
          ["Droits de sortie", "17,50% valeur FOB"],
        ].map(([tax, rate], i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "4px 0",
              borderBottom: `1px solid ${T.border}22`,
            }}
          >
            <span style={{ color: T.textSoft, fontSize: 10, fontFamily: font }}>
              {tax}
            </span>
            <span style={{ color: T.textDim, fontSize: 10, fontFamily: font }}>
              {rate}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

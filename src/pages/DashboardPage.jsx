import { T, font } from "../constants/theme";
import { ESSENCES, CITES_QUOTA } from "../constants/referenceData";
import { fmtVol, fmtMoney, fmtDate } from "../utils/helpers";
import { Badge } from "../components/ui/Badge";
import { Stat } from "../components/ui/Stat";

export function DashboardPage({ state }) {
  const totalVol = state.grumes.reduce((s, g) => s + g.volume, 0);
  const citesEss = state.grumes.filter(
    (g) => ESSENCES.find((e) => e.code === g.essence)?.cites
  );
  const citesVol = citesEss.reduce((s, g) => s + g.volume, 0);
  const citesPct = ((citesVol / CITES_QUOTA.plafond_grumes) * 100).toFixed(1);
  const totalTaxes = state.taxes.reduce((s, t) => s + t.montant, 0);
  const essenceStats = ESSENCES.map((e) => {
    const gs = state.grumes.filter((g) => g.essence === e.code);
    return { ...e, count: gs.length, volume: gs.reduce((s, g) => s + g.volume, 0) };
  })
    .filter((e) => e.count > 0)
    .sort((a, b) => b.volume - a.volume);

  return (
    <div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          gap: 10,
          marginBottom: 20,
        }}
      >
        <Stat label="Arbres inventoriés" value={state.arbres.length} color={T.info} />
        <Stat label="Abattages" value={state.abattages.length} color={T.warn} />
        <Stat label="Grumes" value={state.grumes.length} sub={fmtVol(totalVol)} />
        <Stat label="Transports" value={state.transports.length} color={T.purple} />
        <Stat label="En usine" value={state.entreesUsine.length} color={T.cyan} />
        <Stat
          label="Taxes dues"
          value={fmtMoney(totalTaxes)}
          color={T.warn}
          sub="Taxe d'abattage"
        />
      </div>

      {/* CITES Gauge */}
      <div
        style={{
          padding: 16,
          background: T.card,
          borderRadius: 10,
          border: `1px solid ${T.border}`,
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <span
            style={{ color: T.text, fontSize: 12, fontWeight: 700, fontFamily: font }}
          >
            Quota CITES — Pericopsis elata {CITES_QUOTA.annee}
          </span>
          <Badge
            color={+citesPct > 80 ? T.danger : +citesPct > 50 ? T.warn : T.accent}
          >
            {citesPct}% utilisé
          </Badge>
        </div>
        <div
          style={{
            height: 16,
            background: T.track,
            borderRadius: 8,
            overflow: "hidden",
            position: "relative",
          }}
        >
          <div
            style={{
              width: `${Math.min(+citesPct, 100)}%`,
              height: "100%",
              borderRadius: 8,
              background:
                +citesPct > 80
                  ? `linear-gradient(90deg, ${T.warn}, ${T.danger})`
                  : `linear-gradient(90deg, ${T.accentDim}, ${T.accent})`,
              transition: "width 0.6s ease",
            }}
          />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
          <span style={{ color: T.textDim, fontSize: 10, fontFamily: font }}>
            {fmtVol(citesVol)} consommés
          </span>
          <span style={{ color: T.textDim, fontSize: 10, fontFamily: font }}>
            Plafond: {fmtVol(CITES_QUOTA.plafond_grumes)} grumes
          </span>
        </div>
      </div>

      {/* Essence breakdown */}
      <div
        style={{
          padding: 16,
          background: T.card,
          borderRadius: 10,
          border: `1px solid ${T.border}`,
          marginBottom: 16,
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
          Volume par essence
        </div>
        {essenceStats.map((e, i) => {
          const pct = totalVol > 0 ? (e.volume / totalVol) * 100 : 0;
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginBottom: 8,
              }}
            >
              <span
                style={{
                  width: 36,
                  color: T.textSoft,
                  fontSize: 10,
                  fontFamily: font,
                  fontWeight: 700,
                }}
              >
                {e.code}
              </span>
              <div
                style={{
                  flex: 1,
                  height: 14,
                  background: T.track,
                  borderRadius: 4,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    background: e.cites ? T.warn : T.accent,
                    borderRadius: 4,
                    transition: "width 0.4s",
                  }}
                />
              </div>
              <span
                style={{
                  width: 80,
                  textAlign: "right",
                  color: T.textSoft,
                  fontSize: 10,
                  fontFamily: font,
                }}
              >
                {fmtVol(e.volume)}
              </span>
              <span
                style={{
                  width: 40,
                  textAlign: "right",
                  color: T.textDim,
                  fontSize: 9,
                  fontFamily: font,
                }}
              >
                {e.count} gr.
              </span>
              {e.cites && <Badge color={T.warn}>CITES</Badge>}
            </div>
          );
        })}
      </div>

      {/* Blockchain ledger preview */}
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
          Registre Blockchain — derniers blocs
        </div>
        {state.blockchain
          .slice(-5)
          .reverse()
          .map((b, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                gap: 12,
                padding: "8px 0",
                borderBottom: i < 4 ? `1px solid ${T.border}22` : "none",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  color: T.accent,
                  fontFamily: font,
                  fontSize: 11,
                  fontWeight: 700,
                  width: 30,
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
                  fontSize: 10,
                  fontFamily: font,
                  flex: 1,
                }}
              >
                {b.data?.arbre || b.ref}
              </span>
              <span style={{ color: T.textDim, fontSize: 9, fontFamily: font }}>
                {b.hash.slice(0, 16)}...
              </span>
            </div>
          ))}
      </div>
    </div>
  );
}

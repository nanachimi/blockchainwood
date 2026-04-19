import { T, font } from "../../constants/theme";

export const Stat = ({ label, value, color = T.accent, sub }) => (
  <div
    style={{
      padding: "14px 16px",
      background: T.card,
      borderRadius: 10,
      border: `1px solid ${T.border}`,
      minWidth: 130,
    }}
  >
    <div
      style={{
        color: T.textDim,
        fontSize: 9,
        fontFamily: font,
        textTransform: "uppercase",
        letterSpacing: 1.2,
        marginBottom: 6,
      }}
    >
      {label}
    </div>
    <div style={{ color, fontSize: 22, fontWeight: 800, fontFamily: font }}>
      {value}
    </div>
    {sub && (
      <div style={{ color: T.textSoft, fontSize: 10, marginTop: 4 }}>
        {sub}
      </div>
    )}
  </div>
);

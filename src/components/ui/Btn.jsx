import { T, font } from "../../constants/theme";

export const Btn = ({ onClick, children, color = T.accent, small, disabled }) => (
  <button
    disabled={disabled}
    onClick={onClick}
    style={{
      padding: small ? "5px 12px" : "8px 18px",
      border: `1px solid ${color}66`,
      borderRadius: 6,
      background: disabled ? T.bg2 : color + "18",
      color: disabled ? T.textDim : color,
      fontSize: small ? 10 : 12,
      fontWeight: 600,
      fontFamily: font,
      cursor: disabled ? "default" : "pointer",
      transition: "all 0.15s",
    }}
  >
    {children}
  </button>
);

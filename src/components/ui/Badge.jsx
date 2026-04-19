import { font } from "../../constants/theme";

export const Badge = ({ color, children }) => (
  <span
    style={{
      display: "inline-block",
      padding: "2px 10px",
      borderRadius: 99,
      fontSize: 10,
      fontWeight: 700,
      fontFamily: font,
      background: color + "1a",
      color,
      border: `1px solid ${color}44`,
      letterSpacing: 0.5,
    }}
  >
    {children}
  </span>
);

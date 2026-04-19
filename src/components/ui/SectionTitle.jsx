import { T, font } from "../../constants/theme";

export const SectionTitle = ({ icon, children }) => (
  <h2
    style={{
      display: "flex",
      alignItems: "center",
      gap: 10,
      color: T.text,
      fontSize: 15,
      fontWeight: 700,
      fontFamily: font,
      margin: "0 0 16px 0",
      letterSpacing: -0.3,
    }}
  >
    <span style={{ fontSize: 18 }}>{icon}</span> {children}
  </h2>
);

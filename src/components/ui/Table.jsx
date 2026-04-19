import { T, font } from "../../constants/theme";

export const Table = ({ columns, data, onRowClick }) => (
  <div
    style={{
      overflowX: "auto",
      borderRadius: 8,
      border: `1px solid ${T.border}`,
    }}
  >
    <table
      style={{
        width: "100%",
        borderCollapse: "collapse",
        fontSize: 11,
        fontFamily: font,
      }}
    >
      <thead>
        <tr style={{ background: T.bg2 }}>
          {columns.map((c, i) => (
            <th
              key={i}
              style={{
                padding: "8px 12px",
                textAlign: "left",
                color: T.textDim,
                fontWeight: 600,
                fontSize: 9,
                textTransform: "uppercase",
                letterSpacing: 1,
                borderBottom: `1px solid ${T.border}`,
              }}
            >
              {c.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, ri) => (
          <tr
            key={ri}
            onClick={() => onRowClick?.(row)}
            style={{
              cursor: onRowClick ? "pointer" : "default",
              background: ri % 2 === 0 ? "transparent" : T.bg2 + "66",
              transition: "background 0.1s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = T.cardHover)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background =
                ri % 2 === 0 ? "transparent" : T.bg2 + "66")
            }
          >
            {columns.map((c, ci) => (
              <td
                key={ci}
                style={{
                  padding: "7px 12px",
                  borderBottom: `1px solid ${T.border}22`,
                  color: T.textSoft,
                }}
              >
                {c.render ? c.render(row) : row[c.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

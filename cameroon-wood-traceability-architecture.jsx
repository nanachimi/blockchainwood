import { useState } from "react";

const COLORS = {
  bg: "#0a0f0d",
  bgCard: "#111a16",
  bgCardHover: "#162119",
  border: "#1e3a2b",
  borderLight: "#2a5c40",
  accent: "#2ecc71",
  accentDark: "#1a8a4a",
  accentGlow: "rgba(46,204,113,0.15)",
  accentGlow2: "rgba(46,204,113,0.08)",
  text: "#e8f0ec",
  textMuted: "#8aab9a",
  textDim: "#5a7a6a",
  orange: "#e67e22",
  red: "#e74c3c",
  blue: "#3498db",
  purple: "#9b59b6",
  yellow: "#f1c40f",
  cyan: "#1abc9c",
  white: "#ffffff",
};

const tabs = [
  { id: "overview", label: "Vue d'ensemble", icon: "◎" },
  { id: "architecture", label: "Architecture Technique", icon: "⬡" },
  { id: "blockchain", label: "Blockchain & Smart Contracts", icon: "⛓" },
  { id: "offline", label: "Protocole Offline-First", icon: "⚡" },
  { id: "workflow", label: "Workflow Terrain", icon: "🌲" },
  { id: "data", label: "Modèle de Données", icon: "◇" },
  { id: "deploy", label: "Déploiement & Coûts", icon: "▲" },
];

// ─── SVG DIAGRAM COMPONENTS ────────────────────────────

function ArchitectureDiagram() {
  const layers = [
    {
      y: 20,
      label: "COUCHE TERRAIN (Offline-First)",
      color: COLORS.accent,
      items: [
        "App Mobile\nAndroid (Kotlin)",
        "SQLite +\nEvent Store",
        "Scanner RFID\n& QR Code",
        "GPS Module\n& Capteurs",
      ],
    },
    {
      y: 155,
      label: "COUCHE SYNCHRONISATION",
      color: COLORS.orange,
      items: [
        "Sync Engine\nCRDT-based",
        "Message Queue\nRabbitMQ",
        "Conflict\nResolver",
        "Priority\nScheduler",
      ],
    },
    {
      y: 290,
      label: "COUCHE SERVICES (Backend)",
      color: COLORS.blue,
      items: [
        "API Gateway\nKong/Nginx",
        "Microservices\nNode.js/Go",
        "Event Bus\nKafka",
        "Auth & IAM\nKeycloak",
      ],
    },
    {
      y: 425,
      label: "COUCHE DONNÉES & BLOCKCHAIN",
      color: COLORS.purple,
      items: [
        "PostgreSQL\n+ TimescaleDB",
        "Hyperledger\nFabric 2.5",
        "IPFS\nDocuments",
        "Redis\nCache",
      ],
    },
    {
      y: 560,
      label: "COUCHE PRÉSENTATION",
      color: COLORS.cyan,
      items: [
        "Dashboard MINFOF\nReact + MapLibre",
        "Portail Exploitants\nNext.js",
        "API Partenaires\nREST/GraphQL",
        "Rapports CITES\nBI Engine",
      ],
    },
  ];

  return (
    <svg viewBox="0 0 820 680" style={{ width: "100%", height: "auto" }}>
      <defs>
        <linearGradient id="glow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={COLORS.accent} stopOpacity="0.3" />
          <stop offset="100%" stopColor={COLORS.accent} stopOpacity="0" />
        </linearGradient>
        <filter id="shadow">
          <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#000" floodOpacity="0.5" />
        </filter>
      </defs>

      {layers.map((layer, li) => (
        <g key={li}>
          <rect x="10" y={layer.y} width="800" height="120" rx="8" fill={COLORS.bgCard} stroke={layer.color} strokeWidth="1" strokeOpacity="0.4" />
          <text x="25" y={layer.y + 18} fill={layer.color} fontSize="11" fontWeight="700" fontFamily="monospace" letterSpacing="1">
            {layer.label}
          </text>
          {layer.items.map((item, ii) => {
            const x = 25 + ii * 198;
            const lines = item.split("\n");
            return (
              <g key={ii}>
                <rect x={x} y={layer.y + 30} width="180" height="75" rx="6" fill={COLORS.bg} stroke={layer.color} strokeWidth="1.5" filter="url(#shadow)" />
                <rect x={x} y={layer.y + 30} width="180" height="4" rx="2" fill={layer.color} opacity="0.7" />
                {lines.map((line, lni) => (
                  <text key={lni} x={x + 90} y={layer.y + 62 + lni * 18} textAnchor="middle" fill={lni === 0 ? COLORS.text : COLORS.textMuted} fontSize={lni === 0 ? "12" : "10"} fontWeight={lni === 0 ? "600" : "400"} fontFamily="monospace">
                    {line}
                  </text>
                ))}
              </g>
            );
          })}
          {li < layers.length - 1 && (
            <g>
              <line x1="410" y1={layer.y + 120} x2="410" y2={layer.y + 135} stroke={COLORS.textDim} strokeWidth="2" strokeDasharray="4,3" />
              <polygon points={`405,${layer.y + 148} 415,${layer.y + 148} 410,${layer.y + 155}`} fill={COLORS.textDim} />
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}

function BlockchainDiagram() {
  const nodes = [
    { x: 100, y: 80, label: "MINFOF\n(Orderer + Peer)", color: COLORS.accent, size: 55 },
    { x: 350, y: 50, label: "Exploitants\nForestiers", color: COLORS.orange, size: 45 },
    { x: 600, y: 80, label: "Douanes\n(Peer)", color: COLORS.blue, size: 45 },
    { x: 200, y: 240, label: "Certificateur\nFSC/OLB", color: COLORS.purple, size: 45 },
    { x: 500, y: 240, label: "SEPBC\nPort", color: COLORS.cyan, size: 45 },
    { x: 350, y: 150, label: "RAFT\nConsensus", color: COLORS.yellow, size: 35 },
  ];

  const channels = [
    { label: "Channel: wood-tracking", y: 330, color: COLORS.accent },
    { label: "Channel: cites-quotas", y: 370, color: COLORS.red },
    { label: "Channel: tax-collection", y: 410, color: COLORS.orange },
  ];

  const chaincodes = [
    { label: "CC: WoodLifecycle", desc: "Abattage → Export", x: 60, y: 460 },
    { label: "CC: QuotaManager", desc: "DME, CITES, Volumes", x: 250, y: 460 },
    { label: "CC: TaxCalculator", desc: "RFA, TEU, Droits", x: 440, y: 460 },
    { label: "CC: IdentityMgr", desc: "Rôles, Permissions", x: 630, y: 460 },
  ];

  return (
    <svg viewBox="0 0 750 540" style={{ width: "100%", height: "auto" }}>
      {/* connections */}
      {[[0,5],[1,5],[2,5],[3,5],[4,5]].map(([a,b], i) => (
        <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y}
          stroke={COLORS.textDim} strokeWidth="1.5" strokeDasharray="6,4" opacity="0.5" />
      ))}

      {nodes.map((n, i) => (
        <g key={i}>
          <circle cx={n.x} cy={n.y} r={n.size} fill={COLORS.bg} stroke={n.color} strokeWidth="2" />
          <circle cx={n.x} cy={n.y} r={n.size} fill={n.color} opacity="0.08" />
          {n.label.split("\n").map((line, li) => (
            <text key={li} x={n.x} y={n.y - 5 + li * 16} textAnchor="middle" fill={COLORS.text} fontSize="10" fontWeight="600" fontFamily="monospace">
              {line}
            </text>
          ))}
        </g>
      ))}

      <text x="375" y="310" textAnchor="middle" fill={COLORS.textMuted} fontSize="11" fontFamily="monospace" fontWeight="700">
        HYPERLEDGER FABRIC 2.5 — CHANNELS & CHAINCODES
      </text>

      {channels.map((ch, i) => (
        <g key={i}>
          <rect x="60" y={ch.y} width="630" height="30" rx="4" fill={ch.color} opacity="0.1" stroke={ch.color} strokeWidth="1" />
          <text x="375" y={ch.y + 19} textAnchor="middle" fill={ch.color} fontSize="11" fontFamily="monospace" fontWeight="600">
            {ch.label}
          </text>
        </g>
      ))}

      {chaincodes.map((cc, i) => (
        <g key={i}>
          <rect x={cc.x} y={cc.y} width="170" height="55" rx="6" fill={COLORS.bgCard} stroke={COLORS.borderLight} strokeWidth="1.5" />
          <text x={cc.x + 85} y={cc.y + 22} textAnchor="middle" fill={COLORS.accent} fontSize="11" fontWeight="700" fontFamily="monospace">
            {cc.label}
          </text>
          <text x={cc.x + 85} y={cc.y + 40} textAnchor="middle" fill={COLORS.textMuted} fontSize="9" fontFamily="monospace">
            {cc.desc}
          </text>
        </g>
      ))}
    </svg>
  );
}

function OfflineSyncDiagram() {
  const steps = [
    { x: 50, y: 40, w: 200, label: "1. CAPTURE TERRAIN", desc: "Événement saisi offline\n→ Event Store local\n→ Hash SHA-256 généré\n→ File d'attente sync", color: COLORS.accent },
    { x: 290, y: 40, w: 200, label: "2. DÉTECTION RÉSEAU", desc: "Signal détecté (2G/3G/Sat)\n→ Vérification bande passante\n→ Triage par priorité\n→ Compression des paquets", color: COLORS.orange },
    { x: 530, y: 40, w: 200, label: "3. UPLOAD PRIORISÉ", desc: "P1: Abattage & Transport\nP2: Contrôles & Taxes\nP3: Inventaires & Rapports\nP4: Photos & Métadonnées", color: COLORS.blue },
    { x: 50, y: 210, w: 200, label: "4. SERVEUR DE SYNC", desc: "Réception & validation\n→ Détection de conflits\n→ Vecteurs d'horloge\n→ Journal des opérations", color: COLORS.purple },
    { x: 290, y: 210, w: 200, label: "5. RÉSOLUTION CONFLITS", desc: "CRDT pour données simples\n→ LWW pour mesures\n→ Arbitrage humain si grave\n→ Notification des parties", color: COLORS.red },
    { x: 530, y: 210, w: 200, label: "6. ANCRAGE BLOCKCHAIN", desc: "Batch de transactions\n→ Merkle tree du batch\n→ Commit sur Fabric\n→ Confirmation → terminaux", color: COLORS.cyan },
  ];

  return (
    <svg viewBox="0 0 780 380" style={{ width: "100%", height: "auto" }}>
      {steps.map((s, i) => (
        <g key={i}>
          <rect x={s.x} y={s.y} width={s.w} height="140" rx="8" fill={COLORS.bgCard} stroke={s.color} strokeWidth="1.5" />
          <rect x={s.x} y={s.y} width={s.w} height="5" rx="2" fill={s.color} opacity="0.8" />
          <text x={s.x + s.w / 2} y={s.y + 25} textAnchor="middle" fill={s.color} fontSize="10" fontWeight="700" fontFamily="monospace">
            {s.label}
          </text>
          {s.desc.split("\n").map((line, li) => (
            <text key={li} x={s.x + s.w / 2} y={s.y + 50 + li * 18} textAnchor="middle" fill={COLORS.textMuted} fontSize="9" fontFamily="monospace">
              {line}
            </text>
          ))}
          {i < 2 && <line x1={s.x + s.w + 5} y1={s.y + 70} x2={s.x + s.w + 35} y2={s.y + 70} stroke={COLORS.textDim} strokeWidth="1.5" markerEnd="url(#arrowhead)" />}
          {i === 2 && (
            <path d={`M ${s.x + s.w / 2} ${s.y + 140} L ${s.x + s.w / 2} ${s.y + 165} L ${50 + 100} ${s.y + 165} L ${50 + 100} ${210}`} fill="none" stroke={COLORS.textDim} strokeWidth="1.5" strokeDasharray="4,3" />
          )}
          {i > 2 && i < 5 && <line x1={s.x + s.w + 5} y1={s.y + 70} x2={s.x + s.w + 35} y2={s.y + 70} stroke={COLORS.textDim} strokeWidth="1.5" />}
        </g>
      ))}

      <rect x="50" y="340" width="680" height="30" rx="4" fill={COLORS.accent} opacity="0.08" stroke={COLORS.accent} strokeWidth="1" />
      <text x="390" y="360" textAnchor="middle" fill={COLORS.accent} fontSize="10" fontFamily="monospace" fontWeight="600">
        GARANTIE : Aucune donnée perdue — File persistante + retry exponentiel + vérification de bout en bout
      </text>
    </svg>
  );
}

function WorkflowDiagram() {
  const stages = [
    { label: "INVENTAIRE", sub: "AAC 100%", icon: "🔍", color: COLORS.accent, actions: ["Géolocalisation GPS", "Mesure diamètre", "Identification essence", "Tag RFID sur arbre"] },
    { label: "ABATTAGE", sub: "DF10 numérique", icon: "🪓", color: COLORS.orange, actions: ["Scan tag arbre", "Saisie mesures", "Photo souche", "Hash → blockchain"] },
    { label: "DÉBARDAGE", sub: "Parc Forêt", icon: "🚜", color: COLORS.yellow, actions: ["Scan grume RFID", "Attribution parc", "Tronçonnage billes", "QR code billes"] },
    { label: "TRANSPORT", sub: "LVG numérique", icon: "🚛", color: COLORS.blue, actions: ["Scan départ", "Géofencing route", "Checkpoints auto", "Scan arrivée"] },
    { label: "USINE", sub: "Entrée/Sortie", icon: "🏭", color: COLORS.purple, actions: ["Scan entrée", "Lot transformation", "Rendement matière", "Colis étiquetés"] },
    { label: "EXPORT", sub: "Port Douala", icon: "🚢", color: COLORS.cyan, actions: ["Bulletin spécif.", "Permis CITES", "Scellé électronique", "Connaissement"] },
  ];

  return (
    <svg viewBox="0 0 820 320" style={{ width: "100%", height: "auto" }}>
      {stages.map((s, i) => {
        const x = 10 + i * 134;
        return (
          <g key={i}>
            <rect x={x} y="10" width="124" height="300" rx="8" fill={COLORS.bgCard} stroke={s.color} strokeWidth="1.5" opacity="0.9" />
            <rect x={x} y="10" width="124" height="50" rx="8" fill={s.color} opacity="0.15" />
            <rect x={x} y="56" width="124" height="1" fill={s.color} opacity="0.3" />
            <text x={x + 62} y="32" textAnchor="middle" fontSize="18">{s.icon}</text>
            <text x={x + 62} y="50" textAnchor="middle" fill={s.color} fontSize="9" fontWeight="700" fontFamily="monospace">
              {s.label}
            </text>
            <text x={x + 62} y="78" textAnchor="middle" fill={COLORS.textMuted} fontSize="8" fontFamily="monospace">
              {s.sub}
            </text>
            {s.actions.map((a, ai) => (
              <g key={ai}>
                <rect x={x + 8} y={90 + ai * 50} width="108" height="38" rx="4" fill={COLORS.bg} stroke={COLORS.border} strokeWidth="1" />
                <text x={x + 62} y={90 + ai * 50 + 22} textAnchor="middle" fill={COLORS.textMuted} fontSize="8" fontFamily="monospace">
                  {a}
                </text>
              </g>
            ))}
            {i < stages.length - 1 && (
              <polygon points={`${x + 128},160 ${x + 138},155 ${x + 138},165`} fill={s.color} opacity="0.6" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function DataModelDiagram() {
  const entities = [
    { x: 20, y: 20, w: 200, label: "TITRE_FORESTIER", color: COLORS.accent, fields: ["id: UUID", "type: ENUM(UFA,FC,VC)", "titulaire: VARCHAR", "superficie_ha: INT", "date_attribution: DATE", "statut: ENUM"] },
    { x: 260, y: 20, w: 200, label: "ASSIETTE_COUPE", color: COLORS.accent, fields: ["id: UUID", "titre_id: FK", "annee: INT", "superficie_ha: INT", "carte_geojson: JSON", "certificat_num: VARCHAR"] },
    { x: 500, y: 20, w: 200, label: "ARBRE_INVENTORIE", color: COLORS.orange, fields: ["id: UUID", "aac_id: FK", "essence_code: FK", "diametre_cm: DECIMAL", "coord_gps: POINT", "tag_rfid: VARCHAR", "statut: ENUM"] },
    { x: 20, y: 210, w: 200, label: "ABATTAGE (DF10)", color: COLORS.orange, fields: ["id: UUID", "arbre_id: FK", "date: TIMESTAMP", "equipe_id: FK", "gps_point: POINT", "diametre_mesure: DECIMAL", "hash_blockchain: CHAR(64)"] },
    { x: 260, y: 210, w: 200, label: "GRUME", color: COLORS.blue, fields: ["id: UUID", "abattage_id: FK", "etiquette_id: VARCHAR", "longueur_m: DECIMAL", "diam_gros_bout: DECIMAL", "diam_petit_bout: DECIMAL", "volume_m3: DECIMAL", "statut: ENUM"] },
    { x: 500, y: 210, w: 200, label: "TRANSPORT (LV)", color: COLORS.blue, fields: ["id: UUID", "type: ENUM(LVG,LVD)", "grumes[]: FK[]", "origine: VARCHAR", "destination: VARCHAR", "transporteur_id: FK", "checkpoints[]: JSON"] },
    { x: 20, y: 430, w: 200, label: "ENTREE_USINE", color: COLORS.purple, fields: ["id: UUID", "grume_id: FK", "usine_id: FK", "date: TIMESTAMP", "lv_id: FK", "volume_se: DECIMAL", "zone_stock: VARCHAR"] },
    { x: 260, y: 430, w: 200, label: "COLIS_DEBITES", color: COLORS.purple, fields: ["id: UUID", "lot_transfo_id: FK", "essence: FK", "volume_m3: DECIMAL", "nb_pieces: INT", "qualite: ENUM", "code_barres: VARCHAR"] },
    { x: 500, y: 430, w: 200, label: "EXPORTATION", color: COLORS.cyan, fields: ["id: UUID", "colis_ids[]: FK[]", "bulletin_spec: VARCHAR", "certif_origine: VARCHAR", "permis_cites: VARCHAR", "destination_pays: CHAR(2)", "volume_total: DECIMAL"] },
  ];

  const relations = [
    [220, 55, 260, 55],
    [460, 55, 500, 55],
    [120, 195, 120, 210],
    [360, 195, 360, 210],
    [600, 195, 600, 210],
    [120, 410, 120, 430],
    [360, 410, 360, 430],
    [600, 410, 600, 430],
  ];

  return (
    <svg viewBox="0 0 720 620" style={{ width: "100%", height: "auto" }}>
      {relations.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLORS.textDim} strokeWidth="1.5" strokeDasharray="4,3" />
      ))}

      {entities.map((e, i) => (
        <g key={i}>
          <rect x={e.x} y={e.y} width={e.w} height={30 + e.fields.length * 18} rx="6" fill={COLORS.bgCard} stroke={e.color} strokeWidth="1.5" />
          <rect x={e.x} y={e.y} width={e.w} height="26" rx="6" fill={e.color} opacity="0.2" />
          <text x={e.x + e.w / 2} y={e.y + 17} textAnchor="middle" fill={e.color} fontSize="10" fontWeight="700" fontFamily="monospace">
            {e.label}
          </text>
          <line x1={e.x} y1={e.y + 26} x2={e.x + e.w} y2={e.y + 26} stroke={e.color} strokeWidth="0.5" opacity="0.3" />
          {e.fields.map((f, fi) => (
            <text key={fi} x={e.x + 10} y={e.y + 42 + fi * 18} fill={COLORS.textMuted} fontSize="9" fontFamily="monospace">
              {f}
            </text>
          ))}
        </g>
      ))}
    </svg>
  );
}

// ─── OVERVIEW SECTION ────────────────────────────

function OverviewSection() {
  const kpis = [
    { label: "UFA actives", value: "~110", color: COLORS.accent },
    { label: "Agents terrain", value: "~500+", color: COLORS.orange },
    { label: "Grumes/an", value: "~2M m³", color: COLORS.blue },
    { label: "Postes contrôle", value: "~80", color: COLORS.purple },
  ];

  const pillars = [
    { title: "Offline-First", desc: "Fonctionnement autonome en forêt sans aucune connectivité. Synchronisation opportuniste avec garantie zéro perte de données via CRDT et event sourcing.", color: COLORS.accent, icon: "⚡" },
    { title: "Blockchain Permissionnée", desc: "Hyperledger Fabric 2.5 avec consensus RAFT. Ancrage immutable de chaque événement de la chaîne. Smart contracts pour quotas, taxes et CITES.", color: COLORS.orange, icon: "⛓" },
    { title: "Traçabilité Physique", desc: "Tags RFID passifs + QR DataMatrix sur chaque arbre, grume et colis. Double marquage redondant pour conditions tropicales extrêmes.", color: COLORS.blue, icon: "📡" },
    { title: "Digital Twin Forestier", desc: "Jumeau numérique de chaque concession forestière avec cartographie SIG intégrée, superposition des AAC et suivi temps réel des opérations.", color: COLORS.purple, icon: "🌍" },
  ];

  return (
    <div>
      <div style={{ marginBottom: 32, padding: "24px 28px", background: `linear-gradient(135deg, ${COLORS.bgCard}, ${COLORS.bg})`, borderRadius: 12, border: `1px solid ${COLORS.border}` }}>
        <h2 style={{ color: COLORS.accent, fontFamily: "'JetBrains Mono', monospace", fontSize: 16, marginBottom: 12, letterSpacing: 1 }}>RÉSUMÉ EXÉCUTIF</h2>
        <p style={{ color: COLORS.textMuted, lineHeight: 1.8, fontSize: 13 }}>
          Le système <span style={{ color: COLORS.accent, fontWeight: 700 }}>STBC — Système de Traçabilité du Bois du Cameroun</span> est une plateforme numérique intégrée conçue pour remplacer le système papier actuel du MINFOF. Basée sur une architecture <strong style={{ color: COLORS.text }}>offline-first</strong> avec ancrage <strong style={{ color: COLORS.text }}>blockchain permissionnée</strong>, la solution garantit la traçabilité complète du bois depuis l'arbre sur pied en forêt jusqu'au port d'exportation de Douala.
        </p>
        <p style={{ color: COLORS.textMuted, lineHeight: 1.8, fontSize: 13, marginTop: 12 }}>
          L'architecture s'appuie sur quatre piliers fondamentaux : un fonctionnement terrain totalement autonome sans connectivité internet, un registre distribué immutable pour la confiance multi-acteurs, un système d'identification physique robuste (RFID + QR), et un jumeau numérique des concessions forestières. Le système intègre nativement la gestion des quotas CITES pour l'Assamela, le calcul automatisé de la fiscalité forestière (RFA, TEU, droits de sortie), et l'interopérabilité avec SIGIF et COMCAM.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 28 }}>
        {kpis.map((kpi, i) => (
          <div key={i} style={{ padding: "18px 16px", background: COLORS.bgCard, borderRadius: 10, border: `1px solid ${kpi.color}33`, textAlign: "center" }}>
            <div style={{ color: kpi.color, fontSize: 28, fontWeight: 800, fontFamily: "'JetBrains Mono', monospace" }}>{kpi.value}</div>
            <div style={{ color: COLORS.textMuted, fontSize: 10, marginTop: 4, fontFamily: "monospace", textTransform: "uppercase", letterSpacing: 1 }}>{kpi.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {pillars.map((p, i) => (
          <div key={i} style={{ padding: "20px 22px", background: COLORS.bgCard, borderRadius: 10, border: `1px solid ${p.color}33`, borderLeft: `3px solid ${p.color}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <span style={{ fontSize: 22 }}>{p.icon}</span>
              <span style={{ color: p.color, fontWeight: 700, fontSize: 14, fontFamily: "'JetBrains Mono', monospace" }}>{p.title}</span>
            </div>
            <p style={{ color: COLORS.textMuted, fontSize: 12, lineHeight: 1.7, margin: 0 }}>{p.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── DEPLOYMENT SECTION ─────────────────────────

function DeploymentSection() {
  const phases = [
    { phase: "Phase 1 — Pilote", duration: "Mois 1–6", budget: "~350M FCFA", color: COLORS.accent, items: ["1 UFA pilote (Est ou Sud)", "50 terminaux durcis", "Infrastructure serveur Yaoundé", "Formation 30 agents", "Blockchain 3 nœuds"] },
    { phase: "Phase 2 — Extension", duration: "Mois 7–14", budget: "~800M FCFA", items: ["10 UFA supplémentaires", "200 terminaux", "Postes de contrôle majeurs", "Intégration SIGIF/COMCAM", "Port de Douala"], color: COLORS.orange },
    { phase: "Phase 3 — Déploiement", duration: "Mois 15–24", budget: "~1.2 Mrd FCFA", items: ["Toutes les UFA actives (~110)", "Forêts communales", "Réseau complet de postes", "Blockchain 8+ nœuds", "Tableaux de bord complets"], color: COLORS.blue },
  ];

  const costs = [
    { item: "Terminaux durcis (×500)", cost: "500M FCFA", pct: 25 },
    { item: "Infrastructure serveur & réseau", cost: "300M FCFA", pct: 15 },
    { item: "Développement logiciel", cost: "600M FCFA", pct: 30 },
    { item: "Tags RFID & QR (×2M/an)", cost: "200M FCFA", pct: 10 },
    { item: "Formation & accompagnement", cost: "200M FCFA", pct: 10 },
    { item: "Connectivité satellite", cost: "100M FCFA", pct: 5 },
    { item: "Maintenance & support (an 1)", cost: "100M FCFA", pct: 5 },
  ];

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 28 }}>
        {phases.map((p, i) => (
          <div key={i} style={{ padding: 20, background: COLORS.bgCard, borderRadius: 10, border: `1px solid ${p.color}33`, borderTop: `3px solid ${p.color}` }}>
            <div style={{ color: p.color, fontWeight: 700, fontSize: 14, fontFamily: "'JetBrains Mono', monospace", marginBottom: 4 }}>{p.phase}</div>
            <div style={{ color: COLORS.textMuted, fontSize: 11, marginBottom: 4 }}>{p.duration}</div>
            <div style={{ color: COLORS.text, fontSize: 18, fontWeight: 800, fontFamily: "'JetBrains Mono', monospace", marginBottom: 12 }}>{p.budget}</div>
            {p.items.map((it, ii) => (
              <div key={ii} style={{ color: COLORS.textMuted, fontSize: 11, padding: "4px 0", borderBottom: `1px solid ${COLORS.border}`, fontFamily: "monospace" }}>
                <span style={{ color: p.color, marginRight: 8 }}>›</span>{it}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div style={{ padding: 20, background: COLORS.bgCard, borderRadius: 10, border: `1px solid ${COLORS.border}` }}>
        <h3 style={{ color: COLORS.accent, fontFamily: "'JetBrains Mono', monospace", fontSize: 13, marginBottom: 16, letterSpacing: 1 }}>VENTILATION BUDGÉTAIRE ESTIMATIVE — TOTAL ~2 Mrd FCFA</h3>
        {costs.map((c, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
            <div style={{ width: 200, color: COLORS.textMuted, fontSize: 11, fontFamily: "monospace", flexShrink: 0 }}>{c.item}</div>
            <div style={{ flex: 1, height: 20, background: COLORS.bg, borderRadius: 4, overflow: "hidden", position: "relative" }}>
              <div style={{ width: `${c.pct}%`, height: "100%", background: `linear-gradient(90deg, ${COLORS.accentDark}, ${COLORS.accent})`, borderRadius: 4, transition: "width 0.5s ease" }} />
            </div>
            <div style={{ width: 100, textAlign: "right", color: COLORS.text, fontSize: 12, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace", flexShrink: 0 }}>{c.cost}</div>
            <div style={{ width: 40, textAlign: "right", color: COLORS.textMuted, fontSize: 10, fontFamily: "monospace", flexShrink: 0 }}>{c.pct}%</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 20, padding: "16px 20px", background: COLORS.accentGlow2, borderRadius: 8, border: `1px solid ${COLORS.accent}33` }}>
        <div style={{ color: COLORS.accent, fontSize: 12, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", marginBottom: 6 }}>ROI ESTIMÉ</div>
        <p style={{ color: COLORS.textMuted, fontSize: 11, lineHeight: 1.7, margin: 0 }}>
          Les pertes actuelles liées à l'exploitation illégale et à la fraude fiscale sont estimées entre 15 et 30 milliards FCFA par an. Le STBC permettrait de récupérer 20–40% de ces pertes dès la phase 3, soit un retour sur investissement en moins de 12 mois après déploiement complet. Les gains additionnels incluent la levée des suspensions CITES/UE et l'accès aux marchés certifiés (premium de 15–25% sur les prix FOB).
        </p>
      </div>
    </div>
  );
}

// ─── SMART CONTRACT PSEUDO-CODE ─────────────────

function SmartContractSection() {
  const contracts = [
    {
      name: "WoodLifecycle",
      desc: "Gestion du cycle de vie complet de chaque grume",
      code: `// Chaincode: WoodLifecycle (Go)

func (s *SmartContract) EnregistrerAbattage(
    ctx contractapi.TransactionContextInterface,
    arbreID string,
    essence string,
    diametre float64,
    gpsLat float64, gpsLon float64,
    hashDF10 string,
) error {

    // 1. Vérifier que l'arbre existe dans l'inventaire
    arbre, err := s.GetArbre(ctx, arbreID)
    if err != nil { return ARBRE_NON_TROUVE }

    // 2. Vérifier le DME selon l'essence
    dme := GetDME(essence) // ex: 100cm pour Assamela
    if diametre < dme {
        emit Event("ALERTE_DME_VIOLATION", arbreID)
        return DIAMETRE_INSUFFISANT
    }

    // 3. Vérifier les quotas de l'AAC
    quotaRestant := GetQuotaRestant(arbre.AAC_ID, essence)
    if quotaRestant <= 0 {
        return QUOTA_DEPASSE
    }

    // 4. Créer l'enregistrement d'abattage
    abattage := Abattage{
        ID:        GenerateID(),
        ArbreID:   arbreID,
        Essence:   essence,
        Diametre:  diametre,
        GPS:       Point{gpsLat, gpsLon},
        Timestamp: ctx.GetStub().GetTxTimestamp(),
        HashDF10:  hashDF10,
        Statut:    "ABATTU",
    }
    
    // 5. Mettre à jour le World State
    PutState(ctx, abattage)
    DecrementQuota(arbre.AAC_ID, essence)
    
    // 6. Émettre l'événement
    emit Event("ABATTAGE_ENREGISTRE", abattage)
    return nil
}`
    },
    {
      name: "QuotaManager CITES",
      desc: "Gestion des quotas CITES pour Pericopsis elata",
      code: `// Chaincode: QuotaManager (Go)

func (s *SmartContract) VerifierQuotaCITES(
    ctx contractapi.TransactionContextInterface,
    essence string,
    volumeDemande float64,
) (*QuotaStatus, error) {

    if essence != "PERICOPSIS_ELATA" {
        return &QuotaStatus{OK: true}, nil
    }

    // Quota annuel: 15 200 m³ débités
    // ≈ 45 000 m³ grumes (rendement ~33%)
    quota := GetQuotaAnnuel("CITES_ASSAMELA")
    consomme := GetVolumeConsomme("CITES_ASSAMELA")
    
    restant := quota.VolumePlafond - consomme
    
    if volumeDemande > restant {
        emit Event("ALERTE_QUOTA_CITES", QuotaAlert{
            Essence:   essence,
            Demande:   volumeDemande,
            Restant:   restant,
            Plafond:   quota.VolumePlafond,
        })
        return &QuotaStatus{
            OK: false, 
            Restant: restant,
            Message: "Quota CITES dépassé",
        }, QUOTA_CITES_DEPASSE
    }

    return &QuotaStatus{
        OK:       true,
        Restant:  restant - volumeDemande,
        PctUsed:  (consomme + volumeDemande) / 
                   quota.VolumePlafond * 100,
    }, nil
}`
    },
    {
      name: "TaxCalculator",
      desc: "Calcul automatique de la fiscalité forestière",
      code: `// Chaincode: TaxCalculator (Go)

func (s *SmartContract) CalculerTaxes(
    ctx contractapi.TransactionContextInterface,
    titreID string,
    evenement string, // ABATTAGE | ENTREE_USINE | EXPORT
    volumeM3 float64,
    essenceCode string,
) (*FactureFiscale, error) {

    valeurFOB := GetValeurFOB(essenceCode) // FCFA/m³
    titre := GetTitre(ctx, titreID)
    
    facture := &FactureFiscale{
        TitreID: titreID,
        Date:    ctx.GetStub().GetTxTimestamp(),
    }

    switch evenement {
    case "ABATTAGE":
        // Taxe d'abattage = 2.50% valeur FOB
        facture.TaxeAbattage = volumeM3 * valeurFOB * 0.025
        
    case "ENTREE_USINE":
        // TEU = 2.25% valeur FOB (volume sous écorce)
        facture.TEU = volumeM3 * valeurFOB * 0.0225
        
    case "EXPORT_GRUMES":
        // Droits de sortie = 17.5% valeur FOB
        facture.DroitsSortie = volumeM3 * valeurFOB * 0.175
        // Surtaxe = 3000-4000 FCFA/m³
        facture.Surtaxe = volumeM3 * GetSurtaxe(essenceCode)
    }
    
    // RFA annuelle (calculée séparément)
    // UFA: 1000 FCFA/ha | VC: 2500 FCFA/ha
    facture.RFA = titre.SuperficieHa * GetTauxRFA(titre.Type)

    PutState(ctx, facture)
    emit Event("TAXE_CALCULEE", facture)
    return facture, nil
}`
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <BlockchainDiagram />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {contracts.map((c, i) => (
          <div key={i} style={{ background: COLORS.bgCard, borderRadius: 10, border: `1px solid ${COLORS.border}`, overflow: "hidden" }}>
            <div style={{ padding: "14px 20px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <span style={{ color: COLORS.accent, fontWeight: 700, fontSize: 14, fontFamily: "'JetBrains Mono', monospace" }}>{c.name}</span>
                <span style={{ color: COLORS.textMuted, fontSize: 11, marginLeft: 12 }}>{c.desc}</span>
              </div>
              <span style={{ color: COLORS.textDim, fontSize: 10, fontFamily: "monospace", background: COLORS.bg, padding: "3px 10px", borderRadius: 4 }}>Go / Chaincode</span>
            </div>
            <pre style={{ margin: 0, padding: "16px 20px", color: COLORS.textMuted, fontSize: 10.5, lineHeight: 1.6, fontFamily: "'JetBrains Mono', Consolas, monospace", overflowX: "auto", background: COLORS.bg }}>
              {c.code}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────

export default function App() {
  const [activeTab, setActiveTab] = useState("overview");

  const renderContent = () => {
    switch (activeTab) {
      case "overview": return <OverviewSection />;
      case "architecture": return (
        <div>
          <div style={{ marginBottom: 16, padding: "12px 16px", background: COLORS.accentGlow2, borderRadius: 8, border: `1px solid ${COLORS.accent}22` }}>
            <span style={{ color: COLORS.accent, fontSize: 11, fontFamily: "monospace" }}>Architecture en 5 couches — du terrain offline jusqu'aux tableaux de bord. Chaque couche est indépendamment scalable.</span>
          </div>
          <ArchitectureDiagram />
        </div>
      );
      case "blockchain": return <SmartContractSection />;
      case "offline": return (
        <div>
          <div style={{ marginBottom: 16, padding: "12px 16px", background: COLORS.accentGlow2, borderRadius: 8, border: `1px solid ${COLORS.accent}22` }}>
            <span style={{ color: COLORS.accent, fontSize: 11, fontFamily: "monospace" }}>Protocole de synchronisation en 6 étapes — Garantie zéro perte de données même après des semaines hors-ligne.</span>
          </div>
          <OfflineSyncDiagram />
          <div style={{ marginTop: 24, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={{ padding: 18, background: COLORS.bgCard, borderRadius: 10, border: `1px solid ${COLORS.border}` }}>
              <div style={{ color: COLORS.orange, fontSize: 12, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", marginBottom: 10 }}>CRDT — Conflict-free Replicated Data Types</div>
              <p style={{ color: COLORS.textMuted, fontSize: 11, lineHeight: 1.7, margin: 0 }}>
                Les données terrain utilisent des CRDTs pour la résolution automatique de conflits. Les compteurs (volumes, quotas) utilisent des G-Counters. Les statuts utilisent des LWW-Registers avec horodatage. Les ensembles (listes de grumes) utilisent des OR-Sets. Cette approche garantit la convergence éventuelle sans coordination centralisée.
              </p>
            </div>
            <div style={{ padding: 18, background: COLORS.bgCard, borderRadius: 10, border: `1px solid ${COLORS.border}` }}>
              <div style={{ color: COLORS.blue, fontSize: 12, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", marginBottom: 10 }}>EVENT SOURCING — Journal d'événements</div>
              <p style={{ color: COLORS.textMuted, fontSize: 11, lineHeight: 1.7, margin: 0 }}>
                Chaque action terrain génère un événement immutable stocké localement. L'état est reconstruit par replay des événements. En cas de conflit, l'ordre causal (vector clocks) permet de déterminer la séquence correcte. Les événements sont signés numériquement par l'agent et hashés (SHA-256) pour garantir l'intégrité avant la synchronisation.
              </p>
            </div>
          </div>
        </div>
      );
      case "workflow": return (
        <div>
          <div style={{ marginBottom: 16, padding: "12px 16px", background: COLORS.accentGlow2, borderRadius: 8, border: `1px solid ${COLORS.accent}22` }}>
            <span style={{ color: COLORS.accent, fontSize: 11, fontFamily: "monospace" }}>Workflow terrain — 6 étapes de l'inventaire à l'export. Chaque action génère un événement ancré sur la blockchain.</span>
          </div>
          <WorkflowDiagram />
          <div style={{ marginTop: 20, padding: 16, background: COLORS.bgCard, borderRadius: 8, border: `1px solid ${COLORS.border}` }}>
            <div style={{ color: COLORS.accent, fontSize: 12, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", marginBottom: 10 }}>TECHNOLOGIES D'IDENTIFICATION PHYSIQUE</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
              {[
                { label: "Arbre / Souche", tech: "RFID passif + QR métal", reason: "Résiste aux conditions forestières" },
                { label: "Grume / Bille", tech: "DataMatrix gravé + RFID", reason: "Double marquage redondant" },
                { label: "Colis débités", tech: "QR code + code-barres", reason: "Compatible systèmes portuaires" },
                { label: "Conteneur export", tech: "Scellé électronique", reason: "Lien bulletin de spécification" },
              ].map((t, i) => (
                <div key={i} style={{ padding: 12, background: COLORS.bg, borderRadius: 6, border: `1px solid ${COLORS.border}` }}>
                  <div style={{ color: COLORS.text, fontSize: 11, fontWeight: 600, marginBottom: 4 }}>{t.label}</div>
                  <div style={{ color: COLORS.accent, fontSize: 10, fontFamily: "monospace", marginBottom: 4 }}>{t.tech}</div>
                  <div style={{ color: COLORS.textDim, fontSize: 9 }}>{t.reason}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
      case "data": return (
        <div>
          <div style={{ marginBottom: 16, padding: "12px 16px", background: COLORS.accentGlow2, borderRadius: 8, border: `1px solid ${COLORS.accent}22` }}>
            <span style={{ color: COLORS.accent, fontSize: 11, fontFamily: "monospace" }}>Modèle entité-relation — 9 entités principales couvrant le cycle complet de la chaîne de valeur du bois.</span>
          </div>
          <DataModelDiagram />
        </div>
      );
      case "deploy": return <DeploymentSection />;
      default: return null;
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, color: COLORS.text, fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif" }}>
      {/* Header */}
      <div style={{ padding: "24px 32px", borderBottom: `1px solid ${COLORS.border}`, background: `linear-gradient(180deg, ${COLORS.bgCard}, ${COLORS.bg})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 8 }}>
          <div style={{ width: 40, height: 40, borderRadius: 8, background: `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.accentDark})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
            🌳
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, fontFamily: "'JetBrains Mono', monospace", color: COLORS.text, letterSpacing: -0.5 }}>
              STBC <span style={{ color: COLORS.accent }}>—</span> Système de Traçabilité du Bois du Cameroun
            </h1>
            <div style={{ color: COLORS.textMuted, fontSize: 11, fontFamily: "monospace", marginTop: 2 }}>
              Architecture Technique & Concept — Blockchain + Offline-First • MINFOF / Consortium
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{ padding: "0 32px", borderBottom: `1px solid ${COLORS.border}`, background: COLORS.bgCard, display: "flex", gap: 0, overflowX: "auto" }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "12px 18px",
              border: "none",
              borderBottom: activeTab === tab.id ? `2px solid ${COLORS.accent}` : "2px solid transparent",
              background: "transparent",
              color: activeTab === tab.id ? COLORS.accent : COLORS.textMuted,
              fontSize: 11,
              fontFamily: "'JetBrains Mono', monospace",
              cursor: "pointer",
              whiteSpace: "nowrap",
              transition: "all 0.2s ease",
              fontWeight: activeTab === tab.id ? 700 : 400,
            }}
          >
            <span style={{ marginRight: 6 }}>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding: "24px 32px", maxWidth: 900, margin: "0 auto" }}>
        {renderContent()}
      </div>

      {/* Footer */}
      <div style={{ padding: "16px 32px", borderTop: `1px solid ${COLORS.border}`, textAlign: "center" }}>
        <span style={{ color: COLORS.textDim, fontSize: 10, fontFamily: "monospace" }}>
          STBC v1.0 — Document d'Architecture Technique — Confidentiel — {new Date().getFullYear()}
        </span>
      </div>
    </div>
  );
}

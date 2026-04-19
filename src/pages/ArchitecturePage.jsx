import { useState } from "react";
import { T, font, fontBody } from "../constants/theme";
import { SectionTitle } from "../components/ui/SectionTitle";

// Local color map adapted to the light theme
const C = {
  bg: T.bg2,
  bgCard: T.card,
  border: T.border,
  borderLight: T.borderActive,
  accent: T.accent,
  accentDark: T.accentDim,
  accentGlow: T.accentGlow,
  text: T.text,
  textMuted: T.textSoft,
  textDim: T.textDim,
  orange: T.warn,
  red: T.danger,
  blue: T.info,
  purple: T.purple,
  yellow: "#ca8a04",
  cyan: T.cyan,
};

const TABS = [
  { id: "overview", label: "Vue d'ensemble", icon: "◎" },
  { id: "architecture", label: "Architecture Technique", icon: "⬡" },
  { id: "blockchain", label: "Blockchain & Smart Contracts", icon: "⛓" },
  { id: "offline", label: "Protocole Offline-First", icon: "⚡" },
  { id: "workflow", label: "Workflow Terrain", icon: "🌲" },
  { id: "data", label: "Modèle de Données", icon: "◇" },
  { id: "deploy", label: "Déploiement & Coûts", icon: "▲" },
];

// ─── SVG DIAGRAMS ─────────────────────────────────────

function ArchitectureDiagram() {
  const layers = [
    {
      y: 20,
      label: "COUCHE TERRAIN (Offline-First)",
      color: C.accent,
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
      color: C.orange,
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
      color: C.blue,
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
      color: C.purple,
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
      color: C.cyan,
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
      {layers.map((layer, li) => (
        <g key={li}>
          <rect x="10" y={layer.y} width="800" height="120" rx="8" fill={C.bgCard} stroke={layer.color} strokeWidth="1" strokeOpacity="0.4" />
          <text x="25" y={layer.y + 18} fill={layer.color} fontSize="11" fontWeight="700" fontFamily={font} letterSpacing="1">
            {layer.label}
          </text>
          {layer.items.map((item, ii) => {
            const x = 25 + ii * 198;
            const lines = item.split("\n");
            return (
              <g key={ii}>
                <rect x={x} y={layer.y + 30} width="180" height="75" rx="6" fill={C.bg} stroke={layer.color} strokeWidth="1.5" />
                <rect x={x} y={layer.y + 30} width="180" height="4" rx="2" fill={layer.color} opacity="0.7" />
                {lines.map((line, lni) => (
                  <text key={lni} x={x + 90} y={layer.y + 62 + lni * 18} textAnchor="middle" fill={lni === 0 ? C.text : C.textMuted} fontSize={lni === 0 ? "12" : "10"} fontWeight={lni === 0 ? "600" : "400"} fontFamily={font}>
                    {line}
                  </text>
                ))}
              </g>
            );
          })}
          {li < layers.length - 1 && (
            <g>
              <line x1="410" y1={layer.y + 120} x2="410" y2={layer.y + 135} stroke={C.textDim} strokeWidth="2" strokeDasharray="4,3" />
              <polygon points={`405,${layer.y + 148} 415,${layer.y + 148} 410,${layer.y + 155}`} fill={C.textDim} />
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}

function BlockchainDiagram() {
  const nodes = [
    { x: 100, y: 80, label: "MINFOF\n(Orderer + Peer)", color: C.accent, size: 55 },
    { x: 350, y: 50, label: "Exploitants\nForestiers", color: C.orange, size: 45 },
    { x: 600, y: 80, label: "Douanes\n(Peer)", color: C.blue, size: 45 },
    { x: 200, y: 240, label: "Certificateur\nFSC/OLB", color: C.purple, size: 45 },
    { x: 500, y: 240, label: "SEPBC\nPort", color: C.cyan, size: 45 },
    { x: 350, y: 150, label: "RAFT\nConsensus", color: C.yellow, size: 35 },
  ];

  const channels = [
    { label: "Channel: wood-tracking", y: 330, color: C.accent },
    { label: "Channel: cites-quotas", y: 370, color: C.red },
    { label: "Channel: tax-collection", y: 410, color: C.orange },
  ];

  const chaincodes = [
    { label: "CC: WoodLifecycle", desc: "Abattage → Export", x: 60, y: 460 },
    { label: "CC: QuotaManager", desc: "DME, CITES, Volumes", x: 250, y: 460 },
    { label: "CC: TaxCalculator", desc: "RFA, TEU, Droits", x: 440, y: 460 },
    { label: "CC: IdentityMgr", desc: "Rôles, Permissions", x: 630, y: 460 },
  ];

  return (
    <svg viewBox="0 0 750 540" style={{ width: "100%", height: "auto" }}>
      {[[0,5],[1,5],[2,5],[3,5],[4,5]].map(([a,b], i) => (
        <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y}
          stroke={C.textDim} strokeWidth="1.5" strokeDasharray="6,4" opacity="0.5" />
      ))}
      {nodes.map((n, i) => (
        <g key={i}>
          <circle cx={n.x} cy={n.y} r={n.size} fill={C.bg} stroke={n.color} strokeWidth="2" />
          <circle cx={n.x} cy={n.y} r={n.size} fill={n.color} opacity="0.08" />
          {n.label.split("\n").map((line, li) => (
            <text key={li} x={n.x} y={n.y - 5 + li * 16} textAnchor="middle" fill={C.text} fontSize="10" fontWeight="600" fontFamily={font}>
              {line}
            </text>
          ))}
        </g>
      ))}
      <text x="375" y="310" textAnchor="middle" fill={C.textMuted} fontSize="11" fontFamily={font} fontWeight="700">
        HYPERLEDGER FABRIC 2.5 — CHANNELS & CHAINCODES
      </text>
      {channels.map((ch, i) => (
        <g key={i}>
          <rect x="60" y={ch.y} width="630" height="30" rx="4" fill={ch.color} opacity="0.1" stroke={ch.color} strokeWidth="1" />
          <text x="375" y={ch.y + 19} textAnchor="middle" fill={ch.color} fontSize="11" fontFamily={font} fontWeight="600">
            {ch.label}
          </text>
        </g>
      ))}
      {chaincodes.map((cc, i) => (
        <g key={i}>
          <rect x={cc.x} y={cc.y} width="170" height="55" rx="6" fill={C.bgCard} stroke={C.borderLight} strokeWidth="1.5" />
          <text x={cc.x + 85} y={cc.y + 22} textAnchor="middle" fill={C.accent} fontSize="11" fontWeight="700" fontFamily={font}>
            {cc.label}
          </text>
          <text x={cc.x + 85} y={cc.y + 40} textAnchor="middle" fill={C.textMuted} fontSize="9" fontFamily={font}>
            {cc.desc}
          </text>
        </g>
      ))}
    </svg>
  );
}

function OfflineSyncDiagram() {
  const steps = [
    { x: 50, y: 40, w: 200, label: "1. CAPTURE TERRAIN", desc: "Événement saisi offline\n→ Event Store local\n→ Hash SHA-256 généré\n→ File d'attente sync", color: C.accent },
    { x: 290, y: 40, w: 200, label: "2. DÉTECTION RÉSEAU", desc: "Signal détecté (2G/3G/Sat)\n→ Vérification bande passante\n→ Triage par priorité\n→ Compression des paquets", color: C.orange },
    { x: 530, y: 40, w: 200, label: "3. UPLOAD PRIORISÉ", desc: "P1: Abattage & Transport\nP2: Contrôles & Taxes\nP3: Inventaires & Rapports\nP4: Photos & Métadonnées", color: C.blue },
    { x: 50, y: 210, w: 200, label: "4. SERVEUR DE SYNC", desc: "Réception & validation\n→ Détection de conflits\n→ Vecteurs d'horloge\n→ Journal des opérations", color: C.purple },
    { x: 290, y: 210, w: 200, label: "5. RÉSOLUTION CONFLITS", desc: "CRDT pour données simples\n→ LWW pour mesures\n→ Arbitrage humain si grave\n→ Notification des parties", color: C.red },
    { x: 530, y: 210, w: 200, label: "6. ANCRAGE BLOCKCHAIN", desc: "Batch de transactions\n→ Merkle tree du batch\n→ Commit sur Fabric\n→ Confirmation → terminaux", color: C.cyan },
  ];

  return (
    <svg viewBox="0 0 780 380" style={{ width: "100%", height: "auto" }}>
      {steps.map((s, i) => (
        <g key={i}>
          <rect x={s.x} y={s.y} width={s.w} height="140" rx="8" fill={C.bgCard} stroke={s.color} strokeWidth="1.5" />
          <rect x={s.x} y={s.y} width={s.w} height="5" rx="2" fill={s.color} opacity="0.8" />
          <text x={s.x + s.w / 2} y={s.y + 25} textAnchor="middle" fill={s.color} fontSize="10" fontWeight="700" fontFamily={font}>
            {s.label}
          </text>
          {s.desc.split("\n").map((line, li) => (
            <text key={li} x={s.x + s.w / 2} y={s.y + 50 + li * 18} textAnchor="middle" fill={C.textMuted} fontSize="9" fontFamily={font}>
              {line}
            </text>
          ))}
        </g>
      ))}
      <rect x="50" y="340" width="680" height="30" rx="4" fill={C.accent} opacity="0.08" stroke={C.accent} strokeWidth="1" />
      <text x="390" y="360" textAnchor="middle" fill={C.accent} fontSize="10" fontFamily={font} fontWeight="600">
        GARANTIE : Aucune donnée perdue — File persistante + retry exponentiel + vérification de bout en bout
      </text>
    </svg>
  );
}

function WorkflowDiagram() {
  const stages = [
    { label: "INVENTAIRE", sub: "AAC 100%", icon: "🔍", color: C.accent, actions: ["Géolocalisation GPS", "Mesure diamètre", "Identification essence", "Tag RFID sur arbre"] },
    { label: "ABATTAGE", sub: "DF10 numérique", icon: "🪓", color: C.orange, actions: ["Scan tag arbre", "Saisie mesures", "Photo souche", "Hash → blockchain"] },
    { label: "DÉBARDAGE", sub: "Parc Forêt", icon: "🚜", color: C.yellow, actions: ["Scan grume RFID", "Attribution parc", "Tronçonnage billes", "QR code billes"] },
    { label: "TRANSPORT", sub: "LVG numérique", icon: "🚛", color: C.blue, actions: ["Scan départ", "Géofencing route", "Checkpoints auto", "Scan arrivée"] },
    { label: "USINE", sub: "Entrée/Sortie", icon: "🏭", color: C.purple, actions: ["Scan entrée", "Lot transformation", "Rendement matière", "Colis étiquetés"] },
    { label: "EXPORT", sub: "Port Douala", icon: "🚢", color: C.cyan, actions: ["Bulletin spécif.", "Permis CITES", "Scellé électronique", "Connaissement"] },
  ];

  return (
    <svg viewBox="0 0 820 320" style={{ width: "100%", height: "auto" }}>
      {stages.map((s, i) => {
        const x = 10 + i * 134;
        return (
          <g key={i}>
            <rect x={x} y="10" width="124" height="300" rx="8" fill={C.bgCard} stroke={s.color} strokeWidth="1.5" opacity="0.9" />
            <rect x={x} y="10" width="124" height="50" rx="8" fill={s.color} opacity="0.15" />
            <rect x={x} y="56" width="124" height="1" fill={s.color} opacity="0.3" />
            <text x={x + 62} y="32" textAnchor="middle" fontSize="18">{s.icon}</text>
            <text x={x + 62} y="50" textAnchor="middle" fill={s.color} fontSize="9" fontWeight="700" fontFamily={font}>
              {s.label}
            </text>
            <text x={x + 62} y="78" textAnchor="middle" fill={C.textMuted} fontSize="8" fontFamily={font}>
              {s.sub}
            </text>
            {s.actions.map((a, ai) => (
              <g key={ai}>
                <rect x={x + 8} y={90 + ai * 50} width="108" height="38" rx="4" fill={C.bg} stroke={C.border} strokeWidth="1" />
                <text x={x + 62} y={90 + ai * 50 + 22} textAnchor="middle" fill={C.textMuted} fontSize="8" fontFamily={font}>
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
    { x: 20, y: 20, w: 200, label: "TITRE_FORESTIER", color: C.accent, fields: ["id: UUID", "type: ENUM(UFA,FC,VC)", "titulaire: VARCHAR", "superficie_ha: INT", "date_attribution: DATE", "statut: ENUM"] },
    { x: 260, y: 20, w: 200, label: "ASSIETTE_COUPE", color: C.accent, fields: ["id: UUID", "titre_id: FK", "annee: INT", "superficie_ha: INT", "carte_geojson: JSON", "certificat_num: VARCHAR"] },
    { x: 500, y: 20, w: 200, label: "ARBRE_INVENTORIE", color: C.orange, fields: ["id: UUID", "aac_id: FK", "essence_code: FK", "diametre_cm: DECIMAL", "coord_gps: POINT", "tag_rfid: VARCHAR", "statut: ENUM"] },
    { x: 20, y: 210, w: 200, label: "ABATTAGE (DF10)", color: C.orange, fields: ["id: UUID", "arbre_id: FK", "date: TIMESTAMP", "equipe_id: FK", "gps_point: POINT", "diametre_mesure: DECIMAL", "hash_blockchain: CHAR(64)"] },
    { x: 260, y: 210, w: 200, label: "GRUME", color: C.blue, fields: ["id: UUID", "abattage_id: FK", "etiquette_id: VARCHAR", "longueur_m: DECIMAL", "diam_gros_bout: DECIMAL", "diam_petit_bout: DECIMAL", "volume_m3: DECIMAL", "statut: ENUM"] },
    { x: 500, y: 210, w: 200, label: "TRANSPORT (LV)", color: C.blue, fields: ["id: UUID", "type: ENUM(LVG,LVD)", "grumes[]: FK[]", "origine: VARCHAR", "destination: VARCHAR", "transporteur_id: FK", "checkpoints[]: JSON"] },
    { x: 20, y: 430, w: 200, label: "ENTREE_USINE", color: C.purple, fields: ["id: UUID", "grume_id: FK", "usine_id: FK", "date: TIMESTAMP", "lv_id: FK", "volume_se: DECIMAL", "zone_stock: VARCHAR"] },
    { x: 260, y: 430, w: 200, label: "COLIS_DEBITES", color: C.purple, fields: ["id: UUID", "lot_transfo_id: FK", "essence: FK", "volume_m3: DECIMAL", "nb_pieces: INT", "qualite: ENUM", "code_barres: VARCHAR"] },
    { x: 500, y: 430, w: 200, label: "EXPORTATION", color: C.cyan, fields: ["id: UUID", "colis_ids[]: FK[]", "bulletin_spec: VARCHAR", "certif_origine: VARCHAR", "permis_cites: VARCHAR", "destination_pays: CHAR(2)", "volume_total: DECIMAL"] },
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
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.textDim} strokeWidth="1.5" strokeDasharray="4,3" />
      ))}
      {entities.map((e, i) => (
        <g key={i}>
          <rect x={e.x} y={e.y} width={e.w} height={30 + e.fields.length * 18} rx="6" fill={C.bgCard} stroke={e.color} strokeWidth="1.5" />
          <rect x={e.x} y={e.y} width={e.w} height="26" rx="6" fill={e.color} opacity="0.2" />
          <text x={e.x + e.w / 2} y={e.y + 17} textAnchor="middle" fill={e.color} fontSize="10" fontWeight="700" fontFamily={font}>
            {e.label}
          </text>
          <line x1={e.x} y1={e.y + 26} x2={e.x + e.w} y2={e.y + 26} stroke={e.color} strokeWidth="0.5" opacity="0.3" />
          {e.fields.map((f, fi) => (
            <text key={fi} x={e.x + 10} y={e.y + 42 + fi * 18} fill={C.textMuted} fontSize="9" fontFamily={font}>
              {f}
            </text>
          ))}
        </g>
      ))}
    </svg>
  );
}

// ─── SECTIONS ─────────────────────────────────────────

function OverviewSection() {
  const kpis = [
    { label: "UFA actives", value: "~110", color: C.accent },
    { label: "Agents terrain", value: "~500+", color: C.orange },
    { label: "Grumes/an", value: "~2M m³", color: C.blue },
    { label: "Postes contrôle", value: "~80", color: C.purple },
  ];
  const pillars = [
    { title: "Offline-First", desc: "Fonctionnement autonome en forêt sans aucune connectivité. Synchronisation opportuniste avec garantie zéro perte de données via CRDT et event sourcing.", color: C.accent, icon: "⚡" },
    { title: "Blockchain Permissionnée", desc: "Hyperledger Fabric 2.5 avec consensus RAFT. Ancrage immutable de chaque événement de la chaîne. Smart contracts pour quotas, taxes et CITES.", color: C.orange, icon: "⛓" },
    { title: "Traçabilité Physique", desc: "Tags RFID passifs + QR DataMatrix sur chaque arbre, grume et colis. Double marquage redondant pour conditions tropicales extrêmes.", color: C.blue, icon: "📡" },
    { title: "Digital Twin Forestier", desc: "Jumeau numérique de chaque concession forestière avec cartographie SIG intégrée, superposition des AAC et suivi temps réel des opérations.", color: C.purple, icon: "🌍" },
  ];
  return (
    <div>
      <div style={{ marginBottom: 24, padding: "20px 24px", background: C.bgCard, borderRadius: 10, border: `1px solid ${C.border}` }}>
        <h2 style={{ color: C.accent, fontFamily: font, fontSize: 14, marginBottom: 10, letterSpacing: 1 }}>RÉSUMÉ EXÉCUTIF</h2>
        <p style={{ color: C.textMuted, lineHeight: 1.8, fontSize: 12 }}>
          Le système <span style={{ color: C.accent, fontWeight: 700 }}>STBC — Système de Traçabilité du Bois du Cameroun</span> est une plateforme numérique intégrée conçue pour remplacer le système papier actuel du MINFOF. Basée sur une architecture <strong style={{ color: C.text }}>offline-first</strong> avec ancrage <strong style={{ color: C.text }}>blockchain permissionnée</strong>, la solution garantit la traçabilité complète du bois depuis l'arbre sur pied en forêt jusqu'au port d'exportation de Douala.
        </p>
        <p style={{ color: C.textMuted, lineHeight: 1.8, fontSize: 12, marginTop: 10 }}>
          L'architecture s'appuie sur quatre piliers fondamentaux : un fonctionnement terrain totalement autonome sans connectivité internet, un registre distribué immutable pour la confiance multi-acteurs, un système d'identification physique robuste (RFID + QR), et un jumeau numérique des concessions forestières. Le système intègre nativement la gestion des quotas CITES pour l'Assamela, le calcul automatisé de la fiscalité forestière (RFA, TEU, droits de sortie), et l'interopérabilité avec SIGIF et COMCAM.
        </p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 20 }}>
        {kpis.map((kpi, i) => (
          <div key={i} style={{ padding: "16px 14px", background: C.bgCard, borderRadius: 8, border: `1px solid ${kpi.color}33`, textAlign: "center" }}>
            <div style={{ color: kpi.color, fontSize: 24, fontWeight: 800, fontFamily: font }}>{kpi.value}</div>
            <div style={{ color: C.textMuted, fontSize: 9, marginTop: 4, fontFamily: font, textTransform: "uppercase", letterSpacing: 1 }}>{kpi.label}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {pillars.map((p, i) => (
          <div key={i} style={{ padding: "18px 20px", background: C.bgCard, borderRadius: 8, border: `1px solid ${p.color}33`, borderLeft: `3px solid ${p.color}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: 20 }}>{p.icon}</span>
              <span style={{ color: p.color, fontWeight: 700, fontSize: 13, fontFamily: font }}>{p.title}</span>
            </div>
            <p style={{ color: C.textMuted, fontSize: 11, lineHeight: 1.7, margin: 0 }}>{p.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function DeploymentSection() {
  const phases = [
    { phase: "Phase 1 — Pilote", duration: "Mois 1–6", budget: "~350M FCFA", color: C.accent, items: ["1 UFA pilote (Est ou Sud)", "50 terminaux durcis", "Infrastructure serveur Yaoundé", "Formation 30 agents", "Blockchain 3 nœuds"] },
    { phase: "Phase 2 — Extension", duration: "Mois 7–14", budget: "~800M FCFA", items: ["10 UFA supplémentaires", "200 terminaux", "Postes de contrôle majeurs", "Intégration SIGIF/COMCAM", "Port de Douala"], color: C.orange },
    { phase: "Phase 3 — Déploiement", duration: "Mois 15–24", budget: "~1.2 Mrd FCFA", items: ["Toutes les UFA actives (~110)", "Forêts communales", "Réseau complet de postes", "Blockchain 8+ nœuds", "Tableaux de bord complets"], color: C.blue },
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
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 24 }}>
        {phases.map((p, i) => (
          <div key={i} style={{ padding: 18, background: C.bgCard, borderRadius: 8, border: `1px solid ${p.color}33`, borderTop: `3px solid ${p.color}` }}>
            <div style={{ color: p.color, fontWeight: 700, fontSize: 13, fontFamily: font, marginBottom: 4 }}>{p.phase}</div>
            <div style={{ color: C.textMuted, fontSize: 10, marginBottom: 4 }}>{p.duration}</div>
            <div style={{ color: C.text, fontSize: 16, fontWeight: 800, fontFamily: font, marginBottom: 10 }}>{p.budget}</div>
            {p.items.map((it, ii) => (
              <div key={ii} style={{ color: C.textMuted, fontSize: 10, padding: "4px 0", borderBottom: `1px solid ${C.border}`, fontFamily: font }}>
                <span style={{ color: p.color, marginRight: 8 }}>›</span>{it}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div style={{ padding: 18, background: C.bgCard, borderRadius: 8, border: `1px solid ${C.border}` }}>
        <h3 style={{ color: C.accent, fontFamily: font, fontSize: 12, marginBottom: 14, letterSpacing: 1 }}>VENTILATION BUDGÉTAIRE ESTIMATIVE — TOTAL ~2 Mrd FCFA</h3>
        {costs.map((c, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <div style={{ width: 200, color: C.textMuted, fontSize: 10, fontFamily: font, flexShrink: 0 }}>{c.item}</div>
            <div style={{ flex: 1, height: 18, background: T.track, borderRadius: 4, overflow: "hidden", position: "relative" }}>
              <div style={{ width: `${c.pct}%`, height: "100%", background: `linear-gradient(90deg, ${C.accentDark}, ${C.accent})`, borderRadius: 4, transition: "width 0.5s ease" }} />
            </div>
            <div style={{ width: 100, textAlign: "right", color: C.text, fontSize: 11, fontWeight: 600, fontFamily: font, flexShrink: 0 }}>{c.cost}</div>
            <div style={{ width: 40, textAlign: "right", color: C.textMuted, fontSize: 9, fontFamily: font, flexShrink: 0 }}>{c.pct}%</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 18, padding: "14px 18px", background: C.accentGlow, borderRadius: 8, border: `1px solid ${C.accent}33` }}>
        <div style={{ color: C.accent, fontSize: 11, fontWeight: 700, fontFamily: font, marginBottom: 6 }}>ROI ESTIMÉ</div>
        <p style={{ color: C.textMuted, fontSize: 10.5, lineHeight: 1.7, margin: 0 }}>
          Les pertes actuelles liées à l'exploitation illégale et à la fraude fiscale sont estimées entre 15 et 30 milliards FCFA par an. Le STBC permettrait de récupérer 20–40% de ces pertes dès la phase 3, soit un retour sur investissement en moins de 12 mois après déploiement complet. Les gains additionnels incluent la levée des suspensions CITES/UE et l'accès aux marchés certifiés (premium de 15–25% sur les prix FOB).
        </p>
      </div>
    </div>
  );
}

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
}`,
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
}`,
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
}`,
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <BlockchainDiagram />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {contracts.map((c, i) => (
          <div key={i} style={{ background: C.bgCard, borderRadius: 8, border: `1px solid ${C.border}`, overflow: "hidden" }}>
            <div style={{ padding: "12px 18px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <span style={{ color: C.accent, fontWeight: 700, fontSize: 13, fontFamily: font }}>{c.name}</span>
                <span style={{ color: C.textMuted, fontSize: 10, marginLeft: 12 }}>{c.desc}</span>
              </div>
              <span style={{ color: C.textDim, fontSize: 9, fontFamily: font, background: T.track, padding: "3px 10px", borderRadius: 4 }}>Go / Chaincode</span>
            </div>
            <pre style={{ margin: 0, padding: "14px 18px", color: C.textMuted, fontSize: 10, lineHeight: 1.6, fontFamily: font, overflowX: "auto", background: T.track }}>
              {c.code}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN PAGE ─────────────────────────────────────────

export function ArchitecturePage() {
  const [tab, setTab] = useState("overview");

  const banner = (txt) => (
    <div style={{ marginBottom: 14, padding: "10px 14px", background: C.accentGlow, borderRadius: 6, border: `1px solid ${C.accent}33` }}>
      <span style={{ color: C.accent, fontSize: 10.5, fontFamily: font }}>{txt}</span>
    </div>
  );

  const render = () => {
    switch (tab) {
      case "overview": return <OverviewSection />;
      case "architecture": return (
        <div>
          {banner("Architecture en 5 couches — du terrain offline jusqu'aux tableaux de bord. Chaque couche est indépendamment scalable.")}
          <ArchitectureDiagram />
        </div>
      );
      case "blockchain": return <SmartContractSection />;
      case "offline": return (
        <div>
          {banner("Protocole de synchronisation en 6 étapes — Garantie zéro perte de données même après des semaines hors-ligne.")}
          <OfflineSyncDiagram />
          <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div style={{ padding: 16, background: C.bgCard, borderRadius: 8, border: `1px solid ${C.border}` }}>
              <div style={{ color: C.orange, fontSize: 11, fontWeight: 700, fontFamily: font, marginBottom: 8 }}>CRDT — Conflict-free Replicated Data Types</div>
              <p style={{ color: C.textMuted, fontSize: 10.5, lineHeight: 1.7, margin: 0 }}>
                Les données terrain utilisent des CRDTs pour la résolution automatique de conflits. Les compteurs (volumes, quotas) utilisent des G-Counters. Les statuts utilisent des LWW-Registers avec horodatage. Les ensembles (listes de grumes) utilisent des OR-Sets. Cette approche garantit la convergence éventuelle sans coordination centralisée.
              </p>
            </div>
            <div style={{ padding: 16, background: C.bgCard, borderRadius: 8, border: `1px solid ${C.border}` }}>
              <div style={{ color: C.blue, fontSize: 11, fontWeight: 700, fontFamily: font, marginBottom: 8 }}>EVENT SOURCING — Journal d'événements</div>
              <p style={{ color: C.textMuted, fontSize: 10.5, lineHeight: 1.7, margin: 0 }}>
                Chaque action terrain génère un événement immutable stocké localement. L'état est reconstruit par replay des événements. En cas de conflit, l'ordre causal (vector clocks) permet de déterminer la séquence correcte. Les événements sont signés numériquement par l'agent et hashés (SHA-256) pour garantir l'intégrité avant la synchronisation.
              </p>
            </div>
          </div>
        </div>
      );
      case "workflow": return (
        <div>
          {banner("Workflow terrain — 6 étapes de l'inventaire à l'export. Chaque action génère un événement ancré sur la blockchain.")}
          <WorkflowDiagram />
          <div style={{ marginTop: 18, padding: 14, background: C.bgCard, borderRadius: 8, border: `1px solid ${C.border}` }}>
            <div style={{ color: C.accent, fontSize: 11, fontWeight: 700, fontFamily: font, marginBottom: 10 }}>TECHNOLOGIES D'IDENTIFICATION PHYSIQUE</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
              {[
                { label: "Arbre / Souche", tech: "RFID passif + QR métal", reason: "Résiste aux conditions forestières" },
                { label: "Grume / Bille", tech: "DataMatrix gravé + RFID", reason: "Double marquage redondant" },
                { label: "Colis débités", tech: "QR code + code-barres", reason: "Compatible systèmes portuaires" },
                { label: "Conteneur export", tech: "Scellé électronique", reason: "Lien bulletin de spécification" },
              ].map((t, i) => (
                <div key={i} style={{ padding: 10, background: C.bg, borderRadius: 6, border: `1px solid ${C.border}` }}>
                  <div style={{ color: C.text, fontSize: 10.5, fontWeight: 600, marginBottom: 4 }}>{t.label}</div>
                  <div style={{ color: C.accent, fontSize: 9.5, fontFamily: font, marginBottom: 4 }}>{t.tech}</div>
                  <div style={{ color: C.textDim, fontSize: 9 }}>{t.reason}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
      case "data": return (
        <div>
          {banner("Modèle entité-relation — 9 entités principales couvrant le cycle complet de la chaîne de valeur du bois.")}
          <DataModelDiagram />
        </div>
      );
      case "deploy": return <DeploymentSection />;
      default: return null;
    }
  };

  return (
    <div style={{ fontFamily: fontBody }}>
      <SectionTitle icon="⬡">Architecture Technique & Concept</SectionTitle>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 0, borderBottom: `1px solid ${C.border}`, marginBottom: 18, overflowX: "auto" }}>
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              padding: "10px 16px",
              border: "none",
              borderBottom: tab === t.id ? `2px solid ${C.accent}` : "2px solid transparent",
              background: "transparent",
              color: tab === t.id ? C.accent : C.textMuted,
              fontSize: 11,
              fontFamily: font,
              cursor: "pointer",
              whiteSpace: "nowrap",
              transition: "all 0.2s ease",
              fontWeight: tab === t.id ? 700 : 400,
            }}
          >
            <span style={{ marginRight: 6 }}>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {render()}
    </div>
  );
}

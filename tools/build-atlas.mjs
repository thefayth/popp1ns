import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";

const SCHEMA_VERSION = "popp1ns.atlas.public.v1";
const PRIVATE_SCHEMA_VERSION = "popp1ns.atlas.private.v1";
const RECEIPT_SCHEMA_VERSION = "popp1ns.atlas.receipt.v1";
const PROJECTION_VERSION = "2026-07-21.v1";
const PUBLIC_JSON_LIMIT = 1_000_000;

const DEFAULT_AUDIT_DIR =
  "C:\\Users\\faith\\Documents\\Codex\\2026-07-17\\XXYYZZ-Ecosystem-Audit-20260717";
const DEFAULT_CODEX_DB = "C:\\Users\\faith\\.codex\\state_5.sqlite";
const DEFAULT_URL_CATALOG =
  "C:\\Users\\faith\\.codex\\plan-recovery\\master-project-url-list.md";

const SOURCE_FILES = {
  ledger: "XXYYZZ_Expanded_Project_and_Product_Ledger.csv",
  signals: "XXYYZZ_Filesystem_Project_Signals.csv",
  deployment: "XXYYZZ_Deployment_and_Domain_Status.md",
};

const FEATURED_IDS = {
  banking: "family-banking",
  pop: "project-prince-of-pricing",
  movement: "project-movement-memory",
  children: "project-childrens-internet",
  faithai: "project-faithai",
};

const PROJECTS = [
  {
    sourceName: "XXYYZZ Society",
    id: "organization-xxyyzz-society",
    name: "XXYYZZ Society",
    kind: "organization",
    summary: "Faith Cheltenham's project, governance and provenance ecosystem.",
    matchTerms: ["xxyyzz-society"],
  },
  {
    sourceName: "Community AI Core",
    id: "project-community-ai-core",
    name: "Community AI Core",
    summary: "A community-rooted AI product and evaluation direction.",
    matchTerms: ["community-ai"],
  },
  {
    sourceName: "AIXYZ Agency OS",
    id: "project-aixyz-agency-os",
    name: "AIXYZ Agency OS",
    summary: "AI services, intake and operations infrastructure.",
    matchTerms: ["aixyz"],
  },
  {
    sourceName: "Black2Africa Portal",
    id: "project-black2africa",
    name: "Black2Africa",
    summary: "A community, trade and partnership platform.",
    matchTerms: ["black2africa"],
  },
  {
    sourceName: "Auntie AI",
    id: "project-auntie-ai",
    name: "Auntie AI",
    summary: "A review-first, culturally aware AI workflow.",
    matchTerms: ["auntie-ai", "auntie_ai"],
  },
  {
    sourceName: "THEFAYTH Community Forum",
    id: "project-thefayth",
    name: "THEFAYTH",
    summary: "A community, forum and AI-literacy space.",
    matchTerms: ["thefayth", "the-fayth"],
  },
  {
    sourceName: "ThankFish",
    id: "project-thankfish",
    name: "ThankFish",
    summary: "A multilingual translation product.",
    matchTerms: ["thankfish"],
  },
  {
    sourceName: "The Children's Internet",
    id: FEATURED_IDS.children,
    name: "The Children's Internet",
    summary: "A child-safety education and safer-internet product world.",
    parentId: "family-childrens-internet",
    matchTerms: ["childrens-internet", "children's-internet", "childrens_internet"],
  },
  {
    sourceName: "Fantasia",
    id: "project-fantasia",
    name: "Fantasia",
    summary: "Faith's local AI operations conductor.",
    matchTerms: ["fantasia"],
  },
  {
    sourceName: "BigStick / f1ghtback",
    id: "project-f1ghtback",
    name: "BigStick / f1ghtback",
    summary: "A review-first civic and legal-information toolset.",
    matchTerms: ["bigstick", "f1ghtback"],
  },
  {
    sourceName: "FAYTH Proof Container",
    id: "project-fayth-proof-container",
    name: "FAYTH Proof Container",
    summary: "An encrypted proof and provenance desktop product.",
    matchTerms: ["fayth-proof", "fayth-unveil"],
  },
  {
    sourceName: "FAYTH Visual Engine",
    id: "project-fayth-visual-engine",
    name: "FAYTH Visual Engine",
    summary: "A creative-direction and visual-provenance platform.",
    matchTerms: ["fayth-visual-engine"],
  },
  {
    sourceName: "TITZ",
    id: "project-titz",
    name: "TITZ",
    summary: "A public-resource and private-operator system.",
    matchTerms: ["titz"],
  },
  {
    sourceName: "Leaps of Faith",
    id: "project-leaps-of-faith",
    name: "Leaps of Faith",
    summary: "A poetry and narration experience.",
    matchTerms: ["leaps-of-faith", "leaps"],
  },
  {
    sourceName: "Hydrogel World Presentation",
    id: "project-hydrogel-world",
    name: "Hydrogel World",
    summary: "A climate and food-technology venture presentation.",
    matchTerms: ["hydrogel-world", "hydrogel"],
  },
  {
    sourceName: "BINET Restoration and Works",
    id: "project-binet",
    name: "BINET Restoration and Works",
    summary: "A bisexual-community archive and restoration program.",
    matchTerms: ["binet", "bidtf"],
  },
  {
    sourceName: "BiNet x biDTF App",
    id: "project-binet-bidtf",
    name: "BiNet × biDTF",
    summary: "A bisexual and pansexual community product prototype.",
    matchTerms: ["bidtf"],
  },
  {
    sourceName: "Story Arena / AI Screenwriting",
    id: "project-story-arena",
    name: "Story Arena",
    summary: "A creative story and screenwriting platform.",
    matchTerms: ["story-arena", "screenwriting"],
  },
  {
    sourceName: "Diverse Data Centers",
    id: "project-diverse-data-centers",
    name: "Diverse Data Centers",
    summary: "A community-infrastructure and investor-readiness project.",
    matchTerms: ["data-centers", "diverse-data-centers"],
  },
  {
    sourceName: "ListenUp",
    id: "project-listenup",
    name: "ListenUp",
    summary: "A local transcription desktop product.",
    matchTerms: ["listenup"],
  },
  {
    sourceName: "Papercut",
    id: "project-papercut",
    name: "Papercut",
    summary: "Review-first paperwork automation.",
    matchTerms: ["papercut"],
  },
  {
    sourceName: "FaithCheltenham Public Site / COAI",
    id: "project-faithcheltenham-site",
    name: "FaithCheltenham.com",
    summary: "Faith's portfolio and public proof platform.",
    matchTerms: ["faithcheltenham-site", "faithcheltenham"],
  },
  {
    sourceName: "CLITZ / DICKZ / DOODZ",
    id: "project-clitz-network",
    name: "CLITZ Galaxy Network",
    summary: "A creator and community network with distinct public and operator surfaces.",
    matchTerms: ["clitz", "dickz", "doodz"],
  },
  {
    sourceName: "BlackPeople AI Lab",
    id: "project-blackpeople-ai-lab",
    name: "BlackPeople AI Lab",
    summary: "An operating frame for Black-centered AI products and public-interest experiments.",
    matchTerms: ["blackpeople-ai"],
  },
  {
    sourceName: "BlackPeople AI: Movement Memory",
    id: FEATURED_IDS.movement,
    name: "BlackPeople AI: Movement Memory",
    summary: "A source-aware movement-history retrieval concept and launch brief.",
    parentId: "project-blackpeople-ai-lab",
    matchTerms: ["movement-memory"],
    statusOverride: "launch-brief",
  },
  {
    sourceName: "Prince of Pricing (PoP)",
    id: FEATURED_IDS.pop,
    name: "Prince of Pricing",
    summary: "An open-source savings-intelligence wallet designed from reusable Banking primitives.",
    parentId: FEATURED_IDS.banking,
    matchTerms: ["prince-of-pricing"],
    statusOverride: "product-design",
  },
  {
    sourceName: "FAITHAI",
    id: FEATURED_IDS.faithai,
    name: "FAITHAI",
    summary: "A founder-centered social network and visual project world.",
    parentId: "family-faithai",
    matchTerms: ["faithai"],
  },
];

const FAMILIES = [
  {
    id: "world-popp1ns",
    kind: "world",
    name: "POPP1NS",
    summary: "Faith's endless, receipt-backed project atlas.",
    status: "build-week-launch",
  },
  {
    id: FEATURED_IDS.banking,
    kind: "family",
    name: "Banking",
    summary: "Financial operations, accounting primitives and product-design work.",
    status: "source-backed-family",
  },
  {
    id: "family-childrens-internet",
    kind: "family",
    name: "Children's Internet",
    summary: "Child-safety research, demonstrations and public education.",
    status: "source-backed-family",
  },
  {
    id: "family-faithai",
    kind: "family",
    name: "FAITHAI",
    summary: "Faith-owned AI interfaces, worldmaking and project navigation.",
    status: "source-backed-family",
  },
];

const DOMAIN_PROJECT = new Map([
  ["faithcheltenham.com", "project-faithcheltenham-site"],
  ["aixyz.tech", "project-aixyz-agency-os"],
  ["black2africa.xyz", "project-black2africa"],
  ["thefayth.net", "project-thefayth"],
  ["binetusa.org", "project-binet"],
  ["titz.xyz", "project-titz"],
  ["clitz.biz", "project-clitz-network"],
  ["thefaythai.indigo-iris-5804.chatgpt.site", FEATURED_IDS.faithai],
]);

const SITE_STATUS = new Map([
  ["https://aixyz.tech/", "live-continuity"],
  ["https://aixyz.tech/intake-starter/", "live"],
  ["https://aixyz.tech/society/", "broken-at-last-check"],
  ["https://aixyz.tech/proof/", "broken-at-last-check"],
  ["https://black2africa.xyz/", "live"],
  ["https://black2africa.xyz/auntie-ai/", "live"],
  ["https://black2africa.xyz/contact/", "live"],
  ["https://black2africa.xyz/opportunities/", "live"],
  ["https://thefayth.net/", "live"],
  ["https://thefayth.net/leaps/", "live-wrapper"],
  ["https://binetusa.org/", "live-continuity"],
  ["https://titz.xyz/", "parked"],
  ["https://faithcheltenham.com/team-portal/", "live-at-last-check"],
  ["https://clitz.biz/", "unverified-at-last-check"],
  ["https://thefaythai.indigo-iris-5804.chatgpt.site/", "live"],
]);

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function slug(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "item";
}

export function stableId(kind, canonical) {
  return `${kind}-${slug(canonical)}-${sha256(`${kind}:${canonical}`).slice(0, 8)}`;
}

function stablePrivateId(kind, value) {
  return `${kind}_${sha256(`${kind}:${value}`).slice(0, 20)}`;
}

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"') {
      quoted = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n") {
      row.push(field.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }

  if (field.length || row.length) {
    row.push(field.replace(/\r$/, ""));
    rows.push(row);
  }

  const [headers = [], ...records] = rows.filter((candidate) => candidate.some(Boolean));
  return records.map((values) =>
    Object.fromEntries(headers.map((header, index) => [header.replace(/^\uFEFF/, ""), values[index] ?? ""])),
  );
}

export function parseUrlCatalog(text) {
  const results = [];
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(
      /^\|\s*(\d+)\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*(https?:\/\/[^\s|]+)\s*\|/,
    );
    if (!match) continue;
    results.push({
      catalogNumber: Number(match[1]),
      domainLabel: match[2],
      kind: match[3],
      url: canonicalUrl(match[4]),
    });
  }
  return results;
}

function canonicalUrl(value) {
  const url = new URL(value);
  url.hash = "";
  return url.toString();
}

function isoFromUnix(value) {
  if (!value) return null;
  return new Date(Number(value) * 1000).toISOString();
}

function statusFromLedger(row) {
  const value = `${row.Current_State} ${row.Evidence_Class}`.toLowerCase();
  if (/product design/.test(value)) return "product-design";
  if (/concept|planning/.test(value)) return "concept";
  if (/launch sprint|launch brief/.test(value)) return "launch-brief";
  if (/live|deployed/.test(value)) return "deployed-or-historical-deploy";
  if (/implemented|source present|source-backed|local source/.test(value)) return "source-backed";
  if (/hold|excluded|superseded|historical/.test(value)) return "held-or-historical";
  if (/prototype/.test(value)) return "prototype";
  return "tracked";
}

function evidenceFromLedger(row) {
  const value = row.Evidence_Class.toLowerCase();
  if (value.includes("source")) return "source-backed";
  if (value.includes("codex")) return "codex-backed";
  if (value.includes("launch")) return "launch-brief";
  if (value.includes("audit")) return "audit-backed";
  return "tracked";
}

function sealedLedgerBucket(row) {
  const value = `${row.Current_State} ${row.Evidence_Class}`.toLowerCase();
  if (/concept|planning|design/.test(value)) return "concepts-and-designs";
  if (/implemented|live|deployed|source present|source-backed|launch sprint/.test(value)) {
    return "active-and-source-backed";
  }
  if (/hold|historical|excluded|superseded|archive|unverified/.test(value)) {
    return "holds-and-history";
  }
  return "other-tracked-work";
}

function normalizedSearchText(signal) {
  return `${signal.signal_name} ${signal.description} ${signal.readme_heading} ${signal.project_root}`
    .toLowerCase()
    .replace(/\\/g, "/");
}

function categorizeSignal(signal, projects) {
  const text = normalizedSearchText(signal);
  if (text.includes("_banking") || text.includes("/banking")) return FEATURED_IDS.banking;
  if (/childrens[-_ ]internet|children's internet/.test(text)) return FEATURED_IDS.children;
  if (text.includes("faithai")) return FEATURED_IDS.faithai;
  for (const project of projects) {
    if (project.matchTerms.some((term) => text.includes(term))) return project.id;
  }
  return null;
}

function categorizeWorkspace(cwd) {
  const value = cwd.toLowerCase().replace(/\\/g, "/");
  if (value.includes("_banking") || value.includes("/banking")) return FEATURED_IDS.banking;
  if (/childrens[-_ ]internet|children's[-_ ]internet/.test(value)) return FEATURED_IDS.children;
  if (value.includes("faithai")) return FEATURED_IDS.faithai;
  if (value.includes("popp1ns")) return "world-popp1ns";
  return null;
}

function edge(from, to, relationship, evidence = "atlas-projection") {
  return {
    from,
    to,
    relationship,
    evidence,
    visibility: "public",
  };
}

function readCodexThreads(databasePath) {
  const database = new DatabaseSync(databasePath, { readOnly: true });
  try {
    return database
      .prepare(
        `SELECT id, cwd, created_at, updated_at, archived, model, source
         FROM threads
         ORDER BY created_at ASC, id ASC`,
      )
      .all();
  } finally {
    database.close();
  }
}

function parseObservedAt(deploymentText) {
  const match = deploymentText.match(/Observed:\s*(\d{4}-\d{2}-\d{2})/);
  return match ? `${match[1]}T00:00:00.000Z` : null;
}

function toCountMap(values) {
  const map = new Map();
  for (const value of values) map.set(value, (map.get(value) ?? 0) + 1);
  return map;
}

function websiteEntities(urlRecords) {
  const entities = [];
  const edges = [];
  const sites = new Map();
  const routeEntities = new Map();
  const secureRecords = urlRecords.filter((record) => new URL(record.url).protocol === "https:");
  const sealedNonHttpsCount = urlRecords.length - secureRecords.length;
  const uniquePublishedUrls = new Set(secureRecords.map((record) => record.url));

  for (const record of secureRecords) {
    const parsed = new URL(record.url);
    const hostname = parsed.hostname.toLowerCase();
    const siteId = stableId("site", hostname);
    if (!sites.has(hostname)) {
      const site = {
        id: siteId,
        kind: "website",
        name: hostname,
        summary: "A tracked public web surface in Faith's project ecosystem.",
        status: SITE_STATUS.get(`https://${hostname}/`) ?? "tracked-not-freshly-verified",
        evidenceClass: "public-url-catalog",
        visibility: "public",
        counts: { catalogRecords: 0 },
        publicUrl: `https://${hostname}/`,
      };
      sites.set(hostname, site);
      entities.push(site);
      edges.push(edge("world-popp1ns", siteId, "opens-to", "public-url-catalog"));
      const projectId = DOMAIN_PROJECT.get(hostname);
      if (projectId) edges.push(edge(projectId, siteId, "deployed-at", "deployment-snapshot"));
    }

    const site = sites.get(hostname);
    site.counts.catalogRecords += 1;
    if (parsed.pathname === "/" && !parsed.search) {
      site.status = SITE_STATUS.get(record.url) ?? site.status;
      site.publicUrl = record.url;
      continue;
    }

    const routeId = stableId("route", record.url);
    if (routeEntities.has(record.url)) {
      routeEntities.get(record.url).counts.catalogRecords += 1;
    } else {
      const route = {
        id: routeId,
        kind: "route",
        name: `${hostname}${parsed.pathname}${parsed.search}`,
        summary: "A tracked route beneath its public website.",
        parentId: siteId,
        status: SITE_STATUS.get(record.url) ?? "tracked-not-freshly-verified",
        evidenceClass: "public-url-catalog",
        visibility: "public",
        counts: { catalogRecords: 1 },
        publicUrl: record.url,
      };
      routeEntities.set(record.url, route);
      entities.push(route);
      edges.push(edge(siteId, routeId, "routes-to", "public-url-catalog"));
    }
  }

  return {
    entities,
    edges,
    sourceRecordCount: urlRecords.length,
    secureRecordCount: secureRecords.length,
    uniquePublishedUrlCount: uniquePublishedUrls.size,
    sealedNonHttpsCount,
  };
}

function publicBaseEntity(value) {
  return {
    id: value.id,
    kind: value.kind ?? "project",
    name: value.name,
    summary: value.summary,
    ...(value.parentId ? { parentId: value.parentId } : {}),
    status: value.status,
    evidenceClass: value.evidenceClass ?? "curated-public-projection",
    visibility: "public",
    counts: value.counts ?? { taskActivity: 0, sourceSignals: 0, trackedItems: 0 },
  };
}

function buildGraphs({ threads, ledger, signals, urls, deploymentObservedAt, generatedAt, sourceReceipts }) {
  const ledgerByName = new Map(ledger.map((row) => [row.Item_Name, row]));
  const signalAssignments = signals.map((signal) => categorizeSignal(signal, PROJECTS));
  const signalCounts = toCountMap(signalAssignments.filter(Boolean));
  const workspaceAssignments = threads.map((thread) => categorizeWorkspace(thread.cwd));
  const taskCounts = toCountMap(workspaceAssignments.filter(Boolean));

  const entities = [];
  const edges = [];
  for (const family of FAMILIES) {
    entities.push(
      publicBaseEntity({
        ...family,
        evidenceClass: "curated-public-projection",
        counts: {
          taskActivity: taskCounts.get(family.id) ?? 0,
          sourceSignals: signalCounts.get(family.id) ?? 0,
          trackedItems: 0,
        },
      }),
    );
    if (family.id !== "world-popp1ns") edges.push(edge("world-popp1ns", family.id, "contains"));
  }

  const explicitSourceNames = new Set();
  for (const project of PROJECTS) {
    const source = ledgerByName.get(project.sourceName);
    if (!source) continue;
    explicitSourceNames.add(project.sourceName);
    const parentId = project.parentId ?? "world-popp1ns";
    entities.push(
      publicBaseEntity({
        ...project,
        parentId,
        status: project.statusOverride ?? statusFromLedger(source),
        evidenceClass: evidenceFromLedger(source),
        counts: {
          taskActivity: project.id === FEATURED_IDS.pop ? 0 : taskCounts.get(project.id) ?? 0,
          sourceSignals: project.id === FEATURED_IDS.pop ? 0 : signalCounts.get(project.id) ?? 0,
          trackedItems: 1,
        },
      }),
    );
    edges.push(edge(parentId, project.id, "contains", evidenceFromLedger(source)));
  }

  const sealedLedger = ledger.filter((row) => !explicitSourceNames.has(row.Item_Name));
  const sealedBuckets = toCountMap(sealedLedger.map(sealedLedgerBucket));
  for (const [bucket, count] of [...sealedBuckets.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const sealedId = `sealed-ledger-${bucket}`;
    entities.push(
      publicBaseEntity({
        id: sealedId,
        kind: "sealed",
        name: `Sealed ${bucket.replaceAll("-", " ")}`,
        summary: "Private or non-allowlisted tracked work represented by count only.",
        status: "sealed",
        evidenceClass: "privacy-projection",
        counts: { trackedItems: count },
      }),
    );
    edges.push(edge("world-popp1ns", sealedId, "contains", "privacy-projection"));
  }

  const assignedSignals = signalAssignments.filter(Boolean).length;
  const sealedSignalCount = signals.length - assignedSignals;
  entities.push(
    publicBaseEntity({
      id: "sealed-source-signals",
      kind: "sealed",
      name: "Sealed source signals",
      summary: "Non-allowlisted source markers represented by count only.",
      status: "sealed",
      evidenceClass: "privacy-projection",
      counts: { sourceSignals: sealedSignalCount },
    }),
  );
  edges.push(edge("world-popp1ns", "sealed-source-signals", "contains", "privacy-projection"));

  const assignedTasks = workspaceAssignments.filter(Boolean).length;
  const sealedTaskCount = threads.length - assignedTasks;
  entities.push(
    publicBaseEntity({
      id: "sealed-codex-activity",
      kind: "sealed",
      name: "Sealed Codex activity",
      summary: "Private task activity represented by count only; titles and locations are never published.",
      status: "sealed",
      evidenceClass: "read-only-codex-metadata",
      counts: { taskActivity: sealedTaskCount },
    }),
  );
  edges.push(edge("world-popp1ns", "sealed-codex-activity", "contains", "privacy-projection"));

  const websites = websiteEntities(urls);
  entities.push(...websites.entities);
  edges.push(...websites.edges);
  if (websites.sealedNonHttpsCount > 0) {
    entities.push(
      publicBaseEntity({
        id: "sealed-non-https-web-records",
        kind: "sealed",
        name: "Sealed legacy web records",
        summary: "Legacy non-HTTPS addresses are represented by count and are not published as links.",
        status: "sealed",
        evidenceClass: "privacy-and-transport-projection",
        counts: { websiteRecords: websites.sealedNonHttpsCount },
      }),
    );
    edges.push(
      edge(
        "world-popp1ns",
        "sealed-non-https-web-records",
        "contains",
        "privacy-and-transport-projection",
      ),
    );
  }

  const publicAtlas = {
    version: SCHEMA_VERSION,
    generatedAt,
    summary: {
      taskRecords: threads.length,
      sourceSignals: signals.length,
      trackedItems: ledger.length,
      websites: websites.sourceRecordCount,
      publicEntities: entities.filter((entity) => entity.kind !== "sealed").length,
      sealedEntities: entities.filter((entity) => entity.kind === "sealed").length,
    },
    entities: entities.sort((a, b) => a.id.localeCompare(b.id)),
    edges: edges.sort((a, b) =>
      `${a.from}|${a.relationship}|${a.to}`.localeCompare(`${b.from}|${b.relationship}|${b.to}`),
    ),
    featured: [
      FEATURED_IDS.banking,
      FEATURED_IDS.pop,
      FEATURED_IDS.movement,
      FEATURED_IDS.children,
      FEATURED_IDS.faithai,
    ],
  };

  const privateAtlas = {
    schemaVersion: PRIVATE_SCHEMA_VERSION,
    generatedAt,
    notice: "Local-only normalization artifact. Never deploy or commit this file.",
    sourceReceipts,
    codexActivity: threads.map((thread) => ({
      privateId: stablePrivateId("task", thread.id),
      workspaceBucket: stablePrivateId("workspace", thread.cwd.toLowerCase()),
      projectAssignment: categorizeWorkspace(thread.cwd) ?? "sealed",
      createdAt: isoFromUnix(thread.created_at),
      updatedAt: isoFromUnix(thread.updated_at),
      archived: Boolean(thread.archived),
      modelFamily: thread.model || "unknown",
      sourceClass: thread.source || "unknown",
    })),
    trackedItems: ledger.map((row) => ({
      sourceId: row.Item_ID,
      name: row.Item_Name,
      parent: row.Parent_or_Umbrella,
      itemType: row.Item_Type,
      evidenceClass: row.Evidence_Class,
      state: row.Current_State,
      privacyBoundary: row.Privacy_or_Ownership_Boundary,
      pathFingerprint: stablePrivateId("path", row.Canonical_or_Best_Path),
      taskFingerprint: row.Codex_Thread_ID
        ? stablePrivateId("task", row.Codex_Thread_ID)
        : null,
      publicEntityId: PROJECTS.find((project) => project.sourceName === row.Item_Name)?.id ?? null,
    })),
    sourceSignals: signals.map((signal) => ({
      signalFingerprint: stablePrivateId(
        "signal",
        `${signal.signal_type}|${signal.project_root}|${signal.marker_file}`,
      ),
      name: signal.signal_name,
      type: signal.signal_type,
      description: signal.description,
      heading: signal.readme_heading,
      projectAssignment: categorizeSignal(signal, PROJECTS) ?? "sealed",
      modifiedAt: signal.last_modified_utc || null,
    })),
    publicUrlCatalog: urls,
  };

  const receiptBase = {
    schemaVersion: RECEIPT_SCHEMA_VERSION,
    projectionVersion: PROJECTION_VERSION,
    generatedAt,
    sources: {
      codexActivity: {
        records: threads.length,
        archived: threads.filter((thread) => Boolean(thread.archived)).length,
        unarchived: threads.filter((thread) => !thread.archived).length,
        workspaceBuckets: new Set(threads.map((thread) => thread.cwd.toLowerCase())).size,
        newestActivityAt: isoFromUnix(Math.max(...threads.map((thread) => Number(thread.updated_at)))),
        mode: "read-only",
      },
      filesystemSignals: {
        records: signals.length,
        sourceSnapshot: basename(sourceReceipts.signals.file),
        sha256: sourceReceipts.signals.sha256,
      },
      trackedProjects: {
        records: ledger.length,
        sourceSnapshot: basename(sourceReceipts.ledger.file),
        sha256: sourceReceipts.ledger.sha256,
      },
      websites: {
        records: websites.sourceRecordCount,
        httpsRecords: websites.secureRecordCount,
        uniquePublishedUrls: websites.uniquePublishedUrlCount,
        sealedNonHttpsRecords: websites.sealedNonHttpsCount,
        sourceSnapshot: basename(sourceReceipts.urls.file),
        sha256: sourceReceipts.urls.sha256,
      },
      deploymentEvidence: {
        observedAt: deploymentObservedAt,
        sourceSnapshot: basename(sourceReceipts.deployment.file),
        sha256: sourceReceipts.deployment.sha256,
      },
    },
    projection: {
      explicitTrackedProjects: explicitSourceNames.size,
      sealedTrackedProjects: sealedLedger.length,
      assignedSourceSignals: assignedSignals,
      sealedSourceSignals: sealedSignalCount,
      assignedCodexTaskRecords: assignedTasks,
      sealedCodexTaskRecords: sealedTaskCount,
      privacyPolicy:
        "Only explicit public allowlist names and public URL-catalog records are named; every other record is count-only.",
    },
    limitations: [
      "Website status is a recorded observation, not a continuous uptime guarantee.",
      "Source-signal and tracked-item files are July 2026 audit snapshots; Codex activity is refreshed at build time.",
      "Sealed counts intentionally prevent reconstruction of private work.",
    ],
  };

  return { publicAtlas, privateAtlas, receiptBase };
}

const FORBIDDEN_PUBLIC_PATTERNS = [
  { label: "Windows path", pattern: /[A-Za-z]:\\\\/ },
  { label: "Codex private directory", pattern: /\\?\.codex(?:\\\\|\/)/i },
  { label: "email address", pattern: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i },
  { label: "task or connector UUID", pattern: /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i },
  { label: "OpenAI-style secret", pattern: /\bsk-[A-Za-z0-9_-]{16,}\b/ },
  { label: "authorization secret", pattern: /\b(?:bearer|authorization)\s+[A-Za-z0-9._~-]{12,}/i },
  { label: "private activity field", pattern: /"(?:cwd|title|rolloutPath|threadId|sessionFile)"\s*:/i },
  { label: "internal Sites identifier", pattern: /"(?:project_id|site_id|version_id|owner_email)"\s*:/i },
  { label: "known private product name", pattern: /Mothers First|Sarah Ferguson Private Room|Inbox To Interview|Faith AI Creator Studio/i },
];

export function validatePublicAtlas(atlas, receipt = null) {
  const errors = [];
  if (atlas.version !== SCHEMA_VERSION) errors.push(`Unexpected atlas version: ${atlas.version}`);
  for (const key of [
    "taskRecords",
    "sourceSignals",
    "trackedItems",
    "websites",
    "publicEntities",
    "sealedEntities",
  ]) {
    if (!Number.isInteger(atlas.summary?.[key]) || atlas.summary[key] < 0) {
      errors.push(`Invalid summary count: ${key}`);
    }
  }
  const ids = new Set();
  for (const entity of atlas.entities) {
    if (ids.has(entity.id)) errors.push(`Duplicate entity id: ${entity.id}`);
    ids.add(entity.id);
    if (entity.publicUrl && !entity.publicUrl.startsWith("https://")) {
      errors.push(`Non-HTTPS public URL on ${entity.id}`);
    }
  }

  const edgeIds = new Set();
  for (const relation of atlas.edges) {
    const relationId = `${relation.from}|${relation.relationship}|${relation.to}`;
    if (edgeIds.has(relationId)) errors.push(`Duplicate edge: ${relationId}`);
    edgeIds.add(relationId);
    if (!ids.has(relation.from)) errors.push(`Dangling edge source: ${relationId}`);
    if (!ids.has(relation.to)) errors.push(`Dangling edge target: ${relationId}`);
  }

  const featured = [
    FEATURED_IDS.banking,
    FEATURED_IDS.pop,
    FEATURED_IDS.movement,
    FEATURED_IDS.children,
    FEATURED_IDS.faithai,
  ];
  for (const id of featured) {
    if (!ids.has(id)) errors.push(`Missing featured entity: ${id}`);
    if (!atlas.featured?.includes(id)) errors.push(`Missing featured route id: ${id}`);
  }

  const sumCount = (key, predicate = () => true) =>
    atlas.entities
      .filter(predicate)
      .reduce((total, entity) => total + Number(entity.counts?.[key] ?? 0), 0);
  if (sumCount("taskActivity") !== atlas.summary?.taskRecords) {
    errors.push("Task activity counts do not reconcile to the source summary.");
  }
  if (sumCount("sourceSignals") !== atlas.summary?.sourceSignals) {
    errors.push("Source-signal counts do not reconcile to the source summary.");
  }
  if (sumCount("trackedItems") !== atlas.summary?.trackedItems) {
    errors.push("Tracked-item counts do not reconcile to the source summary.");
  }
  const representedWebsiteRecords =
    sumCount("catalogRecords", (entity) => entity.kind === "website") +
    sumCount("websiteRecords", (entity) => entity.id === "sealed-non-https-web-records");
  if (representedWebsiteRecords !== atlas.summary?.websites) {
    errors.push("Website record counts do not reconcile to the source summary.");
  }

  const pop = atlas.entities.find((entity) => entity.id === FEATURED_IDS.pop);
  if (pop?.status !== "product-design") {
    errors.push("Prince of Pricing must remain product-design, not implemented.");
  }
  if ((pop?.counts?.sourceSignals ?? -1) !== 0 || (pop?.counts?.taskActivity ?? -1) !== 0) {
    errors.push("Prince of Pricing must not inherit Banking implementation evidence.");
  }

  const serialized = JSON.stringify({ atlas, receipt });
  const byteLength = Buffer.byteLength(JSON.stringify(atlas));
  if (byteLength >= PUBLIC_JSON_LIMIT) {
    errors.push(`Public atlas is ${byteLength} bytes; limit is ${PUBLIC_JSON_LIMIT}.`);
  }
  for (const forbidden of FORBIDDEN_PUBLIC_PATTERNS) {
    if (forbidden.pattern.test(serialized)) errors.push(`Forbidden public content: ${forbidden.label}`);
  }

  if (errors.length) throw new Error(`Public atlas validation failed:\n- ${errors.join("\n- ")}`);
  return { entityCount: ids.size, edgeCount: edgeIds.size, byteLength };
}

function parseArgs(argv) {
  const options = {};
  for (let index = 0; index < argv.length; index += 1) {
    if (!argv[index].startsWith("--")) continue;
    const key = argv[index].slice(2);
    const value = argv[index + 1];
    if (!value || value.startsWith("--")) throw new Error(`Missing value for --${key}`);
    options[key] = value;
    index += 1;
  }
  return options;
}

export function buildAtlas(options = {}) {
  const projectRoot = resolve(
    options.projectRoot ?? resolve(dirname(fileURLToPath(import.meta.url)), ".."),
  );
  const auditDir = resolve(options.auditDir ?? process.env.POPP1NS_AUDIT_DIR ?? DEFAULT_AUDIT_DIR);
  const databasePath = resolve(options.codexDb ?? process.env.POPP1NS_CODEX_DB ?? DEFAULT_CODEX_DB);
  const urlCatalogPath = resolve(
    options.urlCatalog ?? process.env.POPP1NS_URL_CATALOG ?? DEFAULT_URL_CATALOG,
  );
  const ledgerPath = join(auditDir, SOURCE_FILES.ledger);
  const signalsPath = join(auditDir, SOURCE_FILES.signals);
  const deploymentPath = join(auditDir, SOURCE_FILES.deployment);
  for (const required of [databasePath, ledgerPath, signalsPath, deploymentPath, urlCatalogPath]) {
    if (!existsSync(required)) throw new Error(`Required atlas source is unavailable: ${basename(required)}`);
  }

  const generatedAt = options.generatedAt ?? new Date().toISOString();
  const ledgerText = readFileSync(ledgerPath, "utf8");
  const signalsText = readFileSync(signalsPath, "utf8");
  const deploymentText = readFileSync(deploymentPath, "utf8");
  const urlText = readFileSync(urlCatalogPath, "utf8");
  const ledger = parseCsv(ledgerText);
  const signals = parseCsv(signalsText);
  const threads = readCodexThreads(databasePath);
  const urls = parseUrlCatalog(urlText);

  const faithAiUrl = "https://thefaythai.indigo-iris-5804.chatgpt.site/";
  if (!urls.some((record) => record.url === faithAiUrl)) {
    urls.push({
      catalogNumber: null,
      domainLabel: "thefaythai.indigo-iris-5804.chatgpt.site",
      kind: "current-public-sites-record",
      url: faithAiUrl,
    });
  }

  const sourceReceipts = {
    database: { file: basename(databasePath), mode: "read-only" },
    ledger: { file: ledgerPath, sha256: sha256(ledgerText) },
    signals: { file: signalsPath, sha256: sha256(signalsText) },
    deployment: { file: deploymentPath, sha256: sha256(deploymentText) },
    urls: { file: urlCatalogPath, sha256: sha256(urlText) },
  };

  const { publicAtlas, privateAtlas, receiptBase } = buildGraphs({
    threads,
    ledger,
    signals,
    urls,
    deploymentObservedAt: parseObservedAt(deploymentText),
    generatedAt,
    sourceReceipts,
  });

  const publicJson = `${JSON.stringify(publicAtlas, null, 2)}\n`;
  const publicReceipt = {
    ...receiptBase,
    artifact: {
      file: "atlas-public.json",
      bytes: Buffer.byteLength(publicJson),
      sha256: sha256(publicJson),
    },
  };
  const validation = validatePublicAtlas(publicAtlas, publicReceipt);

  const privatePath = join(projectRoot, "local", "private-atlas.json");
  const publicPath = join(projectRoot, "public", "data", "atlas-public.json");
  const receiptPath = join(projectRoot, "public", "data", "public-receipt.json");
  for (const path of [privatePath, publicPath, receiptPath]) mkdirSync(dirname(path), { recursive: true });
  writeFileSync(privatePath, `${JSON.stringify(privateAtlas, null, 2)}\n`, "utf8");
  writeFileSync(publicPath, publicJson, "utf8");
  writeFileSync(receiptPath, `${JSON.stringify(publicReceipt, null, 2)}\n`, "utf8");

  return {
    paths: { privatePath, publicPath, receiptPath },
    validation,
    summary: publicAtlas.summary,
    atlasSha256: publicReceipt.artifact.sha256,
  };
}

const invokedPath = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : null;
if (invokedPath === import.meta.url) {
  const args = parseArgs(process.argv.slice(2));
  const result = buildAtlas({
    projectRoot: args["project-root"],
    auditDir: args["audit-dir"],
    codexDb: args["codex-db"],
    urlCatalog: args["url-catalog"],
  });
  process.stdout.write(
    `${JSON.stringify(
      {
        status: "ok",
        summary: result.summary,
        validation: result.validation,
        atlasSha256: result.atlasSha256,
        outputs: {
          private: "local/private-atlas.json",
          public: "public/data/atlas-public.json",
          receipt: "public/data/public-receipt.json",
        },
      },
      null,
      2,
    )}\n`,
  );
}

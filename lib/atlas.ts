export type AtlasKind =
  | "world"
  | "organization"
  | "family"
  | "project"
  | "task_activity"
  | "signal"
  | "website"
  | "route"
  | "room"
  | "sealed";

export type AtlasEntity = {
  id: string;
  kind: AtlasKind;
  name: string;
  summary: string;
  parentId?: string;
  status: string;
  evidenceClass: string;
  visibility: "public" | "sealed";
  owner?: string;
  tech?: string[];
  updatedAt?: string;
  counts?: Record<string, number>;
  publicUrl?: string;
  verifiedAt?: string;
  sourceRefs?: string[];
};

export type AtlasEdge = {
  from: string;
  to: string;
  relationship: string;
  evidence: string;
  visibility: "public" | "sealed";
};

export type AtlasGraph = {
  version: string;
  generatedAt: string;
  summary: Record<string, number>;
  entities: AtlasEntity[];
  edges: AtlasEdge[];
  featured: string[];
};

export type GuideEvidence = { entityId: string; reason: string };

export type GuideResponse = {
  found: boolean;
  answer: string;
  primaryEntityId: string | null;
  route: string[];
  evidence: GuideEvidence[];
  limits: string;
};

const STOP_WORDS = new Set([
  "a",
  "all",
  "and",
  "are",
  "for",
  "in",
  "is",
  "me",
  "my",
  "of",
  "on",
  "show",
  "the",
  "to",
  "what",
  "where",
  "which",
]);

function words(value: string) {
  return value
    .toLocaleLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

export function findRoute(
  entityId: string,
  entities: AtlasEntity[],
): string[] {
  const byId = new Map(entities.map((entity) => [entity.id, entity]));
  const route: string[] = [];
  const seen = new Set<string>();
  let current = byId.get(entityId);

  while (current && !seen.has(current.id)) {
    route.unshift(current.id);
    seen.add(current.id);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }

  return route;
}

export function rankEntities(query: string, entities: AtlasEntity[]) {
  const normalized = query.toLocaleLowerCase().trim();
  const queryWords = words(query);
  const asksForWebsites = /\b(site|sites|website|websites|live|url|urls)\b/i.test(
    query,
  );

  return entities
    .filter((entity) => entity.visibility === "public")
    .map((entity) => {
      const name = entity.name.toLocaleLowerCase();
      const haystack = `${entity.name} ${entity.summary} ${entity.status} ${entity.tech?.join(" ") ?? ""}`.toLocaleLowerCase();
      let score = 0;
      if (normalized && name === normalized) score += 200;
      if (normalized && name.includes(normalized)) score += 90;
      if (normalized && haystack.includes(normalized)) score += 45;
      for (const word of queryWords) {
        if (name.includes(word)) score += 22;
        else if (haystack.includes(word)) score += 6;
      }
      // A named project room is the most useful destination when a project and
      // its family share the same words (for example Children's Internet).
      if (score > 0 && entity.kind === "project") score += 3;
      if (asksForWebsites && (entity.kind === "website" || entity.kind === "route")) {
        score += 35;
      }
      if (entity.publicUrl && /\blive\b/i.test(query)) score += 14;
      return { entity, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.entity.name.localeCompare(b.entity.name));
}

export function deterministicGuide(
  query: string,
  graph: AtlasGraph,
): GuideResponse {
  const ranked = rankEntities(query, graph.entities).slice(0, 6);
  if (!ranked.length) {
    return {
      found: false,
      answer:
        "I could not locate that in the public atlas. Some work is represented only as a sealed count, so a missing name does not mean the work is absent.",
      primaryEntityId: null,
      route: [],
      evidence: [],
      limits: "Public-safe atlas only; sealed records are never searched by name.",
    };
  }

  const primary = ranked[0].entity;
  const websites = ranked.filter(
    ({ entity }) => entity.kind === "website" || entity.kind === "route",
  );
  const asksForWebsites = /\b(site|sites|website|websites|live|url|urls)\b/i.test(
    query,
  );
  const answer = asksForWebsites && websites.length > 1
    ? `I found ${websites.length} public web destinations: ${websites
        .map(({ entity }) => entity.name)
        .join(", ")}.`
    : `${primary.name}: ${primary.summary} Status: ${primary.status}.`;

  return {
    found: true,
    answer,
    primaryEntityId: primary.id,
    route: findRoute(primary.id, graph.entities),
    evidence: ranked.slice(0, 4).map(({ entity }) => ({
      entityId: entity.id,
      reason: entity.evidenceClass,
    })),
    limits: "Public-safe atlas only; exact private task titles and paths are sealed.",
  };
}

export function isGuideResponse(value: unknown): value is GuideResponse {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.found === "boolean" &&
    typeof item.answer === "string" &&
    (typeof item.primaryEntityId === "string" || item.primaryEntityId === null) &&
    Array.isArray(item.route) &&
    Array.isArray(item.evidence) &&
    typeof item.limits === "string"
  );
}

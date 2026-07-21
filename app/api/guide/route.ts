import { env } from "cloudflare:workers";
import atlasJson from "@/public/data/atlas-public.json";
import {
  deterministicGuide,
  isGuideResponse,
  rankEntities,
  type AtlasGraph,
  type GuideResponse,
} from "@/lib/atlas";

const DEVICE_LIMIT = 8;
const GLOBAL_LIMIT = 300;
const atlas = atlasJson as unknown as AtlasGraph;

type RuntimeEnv = {
  DB?: D1Database;
  OPENAI_API_KEY?: string;
};

function dayKey() {
  return new Date().toISOString().slice(0, 10);
}

async function digest(value: string) {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function getCookie(request: Request, name: string) {
  const cookie = request.headers.get("cookie") ?? "";
  for (const segment of cookie.split(";")) {
    const [key, ...parts] = segment.trim().split("=");
    if (key === name) return decodeURIComponent(parts.join("="));
  }
  return null;
}

async function increment(db: D1Database, key: string, day: string) {
  const now = new Date().toISOString();
  const row = await db
    .prepare(
      `INSERT INTO guide_usage (key, day, count, updated_at)
       VALUES (?1, ?2, 1, ?3)
       ON CONFLICT(key) DO UPDATE SET count = count + 1, updated_at = excluded.updated_at
       RETURNING count`,
    )
    .bind(key, day, now)
    .first<{ count: number }>();
  return row?.count ?? 1;
}

async function consumeQuota(db: D1Database | undefined, deviceHash: string) {
  if (!db) return { allowed: false, reason: "AI guide unavailable; deterministic atlas search is active." };
  const day = dayKey();
  try {
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS guide_usage (
          key TEXT PRIMARY KEY NOT NULL,
          day TEXT NOT NULL,
          count INTEGER NOT NULL DEFAULT 0,
          updated_at TEXT NOT NULL
        )`,
      )
      .run();
    const deviceCount = await increment(db, `device:${day}:${deviceHash}`, day);
    const globalCount = await increment(db, `global:${day}`, day);
    if (deviceCount > DEVICE_LIMIT || globalCount > GLOBAL_LIMIT) {
      return { allowed: false, reason: "Daily AI guide limit reached; deterministic atlas search is active." };
    }
    return { allowed: true, reason: "" };
  } catch {
    return { allowed: false, reason: "AI guide storage unavailable; deterministic atlas search is active." };
  }
}

const guideSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    found: { type: "boolean" },
    answer: { type: "string" },
    primaryEntityId: { type: ["string", "null"] },
    route: { type: "array", items: { type: "string" } },
    evidence: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          entityId: { type: "string" },
          reason: { type: "string" },
        },
        required: ["entityId", "reason"],
      },
    },
    limits: { type: "string" },
  },
  required: ["found", "answer", "primaryEntityId", "route", "evidence", "limits"],
} as const;

function validateModelGuide(
  value: unknown,
  allowedIds: Set<string>,
): GuideResponse | null {
  if (!isGuideResponse(value)) return null;
  if (value.primaryEntityId && !allowedIds.has(value.primaryEntityId)) return null;
  if (value.route.some((id) => !allowedIds.has(id))) return null;
  if (value.evidence.some((item) => !allowedIds.has(item.entityId))) return null;
  return value;
}

export async function POST(request: Request) {
  let payload: { query?: unknown; currentEntityId?: unknown };
  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return Response.json({ error: "Request body must be JSON." }, { status: 400 });
  }

  const query = typeof payload.query === "string" ? payload.query.trim() : "";
  if (!query || query.length > 240) {
    return Response.json(
      { error: "Ask a question between 1 and 240 characters." },
      { status: 400 },
    );
  }

  const fallback = deterministicGuide(query, atlas);
  const runtime = env as unknown as RuntimeEnv;
  const rawDeviceId = getCookie(request, "popp1ns_device") ?? crypto.randomUUID();
  const deviceHash = (await digest(`popp1ns:${rawDeviceId}`)).slice(0, 32);
  const quota = await consumeQuota(runtime.DB, deviceHash);

  const headers = new Headers({ "cache-control": "no-store" });
  if (!getCookie(request, "popp1ns_device")) {
    const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
    headers.append(
      "set-cookie",
      `popp1ns_device=${encodeURIComponent(rawDeviceId)}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax${secure}`,
    );
  }

  if (!quota.allowed || !runtime.OPENAI_API_KEY) {
    return Response.json({ ...fallback, limits: quota.reason || fallback.limits }, { headers });
  }

  const candidates = rankEntities(query, atlas.entities)
    .slice(0, 8)
    .map(({ entity }) => ({
      id: entity.id,
      name: entity.name,
      kind: entity.kind,
      summary: entity.summary,
      status: entity.status,
      evidenceClass: entity.evidenceClass,
      parentId: entity.parentId ?? null,
      publicUrl: entity.publicUrl ?? null,
    }));

  if (!candidates.length) return Response.json(fallback, { headers });

  const allowedIds = new Set(candidates.map((candidate) => candidate.id));
  for (const candidate of candidates) {
    let parentId = candidate.parentId;
    while (parentId) {
      allowedIds.add(parentId);
      parentId = atlas.entities.find((entity) => entity.id === parentId)?.parentId ?? null;
    }
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        authorization: `Bearer ${runtime.OPENAI_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-5.6-sol",
        store: false,
        safety_identifier: `popp1ns_${deviceHash}`,
        reasoning: { effort: "low" },
        text: {
          verbosity: "low",
          format: {
            type: "json_schema",
            name: "popp1ns_guide",
            strict: true,
            schema: guideSchema,
          },
        },
        input: [
          {
            role: "system",
            content:
              "You guide visitors through Faith Cheltenham's public-safe POPP1NS project atlas. Use only the supplied candidate records. Never infer private details. Be concise, factual, and preserve each status exactly. Route and evidence values must use supplied IDs. If evidence is insufficient, set found false.",
          },
          {
            role: "user",
            content: JSON.stringify({
              query,
              currentEntityId:
                typeof payload.currentEntityId === "string"
                  ? payload.currentEntityId
                  : null,
              candidates,
            }),
          },
        ],
      }),
    });
    if (!response.ok) throw new Error("OpenAI guide request failed");
    const apiResult = (await response.json()) as {
      output?: Array<{ content?: Array<{ type?: string; text?: string }> }>;
    };
    const outputText = apiResult.output
      ?.flatMap((item) => item.content ?? [])
      .find((item) => item.type === "output_text")?.text;
    if (!outputText) throw new Error("OpenAI guide returned no text");
    const parsed = JSON.parse(outputText) as unknown;
    const guide = validateModelGuide(parsed, allowedIds);
    return Response.json(guide ?? fallback, { headers });
  } catch {
    return Response.json(
      { ...fallback, limits: "AI guide unavailable; deterministic atlas search is active." },
      { headers },
    );
  }
}

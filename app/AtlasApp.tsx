"use client";

import dynamic from "next/dynamic";
import { ArrowSquareOut } from "@phosphor-icons/react/ArrowSquareOut";
import { Compass } from "@phosphor-icons/react/Compass";
import { CopySimple } from "@phosphor-icons/react/CopySimple";
import { Cube } from "@phosphor-icons/react/Cube";
import { DoorOpen } from "@phosphor-icons/react/DoorOpen";
import { GlobeHemisphereWest } from "@phosphor-icons/react/GlobeHemisphereWest";
import { Handbag } from "@phosphor-icons/react/Handbag";
import { ListBullets } from "@phosphor-icons/react/ListBullets";
import { LockKey } from "@phosphor-icons/react/LockKey";
import { MagnifyingGlass } from "@phosphor-icons/react/MagnifyingGlass";
import { MapPin } from "@phosphor-icons/react/MapPin";
import { Path } from "@phosphor-icons/react/Path";
import { ShieldCheck } from "@phosphor-icons/react/ShieldCheck";
import { FormEvent, useEffect, useMemo, useState } from "react";
import type { AtlasEntity, AtlasGraph, GuideResponse } from "@/lib/atlas";

const AtlasScene = dynamic(
  () => import("./components/AtlasScene").then((module) => module.AtlasScene),
  { ssr: false },
);

type ViewMode = "galaxy" | "earth" | "rooms";
type Filter = "all" | "project" | "website" | "sealed";

const VIEW_COPY: Record<ViewMode, { label: string; description: string }> = {
  galaxy: {
    label: "Galaxy",
    description: "Project families become worlds connected by evidence routes.",
  },
  earth: {
    label: "Earth",
    description: "The original FaithAI terrain maps active work and source depth.",
  },
  rooms: {
    label: "Rooms",
    description: "Each threshold opens a truthful project and collaboration brief.",
  },
};

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All public" },
  { id: "project", label: "Projects" },
  { id: "website", label: "Websites" },
  { id: "sealed", label: "Sealed" },
];

function supportsWebGl() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")),
    );
  } catch {
    return false;
  }
}

function modeFor(entity: AtlasEntity): ViewMode {
  if (entity.kind === "family") return "galaxy";
  if (entity.kind === "website" || entity.kind === "route") return "rooms";
  return "earth";
}

function metric(graph: AtlasGraph, key: string, fallback = 0) {
  const value = graph.summary[key];
  return typeof value === "number" ? value : fallback;
}

function entityMatchesFilter(entity: AtlasEntity, filter: Filter) {
  if (filter === "all") return entity.visibility === "public";
  if (filter === "project") {
    return entity.kind === "family" || entity.kind === "project" || entity.kind === "room";
  }
  if (filter === "website") return entity.kind === "website" || entity.kind === "route";
  return entity.kind === "sealed" || entity.visibility === "sealed";
}

function collaborationBrief(entity: AtlasEntity) {
  return [
    `POPP1NS collaboration brief — ${entity.name}`,
    entity.summary,
    `Status: ${entity.status}`,
    `Evidence: ${entity.evidenceClass}`,
    entity.publicUrl ? `Public surface: ${entity.publicUrl}` : "Public surface: not listed",
    "Owner: Faith Cheltenham / XXYYZZ Society",
  ].join("\n");
}

export function AtlasApp({ atlas }: { atlas: AtlasGraph }) {
  const publicEntities = useMemo(
    () => atlas.entities.filter((entity) => entity.visibility === "public"),
    [atlas.entities],
  );
  const featured = useMemo(
    () => atlas.featured.map((id) => atlas.entities.find((entity) => entity.id === id)).filter(Boolean) as AtlasEntity[],
    [atlas.entities, atlas.featured],
  );
  const initial = featured[0] ?? publicEntities[0];
  const [selectedId, setSelectedId] = useState(initial?.id ?? "");
  const [view, setView] = useState<ViewMode>("galaxy");
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [guideQuery, setGuideQuery] = useState("Where is Prince of Pricing?");
  const [guide, setGuide] = useState<GuideResponse | null>(null);
  const [guideState, setGuideState] = useState<"idle" | "loading" | "error">("idle");
  const [guideError, setGuideError] = useState("");
  const [threeEnabled, setThreeEnabled] = useState(false);
  const [threeAvailable, setThreeAvailable] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [copied, setCopied] = useState(false);

  const selected = atlas.entities.find((entity) => entity.id === selectedId) ?? initial;

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const available = supportsWebGl();
    const entityId = new URLSearchParams(window.location.search).get("entity");
    const entity = entityId ? atlas.entities.find((item) => item.id === entityId) : null;
    const frame = window.requestAnimationFrame(() => {
      setReducedMotion(reduce);
      setThreeAvailable(available);
      setThreeEnabled(available && !mobile && !reduce);
      if (entity) {
        setSelectedId(entity.id);
        setView(modeFor(entity));
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [atlas.entities]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase();
    return atlas.entities.filter((entity) => {
      if (!entityMatchesFilter(entity, filter)) return false;
      if (!needle) return true;
      return `${entity.name} ${entity.summary} ${entity.status}`
        .toLocaleLowerCase()
        .includes(needle);
    });
  }, [atlas.entities, filter, search]);

  const routeEntities = useMemo(
    () =>
      (guide?.route ?? [])
        .map((id) => atlas.entities.find((entity) => entity.id === id))
        .filter(Boolean) as AtlasEntity[],
    [atlas.entities, guide?.route],
  );

  function chooseEntity(entity: AtlasEntity) {
    setSelectedId(entity.id);
    setView(modeFor(entity));
    const url = new URL(window.location.href);
    url.searchParams.set("entity", entity.id);
    window.history.replaceState({}, "", url);
  }

  async function submitGuide(event: FormEvent) {
    event.preventDefault();
    const query = guideQuery.trim();
    if (!query) return;
    setGuideState("loading");
    setGuideError("");
    try {
      const response = await fetch("/api/guide", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query, currentEntityId: selected?.id ?? null }),
      });
      if (!response.ok) throw new Error("The guide could not answer that request.");
      const result = (await response.json()) as GuideResponse;
      setGuide(result);
      if (result.primaryEntityId) {
        const entity = atlas.entities.find((item) => item.id === result.primaryEntityId);
        if (entity) chooseEntity(entity);
      }
      setGuideState("idle");
    } catch (error) {
      setGuideState("error");
      setGuideError(error instanceof Error ? error.message : "The guide is unavailable.");
    }
  }

  async function copyBrief() {
    if (!selected) return;
    try {
      await navigator.clipboard.writeText(collaborationBrief(selected));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  const metrics = [
    ["Codex tasks", metric(atlas, "taskRecords")],
    ["Source signals", metric(atlas, "sourceSignals")],
    ["Tracked items", metric(atlas, "trackedItems")],
    ["Web destinations", metric(atlas, "websites")],
  ] as const;

  return (
    <main className="min-h-[100dvh] bg-[#071522] text-[#f2eadc]">
      <header className="atlas-header">
        <a className="brand-lockup" href="#top" aria-label="POPP1NS home">
          <span className="brand-mark"><Handbag size={22} weight="regular" /></span>
          <span><b>POPP1NS</b><small>Faith&apos;s Endless Project Atlas</small></span>
        </a>
        <nav aria-label="Primary navigation">
          <a href="#world">World</a>
          <a href="#index">Index</a>
          <a href="#provenance">Receipts</a>
        </nav>
        <span className="public-badge"><ShieldCheck size={16} weight="regular" /> Public-safe view</span>
      </header>

      <section id="top" className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow"><Compass size={16} weight="regular" /> A world built from the work</p>
          <h1>A bag with no bottom.<br /><span>A world with receipts.</span></h1>
          <p className="hero-lede">
            Faith Cheltenham&apos;s projects, Codex activity, source signals, and websites become a navigable developer world—part map, part archive, part collaboration front door.
          </p>
          <div className="hero-actions">
            <a className="primary-action" href="#world"><GlobeHemisphereWest size={19} weight="regular" /> Enter the atlas</a>
            <a className="secondary-action" href="#index"><ListBullets size={19} weight="regular" /> Open the full index</a>
          </div>
          <dl className="metric-strip" aria-label="Atlas source counts">
            {metrics.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value.toLocaleString()}</dd></div>
            ))}
          </dl>
        </div>

        <div className="bag-window" aria-label="POPP1NS infinite archive motif">
          <div className="bag-label"><span>FIELD BAG</span><b>001 / ∞</b></div>
          <div className="bag-depth" aria-hidden="true">
            <span className="depth-ring ring-one" />
            <span className="depth-ring ring-two" />
            <span className="depth-ring ring-three" />
            <GlobeHemisphereWest size={122} weight="thin" />
          </div>
          <p>Every finished thing. Every half-built thing. Every signal that says there is more.</p>
        </div>
      </section>

      <section id="world" className="world-shell">
        <aside className="world-rail">
          <p className="eyebrow">Three scales</p>
          <h2>{VIEW_COPY[view].label}</h2>
          <p>{VIEW_COPY[view].description}</p>
          <div className="scale-tabs" role="tablist" aria-label="Atlas scale">
            {(["galaxy", "earth", "rooms"] as ViewMode[]).map((mode, index) => (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={view === mode}
                className={view === mode ? "active" : ""}
                onClick={() => setView(mode)}
              >
                <span>0{index + 1}</span>{VIEW_COPY[mode].label}
              </button>
            ))}
          </div>
          <div className="field-note">
            <LockKey size={17} weight="regular" />
            <p><b>Nothing disappears.</b> Private work keeps its place in the topography without exposing its name or path.</p>
          </div>
        </aside>

        <div className="stage-wrap">
          <div className="stage-toolbar">
            <div><span>LIVE SCALE</span><b>{VIEW_COPY[view].label} field</b></div>
            <button
              type="button"
              disabled={!threeAvailable}
              onClick={() => setThreeEnabled((value) => !value)}
              aria-pressed={threeEnabled}
            >
              <Cube size={17} weight="regular" />
              {threeAvailable ? (threeEnabled ? "Use image map" : "Enable 3D") : "3D unavailable"}
            </button>
          </div>
          <div className="stage-canvas">
            {threeEnabled ? (
              <AtlasScene
                view={view}
                reducedMotion={reducedMotion}
                entityCount={publicEntities.length}
                activeIndex={Math.max(0, publicEntities.findIndex((entity) => entity.id === selected?.id))}
              />
            ) : (
              <picture className="map-fallback">
                <img
                  src={`/assets/fallbacks/${view === "earth" ? "earth-terrain" : view === "rooms" ? "mission-rooms" : "galaxy"}.webp`}
                  alt={`${VIEW_COPY[view].label} map from the FaithAI visual system.`}
                />
              </picture>
            )}
            <div className="stage-caption">
              <span><MapPin size={16} weight="regular" /> {selected?.name ?? "Atlas origin"}</span>
              <span>{selected?.status ?? "Mapping"}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="guide-section" aria-labelledby="guide-heading">
        <div className="guide-intro">
          <p className="eyebrow"><Path size={16} weight="regular" /> Ask the field guide</p>
          <h2 id="guide-heading">Find the route through the work.</h2>
          <p>The guide searches only the public projection. It cannot see task titles, local paths, or sealed names.</p>
        </div>
        <form className="guide-form" onSubmit={submitGuide}>
          <label htmlFor="guide-query">What are you looking for?</label>
          <div className="guide-input-row">
            <MagnifyingGlass size={21} weight="regular" aria-hidden="true" />
            <input
              id="guide-query"
              value={guideQuery}
              maxLength={240}
              onChange={(event) => setGuideQuery(event.target.value)}
              placeholder="Where is Prince of Pricing?"
            />
            <button type="submit" disabled={guideState === "loading"}>
              {guideState === "loading" ? "Tracing route" : "Trace route"}
            </button>
          </div>
          <p className="helper-text">Try “Which sites are live?” or “Show me Children&apos;s Internet.”</p>
          {guideState === "error" && <p className="form-error" role="alert">{guideError}</p>}
        </form>
        {guide && (
          <div className="guide-result" aria-live="polite">
            <span className="result-mark"><Compass size={22} weight="regular" /></span>
            <div><b>{guide.found ? "Route found" : "Public route not found"}</b><p>{guide.answer}</p>
              {routeEntities.length > 0 && <ol className="route-line" aria-label="Project route">{routeEntities.map((entity) => <li key={entity.id}>{entity.name}</li>)}</ol>}
              <small>{guide.limits}</small>
            </div>
          </div>
        )}
      </section>

      <section id="index" className="index-shell">
        <div className="index-heading">
          <div><p className="eyebrow">The index</p><h2>Everything public. Everything else accounted for.</h2></div>
          <p>{filtered.length.toLocaleString()} records in this view</p>
        </div>
        <div className="index-controls">
          <label className="index-search"><span>Search the atlas</span><div><MagnifyingGlass size={18} weight="regular" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Project, status, website" /></div></label>
          <div className="filter-tabs" aria-label="Filter atlas records">
            {FILTERS.map((item) => <button key={item.id} type="button" className={filter === item.id ? "active" : ""} onClick={() => setFilter(item.id)}>{item.label}</button>)}
          </div>
        </div>

        <div className="index-grid">
          <div className="entity-list" role="list" aria-label="Atlas records">
            {filtered.length ? filtered.map((entity) => (
              <button
                type="button"
                role="listitem"
                key={entity.id}
                className={`entity-row ${selected?.id === entity.id ? "active" : ""}`}
                onClick={() => chooseEntity(entity)}
              >
                <span className="entity-kind">{entity.kind.replace("_", " ")}</span>
                <span className="entity-main"><b>{entity.name}</b><small>{entity.summary}</small></span>
                <span className="entity-status">{entity.status}</span>
              </button>
            )) : <div className="empty-state"><MagnifyingGlass size={26} weight="regular" /><b>No public record matches that search.</b><p>Try a project family, product name, or website.</p></div>}
          </div>

          {selected && (
            <aside className="room-panel" aria-label={`${selected.name} project room`}>
              <div className="room-number">ROOM / {String(Math.max(1, publicEntities.findIndex((entity) => entity.id === selected.id) + 1)).padStart(3, "0")}</div>
              <DoorOpen size={38} weight="thin" />
              <p className="entity-kind">{selected.kind.replace("_", " ")}</p>
              <h3>{selected.name}</h3>
              <p>{selected.summary}</p>
              <dl>
                <div><dt>Status</dt><dd>{selected.status}</dd></div>
                <div><dt>Evidence</dt><dd>{selected.evidenceClass}</dd></div>
                <div><dt>Visibility</dt><dd>{selected.visibility}</dd></div>
              </dl>
              {selected.tech?.length ? <div className="tech-list">{selected.tech.map((item) => <span key={item}>{item}</span>)}</div> : null}
              <button type="button" className="copy-brief" onClick={copyBrief}><CopySimple size={18} weight="regular" /> {copied ? "Brief copied" : "Copy collaboration brief"}</button>
              {selected.publicUrl && <a className="public-link" href={selected.publicUrl} target="_blank" rel="noreferrer">Open public surface <ArrowSquareOut size={17} weight="regular" /></a>}
            </aside>
          )}
        </div>
      </section>

      <section id="provenance" className="provenance-strip">
        <div><ShieldCheck size={26} weight="regular" /><span><b>Source-backed</b> Every public node traces to an audit class or verified public surface.</span></div>
        <div><LockKey size={26} weight="regular" /><span><b>Privacy-projected</b> Raw task titles, local paths, identities, and sealed names never ship.</span></div>
        <div><GlobeHemisphereWest size={26} weight="regular" /><span><b>Faith-owned</b> The atlas and recovered FaithAI visual assets remain attributed and portable.</span></div>
      </section>

      <footer className="site-footer">
        <div><b>POPP1NS</b><p>A Faith Cheltenham / XXYYZZ Society project.</p></div>
        <p>Built for OpenAI Build Week. The map is public; the center stays owned.</p>
      </footer>
    </main>
  );
}

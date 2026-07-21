"use client";

/* eslint-disable @next/next/no-img-element -- Static WebP fallbacks are the intentional no-JS/no-WebGL first paint. */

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
import {
  FormEvent,
  KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { AtlasEntity, AtlasGraph, GuideResponse } from "@/lib/atlas";

const AtlasScene = dynamic(
  () => import("./components/AtlasScene").then((module) => module.AtlasScene),
  { ssr: false },
);

type ViewMode = "galaxy" | "earth" | "rooms";
type Filter = "all" | "project" | "website" | "sealed";
type SceneState = "image" | "loading" | "ready" | "error";

const PAGE_SIZE = 24;
const VIEWS: ViewMode[] = ["galaxy", "earth", "rooms"];
const FEATURED_IDS = [
  "family-banking",
  "project-prince-of-pricing",
  "project-movement-memory",
  "project-childrens-internet",
  "project-faithai",
] as const;

const VIEW_COPY: Record<ViewMode, { label: string; description: string }> = {
  galaxy: {
    label: "Galaxy",
    description: "Project families become constellations connected by evidence routes.",
  },
  earth: {
    label: "Earth",
    description: "The original FaithAI terrain maps active work and source depth.",
  },
  rooms: {
    label: "Rooms",
    description: "Each archival threshold opens a truthful project and collaboration brief.",
  },
};

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All public" },
  { id: "project", label: "Projects" },
  { id: "website", label: "Websites" },
  { id: "sealed", label: "Sealed" },
];

function supportsWebGl2() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(window.WebGL2RenderingContext && canvas.getContext("webgl2"));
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

async function copyText(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch {
    // Fall through to the local selection path for restricted browser contexts.
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  if (!copied) throw new Error("Copy was blocked by this browser.");
}

function fallbackFor(view: ViewMode) {
  if (view === "earth") return "earth-terrain";
  if (view === "rooms") return "mission-rooms";
  return "galaxy";
}

export function AtlasApp({ atlas }: { atlas: AtlasGraph }) {
  const publicEntities = useMemo(
    () => atlas.entities.filter((entity) => entity.visibility === "public"),
    [atlas.entities],
  );
  const featured = useMemo(
    () =>
      FEATURED_IDS.map((id) => atlas.entities.find((entity) => entity.id === id)).filter(
        Boolean,
      ) as AtlasEntity[],
    [atlas.entities],
  );
  const initial =
    atlas.entities.find((entity) => entity.id === "project-prince-of-pricing") ??
    featured[0] ??
    publicEntities[0];

  const [selectedId, setSelectedId] = useState(initial?.id ?? "");
  const [view, setView] = useState<ViewMode>("earth");
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [guideQuery, setGuideQuery] = useState("Where is Prince of Pricing?");
  const [guide, setGuide] = useState<GuideResponse | null>(null);
  const [guideState, setGuideState] = useState<"idle" | "loading" | "error">("idle");
  const [guideError, setGuideError] = useState("");
  const [threeEnabled, setThreeEnabled] = useState(false);
  const [threeAvailable, setThreeAvailable] = useState(false);
  const [capabilitiesReady, setCapabilitiesReady] = useState(false);
  const [stageVisible, setStageVisible] = useState(false);
  const [sceneState, setSceneState] = useState<SceneState>("image");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [dataSaver, setDataSaver] = useState(false);
  const [copied, setCopied] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const selected = atlas.entities.find((entity) => entity.id === selectedId) ?? initial;

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean };
      }
    ).connection;
    const parameters = new URLSearchParams(window.location.search);
    const mobile = mobileQuery.matches;
    const reduce = motionQuery.matches;
    const saveData = Boolean(connection?.saveData);
    const forceStatic = parameters.get("render") === "static";
    const available = !forceStatic && supportsWebGl2();
    const entityId = parameters.get("entity");
    const entity = entityId ? atlas.entities.find((item) => item.id === entityId) : null;

    const frame = window.requestAnimationFrame(() => {
      setReducedMotion(reduce);
      setDataSaver(saveData);
      setThreeAvailable(available);
      setCapabilitiesReady(true);
      setThreeEnabled(available && !mobile && !reduce && !saveData);
      if (entity) {
        setSelectedId(entity.id);
        setView(modeFor(entity));
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [atlas.entities]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !threeEnabled) {
      setStageVisible(false);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setStageVisible(entry.isIntersecting);
        if (entry.isIntersecting) setSceneState("loading");
      },
      { rootMargin: "240px 0px", threshold: 0.01 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, [threeEnabled]);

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

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visibleEntities = useMemo(
    () => filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filtered, safePage],
  );

  const routeEntities = useMemo(
    () =>
      (guide?.route ?? [])
        .map((id) => atlas.entities.find((entity) => entity.id === id))
        .filter(Boolean) as AtlasEntity[],
    [atlas.entities, guide?.route],
  );

  function chooseEntity(entity: AtlasEntity, revealWorld = false) {
    setSelectedId(entity.id);
    setView(modeFor(entity));
    const url = new URL(window.location.href);
    url.searchParams.set("entity", entity.id);
    window.history.replaceState({}, "", url);
    if (revealWorld) {
      window.requestAnimationFrame(() => {
        document.getElementById("world")?.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start",
        });
      });
    }
  }

  function selectView(nextView: ViewMode) {
    setSceneState(threeEnabled ? "loading" : "image");
    setView(nextView);
  }

  function handleScaleKeys(event: KeyboardEvent<HTMLDivElement>) {
    const currentIndex = VIEWS.indexOf(view);
    let nextIndex = currentIndex;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % VIEWS.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + VIEWS.length) % VIEWS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = VIEWS.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    const nextView = VIEWS[nextIndex];
    selectView(nextView);
    const tabs = event.currentTarget.querySelectorAll<HTMLButtonElement>("[role='tab']");
    tabs[nextIndex]?.focus();
  }

  function toggleThree() {
    if (!threeAvailable) return;
    setSceneState("image");
    setThreeEnabled((value) => !value);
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
      await copyText(collaborationBrief(selected));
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

  const sceneStatus =
    sceneState === "ready"
      ? `${VIEW_COPY[view].label} 3D view ready.`
      : sceneState === "loading"
        ? `Loading ${VIEW_COPY[view].label} 3D view. The image map remains available.`
        : sceneState === "error"
          ? `The ${VIEW_COPY[view].label} 3D view could not load. Using the complete image map.`
          : `${VIEW_COPY[view].label} image map active.`;

  return (
    <main className="atlas-root">
      <a className="skip-link" href="#atlas-content">Skip to the atlas</a>
      <header className="atlas-header">
        <a className="brand-lockup" href="#top" aria-label="POPP1NS home">
          <span className="brand-mark"><Handbag size={22} weight="regular" /></span>
          <span><b>POPP1NS</b><small>Faith&apos;s Endless Project Atlas</small></span>
        </a>
        <nav aria-label="Primary navigation">
          <a href="#world">World</a>
          <a href="#passages">Passages</a>
          <a href="#index">Index</a>
          <a href="#provenance">Receipts</a>
        </nav>
        <span className="public-badge"><ShieldCheck size={16} weight="regular" /> Public-safe view</span>
      </header>

      <div id="atlas-content">
        <section id="top" className="hero-grid" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><Compass size={16} weight="regular" /> A world built from the work</p>
            <h1 id="hero-title">A bag with no bottom.<br /><span>A world with receipts.</span></h1>
            <p className="hero-lede">
              Faith Cheltenham&apos;s projects, source signals, Codex activity, and websites become a living developer world—part map, part archive, part collaboration front door.
            </p>
            <div className="hero-actions">
              <a className="primary-action" href="#world" onClick={() => selectView("earth")}><GlobeHemisphereWest size={19} weight="regular" /> Enter Earth</a>
              <a className="secondary-action" href="#index"><ListBullets size={19} weight="regular" /> Open the full index</a>
            </div>
            <dl className="metric-strip" aria-label="Atlas source counts">
              {metrics.map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value.toLocaleString()}</dd></div>
              ))}
            </dl>
          </div>

          <figure className="hero-visual">
            <div className="hero-visual-frame">
              <img
                className="hero-earth"
                src="/assets/fallbacks/earth-terrain.webp"
                alt="FaithAI Earth terrain suspended inside the POPP1NS archive."
                fetchPriority="high"
              />
              <img
                className="hero-aperture"
                src="/assets/hero/hero-aperture.webp"
                alt=""
                aria-hidden="true"
                fetchPriority="high"
              />
              <span className="hero-orbit orbit-one" aria-hidden="true" />
              <span className="hero-orbit orbit-two" aria-hidden="true" />
              <div className="hero-coordinate" aria-hidden="true"><span>FAITHAI / EARTH</span><b>34.0522 N · 118.2437 W</b></div>
            </div>
            <figcaption>Original FaithAI terrain, preserved and made navigable.</figcaption>
          </figure>
        </section>

        <section id="world" className="world-shell" aria-labelledby="world-title">
          <div className="world-intro">
            <p className="eyebrow">The living atlas</p>
            <h2 id="world-title">Enter the world at Earth scale.</h2>
            <p>Coordinates are illustrative topology. Names, evidence, counts, and statuses remain exact.</p>
          </div>

          <div className="stage-wrap" ref={stageRef}>
            <div className="stage-canvas" id="atlas-stage" role="tabpanel" aria-labelledby={`scale-${view}`}>
              <picture className={`map-fallback ${sceneState === "ready" ? "is-obscured" : ""}`}>
                <img
                  src={`/assets/fallbacks/${fallbackFor(view)}.webp`}
                  alt={`${VIEW_COPY[view].label} map from the FaithAI visual system.`}
                />
              </picture>

              {threeEnabled && stageVisible ? (
                <div className={`scene-layer ${sceneState === "ready" ? "is-ready" : ""}`}>
                  <AtlasScene
                    view={view}
                    reducedMotion={reducedMotion}
                    entityCount={publicEntities.length}
                    activeIndex={Math.max(0, publicEntities.findIndex((entity) => entity.id === selected?.id))}
                    onReady={() => setSceneState("ready")}
                    onError={() => setSceneState("error")}
                  />
                </div>
              ) : null}

              <div className="stage-heading">
                <span>LIVE SCALE / {VIEW_COPY[view].label.toUpperCase()}</span>
                <h3>{VIEW_COPY[view].label}</h3>
                <p>{VIEW_COPY[view].description}</p>
              </div>

              <div className="stage-controls">
                <div className="scale-tabs" role="tablist" aria-label="Atlas scale" onKeyDown={handleScaleKeys}>
                  {VIEWS.map((mode, index) => (
                    <button
                      id={`scale-${mode}`}
                      key={mode}
                      type="button"
                      role="tab"
                      aria-selected={view === mode}
                      aria-controls="atlas-stage"
                      tabIndex={view === mode ? 0 : -1}
                      className={view === mode ? "active" : ""}
                      onClick={() => selectView(mode)}
                    >
                      <span>0{index + 1}</span>{VIEW_COPY[mode].label}
                    </button>
                  ))}
                </div>
                <button
                  className="three-toggle"
                  type="button"
                  disabled={capabilitiesReady && !threeAvailable}
                  onClick={toggleThree}
                  aria-pressed={threeEnabled}
                >
                  <Cube size={17} weight="regular" />
                  {!capabilitiesReady
                    ? "Checking 3D"
                    : !threeAvailable
                      ? "Image map only"
                      : threeEnabled
                        ? "Use image map"
                        : reducedMotion || dataSaver
                          ? "Enable 3D intentionally"
                          : "Enable 3D"}
                </button>
              </div>

              {sceneState === "loading" ? <div className="scene-loading" aria-hidden="true"><span /><span /><span /></div> : null}

              <div className="evidence-receipt">
                <div className="receipt-location"><MapPin size={17} weight="regular" /><span>Selected passage</span><b>{selected?.name ?? "Atlas origin"}</b></div>
                <dl>
                  <div><dt>Status</dt><dd>{selected?.status ?? "Mapping"}</dd></div>
                  <div><dt>Evidence</dt><dd>{selected?.evidenceClass ?? "Public projection"}</dd></div>
                  <div><dt>View</dt><dd>{sceneState === "ready" ? "Live 3D" : "Image map"}</dd></div>
                </dl>
              </div>

              <p className="scene-status" aria-live="polite" aria-atomic="true">{sceneStatus}</p>
            </div>
          </div>

          <div className="world-note">
            <LockKey size={18} weight="regular" />
            <p><b>Nothing disappears.</b> Private work keeps its place in the topography without exposing its name or path.</p>
          </div>
        </section>

        <section id="passages" className="passages-section" aria-labelledby="passages-title">
          <div className="passages-heading">
            <p className="eyebrow"><Path size={16} weight="regular" /> Featured passages</p>
            <h2 id="passages-title">Five ways into an endless body of work.</h2>
            <p>Start with a landmark, then follow its evidence into the complete Index.</p>
          </div>
          <div className="passage-list">
            {featured.map((entity, index) => (
              <button
                type="button"
                key={entity.id}
                className="passage-row"
                onClick={() => chooseEntity(entity, true)}
                style={{ "--passage-index": index } as React.CSSProperties}
              >
                <span className="passage-number">0{index + 1}</span>
                <span className="passage-copy"><b>{entity.name}</b><small>{entity.summary}</small></span>
                <span className="passage-meta"><em>{entity.kind.replace("_", " ")}</em><strong>{entity.status}</strong></span>
                <ArrowSquareOut size={18} weight="regular" aria-hidden="true" />
              </button>
            ))}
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

        <section id="index" className="index-shell" aria-labelledby="index-title">
          <div className="index-heading">
            <div><p className="eyebrow">The authoritative index</p><h2 id="index-title">Everything public. Everything else accounted for.</h2></div>
            <p>{filtered.length.toLocaleString()} records in this view</p>
          </div>
          <div className="index-controls">
            <label className="index-search"><span>Search the atlas</span><div><MagnifyingGlass size={18} weight="regular" /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Project, status, website" /></div></label>
            <div className="filter-tabs" aria-label="Filter atlas records">
              {FILTERS.map((item) => <button key={item.id} type="button" aria-pressed={filter === item.id} className={filter === item.id ? "active" : ""} onClick={() => { setFilter(item.id); setPage(1); }}>{item.label}</button>)}
            </div>
          </div>

          <div className="index-grid">
            <div className="entity-column">
              <div className="list-summary" aria-live="polite">
                <span>Page {safePage} of {pageCount}</span>
                <span>{filtered.length ? `${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(safePage * PAGE_SIZE, filtered.length)} of ${filtered.length}` : "0 records"}</span>
              </div>
              <div className="entity-list" role="list" aria-label="Atlas records">
                {visibleEntities.length ? visibleEntities.map((entity) => (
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
              {filtered.length > PAGE_SIZE ? (
                <nav className="pagination" aria-label="Atlas record pages">
                  <button type="button" disabled={safePage === 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</button>
                  <span aria-live="polite">Page <b>{safePage}</b> of {pageCount}</span>
                  <button type="button" disabled={safePage === pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))}>Next</button>
                </nav>
              ) : null}
            </div>

            {selected && (
              <aside className="room-panel" aria-label={`${selected.name} project room`} aria-live="polite">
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

        <section id="provenance" className="provenance-strip" aria-label="Atlas provenance">
          <div><ShieldCheck size={26} weight="regular" /><span><b>Source-backed</b> Every public node traces to an audit class or verified public surface.</span></div>
          <div><LockKey size={26} weight="regular" /><span><b>Privacy-projected</b> Raw task titles, local paths, identities, and sealed names never ship.</span></div>
          <div><GlobeHemisphereWest size={26} weight="regular" /><span><b>Faith-owned</b> The atlas and recovered FaithAI visual assets remain attributed and portable.</span></div>
        </section>

        <footer className="site-footer">
          <div><b>POPP1NS</b><p>A Faith Cheltenham / XXYYZZ Society project.</p></div>
          <p>Built for OpenAI Build Week. The map is public; the center stays owned.</p>
        </footer>
      </div>
    </main>
  );
}

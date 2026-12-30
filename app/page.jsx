"use client";
import { useState as state, useEffect as effect, useRef as ref } from "react";
import {
  Plus,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Info,
  Search,
  X,
  Menu,
  MapPin,
  Share2,
  Gamepad2,
  Layers,
  Check,
  Compass,
  ChartNoAxesColumn,
  PanelsTopLeft,
  LocateFixed,
  RotateCcw,
  Map as MapIcon,
  GalleryHorizontalEnd,
  CalendarRange,
} from "lucide-react";
import BillboardIndex, { IndexTeaser } from "./BillboardIndex";
import { corrected } from "../lib/billboard-index.mjs";
import seed from "../public/boards.json";

const get = (id) => seed.find((d) => d.id === id);
const yahoo = get("2011-yahoo");
const eras = [...new Set(seed.map((b) => b.era))].reverse();
const colors = [
  "#5b36ae",
  "#ed5435",
  "#126970",
  "#db307c",
  "#194acf",
  "#215447",
  "#8b41ba",
  "#be391e",
  "#3b50af",
  "#172338",
];
const name = (e) =>
  e === "Pre-2010"
    ? "Dot-com era"
    : e === "Non-tech / consumer"
      ? "Consumer & culture"
      : e === "Agents"
        ? "AI agents"
        : e;
const label = (b) => (b === yahoo ? "1999–2011" : b.year);
const boardCopy = (b) =>
  b === yahoo ? "A nice place to stay on the Internet" : b.copy;
const order = (all) =>
  [...new Set(all.map((b) => b.year))].sort((a, b) => a - b);
const choose = (a) => a[Math.floor(Math.random() * a.length)];
const byYear = (all, y) =>
  all.filter((b) => b.year === y || (b === yahoo && y >= 1999 && y <= 2011));
const chapters = [
  [
    1994,
    2009,
    "The dot-com years",
    "Check in to the internet.",
    "Yahoo! gave a web portal a neon vacancy sign. Inktomi taught drivers how to say its name. Then Google turned a stretch of 101 into a job interview.",
    "2011-yahoo",
    "#ede2ff",
  ],
  [
    2010,
    2015,
    "Social & mobile",
    "The freeway learned to meme.",
    "HipChat shouted “Y U NO USE HIPCHAT?” at the commute. Groupon recruited in Palo Alto. If you recognized the joke, you were probably the audience.",
    "2011-hipchat",
    "#ffdfd3",
  ],
  [
    2016,
    2019,
    "Cloud & sharing",
    "Ask your developer.",
    "Twilio gave three words to a developer. Lyft put a pink van on a pole. Both assumed the people driving past could fill in the blanks.",
    "2016-lyft",
    "#f9d9ec",
  ],
  [
    2020,
    2022,
    "Remote work & crypto",
    "Wish you were here?",
    "A stay-home campaign met drivers on the road. A year later, Miami’s mayor invited them to move. By 2022, Airbnb was selling an island escape.",
    "2022-airbnb",
    "#cff3df",
  ],
  [
    2023,
    2024,
    "Generative AI",
    "The pitch became a prompt.",
    "Vercel put a command for installing an AI package on a billboard. Artisan went straight to the boss with “Stop Hiring Humans.”",
    "2024-artisan",
    "#ffdfac",
  ],
  [
    2025,
    2026,
    "AI agents",
    "The billboards talk back.",
    "“Stop Hiring Humans” got an answer. Abby Connect asked companies to stop firing them. Nearby, the conversation moved on to how to evaluate AI agents.",
    "2025-abby-connect",
    "#dbe8ff",
  ],
];
function Photo({ b, full = false }) {
  const [failed, fail] = state(false);
  const src = b === yahoo ? "/yahoo.jpg" : b.photo;
  return (
    <div
      className={"photo " + (full ? "full" : "")}
      style={{ backgroundColor: colors[eras.indexOf(b.era)] || "#243868" }}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={b.name + " billboard, " + label(b)}
          referrerPolicy="no-referrer"
          loading={full ? "eager" : "lazy"}
          onError={() => fail(true)}
        />
      ) : (
        <div className="typeAd">
          <strong>{b.copy.startsWith("(") ? b.name : boardCopy(b)}</strong>
          <small>
            {b.copy.startsWith("(") ? "Archive record" : b.name + " · Ad copy"}
          </small>
        </div>
      )}
    </div>
  );
}
function Card({ b, open }) {
  return (
    <button className="card" onClick={() => open(b)}>
      <Photo key={b.id} b={b} />
      <span>
        <b>{b.name}</b>
        <time>{label(b)}</time>
      </span>
      <small>{name(b.era)}</small>
    </button>
  );
}
function Select({ title, value, set, items }) {
  return (
    <label className="select">
      <select
        aria-label={title}
        value={value}
        onChange={(e) => set(e.target.value)}
      >
        {items.map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
      <ChevronDown size={16} />
    </label>
  );
}
function Header({ show, page, menu, setMenu }) {
  return (
    <header>
      <button className="brand" onClick={() => show("home")}>
        <img alt="" src="/favicon.svg" />
        Signs of the Times
      </button>
      <nav className={menu ? "expanded" : ""}>
        {[
          ["home", "Explore"],
          ["archive", "Archive"],
          ["map", "Map"],
          ["compare", "Then & Now"],
          ["index", "Billboard Index"],
          ["play", "Guess the Year"],
        ].map(([k, t]) => (
          <button
            key={k}
            className={page === k ? "active" : ""}
            onClick={() => show(k)}
          >
            {t}
          </button>
        ))}
      </nav>
      <button className="pill navy submit" onClick={() => show("submit")}>
        <Plus size={18} /> Submit <span>a billboard</span>
      </button>
      <button
        aria-label="Toggle navigation"
        aria-expanded={menu}
        className="hamb"
        onClick={() => setMenu(!menu)}
      >
        {menu ? <X /> : <Menu />}
      </button>
    </header>
  );
}
function Hero({ all, open, random, show }) {
  const [year, set] = state(1999);
  const years = order(all),
    lo = years[0],
    hi = years.at(-1);
  const list = byYear(all, year);
  const b =
    year === 1999
      ? yahoo
      : list.find(
          (x) => x.year === year && x.photo && !x.photo.endsWith("heic"),
        ) || list[0];
  const cover = year === 1999;
  const step = (dir) =>
    set(
      years
        .filter((y) => (dir > 0 ? y > year : y < year))
        .at(dir > 0 ? 0 : -1) ?? (dir > 0 ? lo : hi),
    );
  return (
    <section
      className={"hero " + (cover ? "" : "travel")}
      style={{
        "--tone":
          chapters.find(([a, z]) => year >= a && year <= z)?.[5] || "#e2e8fd",
      }}
    >
      <div className="scene" aria-hidden="true" />
      {cover ? (
        <>
          <div className="intro">
            <div className="kicker">
              <svg
                width="32"
                height="33"
                viewBox="0 0 34 34"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 7L7 2q5 3 10 0 5 3 10 0l5 5c-5 8 6 18-10 22l-5 3-5-3C-4 25 7 15 2 7Z"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <text
                  x="17"
                  y="22"
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="800"
                  letterSpacing="-1"
                  fill="currentColor"
                >
                  101
                </text>
              </svg>
              San Francisco Bay Area
            </div>
            <h1>
              Signs of
              <br />
              the <i>Times</i>
              <em>.</em>
            </h1>
            <p>
              A history of Silicon Valley, told
              <br className="wide" /> through its billboards.
            </p>
            <div className="actions">
              <button
                className="pill red"
                onClick={() =>
                  document
                    .getElementById("eras")
                    .scrollIntoView({ behavior: "smooth" })
                }
              >
                Explore the eras <ChevronDown size={19} />
              </button>
              <button className="pill glass" onClick={random}>
                <Shuffle size={18} />
                Surprise me
              </button>
            </div>
          </div>
          <button
            aria-label="See the original Yahoo! billboard and cover credit"
            className="hotspot"
            onClick={() => open(yahoo)}
          />
        </>
      ) : (
        <div className="moment" key={year}>
          <div>
            <button className="eyebrow" onClick={() => set(1999)}>
              Signs of the Times
            </button>
            <h2>{year}</h2>
            <p>
              {b
                ? b === yahoo
                  ? "Yahoo!’s neon motel sign was still welcoming commuters."
                  : b.name + " · " + name(b.era)
                : "A missing year. Have a billboard from " + year + "?"}
            </p>
            <div className="actions">
              {b ? (
                <button className="pill navy" onClick={() => open(b)}>
                  View billboard
                </button>
              ) : (
                <button className="pill navy" onClick={() => show("submit")}>
                  Submit a billboard
                </button>
              )}
              {list.length > 1 && (
                <button
                  className="pill glass"
                  onClick={() => show("archive", { year })}
                >
                  All {list.length} boards
                </button>
              )}
              <button
                className="round"
                aria-label="Back to cover"
                onClick={() => set(1999)}
              >
                <RotateCcw size={18} />
              </button>
            </div>
          </div>
          {b && (
            <button className="feature" onClick={() => open(b)}>
              <Photo b={b} full />
            </button>
          )}
        </div>
      )}
      <div className="timeline">
        <div className="stamp" aria-live="polite">
          <strong>{year}</strong>
          <button onClick={() => (b ? open(b) : show("submit"))}>
            {b?.name || "Add a sighting"} <Info size={15} />
          </button>
        </div>
        <div className="rail">
          <div className="rule" />
          {Array.from({ length: hi - lo + 1 }, (_, i) => {
            let y = lo + i;
            return (
              <span
                key={y}
                style={{ left: (100 * i) / (hi - lo) + "%" }}
                className={
                  "tick " +
                  (y === year ? "selected " : "") +
                  (years.includes(y) ? "has " : "") +
                  ([lo, 1999, 2004, 2010, 2015, 2020, hi].includes(y)
                    ? "major"
                    : "")
                }
              >
                <b>{y}</b>
              </span>
            );
          })}
          <input
            type="range"
            aria-label="Travel by year"
            min={lo}
            max={hi}
            value={year}
            onChange={(e) => set(+e.target.value)}
          />
        </div>
        <div className="steps">
          <button
            className="round"
            aria-label="Previous documented year"
            onClick={() => step(-1)}
          >
            <ChevronLeft />
          </button>
          <button
            className="round"
            aria-label="Next documented year"
            onClick={() => step(1)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  );
}
function Stories({ all, open, show }) {
  const [n, set] = state(0);
  const [a, z, t, title, copy, id, bg] = chapters[n];
  const b = get(id);
  return (
    <>
      <section id="eras" className="wrap">
        <div className="row">
          <h2>
            Explore the <i>eras.</i>
          </h2>
          <button className="pill outline" onClick={() => show("archive")}>
            <Layers size={18} />
            All {all.length} billboards
          </button>
        </div>
        <div className="story">
          <div className="chapters">
            {chapters.map(([start, end, label], i) => (
              <button
                key={start}
                onClick={() => set(i)}
                className={n === i ? "chosen" : ""}
              >
                <small>
                  {start}–{end}
                </small>
                {label}
                <ChevronRight size={18} />
              </button>
            ))}
          </div>
          <div className="panel" style={{ background: bg }} key={n}>
            <button onClick={() => open(b)}>
              <Photo key={id} b={b} />
            </button>
            <div>
              <h3>{title}</h3>
              <p>{copy}</p>
              <button
                className="pill navy"
                onClick={() => show("archive", { from: a, to: z })}
              >
                Browse {a}–{z}
              </button>
            </div>
          </div>
        </div>
      </section>
      <IndexTeaser all={all} show={show} />
      <section className="wrap highlights">
        <h2>
          From the <i>archive.</i>
        </h2>
        <div className="grid">
          {["2004-google", "2016-twilio", "2024-artisan", "2026-aikido"].map(
            (id) => (
              <Card b={get(id)} key={id} open={open} />
            ),
          )}
        </div>
      </section>
      <section className="band">
        <Gamepad2 size={52} />
        <h2>Can you guess the year?</h2>
        <button className="pill navy" onClick={() => show("play")}>
          Play five rounds
        </button>
      </section>
    </>
  );
}
function Archive({ all, open, filter, random }) {
  const [year, y] = state(String(filter.year || "")),
    [era, e] = state(filter.era || ""),
    [period, p] = state(filter.from ? filter : null),
    [q, search] = state(""),
    [limit, more] = state(24),
    [sort, s] = state("new");
  const found = (
    year
      ? filter.exact
        ? all.filter((b) => b.year === +year)
        : byYear(all, +year)
      : all
  )
    .filter(
      (b) =>
        (!period || (b.year >= period.from && b.year <= period.to)) &&
        (!era || b.era === era) &&
        [b.name, b.copy, b.location, b.product, b.tags, b.year]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase().trim()),
    )
    .sort((a, b) =>
      sort === "az"
        ? a.name.localeCompare(b.name)
        : sort === "new"
          ? b.year - a.year
          : a.year - b.year,
    );
  return (
    <>
      <div className="row">
        <h2>
          The <i>archive.</i>
        </h2>
        <button className="pill outline" onClick={random}>
          <Shuffle size={18} />
          Surprise me
        </button>
      </div>
      <div className="filters">
        <label className="search">
          <Search size={20} />
          <input
            placeholder="Search companies, slogans or places"
            aria-label="Search archive"
            value={q}
            onChange={(ev) => search(ev.target.value)}
          />
        </label>
        <Select
          title="Year"
          value={year}
          set={(v) => {
            y(v);
            p(null);
          }}
          items={[
            ["", "All years"],
            ...order(all)
              .reverse()
              .map((v) => [v, v]),
          ]}
        />
        <Select
          title="Category"
          value={era}
          set={e}
          items={[["", "All categories"], ...eras.map((v) => [v, name(v)])]}
        />
        <Select
          title="Order"
          value={sort}
          set={s}
          items={[
            ["new", "Newest first"],
            ["old", "Oldest first"],
            ["az", "Company A–Z"],
          ]}
        />
      </div>
      <div className="count">
        {found.length} billboard{found.length === 1 ? "" : "s"}{" "}
        {period && " · " + period.from + "–" + period.to}{" "}
        {(year || era || q || period) && (
          <button
            onClick={() => {
              p(null);
              y("");
              e("");
              search("");
            }}
          >
            Clear filters ×
          </button>
        )}
      </div>
      <div className="grid">
        {found.slice(0, limit).map((b) => (
          <Card key={b.id} b={b} open={open} />
        ))}
      </div>
      {found.length > limit && (
        <button className="pill navy center" onClick={() => more(limit + 24)}>
          Show more
        </button>
      )}
    </>
  );
}
function Detail({ b, close, open, all, random }) {
  const dialog = ref(null),
    [copied, set] = state(false);
  effect(() => {
    dialog.current.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-label={b.name}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <article>
        <button className="round close" aria-label="Close" onClick={close}>
          <X />
        </button>
        <Photo b={b} key={b.id} full />
        <div className="details">
          <div className="eyebrow">
            {label(b)} · {name(b.era)}
          </div>
          <h3>{b.name}</h3>
          <p>{corrected(b) === b.copy ? boardCopy(b) : corrected(b)}</p>
          <small>
            <MapPin size={15} /> {b.location}
          </small>
          <small>
            {b.observed ? "Seen " + b.observed : b.note}
            {b.confidence ? " · " + b.confidence + " confidence" : ""}
          </small>
          {b === yahoo ? (
            <small>
              Cover art is an AI interpretation. Original photo by{" "}
              <a
                href="https://commons.wikimedia.org/wiki/File:Yahoo!_Vacancy.jpg"
                target="_blank"
                rel="noreferrer"
              >
                Daniel Spisak
              </a>
              , 2008 ·{" "}
              <a
                href="https://creativecommons.org/licenses/by-sa/2.0/"
                target="_blank"
                rel="noreferrer"
              >
                CC BY-SA 2.0
              </a>
              .
            </small>
          ) : b.photo ? (
            <small>
              Photo ·{" "}
              <a href={b.photo} target="_blank" rel="noreferrer">
                {b.credit || "Original image"}
              </a>
            </small>
          ) : null}
          <div className="actions">
            <a
              href={b.sources}
              target="_blank"
              rel="noreferrer"
              className="pill navy"
            >
              View source
            </a>
            <button
              className="pill outline"
              onClick={async () => {
                const link = location.origin + "/#board/" + b.id;
                try {
                  await navigator.clipboard.writeText(link);
                  set(true);
                } catch {
                  prompt("Copy this link", link);
                }
              }}
            >
              {copied ? <Check size={17} /> : <Share2 size={17} />}
              {copied ? "Copied" : "Copy link"}
            </button>
            <button className="round" onClick={random} aria-label="Surprise me">
              <Shuffle size={18} />
            </button>
          </div>
        </div>
      </article>
    </dialog>
  );
}
function Compare({ all, open }) {
  const [pair, set] = state(["2011-yahoo", "2024-artisan"]);
  return (
    <>
      <div className="row">
        <h2>
          Then & <i>now.</i>
        </h2>
        <button
          className="pill outline"
          onClick={() =>
            set([
              choose(all.filter((x) => x.year < 2020)).id,
              choose(all.filter((x) => x.year >= 2020)).id,
            ])
          }
        >
          <Shuffle size={18} />
          New pair
        </button>
      </div>
      <div className="pair">
        {pair.map((id, i) => {
          const b = all.find((x) => x.id === id);
          return (
            <div key={i}>
              <Select
                title={i ? "Second billboard" : "First billboard"}
                value={id}
                set={(v) => set(pair.map((x, j) => (i === j ? v : x)))}
                items={[...all]
                  .sort((a, b) => a.year - b.year)
                  .map((x) => [
                    x.id,
                    label(x) + " · " + x.name + " — " + x.copy.slice(0, 36),
                  ])}
              />
              <button onClick={() => open(b)}>
                <Photo key={id} b={b} full />
              </button>
              <div className="eyebrow">
                {label(b)} · {name(b.era)}
              </div>
              <h3>{b.name}</h3>
              <p>{boardCopy(b)}</p>
            </div>
          );
        })}
      </div>
    </>
  );
}
function Data({ all, show }) {
  const [mode, change] = state("year"),
    [era, set] = state("");
  const rows =
    mode === "year"
      ? order(all).map((y) => [
          y,
          all.filter((b) => b.year === y && (!era || b.era === era)).length,
        ])
      : eras
          .map((e) => [e, all.filter((b) => b.era === e).length])
          .sort((a, b) => b[1] - a[1]);
  const max = Math.max(...rows.map((r) => r[1]), 1);
  return (
    <>
      <h2>
        By the <i>numbers.</i>
      </h2>
      <p className="lede">
        {all.filter((x) => ["Agents", "Generative AI"].includes(x.era)).length}{" "}
        of {all.length} entries feature AI agents or generative AI. With{" "}
        {all.filter((b) => b.year === 2026).length} records from 2026 alone,
        this collection tells us as much about when people took photos as what
        companies advertised.
      </p>
      <div className="filters">
        <Select
          title="Group records"
          value={mode}
          set={change}
          items={[
            ["year", "By year"],
            ["era", "By category"],
          ]}
        />
        {mode === "year" && (
          <Select
            title="Category"
            value={era}
            set={set}
            items={[["", "All categories"], ...eras.map((e) => [e, name(e)])]}
          />
        )}
      </div>
      <p>
        Choose a bar to open the matching records. Each billboard counts once,
        in its filing year.
      </p>
      <div className="bars">
        {rows.map(([v, n], i) => (
          <button
            key={v}
            disabled={!n}
            onClick={() =>
              show(
                "archive",
                mode === "year" ? { year: v, era, exact: true } : { era: v },
              )
            }
          >
            <span>{name(v)}</span>
            <div>
              <div
                style={{
                  width: (n / max) * 100 + "%",
                  background:
                    mode === "year" ? "#fc5137" : colors[eras.indexOf(v)],
                }}
              />
            </div>
            <b>{n}</b>
          </button>
        ))}
      </div>
    </>
  );
}
function Game({ all, open }) {
  const [deck, set] = state([]),
    [n, next] = state(0),
    [guess, pick] = state(null),
    [score, points] = state(0);
  function play() {
    const pool = all.filter(
      (b) =>
        b !== yahoo &&
        !b.copy.startsWith("(") &&
        !b.copy.includes(b.year) &&
        b.confidence !== "Low" &&
        !b.note?.includes("approx."),
    );
    const years = order(pool);
    let available = [...years];
    set(
      Array.from({ length: 5 }, () => {
        const y = choose(available);
        available = available.filter((x) => x !== y);
        const b = choose(pool.filter((x) => x.year === y));
        const options = new Set([y]);
        while (options.size < 4) options.add(choose(years));
        return { b, options: [...options].sort((a, b) => a - b) };
      }),
    );
    points(0);
    next(0);
    pick(null);
  }
  effect(play, []);
  if (!deck.length) return null;
  if (n === 5)
    return (
      <div className="game">
        <div className="eyebrow">Final score</div>
        <h2>{score} / 5</h2>
        <h3>
          {score >= 4 ? "You know this road." : "Another drive down 101?"}
        </h3>
        <button className="pill navy center" onClick={play}>
          Play again
        </button>
        {deck.map(({ b }) => (
          <button className="recap" key={b.id} onClick={() => open(b)}>
            {b.name}
            <b>{b.year}</b>
          </button>
        ))}
      </div>
    );
  const { b, options } = deck[n];
  return (
    <div className="game">
      <div className="eyebrow">
        Round {n + 1} of 5 · Score {score}
      </div>
      <h2>
        Guess the <i>year.</i>
      </h2>
      <p>When was this billboard recorded in the archive?</p>
      <div className="quiz" style={{ background: colors[eras.indexOf(b.era)] }}>
        {b.copy}
        <small>{b.name}</small>
      </div>
      <div className="answers">
        {options.map((y) => (
          <button
            key={y}
            className={
              "pill outline " +
              (guess
                ? y === b.year
                  ? "right"
                  : y === guess
                    ? "wrong"
                    : ""
                : "")
            }
            disabled={!!guess}
            onClick={() => {
              pick(y);
              if (y === b.year) points(score + 1);
            }}
          >
            {y}
          </button>
        ))}
      </div>
      {guess && (
        <div aria-live="polite">
          <p>
            {guess === b.year ? "Exactly right!" : "It was " + b.year + "."}{" "}
            {b.observed ? "Seen " + b.observed : b.note}
          </p>
          <button
            className="pill navy"
            onClick={() => {
              next(n + 1);
              pick(null);
            }}
          >
            {n === 4 ? "See results" : "Next round"}
          </button>
        </div>
      )}
    </div>
  );
}
let leaflet;
function MapPage({ all, open }) {
  const holder = ref(null),
    [selected, set] = state(null),
    [error, err] = state(false),
    [area, filter] = state("");
  const list = all.filter((b) => b.geo && b.location.includes(area));
  const visible = selected || list;
  effect(() => {
    let m,
      off = false;
    if (!leaflet)
      leaflet = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "/leaflet/leaflet.js";
        script.onload = () => resolve(window.L);
        script.onerror = reject;
        document.head.appendChild(script);
      });
    leaflet
      .then((L) => {
        if (off) return;
        m = L.map(holder.current, { scrollWheelZoom: false, maxZoom: 18 });
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
        })
          .on("tileerror", () => err(true))
          .addTo(m);
        const layer = L.layerGroup().addTo(m);
        function cluster() {
          layer.clearLayers();
          let groups = [];
          list.forEach((b) => {
            const p = m.latLngToLayerPoint(b.geo);
            const g = groups.find((x) => x.p.distanceTo(p) < 36);
            if (g) g.items.push(b);
            else groups.push({ p, items: [b] });
          });
          groups.forEach(({ items }) => {
            let b = items[0];
            const marker = L.marker(b.geo, {
              title: items.length > 1 ? items.length + " sightings" : b.name,
              icon: L.divIcon({
                className: "pin",
                iconSize: [32, 32],
                html: "<b>" + items.length + "</b>",
              }),
            }).addTo(layer);
            marker.on("click", () => {
              set(items);
              m.setView(b.geo, Math.min(18, m.getZoom() + 2));
            });
          });
        }
        m.fitBounds(
          list.map((b) => b.geo),
          { padding: [30, 35], maxZoom: 16 },
        );
        m.on("zoomend", cluster);
        cluster();
      })
      .catch(() => err(true));
    return () => {
      off = true;
      m?.remove();
    };
  }, [area, all.length]);
  return (
    <>
      <h2>
        Along the <i>route.</i>
      </h2>
      <p className="lede">
        Explore {list.length} sightings with coordinates. Select a pin to see
        the billboards around it.
      </p>
      <div className="filters">
        {["", "US-101", "I-80"].map((v) => (
          <button
            key={v}
            className={"pill " + (area === v ? "navy" : "outline")}
            onClick={() => {
              set(null);
              filter(v);
            }}
          >
            {v || "All roads"}
          </button>
        ))}
        {selected && <button onClick={() => set(null)}>Clear pin ×</button>}
      </div>
      <div className="mapgrid">
        <div className="map" ref={holder} />
        <div className="sights">
          {error && (
            <p>Some map tiles are unavailable. Open a location below.</p>
          )}
          {visible.map((b) => (
            <div key={b.id}>
              <button onClick={() => open(b)}>
                <b>{b.name}</b>
                <small>{b.location.split(" (GPS")[0]}</small>
              </button>
              <a
                href={
                  "https://www.openstreetmap.org/?mlat=" +
                  b.geo[0] +
                  "&mlon=" +
                  b.geo[1] +
                  "#map=17/" +
                  b.geo.join("/")
                }
                target="_blank"
                rel="noreferrer"
                aria-label={"Map location of " + b.name}
              >
                <LocateFixed size={20} />
              </a>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
function Submit({ session, refresh, show, review }) {
  const [done, set] = state(""),
    [editing, edit] = state(null),
    [busy, wait] = state(false),
    [error, err] = state(""),
    [view, tab] = state("pending");
  async function send(input) {
    wait(true);
    err("");
    try {
      const res = await fetch("/api/collection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok)
        throw Error(data.error || "Unable to save. Please try again.");
      await refresh();
      if (review) edit(null);
      else
        set(
          session.owner
            ? "Your billboard is live."
            : "Thanks! Your sighting is waiting for review.",
        );
    } catch (e) {
      err(e.message);
    } finally {
      wait(false);
    }
  }
  const list = session?.rows?.filter((x) => x.status === view) || [];
  if (!session) return <p>Loading…</p>;
  if (session.error)
    return (
      <p>
        Couldn’t reach the submission service.{" "}
        <button onClick={refresh}>Try again</button>
      </p>
    );
  if (review && session.owner && !editing)
    return (
      <>
        <h2>Review submissions</h2>
        <div className="actions">
          {["pending", "live", "declined"].map((v) => (
            <button
              key={v}
              className={"pill " + (view === v ? "navy" : "outline")}
              onClick={() => tab(v)}
            >
              {v}
            </button>
          ))}
        </div>
        {!list.length && <p>No {view} submissions.</p>}
        {error && <p>{error}</p>}
        {list.map((b) => (
          <div className="review" key={b.id}>
            <h3>
              {b.name} · {b.year}
            </h3>
            <p>{b.copy}</p>
            <small>
              {b.location} · {b.credit}
            </small>
            <div className="actions">
              <a href={b.sources} rel="noreferrer" target="_blank">
                Source
              </a>
              {b.photo && (
                <a href={b.photo} rel="noreferrer" target="_blank">
                  Photo
                </a>
              )}
              <button className="pill navy" onClick={() => edit(b)}>
                Review & edit
              </button>
              {view !== "declined" && (
                <button
                  disabled={busy}
                  onClick={() => send({ id: b.id, status: "declined" })}
                >
                  {view === "live" ? "Withdraw" : "Decline"}
                </button>
              )}
            </div>
          </div>
        ))}
      </>
    );
  const b = editing || {};
  return (
    <div className="form">
      <h2>
        {review ? (
          "Curator review"
        ) : (
          <>
            Submit a <i>billboard.</i>
          </>
        )}
      </h2>
      {done ? (
        <>
          <p role="status">{done}</p>
          <button className="pill navy" onClick={() => show("archive")}>
            Visit archive
          </button>{" "}
          <button className="pill outline" onClick={() => set("")}>
            Add another
          </button>
        </>
      ) : (
        <>
          <p>
            {review
              ? "Only the archive owner can review and publish community contributions."
              : "Spotted a sign in the Bay Area? Share the words, a location and a public link. Your account details stay private."}
          </p>
          {!session.signed ? (
            <>
              <p>
                Sign in to send a sighting for review. Have the year, company
                and source ready. A photo link is optional.
              </p>
              <a
                target="_top"
                className="pill navy"
                href={
                  "/signin-with-chatgpt?return_to=" +
                  encodeURIComponent(review ? "/#review" : "/#submit")
                }
              >
                Sign in with ChatGPT
              </a>
            </>
          ) : review && !session.owner ? (
            <p>This page is for the archive owner.</p>
          ) : (
            <form
              onSubmit={(ev) => {
                ev.preventDefault();
                const board = Object.fromEntries(
                  new FormData(ev.currentTarget),
                );
                if (
                  board.observed &&
                  !board.observed.startsWith(board.year + "-")
                ) {
                  err("The sighting date must match the year spotted.");
                  return;
                }
                if (board.lat && board.lng)
                  board.geo = [Number(board.lat), Number(board.lng)];
                else if (board.lat || board.lng) {
                  err("Enter both coordinates or leave both blank.");
                  return;
                }
                send({
                  board,
                  ...(editing ? { id: editing.id, status: "live" } : {}),
                });
              }}
            >
              {[
                ["name", "Company", 100],
                ["year", "Year spotted", 4],
                ["copy", "Billboard wording or description", 600],
                ["location", "Location or nearest exit", 180],
                ["sources", "Public source URL", 1600],
                ["photo", "Direct photo URL (optional)", 1600],
                ["credit", "Photo credit (required with photo)", 120],
              ].map(([k, t, n], i) => (
                <label key={k} className={i > 1 ? "span" : ""}>
                  {t}
                  <input
                    name={k}
                    type={
                      i === 1 ? "number" : i === 4 || i === 5 ? "url" : "text"
                    }
                    min={1900}
                    max={new Date().getFullYear()}
                    maxLength={n}
                    placeholder={i === 4 || i === 5 ? "https://…" : ""}
                    defaultValue={b[k]}
                    required={i < 5}
                  />
                </label>
              ))}
              <label className="span">
                Date spotted (optional, used for the quarterly Index)
                <input
                  name="observed"
                  type="date"
                  max={new Date().toISOString().slice(0, 10)}
                  defaultValue={b.observed || ""}
                />
              </label>
              <label className="span">
                Category
                <select
                  name="era"
                  defaultValue={b.era || "Non-tech / consumer"}
                >
                  {eras.map((e) => (
                    <option key={e} value={e}>
                      {name(e)}
                    </option>
                  ))}
                </select>
              </label>
              {["lat", "lng"].map((k, i) => (
                <label key={k}>
                  {i ? "Longitude" : "Latitude"} (optional)
                  <input
                    name={k}
                    defaultValue={b.geo?.[i]}
                    type="number"
                    step="any"
                  />
                </label>
              ))}
              <label className="span consent">
                <input type="checkbox" required /> I’ve checked the source and
                have permission to share any linked photo.
              </label>
              {error && (
                <p className="span" role="alert">
                  {error}
                </p>
              )}
              <div className="actions span">
                <button disabled={busy} className="pill red">
                  {busy
                    ? "Saving…"
                    : session.owner
                      ? "Publish billboard"
                      : "Send for review"}
                </button>
                {editing && (
                  <button type="button" onClick={() => edit(null)}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}
export default function Home() {
  const [session, set] = state(null),
    [page, change] = state("home"),
    [menu, setMenu] = state(false),
    [filter, filterBy] = state({}),
    [id, focus] = state("");
  const all = [
    ...(session?.rows || []).filter((x) => x.status === "live"),
    ...seed,
  ].sort((a, b) => b.year - a.year);
  const b = all.find((x) => x.id === id);
  async function refresh() {
    try {
      let res = await fetch("/api/collection", { cache: "no-store" });
      if (!res.ok) throw Error();
      set(await res.json());
    } catch {
      set({ error: true });
    }
  }
  function route() {
    const [key, query] = location.hash.slice(1).split("?");
    if (key.startsWith("board/")) {
      focus(key.slice(6));
      return;
    }
    focus("");
    setMenu(false);
    change(
      [
        "home",
        "archive",
        "compare",
        "map",
        "index",
        "data",
        "play",
        "submit",
        "review",
      ].includes(key)
        ? key
        : "home",
    );
    filterBy(Object.fromEntries(new URLSearchParams(query)));
    if (key !== "index" || !document.querySelector(".ixWrap"))
      window.scrollTo(0, 0);
  }
  effect(() => {
    refresh();
    route();
    window.addEventListener("popstate", route);
    return () => window.removeEventListener("popstate", route);
  }, []);
  function show(k, f) {
    history.pushState(
      null,
      "",
      "#" + k + (f ? "?" + new URLSearchParams(f) : ""),
    );
    route();
  }
  function open(x) {
    history[id ? "replaceState" : "pushState"](
      { detail: true },
      "",
      "#board/" + x.id,
    );
    focus(x.id);
  }
  function close() {
    if (history.state?.detail) {
      history.back();
    } else show("archive");
  }
  function random() {
    open(
      choose(all.filter((x) => x !== b && !x.copy.includes("not recorded"))),
    );
  }
  const props = { show, all, open, filter, random, session, refresh };
  return (
    <>
      <Header {...{ page, show, menu, setMenu }} />
      <main>
        {page === "home" ? (
          <>
            <Hero {...props} />
            <Stories {...props} />
          </>
        ) : (
          <section
            className={"wrap sub " + (page === "index" ? "ixWrap" : "")}
            key={page + JSON.stringify(filter)}
          >
            {page === "archive" ? (
              <Archive {...props} />
            ) : page === "map" ? (
              <MapPage {...props} />
            ) : page === "compare" ? (
              <Compare {...props} />
            ) : page === "index" ? (
              <BillboardIndex {...props} Photo={Photo} />
            ) : page === "data" ? (
              <Data {...props} />
            ) : page === "play" ? (
              <Game {...props} />
            ) : (
              <Submit {...props} review={page === "review"} />
            )}
          </section>
        )}
      </main>
      <footer>
        <button className="brand" onClick={() => show("home")}>
          <img src="/favicon.svg" alt="" />
          Signs of the Times
        </button>
        <div>
          <button onClick={() => show("submit")}>Submit a billboard</button>
          <button onClick={() => show("data")}>Archive data</button>
          <button onClick={() => show("review")}>Review submissions</button>
          <a
            href="https://github.com/aishdevan/signs-of-the-times"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          <a href="https://101ads.org/" target="_blank" rel="noreferrer">
            101 Ads · Dan Berte
          </a>
        </div>
        <small>
          Independent Bay Area archive. Cover illustration created with AI.
          Select a billboard for sources and photo credits.
        </small>
      </footer>
      {b && <Detail key={id} {...{ b, close, all, open, random }} />}
    </>
  );
}

"use client";
import { useState } from "react";
import {
  ChartNoAxesColumn,
  Download,
  Link2,
  Check,
  ChevronDown,
  Layers,
  FileDown,
  Search,
  Sparkles,
  Users,
  ScanText,
  BriefcaseBusiness,
  AudioLines,
  Trophy,
} from "lucide-react";
import {
  calculate,
  periods,
  fmtPeriod,
  metrics,
  scopes,
  glossary,
  topics,
  finding,
  firstDate,
  corrected,
} from "../lib/billboard-index.mjs";
const icons = [
  Sparkles,
  Users,
  ScanText,
  BriefcaseBusiness,
  AudioLines,
  Trophy,
];
const theme = (m) => ({ "--tone": m.color, "--paper": m.paper });
function download(blob, name) {
  const href = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = href;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 10000);
}
function csv(r) {
  const quote = (v) =>
    '"' +
    String(v ?? "")
      .replace(/^[\s]*[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  const reasons = new Map(r.matches.map((x) => [x.b.id, x.reason]));
  const omitted = new Set(r.missing.map((b) => b.id));
  let rows = [
    [
      "measure",
      "period",
      "sample",
      "topic",
      "matches_per_leader_or_measure",
      "eligible",
      "id",
      "year",
      "first_date",
      "advertiser",
      "result",
      "reason",
      "archive_copy",
      "checked_copy",
      "source",
    ],
    ...r.selected.map((b) => [
      r.metric,
      r.period,
      r.scope,
      r.metric === "hype" ? r.topic : "",
      r.n,
      r.total,
      b.id,
      b.year,
      firstDate(b),
      b.name,
      omitted.has(b.id) ? "Excluded" : reasons.has(b.id) ? "Match" : "Other",
      reasons.get(b.id),
      b.copy,
      corrected(b),
      b.sources,
    ]),
  ];
  download(
    new Blob(
      ["\uFEFF", rows.map((row) => row.map(quote).join(",")).join("\r\n")],
      { type: "text/csv;charset=utf-8" },
    ),
    "billboard-index-" + r.metric + "-" + r.period + ".csv",
  );
}
async function graphic(r, m) {
  await document.fonts.ready;
  const c = document.createElement("canvas");
  c.width = 1600;
  c.height = 900;
  const g = c.getContext("2d"),
    ink = "#111b2b";
  const text = (v, x, y, size, weight = 600, color = ink, limit = 1440) => {
    g.fillStyle = color;
    g.font = weight + " " + size + "px Inter, sans-serif";
    g.fillText(v, x, y, limit);
  };
  g.fillStyle = m.paper;
  g.fillRect(0, 0, 1600, 900);
  text("SIGNS OF THE TIMES     /     THE BILLBOARD INDEX", 76, 90, 29, 700);
  text(fmtPeriod(r.period) + "   ·   " + scopes[r.scope], 76, 176, 39, 520);
  text(m.label, 76, 290, 70, 680, ink, 700);
  text(r.value, 62, 535, 202, 680, m.color, 675);
  const dots = r.total,
    cols = Math.ceil(Math.sqrt(dots * 1.75)),
    rows = Math.ceil(dots / cols),
    size = Math.min(86, 695 / cols, 371 / rows);
  for (let i = 0; i < dots; i++) {
    const x = 1148 - (cols * size) / 2 + (i % cols) * size,
      y = 370 - (rows * size) / 2 + Math.floor(i / cols) * size;
    g.fillStyle = i < r.n ? m.color : "#111b2b30";
    g.beginPath();
    g.arc(x + size / 2, y + size / 2, size * 0.38, 0, Math.PI * 2);
    g.fill();
  }
  text(finding(r), 76, 665, 46, 620);
  g.fillStyle = ink;
  g.fillRect(76, 727, 1448, 2);
  text(
    "Archive sample only  ·  " +
      r.selected.length +
      " records  ·  " +
      r.missing.length +
      " excluded" +
      (r.total < 10 ? "  ·  Small sample" : ""),
    76,
    787,
    30,
    550,
  );
  text(
    "Signs of the Times   /   " + location.host + "/#index",
    76,
    848,
    26,
    500,
  );
  c.toBlob((blob) => {
    if (blob)
      download(blob, "billboard-index-" + r.metric + "-" + r.period + ".png");
  }, "image/png");
}
function Field({ label, items, value, change }) {
  return (
    <label className="ixField">
      <span>{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {items.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
      <ChevronDown size={16} />
    </label>
  );
}
export function IndexTeaser({ all, show }) {
  const year = String(all[0].year),
    r = calculate(all, "ai", year);
  return (
    <section className="ixTeaser">
      <div>
        <div className="eyebrow">The Billboard Index · {year}</div>
        <h3>
          {r.total ? (
            <>
              <b>{r.value}</b> of recorded slogans mention AI, agents or AI
              tools.
            </>
          ) : (
            "What’s in the pitch?"
          )}
        </h3>
        <p>
          {r.total
            ? r.n + " of " + r.total + " eligible archive entries. "
            : ""}
          Explore six measures of what advertisers say on the road.
        </p>
      </div>
      <button className="pill navy" onClick={() => show("index")}>
        <ChartNoAxesColumn size={19} />
        Explore the Index
      </button>
    </section>
  );
}
function Matrix({ r, open }) {
  const [over, set] = useState(null);
  const [cursor, move] = useState(0);
  const matchSet = new Set(r.matches.map((x) => x.b.id));
  const single =
    r.leaders.length > 1 ? r.leaders[0].boards : r.matches.map((x) => x.b);
  const group = single.length === r.n ? single : [];
  const ids = new Set(group.map((b) => b.id));
  const boards = [...group, ...r.base.filter((b) => !ids.has(b.id))];
  const cols = Math.min(20, Math.max(5, Math.ceil(Math.sqrt(r.total * 2.4))));
  if (!r.total) return <div className="ixEmpty">No eligible entries</div>;
  return (
    <div className="ixViz">
      <div
        className="ixDots"
        style={{ "--cols": cols }}
        onMouseLeave={() => set(null)}
      >
        {boards.map((b, i) => (
          <button
            key={b.id}
            className={i < r.n ? "hit" : ""}
            onFocus={() => set(b)}
            onBlur={() => set(null)}
            onMouseEnter={() => set(b)}
            onClick={() => open(b)}
            aria-label={
              b.name + " · " + b.year + (matchSet.has(b.id) ? " · match" : "")
            }
            title={b.name + " · " + b.year}
            tabIndex={i === Math.min(cursor, boards.length - 1) ? 0 : -1}
            onKeyDown={(e) => {
              const skip = {
                ArrowRight: 1,
                ArrowLeft: -1,
                ArrowUp: -cols,
                ArrowDown: cols,
              }[e.key];
              if (!skip) return;
              e.preventDefault();
              let to = Math.min(boards.length - 1, Math.max(0, i + skip));
              move(to);
              e.currentTarget.parentElement.children[to].focus();
            }}
          >
            <span />
          </button>
        ))}
      </div>
      <small>
        {over
          ? over.name + " · " + over.year
          : r.leaders.length > 1
            ? "Colored dots show one tied leader, " + r.leaders[0].name + "."
            : "Each dot opens one eligible archive entry."}
      </small>
    </div>
  );
}
function Evidence({ r, open, Photo }) {
  const [mode, set] = useState(r.n ? "hits" : "base"),
    [term, search] = useState(""),
    [limit, more] = useState(8);
  const reasons = new Map(r.matches.map((x) => [x.b.id, x.reason]));
  const list = (
    mode === "hits"
      ? r.matches.map((x) => x.b)
      : mode === "base"
        ? r.base
        : r.missing
  ).filter((b) =>
    [b.name, b.location, corrected(b)]
      .join(" ")
      .toLowerCase()
      .includes(term.toLowerCase().trim()),
  );
  return (
    <section className="ixEvidence" id="evidence">
      <div className="ixRow">
        <h3>The billboards behind the numbers</h3>
        <button
          className="ixText"
          onClick={() => csv(r)}
          disabled={!r.selected.length}
        >
          <FileDown size={17} />
          Download CSV
        </button>
      </div>
      <div className="ixRow">
        <div className="ixSegment">
          {[
            [
              "hits",
              r.leaders.length > 1 ? "Leaders" : "Matches",
              r.matches.length,
            ],
            ["base", "Eligible", r.total],
            ["missing", "Excluded", r.missing.length],
          ].map(([key, t, count]) => (
            <button
              key={key}
              aria-pressed={mode === key}
              onClick={() => {
                set(key);
                more(8);
                search("");
              }}
            >
              {t} · {count}
            </button>
          ))}
        </div>
        <label className="search">
          <Search size={17} />
          <input
            aria-label="Search these records"
            placeholder="Search these records"
            value={term}
            onChange={(e) => {
              search(e.target.value);
              more(8);
            }}
          />
        </label>
      </div>
      {mode === "missing" && (
        <p>
          {r.metric === "attention"
            ? "These advertisers were unidentified."
            : r.metric === "hype"
              ? "These records have no category."
              : "These entries contain descriptions, obscured text or missing wording."}
        </p>
      )}
      <div className="ixRecords">
        {list.slice(0, limit).map((b) => (
          <button key={b.id} onClick={() => open(b)}>
            <Photo b={b} />
            <div>
              <small>
                {b.year} · {b.name}
              </small>
              <strong>{corrected(b)}</strong>
              <small className="ixReason">
                {reasons.get(b.id) ||
                  (mode === "missing"
                    ? "Excluded"
                    : r.metric === "attention"
                      ? "Other advertiser"
                      : "No match")}
              </small>
            </div>
          </button>
        ))}
      </div>
      {!list.length && (
        <p>
          {term
            ? "No matching records in this selection."
            : "No records in this group."}
        </p>
      )}
      {list.length > limit && (
        <button
          className="pill outline center"
          onClick={() => more(limit + 12)}
        >
          Show more
        </button>
      )}
    </section>
  );
}
function Leaderboard({ r, open }) {
  const [focus, set] = useState(0);
  const group = r.ranking[focus];
  if (!group) return null;
  return (
    <div className="ixLeaders">
      <h3>Most recorded advertisers</h3>
      <p>Choose an advertiser to see its entries.</p>
      <div className="ixRanks">
        {r.ranking.slice(0, 10).map(({ name, boards }, i) => (
          <button key={name} aria-pressed={i === focus} onClick={() => set(i)}>
            <span>{name}</span>
            <b>{boards.length}</b>
          </button>
        ))}
      </div>
      <div className="ixList">
        {group.boards.map((b) => (
          <button key={b.id} onClick={() => open(b)}>
            {b.name} · {corrected(b)}
          </button>
        ))}
      </div>
    </div>
  );
}
function Trend({ all, options, current, go }) {
  const quarterly = current.period.includes("-Q");
  const periodsToShow = options.filter(
    (p) => p !== "all" && p.includes("-Q") === quarterly,
  );
  const [expanded, set] = useState(false);
  let series = periodsToShow.slice(0, expanded ? undefined : 6);
  if (!expanded && current.period !== "all" && !series.includes(current.period))
    series = [...series.slice(0, 5), current.period];
  return (
    <div className="ixTrend">
      <div className="ixRow">
        <h3>{quarterly ? "By quarter" : "By year"}</h3>
        {periodsToShow.length > 6 && (
          <button className="ixText" onClick={() => set(!expanded)}>
            {expanded
              ? "Show fewer"
              : "Show all " + (quarterly ? "quarters" : "years")}
          </button>
        )}
      </div>
      <p>
        Select a period to inspect it. Each bar shows the share of eligible
        records.
      </p>
      {series.map((p) => {
        const r = calculate(
          all,
          current.metric,
          p,
          current.scope,
          current.topic,
        );
        return (
          <button
            key={p}
            className="ixBar"
            aria-pressed={current.period === p}
            onClick={() => go({ period: p }, true)}
          >
            <span>{fmtPeriod(p)}</span>
            <div>
              <div style={{ width: r.total ? r.value : "0%" }} />
            </div>
            <b>{r.value}</b>
            <small>{r.total ? r.n + " / " + r.total : "No data"}</small>
          </button>
        );
      })}
    </div>
  );
}
export default function BillboardIndex({ all, filter, show, open, Photo }) {
  const options = periods(all);
  const m = metrics.find((t) => t.id === filter.measure) || metrics[0];
  const scope = Object.hasOwn(scopes, filter.scope) ? filter.scope : "bay";
  const period = options.includes(filter.period) ? filter.period : options[0];
  const topic = topics.includes(filter.topic) ? filter.topic : topics[0];
  const r = calculate(all, m.id, period, scope, topic);
  const query = { measure: m.id, period, scope, topic };

  const [copied, copy] = useState(false);
  const [base, compare] = useState(filter.against || "");
  const choices = options.filter(
    (p) =>
      p !== "all" && p !== period && p.includes("-Q") === period.includes("-Q"),
  );
  const prev = choices.includes(base)
    ? base
    : choices.find((p) => p < period) || choices[0];
  const url =
    "#index?" +
    new URLSearchParams({
      ...query,
      ...(period !== "all" && prev ? { against: prev } : {}),
    });
  const past = prev ? calculate(all, m.id, prev, scope, topic) : null;
  const diff =
    past?.total && r.total
      ? Number(((r.rate - past.rate) * 100).toFixed(1))
      : null;
  const go = (next, top = false) => {
    show("index", {
      ...query,
      ...(base && !next.period ? { against: base } : {}),
      ...next,
    });
    if (top) window.scrollTo(0, 0);
  };
  const evidence = () =>
    document.getElementById("evidence")?.scrollIntoView({ behavior: "smooth" });
  async function share() {
    const link = location.origin + location.pathname + url;
    try {
      await navigator.clipboard.writeText(link);
      copy(true);
      setTimeout(() => copy(false), 2000);
    } catch {
      prompt("Copy this view", link);
    }
  }
  return (
    <div className="ix" style={theme(m)}>
      <div className="ixRow ixHeading">
        <h2>
          The Billboard <i>Index.</i>
        </h2>
        <div className="ixTools">
          <button className="ixText" onClick={share}>
            {copied ? <Check size={17} /> : <Link2 size={17} />}
            {copied ? "Link copied" : "Copy link"}
          </button>
          <button
            className="pill navy"
            disabled={!r.total}
            onClick={() => graphic(r, m)}
          >
            <Download size={16} />
            Save graphic
          </button>
        </div>
      </div>
      <div className="ixRow ixControls">
        <p>
          Six ways to read the Bay Area’s billboards. Every result links back to
          the signs.
        </p>
        <div className="ixTools">
          <Field
            label="Period"
            value={period}
            items={options.map((p) => [p, fmtPeriod(p)])}
            change={(p) => go({ period: p })}
          />
          <Field
            label="Collection"
            value={scope}
            items={Object.entries(scopes)}
            change={(s) => go({ scope: s })}
          />
        </div>
      </div>
      <div className="ixTabs" role="group" aria-label="Billboard measures">
        {metrics.map((t, i) => {
          const Icon = icons[i],
            info = calculate(all, t.id, period, scope, topic);
          return (
            <button
              key={t.id}
              aria-pressed={t.id === m.id}
              style={theme(t)}
              onClick={() => go({ measure: t.id })}
            >
              <Icon size={19} strokeWidth={1.85} />
              <span>{t.label}</span>
              <b>{info.value}</b>
            </button>
          );
        })}
      </div>
      <section className="ixHero">
        <div className="ixReading" aria-live="polite">
          <div className="eyebrow">
            {m.label} · {fmtPeriod(period)}
          </div>
          {m.id === "hype" && (
            <Field
              label="Topic"
              items={topics.map((t) => [t, t])}
              value={topic}
              change={(t) => go({ topic: t })}
            />
          )}
          <strong>{r.value}</strong>
          <h3>{finding(r)}</h3>
          <button className="pill navy" onClick={evidence}>
            <Layers size={17} />
            Inspect the records
          </button>
        </div>
        <Matrix r={r} open={open} />
      </section>
      <div className="ixSample">
        <span>
          {r.selected.length} entries · {r.total} eligible · {r.missing.length}{" "}
          excluded{r.total > 0 && r.total < 10 ? " · Small sample" : ""}
        </span>
        <a
          href="#index"
          onClick={(e) => {
            e.preventDefault();
            const el = document.getElementById("method");
            el.open = true;
            el.scrollIntoView({ behavior: "smooth" });
          }}
        >
          How we count
        </a>
      </div>
      <p className="ixCaveat">
        These percentages describe the archive. Coverage varies by period and
        source, so differences can reflect what people photographed.{" "}
        {period.includes("-Q") &&
          "Only " +
            r.dated +
            " of " +
            r.annual +
            " entries in " +
            period.slice(0, 4) +
            " have exact dates. Each is filed in its first documented quarter."}
      </p>
      {m.id === "attention" && <Leaderboard r={r} open={open} />}
      <section className="ixAnalysis">
        <Trend {...{ all, options, current: r, go }} />
        {past && period !== "all" ? (
          <div className="ixCompare">
            <h3>Compare periods</h3>
            <Field
              label="Compare with"
              items={choices.map((p) => [p, fmtPeriod(p)])}
              value={prev}
              change={(v) => {
                compare(v);
                window.history.replaceState(
                  null,
                  "",
                  "#index?" + new URLSearchParams({ ...query, against: v }),
                );
              }}
            />
            {[r, past].map((v) => (
              <div key={v.period}>
                <span>{fmtPeriod(v.period)}</span>
                <b>{v.value}</b>
                <small>{v.total ? v.n + " of " + v.total : "No data"}</small>
              </div>
            ))}
            <p>
              {diff === null
                ? "Both periods need eligible entries."
                : diff === 0
                  ? "The two shares are equal to one decimal place."
                  : Math.abs(diff) +
                    " percentage points " +
                    (diff > 0 ? "higher" : "lower") +
                    " in " +
                    fmtPeriod(period) +
                    "."}{" "}
              {diff !== null &&
                Math.min(past.total, r.total) < 10 &&
                "At least one period has fewer than ten eligible records."}
            </p>
          </div>
        ) : (
          <div className="ixCompare">
            <h3>Inside the archive</h3>
            <p>{m.title}</p>
            <p>{m.rule}</p>
          </div>
        )}
      </section>
      <details id="method">
        <summary>
          How we count <ChevronDown size={19} />
        </summary>
        <p>
          <b>{m.label}.</b> {m.rule}
        </p>
        <p>
          Each published archive entry counts once in its filing year. Separate
          placements or variants can repeat. Annual results include approximate
          dates. Quarterly results require a dated sighting or photo and use the
          first dated sighting or photo. Empty samples show a dash.
        </p>
        <p>
          The Bay Area selection includes the whole archive. US-101 requires a
          named highway location. The 101 Ads selection uses only records
          credited to Dan Berte’s{" "}
          <a href="https://101ads.org/" target="_blank" rel="noreferrer">
            101 Ads
          </a>{" "}
          and includes nearby roads.
        </p>
        <p>
          For wording measures we exclude missing, obscured and description-only
          entries, strip parenthetical notes, and use case-insensitive term
          matching. We checked five AI transcription errors against the
          photographs. Rules can miss indirect references and misread ambiguous
          words. The CSV includes original wording, corrections and reasons.
        </p>
        {m.id === "jargon" && (
          <dl>
            {Object.entries(glossary).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}
        <button className="ixText" onClick={() => show("data")}>
          See archive counts by year and category
        </button>
      </details>
      <Evidence {...{ r, open, Photo }} />
      <div className="ixEditorial">
        <div>
          <div className="eyebrow">Field notes · 2024–2026</div>
          <h3>The hiring argument</h3>
          <p>
            Artisan said to stop hiring humans. Abby Connect answered with a
            plea to stop firing them. Then Juicebox urged companies to hire
            more. Only the first pitch counts toward Human Replacement.
          </p>
        </div>
        <div>
          {["2024-artisan", "2025-abby-connect", "2026-juicebox"].map((id) => {
            let b = all.find((x) => x.id === id);
            return (
              b && (
                <button key={id} onClick={() => open(b)}>
                  <small>
                    {b.year} · {b.name}
                  </small>
                  {b.copy
                    .split(/\. | \/ /)
                    .slice(0, b.id === "2025-abby-connect" ? 2 : 1)
                    .join(". ")}
                </button>
              )
            );
          })}
        </div>
      </div>
    </div>
  );
}

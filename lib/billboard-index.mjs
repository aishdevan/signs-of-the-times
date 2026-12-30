// The measurement unit is an archive row, not a distinct sign, advertiser or impression.
export const metrics = [
  {
    id: "ai",
    label: "AI Takeover",
    title: "How often does AI make the pitch?",
    color: "#e34123",
    paper: "#ffeadc",
    rule: "Counts AI, artificial intelligence, agent, agents, agentic, ChatGPT, Claude, LLM and generative AI in the recorded wording. Includes brand names and criticism. A company’s category alone never qualifies it.",
  },
  {
    id: "replacement",
    label: "Human Replacement",
    title: "Who’s selling a substitute for a hire?",
    color: "#7b48c7",
    paper: "#f1e9ff",
    rule: "Looks for direct pitches to stop hiring people, replace workers or hire AI employees. “Still hiring humans?” counts. Reassurances, job-loss warnings and “Hire more humans” do not. The measure captures the sales pitch, not jobs lost.",
  },
  {
    id: "jargon",
    label: "Jargon",
    title: "How much technical shorthand gets through?",
    color: "#1464c5",
    paper: "#e2efff",
    rule: "Measures the share of transcriptions with at least one term from the glossary below. Counts each entry once, even if it uses several terms. This measures word choice, not comprehension.",
  },
  {
    id: "talent",
    label: "Talent",
    title: "Who’s recruiting on the road?",
    color: "#007664",
    paper: "#dbf6eb",
    rule: "Counts direct appeals to job candidates, plus documented recruiting puzzles. Pitches for HR software, staffing services and AI employees do not count. Google’s 2004 puzzle is included based on Google’s account of the campaign.",
  },
  {
    id: "hype",
    label: "Hype Cycle",
    title: "Which ideas get a billboard?",
    color: "#b42768",
    paper: "#ffe5ed",
    rule: "Tracks each topic’s share of records by filing year or dated quarter. Uses the archive’s single category per entry, including automated tags. This captures the product category even when the slogan never names it.",
  },
  {
    id: "attention",
    label: "Attention Wars",
    title: "Who turns up most often?",
    color: "#a64d05",
    paper: "#fff1bd",
    rule: "The leading advertiser’s share of records with a known advertiser. Uses the listed name, including the first name on co-branded entries. Ties share a rank. Repeat sightings in one record still count once. This does not measure spend, reach or physical space.",
  },
];
export const topics = [
  "Agents",
  "Generative AI",
  "Cloud and SaaS",
  "Crypto and Web3",
  "Social and Mobile",
  "Sharing Economy",
  "Fintech",
  "Remote Work",
  "Pre-2010",
  "Non-tech / consumer",
];
export const glossary = {
  API: "Application programming interface",
  GPU: "Graphics processing unit",
  LLM: "Large language model",
  GRC: "Governance, risk and compliance",
  ERP: "Enterprise resource planning",
  HR: "Human resources",
  "SOC 2": "Service organization controls audit",
  SOC: "Security operations center",
  MDR: "Managed detection and response",
  SaaS: "Software as a service",
  SLAs: "Service level agreements",
  NFT: "Non-fungible token",
  CTO: "Chief technology officer",
  "A/B testing": "Comparing two variants",
  auth: "Authentication or authorization",
  diffs: "Changes between file versions",
  evals: "Tests of model behavior",
  inference: "Running a trained model on new input",
  infra: "Infrastructure",
  observability: "Monitoring how a system behaves inside",
  npm: "JavaScript package manager",
  runtime: "The environment in which software runs",
  serverless: "Computing with provider-managed servers",
  agentic: "Able to act toward a goal",
  "model routing": "Choosing a model for a request",
  "workflow engine": "Software that coordinates a sequence of tasks",
  deepfake: "Synthetic imitation of a person",
  "on-chain": "Recorded on a blockchain",
  dbt: "Data build tool",
};
const terms = Object.keys(glossary)
  .sort((a, b) => b.length - a.length)
  .map((k) => (k === "SLAs" ? "SLAs?" : k === "SOC 2" ? "SOC\\s*2" : k + "s?"));
const jargon = new RegExp("\\b(?:" + terms.join("|") + ")\\b", "gi");
const ai =
  /\b(?:artificial intelligence|generative AI|AI|agents?|agentic|ChatGPT|Claude|LLMs?)\b/gi;
const replace =
  /\b(?:stop hiring (?:humans|people|workers)|still hiring humans|(?:hire|meet) (?:an? |your )?(?:new )?AI (?:employee|worker|teammate)s?|AI employees?|replace (?:your |a |the )?(?:humans?|employees?|workers?|staff|team|reps?))\b/gi;
const recruiting =
  /\b(?:we(?:'re| are) hiring|is hiring|jobs? in|join (?:our|the) team|apply (?:now|today)|work (?:with|for) us|careers at)\b/gi;
export function corrected(b) {
  let s = b.copy || "";
  if (
    [
      "2026-clickhouse",
      "2026-fireworks-ai",
      "2026-nebius",
      "2026-okta-2",
    ].includes(b.id)
  )
    s = s.replace(/\bAl\b/g, "AI");
  if (b.id === "2026-servicenow-2") s = s.replace(/\bAli\b/, "AI");
  return s;
}
export function cleanCopy(b) {
  // Keep the transcription unchanged on the sign detail. Strip editorial descriptions only for matching.
  if (!b.copy || /^\s*\(/.test(b.copy) || /\(obscured\)/i.test(b.copy))
    return "";
  return corrected(b)
    .replace(/\s*[\[(].*$/, "")
    .replace(/[’‘]/g, "'")
    .trim();
}
export function firstDate(b) {
  const raw =
    b.observed ||
    b.note?.match(
      /^(?:Seen |Clear Channel photo dated )(\d{4}-\d{2}-\d{2})\b/,
    )?.[1];
  if (!raw || !raw.startsWith(b.year + "-") || !/^\d{4}-\d{2}-\d{2}$/.test(raw))
    return "";
  const d = new Date(raw + "T00:00:00Z");
  return isFinite(+d) && d.toISOString().slice(0, 10) === raw ? raw : "";
}
export const quarter = (b) =>
  firstDate(b) ? b.year + "-Q" + Math.ceil(+firstDate(b).slice(5, 7) / 3) : "";
export const fmtPeriod = (p) =>
  p === "all" ? "All years" : String(p).replace(/^(\d+)-(Q\d)$/, "$2 $1");
export function periods(all) {
  const years = [...new Set(all.map((b) => b.year))].sort((a, b) => b - a);
  const qs = years
    .filter((y) => all.some((b) => b.year === y && firstDate(b)))
    .flatMap((y) => [4, 3, 2, 1].map((q) => y + "-Q" + q));
  return [...years.map(String), "all", ...qs];
}
export const scopes = {
  bay: "Bay Area",
  route: "US-101 only",
  survey: "101 Ads only",
};
export function inScope(b, scope) {
  if (scope === "survey")
    return (
      b.credit === "101 Ads (Dan Berte)" && b.sources === "https://101ads.org/"
    );
  if (scope === "route")
    return /\b(?:US[- ]?|Highway |Hwy\.? )101\b/i.test(b.location);
  return true;
}
export const pct = (n, d) =>
  d ? ((100 * n) / d).toFixed(1).replace(/\.0$/, "") + "%" : "—";
export function calculate(
  all,
  metric,
  period,
  scope = "bay",
  topic = "Agents",
) {
  const isQuarter = period.includes("-Q");
  const whole = all.filter(
    (b) =>
      inScope(b, scope) &&
      (period === "all" || b.year === parseInt(period, 10)),
  );
  const dated = whole.filter(firstDate).length;
  const selected = isQuarter
    ? whole.filter((b) => quarter(b) === period)
    : whole;
  const rank = new Map(),
    base = [],
    matches = [],
    missing = [];
  for (const b of selected) {
    let reason = "",
      s = cleanCopy(b);
    if (metric === "attention") {
      if (!b.name || /^unknown\b/i.test(b.name)) {
        missing.push(b);
        continue;
      }
      const k = b.name.trim().toLowerCase();
      if (!rank.has(k)) rank.set(k, { name: b.name, boards: [] });
      rank.get(k).boards.push(b);
    } else if (metric === "hype") {
      if (!b.era) {
        missing.push(b);
        continue;
      }
      if (b.era === topic) reason = topic;
    } else {
      if (!s) {
        missing.push(b);
        continue;
      }
      if (metric === "talent" && b.id === "2004-google")
        reason = "Documented recruiting puzzle";
      else {
        if (metric === "replacement")
          s = s.replace(
            /\b(?:can'?t|cannot|won'?t|never|don'?t|not|no need to|doesn'?t|will not)\s+(?:ever\s+)?(?:replace|stop hiring)\b/gi,
            "",
          );
        if (metric === "talent")
          s = s.replace(/\b(?:not|never) hiring\b/gi, "");
        const words =
          s.match(
            { ai, replacement: replace, jargon, talent: recruiting }[metric],
          ) || [];
        reason = [...new Set(words.map((w) => w.toLowerCase()))].join(" · ");
      }
    }
    base.push(b);
    if (reason) matches.push({ b, reason });
  }
  const ranking = [...rank.values()].sort(
    (a, b) => b.boards.length - a.boards.length || a.name.localeCompare(b.name),
  );
  const leaders = ranking.filter(
    (group) => group.boards.length === ranking[0]?.boards.length,
  );
  // A tie includes every leader in the evidence list, but the rate is per leader.
  if (metric === "attention")
    for (const l of leaders)
      for (const b of l.boards) matches.push({ b, reason: l.name });
  const n =
    metric === "attention" ? leaders[0]?.boards.length || 0 : matches.length;
  return {
    metric,
    period,
    scope,
    topic,
    base,
    n,
    total: base.length,
    rate: base.length ? n / base.length : null,
    value: pct(n, base.length),
    matches,
    missing,
    selected,
    ranking,
    leaders,
    dated,
    annual: whole.length,
  };
}
export function finding(r) {
  if (!r.total)
    return r.selected.length
      ? "No eligible records for this measure."
      : "No sightings in this selection.";
  const prefix = r.n + " of " + r.total;
  const count = r.n === 1 ? "One of " + r.total : prefix;
  const text = {
    ai:
      count +
      " recorded slogans " +
      (r.n === 1 ? "mentions" : "mention") +
      " AI, agents or a named AI tool.",
    replacement:
      count +
      " recorded slogans " +
      (r.n === 1 ? "pitches" : "pitch") +
      " an alternative to hiring people.",
    jargon:
      count +
      " recorded slogans " +
      (r.n === 1 ? "uses" : "use") +
      " technical shorthand.",
    talent:
      count +
      " recorded slogans " +
      (r.n === 1 ? "invites" : "invite") +
      " people to apply for a job.",
    hype:
      count +
      " records " +
      (r.n === 1 ? "falls" : "fall") +
      " under “" +
      r.topic +
      "”.",
    attention:
      r.leaders.length > 1
        ? r.leaders.length +
          " advertisers tie with " +
          prefix +
          " entries each."
        : (r.leaders[0]?.name || "") +
          " leads with " +
          prefix +
          " identified entries.",
  };
  return text[r.metric];
}

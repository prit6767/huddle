"use client";
import { toolEvents } from "@/lib/tool-events";
import { z } from "zod";
const statsSchema = z.object({
  hosted:z.object({
    status:z.enum(["ready","daily","monthly","disabled"]),
    day:z.string(),reset:z.string().datetime(),limit:z.number(),remaining:z.number(),
    attempts:z.number(),attemptsToday:z.number(),cappedNetworks:z.number(),
    today:z.number(),total:z.number(),daily:z.number().positive(),monthly:z.number().positive(),reserve:z.number(),
  }).nullish().catch(null),
  chat:z.object({visitors:z.number(),sent:z.number(),answered:z.number(),daily:z.array(z.object({day:z.string(),users:z.number()}))}).optional(),
  funnel: z
    .object({
      visitors: z.number(),
      trackedVisitors: z.number().optional(),
      measurable: z.number().optional(), visible: z.number().optional(), active: z.number().optional(), started: z.number().optional(),
      sources: z.number(),
      reports: z.number(),
      returningVisitors: z.number(),
    })
    .optional(),
  feedback: z
    .object({
      counts: z.array(
        z.object({
          slug: z.string(),
          responses: z.number(),
          helpful: z.number(),
        }),
      ),
      recent: z.array(
        z.object({
          created_at: z.string(),
          slug: z.string(),
          helpful: z.number(),
          reason: z.string(),
        }),
      ),
    })
    .nullable()
    .optional(),
  ipVisitors: z
    .object({
      enabled: z.boolean(),
      total: z.number().int().nonnegative(),
      daily: z.array(
        z.object({
          day: z.iso.date(),
          visitors: z.number().int().nonnegative(),
        }),
      ),
      firstDay: z.iso.date().nullable(),
      definition: z.string(),
    })
    .optional(),
  contracts: z
    .object({
      users: z.number().int().nonnegative(),
      daily: z
        .array(
          z.object({
            day: z.iso.date(),
            users: z.number().int().nonnegative(),
          }),
        )
        .optional(),
      firstDay: z.iso.date().nullable().optional(),
      aiEnabled: z.boolean(),
      budget: z
        .object({
          reservedUsd: z.number().nonnegative(),
          requests: z.number().int().nonnegative(),
        })
        .nullable(),
      capUsd: z.number().nonnegative(),
    })
    .optional(),
  days: z.union([z.literal(7), z.literal(30), z.literal(90)]),
  since: z.iso.date(),
  updatedAt: z.iso.datetime(),
  rows: z.array(
    z.object({
      day: z.iso.date(),
      path: z.string(),
      channel: z.string(),
      country: z.string(),
      views: z.number().int().nonnegative(),
    }),
  ),
  toolUsers: z.object({
    allTime: z.number().int().nonnegative(),
    total: z.number().int().nonnegative(),
    firstDay: z.iso.date().nullable(),
    daily: z.array(
      z.object({ day: z.iso.date(), users: z.number().int().nonnegative() }),
    ),
  }),
  outcomes: z.array(
    z.object({
      event: z.enum(
        Object.keys(toolEvents) as [
          keyof typeof toolEvents,
          ...(keyof typeof toolEvents)[],
        ],
      ),
      users: z.number().int().nonnegative(),
    }),
  ),
  measurement: z.string(),
  trackingStarted: z.iso.date(),
  visitors: z.object({
    total: z.number().int().nonnegative(),
    daily: z.array(
      z.object({ day: z.iso.date(), visitors: z.number().int().nonnegative() }),
    ),
    trackingStarted: z.iso.date(),
    definition: z.string(),
  }),
});
type Stats = z.infer<typeof statsSchema>;
type Row = Stats["rows"][number];
function aggregate(rows: Row[], key: "path" | "channel" | "country") {
  const counts = new Map<string, number>();
  rows.forEach((r) => counts.set(r[key], (counts.get(r[key]) || 0) + r.views));
  return [...counts].sort((a, b) => b[1] - a[1]);
}
import {
  useState,
  useEffect,
  useCallback,
  useRef,
  useId,
  type ReactNode,
} from "react";
import {
  ArrowUpRight,
  RefreshCw,
  ShieldCheck,
  Download,
  LayoutDashboard,
  MessageSquare,
  Users,
  Compass,
  MousePointer2,
  Layers,
  BookOpen,
  Settings2,
  ChevronRight,
  CalendarDays,
  Globe,
  Search,
  ChartNoAxesCombined,
  Percent,
  Files,
  ArrowRight,
} from "lucide-react";

const pages = [
  ["Overview", LayoutDashboard],
  ["Chat", MessageSquare],
  ["Audience", Users],
  ["Acquisition", Compass],
  ["Engagement", MousePointer2],
  ["All tools", Layers],
  ["Content & SEO", BookOpen],
  ["System", Settings2],
] as const;
const ids = [
  "overview",
  "chat",
  "users",
  "acquisition",
  "engagement",
  "tools",
  "content",
  "system",
];
const number = (n?: number) => (n == null ? "—" : n.toLocaleString("en-US"));
const pct = (a: number, b: number) =>
  b
    ? ((100 * a) / b).toLocaleString("en-US", { maximumFractionDigits: 1 }) +
      "%"
    : "—";
const date = (day: string) =>
  new Date(day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
const colors = [
  "#ff714e",
  "#ffb685",
  "#ae9edd",
  "#8aa6cc",
  "#d7cfbe",
  "#908885",
];
type Items = [string, number][];
function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="dash-panel">
      <div className="dash-heading">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
function List({
  items,
  filter = false,
  label = "Search",
  limit = 8,
}: {
  items: Items;
  filter?: boolean;
  label?: string;
  limit?: number;
}) {
  const [q, setQ] = useState(""),
    [all, setAll] = useState(false);
  const rows = items.filter(([name]) =>
    name.toLowerCase().includes(q.trim().toLowerCase()),
  );
  const max = Math.max(1, ...items.map((i) => i[1]));
  return (
    <>
      {filter && (
        <label className="dash-search">
          <Search size={16} />
          <input
            type="search"
            placeholder={label}
            aria-label={label}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
      )}
      {!rows.length && (
        <p>
          {q ? "No matching results." : "No activity recorded in this period."}
        </p>
      )}
      {rows.slice(0, all ? undefined : limit).map(([name, count]) => (
        <div className="dash-row" key={name}>
          <div style={{ width: (100 * count) / max + "%" }} />
          <span>{name}</span>
          <strong>{number(count)}</strong>
        </div>
      ))}
      {rows.length > limit && (
        <button className="dash-more" onClick={() => setAll(!all)}>
          {all ? "Show fewer" : "Show all " + rows.length}
          <ChevronRight size={15} />
        </button>
      )}
    </>
  );
}
const series = [
  "Visitors",
  "Chat users",
  "Page loads",
  "Distinct IPs",
  "All tools",
];
function daily(d: Stats) {
  const loads = new Map<string, number>();
  d.rows.forEach((r) => loads.set(r.day, (loads.get(r.day) || 0) + r.views));
  return Array.from({ length: d.days }, (_, i) => {
    const day = new Date(Date.parse(d.since) + i * 86400000)
      .toISOString()
      .slice(0, 10);
    return {
      day,
      values: [
        day < d.visitors.trackingStarted
          ? undefined
          : (d.visitors.daily.find((r) => r.day === day)?.visitors ?? 0),
        !d.chat?.daily
          ? undefined
          : (d.chat.daily.find((r) => r.day === day)?.users ?? 0),
        day < d.trackingStarted ? undefined : (loads.get(day) ?? 0),
        !d.ipVisitors?.enabled || day < "2026-12-09"
          ? undefined
          : (d.ipVisitors.daily.find((r) => r.day === day)?.visitors ?? 0),
        day < "2026-12-13"
          ? undefined
          : (d.toolUsers.daily.find((r) => r.day === day)?.users ?? 0),
      ],
    };
  });
}
function Trend({ d, initial = 0 }: { d: Stats; initial?: number }) {
  const [mode, setMode] = useState(initial),
    [hover, setHover] = useState<number | null>(null);
  const id = useId();
  const fullPeriod = daily(d);
  const start = fullPeriod.findIndex((p) => p.values[mode] !== undefined);
  const points = fullPeriod.slice(Math.max(0, start));
  const values = points.map((p) => p.values[mode]);
  const max = Math.max(
    4,
    Math.ceil(Math.max(...values.map((n) => n ?? 0)) / 4) * 4,
  );
  const x = (i: number) =>
      points.length === 1 ? 50 : (i * 100) / (points.length - 1),
    y = (v: number) => 100 - (v / max) * 100;
  const first = values.findIndex((v) => v !== undefined),
    index = Math.min(hover ?? points.length - 1, points.length - 1);
  const path = values
    .map((v, i) =>
      v == null ? "" : (i === first ? "M" : "L") + x(i) + " " + y(v),
    )
    .join(" ");
  return (
    <Panel
      title="Daily activity"
      action={
        <select
          aria-label="Chart metric"
          value={mode}
          onChange={(e) => {
            setHover(null);
            setMode(+e.target.value);
          }}
        >
          {series.map((s, i) => (
            <option key={s} value={i}>
              {s}
            </option>
          ))}
        </select>
      }
    >
      <div className="dash-read">
        <span />
        {series[mode]}
        <strong>{number(values[index])}</strong> {date(points[index].day)} UTC
      </div>
      {start > 0 && (
        <p>Tracking began {date(points[0].day)}. Earlier days are excluded.</p>
      )}
      {first < 0 ? (
        <p>Measurement unavailable for this period.</p>
      ) : points.length === 1 ? (
        <p>One day of data available.</p>
      ) : (
        <div className="dash-plot">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ top: i * 25 + "%" }}>
              <span>
                {(max - (i * max) / 4).toLocaleString("en-US", {
                  notation: "compact",
                })}
              </span>
            </div>
          ))}
          <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
                <stop stopColor="#ff6036" stopOpacity=".32" />
                <stop offset="1" stopColor="#ff6036" stopOpacity=".015" />
              </linearGradient>
            </defs>
            <path
              d={path + " L100 100 L" + x(first) + " 100 Z"}
              fill={"url(#" + id + ")"}
            />
            <path
              d={path}
              fill="none"
              stroke="#ff714e"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
            />
          </svg>
          <i style={{ left: x(index) + "%" }}>
            {values[index] != null && (
              <b style={{ top: y(values[index]!) + "%" }} />
            )}
          </i>
          <input
            type="range"
            min={0}
            max={points.length - 1}
            value={index}
            aria-label={"Daily " + series[mode]}
            aria-valuetext={points[index].day + " " + number(values[index])}
            onChange={(e) => setHover(+e.target.value)}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setHover(
                Math.round(
                  Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) *
                    (points.length - 1),
                ),
              );
            }}
            onPointerLeave={() => setHover(null)}
          />
          <div className="dash-ticks">
            {(points.length < 5 ? [0, 4] : [0, 1, 2, 3, 4]).map((i) => (
              <span key={i}>
                {date(points[Math.round(((points.length - 1) * i) / 4)].day)}
              </span>
            ))}
          </div>
        </div>
      )}
      <details>
        <summary>Daily totals</summary>
        <div className="dash-table">
          {points
            .slice()
            .reverse()
            .map((p) => (
              <div key={p.day}>
                <span>{p.day}</span>
                <b>{number(p.values[mode])}</b>
              </div>
            ))}
        </div>
      </details>
    </Panel>
  );
}
function ClaudeUsage({ d }: { d: Stats }) {
  const h = d.hosted;
  if (!h) return <Panel title="Built-in Claude"><p>Usage unavailable. Refresh to check again.</p></Panel>;
  const label = {ready:"Capacity available",disabled:"Off",monthly:"Monthly limit reached",daily:"Daily limit reached"}[h.status];
  const money = (n:number) => "$" + (n / 1_000_000).toFixed(3);
  const reset = new Date(h.reset).toLocaleDateString("en-US",{month:"short",day:"numeric",timeZone:"UTC"});
  return (
    <Panel title="Built-in Claude" action={<strong className="dash-quota-state">{label}</strong>}>
      <div className="dash-quota">
        <div>
          <strong className="dash-value">{h.status==="disabled" ? "Off" : number(h.remaining)}</strong>
          <p>{h.status==="disabled" ? "Built-in chat is disabled or missing configuration." :
            h.remaining ? "Shared requests left today" : "Free chat paused until "+reset+" at 00:00 UTC"}</p>
        </div>
        {([["Today",h.today,h.daily],["This month",h.total,h.monthly]] as const).map(([name,used,cap])=>(
          <div key={name}>
            <b>{name} · {pct(used,cap)} reserved</b>
            <progress aria-label={name+" reserved"} value={used} max={cap}/>
            <p>{money(used)} of {money(cap)} · UTC</p>
          </div>
        ))}
      </div>
      <p><b>{number(h.attemptsToday)}</b> requests today · <b>{number(h.attempts)}</b> in the selected {d.days} days · <b>{number(h.cappedNetworks)}</b> networks at the {h.limit} request limit today</p>
      <details>
        <summary>How free chat limits work</summary>
        <p>Each attempt reserves {money(h.reserve)}, including failed requests and owner tests. These amounts are estimates. See provider invoices for actual charges. Personal keys use separate quotas.</p>
        <p>Network and daily limits reset at midnight UTC. The monthly limit resets on the first. Chat pauses when the next request would exceed either budget. Capacity reflects the last refresh and does not check provider health.</p>
      </details>
    </Panel>
  );
}

function Funnel({ d }: { d: Stats }) {
  const f = d.chat;
  const base=f?.visitors??0;
  return (
    <Panel title="Chat conversion" action={<Percent size={17} />}>
      {f ? (
        <>
          <strong className="dash-value">{pct(f.answered, base)}</strong>
          <p>
            {number(f.answered)} of {number(base)} visiting browsers
            received a chat reply.
          </p>
          {(
            [
              ["Visited Huddle", base],
              ["Sent a message", f.sent],
              ["Received a reply", f.answered],
            ] as Items
          ).map(([name, n], i) => (
            <div key={name} className="dash-stage">
              <div>
                <span>{name}</span>
                <b>{number(n)}</b>
              </div>
              <div>
                <i
                  style={{
                    width: (base ? (100 * n) / base : 0) + "%",
                    opacity: 0.5 + 0.25 * i,
                  }}
                />
              </div>
            </div>
          ))}
          <p>
            {f.sent
              ? number(f.sent - f.answered) +
                " sent a message without a recorded reply."
              : "No qualifying messages recorded in this period."}
          </p>
          <details>
            <summary>How conversion works</summary>
            <p>
              Counts distinct visiting browsers across built-in Claude and personal keys. Excludes owner browsers and unedited examples. Steps can span sessions. Missing events and date boundaries affect totals. Older chat events recorded submissions only on success.
            </p>
          </details>
        </>
      ) : (
        <p>Conversion unavailable.</p>
      )}
    </Panel>
  );
}
function Channels({ d }: { d: Stats }) {
  const rows = aggregate(d.rows, "channel"),
    total = rows.reduce((a, r) => a + r[1], 0);
  let start = 0;
  const stops = rows.map(([, n], i) => {
    const end = start + (100 * n) / total;
    const s = colors[i % colors.length] + " " + start + "% " + end + "%";
    start = end;
    return s;
  });
  return (
    <Panel title="Traffic sources" action={<Globe size={17} />}>
      <div className="dash-sources">
        <div
          className="dash-ring"
          style={{
            background: total
              ? "conic-gradient(" + stops.join(",") + ")"
              : "#383431",
          }}
        >
          <div>
            <b>{number(total)}</b>Page loads
          </div>
        </div>
        <div>
          {rows.map(([name, n], i) => (
            <div key={name}>
              <i style={{ background: colors[i % colors.length] }} />
              {name}
              <b>{number(n)}</b>
              <span>{pct(n, total)}</span>
            </div>
          ))}
          {!rows.length && <p>No referrals recorded.</p>}
        </div>
      </div>
    </Panel>
  );
}
export function AdminConsole() {
  const [exclusion, setExclusion] = useState("unknown");
  const [tab, setTab] = useState("Overview");
  const [days, setDays] = useState(30);
  const [data, setData] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const requestRef = useRef<AbortController | null>(null);
  const load = useCallback(async () => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setLoading(true);
    setError("");
    setData(null);
    try {
      const r = await fetch(`/api/console/stats?days=${days}`, {
        cache: "no-store",
        credentials: "same-origin",
        signal: controller.signal,
      });
      if (!r.ok)
        throw Error(
          r.status === 401
            ? "Sign in with your existing Huddle admin login."
            : r.status === 429
              ? "Too many login attempts. Wait one minute and retry."
              : "Dashboard data could not be loaded. Please retry.",
        );
      setExclusion(r.headers.get("X-Huddle-Analytics-Exclusion") || "unknown");
      const parsed = statsSchema.safeParse(await r.json());
      if (!parsed.success)
        throw Error("Dashboard returned invalid data. Please retry.");
      const result = parsed.data;
      if (!controller.signal.aborted) setData(result);
    } catch (e) {
      if (!controller.signal.aborted)
        setError(
          e instanceof Error
            ? e.message
            : "Dashboard data could not be loaded.",
        );
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [days]);
  useEffect(() => {
    void load();
    return () => requestRef.current?.abort();
  }, [load]);
  const total = data?.rows.reduce((s, r) => s + r.views, 0) || 0;
  const search =
    data?.rows
      .filter((r) => r.channel === "Search referral")
      .reduce((s, r) => s + r.views, 0) || 0;
  const ai =
    data?.rows
      .filter((r) => r.channel === "AI referral")
      .reduce((s, r) => s + r.views, 0) || 0;
  useEffect(() => {
    function sync() {
      const hash = location.hash.slice(1),
        i = ids.indexOf(hash === "contracts" ? "chat" : hash);
      setTab(pages[Math.max(0, i)][0]);
      const period = Number(new URLSearchParams(location.search).get("days"));
      setDays([7, 30, 90].includes(period) ? period : 30);
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  function go(i: number) {
    location.hash = ids[i];
    window.scrollTo(0, 0);
  }
  const idx = pages.findIndex(([name]) => name === tab);
  const d = data?.days === days ? data : null;
  const f = d?.funnel;
  const actions = (prefix: string): Items =>
    Object.entries(toolEvents)
      .filter(([key]) => key.startsWith(prefix))
      .map(([key, label]): [string, number] => [
        label,
        d?.outcomes.find((o) => o.event === key)?.users ?? 0,
      ])
      .sort((a, b) => prefix==="checker_" ? 0 : b[1] - a[1]);
  const countries: Items = d
    ? aggregate(d.rows, "country").map(([key, n]) => {
        let label = key;
        if (/^[A-Z]{2}$/.test(key))
          label =
            new Intl.DisplayNames("en", { type: "region" }).of(key) || key;
        return [label, n];
      })
    : [];
  function exportCsv() {
    if (!d) return;
    const rows: (string | number)[][] = [["scope", "day", "metric", "value"]];
    const add = (label: string, n?: number | string) =>
      rows.push(["period", "", label, n ?? "unavailable"]);
    if ([0, 1, 2, 5, 7].includes(idx)) {
      add("chat_users",d.chat?.answered);
      add("chat_senders",d.chat?.sent);
      add("chat_visitors",d.chat?.visitors);
      add("claude_attempts",d.hosted?.attempts);
      const h=d.hosted;
      if(h) {
        const snapshot = {status:h.status, attempts_today:h.attemptsToday, capped_networks:h.cappedNetworks,
          remaining:h.status==="disabled" ? 0 : h.remaining, today_reserved_usd:h.today/1e6,
          month_reserved_usd:h.total/1e6, daily_cap_usd:h.daily/1e6, monthly_cap_usd:h.monthly/1e6};
        for(const [key,value] of Object.entries(snapshot)) rows.push(["snapshot_utc",h.day,"claude_"+key,value]);
      }
      if(idx===5)add("scanner_users", d.contracts?.users);
      add("visible_browsers", f?.visible);
      add("visibility_eligible_ids",f?.measurable);
      if(f?.measurable!=null&&f.visible!=null)add("visibility_unknown",Math.max(0,f.measurable-f.visible));
      add("active_browsers", f?.active);
      add("input_browsers", f?.started);
      add("visiting_browsers", d.visitors.total);
      add("unique_ips", d.ipVisitors?.enabled ? d.ipVisitors.total : undefined);
      add("page_loads", total);
      add("all_tools", d.toolUsers.total);
      add("conversion_base_browsers",f?.trackedVisitors);
      add("completed_by_visitors", f?.reports);
      add("sources_by_visitors", f?.sources);
      add("returning_browsers", f?.returningVisitors);
      rows.push([
        "since_stricter_tracking",
        "",
        "all_tools",
        d.toolUsers.allTime,
      ]);
      daily(d).forEach((p) =>
        p.values.forEach((v, i) =>
          rows.push(["daily", p.day, series[i], v ?? "unavailable"]),
        ),
      );
    }
    if ([0, 1, 4, 5].includes(idx))
      Object.keys(toolEvents).forEach((key) =>
        add(key, d.outcomes.find((o) => o.event === key)?.users ?? 0),
      );
    if ([3, 6].includes(idx)) {
      rows[0] = ["day", "path", "channel", "country", "page_loads"];
      d.rows.forEach((r) =>
        rows.push([r.day, r.path, r.channel, r.country, r.views]),
      );
    }
    const csv = rows
      .map((row) =>
        row
          .map(
            (v) =>
              '"' +
              String(v)
                .replace(/^[=+@-]/, "'$&")
                .replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "huddle-" + ids[idx] + "-" + d.since + "-" + days + "d.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const metricCards = d
    ? [
        {
          name: "Chat users",
          value: number(d.chat?.answered),
          hint: "Received a chat reply",
          icon: MessageSquare,
          page: 1,
        },
        {
          name: "Visiting browsers",
          value: number(d.visitors.total),
          hint: "Across public pages",
          icon: Users,
          page: 2,
        },
        {
          name: "Chat conversion",
          value: d.chat ? pct(d.chat.answered,d.chat.visitors) : "—",
          hint: "Share of visiting browsers",
          icon: Percent,
          page: 1,
        },
        {
          name: "Distinct IPs",
          value: number(d.ipVisitors?.enabled ? d.ipVisitors.total : undefined),
          hint: "Network addresses",
          icon: Globe,
          page: 2,
        },
      ]
    : [];
  const confirmed = exclusion === "confirmed";
  const feedback = d?.feedback;
  return (
    <div className="admin-console">
      <aside className="dash-sidebar">
        <a href="/" className="dash-logo">
          huddle<span>.</span>
          <small>Admin</small>
        </a>
        <nav aria-label="Dashboard sections">
          {pages.map(([name, Icon], i) => (
            <button
              key={name}
              aria-current={tab === name ? "page" : undefined}
              onClick={() => go(i)}
            >
              <Icon size={18} />
              {name}
            </button>
          ))}
        </nav>
        <a href="/" className="dash-open">
          Open chat
          <ArrowUpRight size={16} />
        </a>
      </aside>
      <div className="dash-work">
        <header className="dash-top">
          <span>
            <LayoutDashboard size={16} /> Analytics <ChevronRight size={14} />
            {tab}
          </span>
          <button onClick={() => go(7)}>
            <ShieldCheck size={16} />
            {confirmed
              ? "This browser is excluded"
              : exclusion === "issued"
                ? "Refresh to confirm exclusion"
                : "Owner access"}
          </button>
        </header>
        <div className="dash-content">
          <div className="dash-title">
            <div>
              <h1>{tab}</h1>
              <p role="status">
                {loading
                  ? "Updating analytics…"
                  : d
                    ? date(d.since) +
                      " – " +
                      date(d.updatedAt) +
                      " · Updated " +
                      d.updatedAt.slice(11, 16) +
                      " UTC"
                    : "Analytics unavailable"}
              </p>
            </div>
            <div className="dash-controls">
              <div role="group" aria-label="Reporting period">
                <CalendarDays size={16} />
                {[7, 30, 90].map((n) => (
                  <button
                    key={n}
                    aria-pressed={n === days}
                    aria-label={n + " days"}
                    onClick={() => {
                      history.replaceState(
                        null,
                        "",
                        "?days=" + n + "#" + ids[idx],
                      );
                      setDays(n);
                    }}
                  >
                    {n}D
                  </button>
                ))}
              </div>
              <button
                aria-label="Refresh analytics"
                title="Refresh analytics"
                disabled={loading}
                onClick={load}
              >
                <RefreshCw size={16} />
              </button>
              {idx !== 7 && (
                <button
                  className="dash-export"
                  disabled={!d}
                  onClick={exportCsv}
                >
                  <Download size={16} />
                  Export CSV
                </button>
              )}
            </div>
          </div>
          {error && (
            <div className="dash-panel" role="alert">
              <p>{error}</p>
              <button className="dash-more" onClick={load}>
                Try again <RefreshCw size={15} />
              </button>
            </div>
          )}
          {loading && <div className="dash-busy" aria-hidden />}
          {d && (
            <div className="dash-stack" key={tab + days}>
              {idx < 3 && (
                <div className="dash-kpis">
                  {metricCards.map(
                    ({ name, value, hint, icon: Icon, page }) => (
                      <button key={name} onClick={() => go(page)}>
                        <span>
                          <Icon size={17} />
                          {name}
                          <ArrowUpRight size={15} />
                        </span>
                        <strong>{value}</strong>
                        <small>{hint}</small>
                      </button>
                    ),
                  )}
                </div>
              )}
              {[0,1,7].includes(idx) && <ClaudeUsage d={d} />}
              {idx === 0 && (
                <>
                  <div className="dash-split">
                    <Trend d={d} />
                    <Funnel d={d} />
                  </div>
                  <div className="dash-pair">
                    <Channels d={d} />
                    <Panel
                      title="Top pages"
                      action={
                        <button className="dash-more" onClick={() => go(6)}>
                          All pages <ArrowRight size={15} />
                        </button>
                      }
                    >
                      <List items={aggregate(d.rows, "path").slice(0, 5)} />
                      <p>Ranked by document loads.</p>
                    </Panel>
                  </div>
                  <EngagementSummary funnel={f}/>
                  <Panel title="Counting chat users">
                    <p>
                      A visiting browser counts once per period
                      after sending a qualifying message and displaying a reply. Uploads alone, demo
                      activity and excluded owner browsers stay separate.
                      Browsers and IP addresses cannot identify individual
                      people.
                    </p>
                  </Panel>
                </>
              )}
              {idx === 1 && (
                <>
                  <div className="dash-split">
                    <Trend d={d} initial={1} />
                    <Funnel d={d} />
                  </div>
                  <div className="dash-pair">
                    <Panel title="Message input">
                      <List items={actions("entry_").filter(([name]) =>
                        [toolEvents.entry_paste,toolEvents.entry_upload,toolEvents.entry_failure].some(label=>label===name)
                      )} />
                      <p>Distinct browsers across public pages. Input can overlap with older tools and does not count as a sent message.</p>
                    </Panel>
                    <Panel title="Reply rate">
                      <strong className="dash-value">{d.chat ? pct(d.chat.answered,d.chat.sent) : "—"}</strong>
                      <p>{d.chat?.sent ? number(d.chat.answered)+" of "+number(d.chat.sent)+" sending browsers displayed a reply." : "No qualifying senders recorded."}</p>
                      <p>Includes personal keys. A missing reply event alone cannot confirm a provider failure.</p>
                    </Panel>
                  </div>
                </>
              )}
              {idx === 2 && (
                <>
                  <Trend d={d} />
                  <div className="dash-pair">
                    <Panel title="Returning visitors">
                      <strong className="dash-value">
                        {number(f?.returningVisitors)}
                      </strong>
                      <p>
                        Browsers with visits on two or more UTC dates in this
                        period.
                      </p>
                      <p>{d.visitors.definition}</p>
                    </Panel>
                    <Panel title="Network addresses">
                      <strong className="dash-value">
                        {number(
                          d.ipVisitors?.enabled
                            ? d.ipVisitors.total
                            : undefined,
                        )}
                      </strong>
                      <p>
                        {d.ipVisitors?.definition ||
                          "IP measurement unavailable."}
                      </p>
                    </Panel>
                  </div>
                  <Panel title="Page loads by country">
                    <List items={countries} filter label="Find a country" />
                  </Panel>
                </>
              )}
              {idx === 3 && (
                <>
                  <div className="dash-pair">
                    <Channels d={d} />
                    <Panel title="Search discovery">
                      <strong className="dash-value">
                        {pct(search + ai, total)}
                      </strong>
                      <p>Share of page loads referred by search or AI sites.</p>
                      <List
                        items={[
                          ["Search referrals", search],
                          ["AI referrals", ai],
                        ]}
                      />
                      <p>
                        Referrers can be missing. AI referrals do not measure
                        citations.
                      </p>
                    </Panel>
                  </div>
                  <Trend d={d} initial={2} />
                  <div className="dash-pair">
                    <Panel title="Countries">
                      <List items={countries} filter label="Find a country" />
                    </Panel>
                    <Panel title="Pages by traffic">
                      <List
                        items={aggregate(d.rows, "path")}
                        filter
                        label="Find a page"
                      />
                    </Panel>
                  </div>
                </>
              )}
              {idx === 4 && (
                <>
                  <EngagementSummary funnel={f}/>
                  <div className="dash-pair">
                    <Panel title="Historical scanner activity">
                      <List items={actions("contract_")} />
                    </Panel>
                    <Panel title="Entry activity">
                      <List items={actions("entry_")} />
                    </Panel>
                  </div>
                  <Panel title="Fictional samples">
                    <List items={actions("demo_")} />
                    <p>
                      Each action counts distinct browsers. Actions overlap.
                      Sample interactions are excluded from scanner users.
                    </p>
                  </Panel>
                </>
              )}
              {idx === 5 && (
                <>
                  <div className="dash-pair">
                    <Panel title="All tool users">
                      <strong className="dash-value">
                        {number(d.toolUsers.total)}
                      </strong>
                      <p>
                        Unique browsers receiving a reply or completing a scan, version comparison,
                        quote comparison, worksheet report or deposit
                        calculation in this period.
                      </p>
                    </Panel>
                    <Panel title="Since stricter tracking began">
                      <strong className="dash-value">
                        {number(d.toolUsers.allTime)}
                      </strong>
                      <p>
                        Across all tools since December 13, 2026. Repeat use in
                        the same browser counts once.
                      </p>
                    </Panel>
                  </div>
                  <Trend d={d} initial={4} />
                  <Panel title="Legacy tool activity">
                    <List
                      items={actions("").filter(([name]) =>
                        Object.entries(toolEvents).some(
                          ([k, v]) =>
                            v === name && !/^(contract|demo|entry|chat)_/.test(k),
                        ),
                      )}
                    />
                    <p>
                      Includes partial interactions that do not qualify as
                      completed use.
                    </p>
                  </Panel>
                </>
              )}
              {idx === 6 && (
                <>
                  <div className="dash-pair">
                    <Panel title="Page loads" action={<Files size={17} />}>
                      <List
                        items={aggregate(d.rows, "path")}
                        filter
                        label="Search page paths"
                      />
                    </Panel>
                    <Panel
                      title="Journal feedback"
                      action={<BookOpen size={17} />}
                    >
                      {feedback ? (
                        <>
                          <p>Helpful responses out of all submissions</p>
                          {feedback.counts.map((r) => (
                            <div key={r.slug} className="dash-link">
                              <a href={"/blog/" + r.slug}>{r.slug}</a>{" "}
                              {r.helpful}/{r.responses}
                            </div>
                          ))}
                          {!feedback.counts.length && (
                            <p>No feedback in this period.</p>
                          )}
                          {feedback.recent.map((r, i) => (
                            <blockquote key={i}>
                              {r.reason}
                              <p>
                                {date(r.created_at)} · {r.slug}
                              </p>
                            </blockquote>
                          ))}
                        </>
                      ) : (
                        <p>Feedback unavailable.</p>
                      )}
                    </Panel>
                  </div>
                  <Panel title="Publishing & search">
                    <p>
                      Search Console is separate from Huddle analytics. Content
                      is published from the website source.
                    </p>
                    <div className="dash-links">
                      {PUBLISHED.map(([href, label]) => (
                        <a href={href} key={href}>
                          {label}
                          <ArrowUpRight size={15} />
                        </a>
                      ))}
                    </div>
                  </Panel>
                </>
              )}
              {idx === 7 && (
                <>
                  <div className="dash-pair">
                    <Panel
                      title="Product status"
                      action={<ChartNoAxesCombined size={17} />}
                    >
                      <div className="dash-table">
                        {[
                          ["Analytics", "Connected"],
                          ["Free chat", "Built-in Claude"],
                          ["Personal keys", "Claude or Mistral"],
                          ["Search Console", "Separate"],
                        ].map(([name, value]) => (
                          <div key={name}>
                            <span>{name}</span>
                            <b>{value}</b>
                          </div>
                        ))}
                      </div>
                      <p>
                        Chat analytics count qualifying replies across both modes. Only built-in Claude draws on the shared budget.
                      </p>
                    </Panel>
                    <Panel
                      title="Owner exclusion"
                      action={<ShieldCheck size={18} />}
                    >
                      <p>
                        {confirmed
                          ? "This browser is excluded."
                          : "Refresh to confirm the exclusion cookie."}{" "}
                        Sign in to admin in each browser you use. The exclusion
                        lasts one year and renews on admin visits.
                      </p>
                      <p>
                        Signing in removes identifiable visitor and tool records
                        for this browser. Older aggregate page loads cannot be
                        separated. Clearing cookies removes the preference.
                      </p>
                      <p>
                        Close all browser windows or clear saved site
                        credentials to end browser-managed sign-in.
                      </p>
                    </Panel>
                  </div>
                  <Panel title="Measurement & privacy">
                    <p>{d.measurement}</p>
                    <p>
                      Visitor counts began December 6, 2026. Stricter scanner
                      tracking began December 13. Daily records last 90
                      reporting days. A hashed browser identifier and first-use
                      date are retained for cumulative tool counts. Analytics
                      exclude document text, filenames and raw IP addresses.
                    </p>
                  </Panel>
                </>
              )}
              <div className="dash-bottom">
                UTC reporting · Today is partial · Daily browser totals can
                overlap.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
const PUBLISHED = [
  ["https://search.google.com/search-console", "Google Search Console"],
  [
    "https://developers.google.com/search/docs/appearance/ai-features",
    "AI search guidance",
  ],
  ["/sitemap.xml", "Sitemap"],
  ["/", "Huddle chat"],
  ["/privacy", "Privacy"],
  ["/blog", "Journal"],
];

function EngagementSummary({funnel:f}:{funnel?:{measurable?:number;visible?:number;active?:number;started?:number}}){
 if(f?.visible==null||f.active==null||f.started==null)return null;
 return <Panel title="Visitor engagement">
  {f.measurable!=null&&<p>Of {f.measurable} visitor IDs recorded by the server, {f.visible} confirmed a visible page. Visibility is unknown for {Math.max(0,f.measurable-f.visible)}.</p>}
  <List items={[[ "Confirmed visible in browser",f.visible ],["Interacted",f.active],["No interaction recorded",Math.max(0,f.visible-f.active)],["Entered text, chose a file or sent a chat",f.started]]}/>
  <p>Distinct browser IDs within the selected dates from Dec 14, 2026 onward. Visibility requires a browser event, including a recorded interaction or input. Blocked scripts, missing cookies, early exits and automated traffic can leave visits unconfirmed. Demo pages do not send engagement events. Earlier scam checker input was not tracked.</p>
 </Panel>
}

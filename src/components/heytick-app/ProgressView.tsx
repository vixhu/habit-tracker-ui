"use client";

import { useMemo, useState, type ReactNode } from "react";
import { addDays, weekdayIndex } from "@/lib/dates";
import { habitLabel, stackLabel } from "./labels";
import { type DashData } from "./store";
import { Window } from "./ui";

const RANGES = [
  [7, "7d"],
  [30, "30d"],
  [84, "12w"],
  [365, "1y"],
] as const;
type RangeDays = (typeof RANGES)[number][0];
const RANGE_NAME: Record<RangeDays, string> = {
  7: "7 days",
  30: "30 days",
  84: "12 weeks",
  365: "year",
};
const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = 371;

type HabitRow = { id: string; name: string; group: string };
type DayPoint = { date: string; k: string; done: number; skipped: number; missed: number; total: number; rate: number; wd: number };
type Mark = "done" | "skip" | "miss";

function wdOf(iso: string) {
  return (weekdayIndex(iso) + 6) % 7;
}

function fmtDay(iso: string) {
  const month = Number(iso.slice(5, 7));
  const day = Number(iso.slice(8));
  return `${WD[wdOf(iso)]}, ${day} ${MONTHS[month - 1]}`;
}

function monthShort(iso: string) {
  return MONTHS[Number(iso.slice(5, 7)) - 1];
}

function fmtStamp(iso: string) {
  return `${Number(iso.slice(8))} ${monthShort(iso)} ${iso.slice(0, 4)}`;
}

function pct(value: number) {
  return Math.round(value * 100);
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

function toSets(logs: Record<string, string[]>) {
  return Object.fromEntries(Object.entries(logs).map(([id, dates]) => [id, new Set(dates)]));
}

function run(flags: boolean[]) {
  let best = 0;
  let current = 0;
  flags.forEach((flag) => {
    current = flag ? current + 1 : 0;
    best = Math.max(best, current);
  });
  let now = 0;
  let index = flags.length - 1;
  if (index >= 0 && !flags[index]) index -= 1;
  while (index >= 0 && flags[index]) {
    now += 1;
    index -= 1;
  }
  return { now, best };
}

function rateOf(days: { done: number; total: number }[]) {
  const total = sum(days.map((day) => day.total));
  return total ? sum(days.map((day) => day.done)) / total : 0;
}

function Seg({ value, onChange }: { value: RangeDays; onChange: (value: RangeDays) => void }) {
  return (
    <div className="pg-seg" role="group" aria-label="Range">
      {RANGES.map(([days, label]) => (
        <button key={days} type="button" aria-pressed={days === value} onClick={() => onChange(days)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function Trend({ now, prev }: { now: number; prev: number | null }) {
  if (prev == null) return null;
  const delta = now - prev;
  if (Math.abs(delta) < 0.05) return <span title="About the same as the previous period"> ·</span>;
  const up = delta > 0;
  return (
    <span className={up ? "up" : "dn"} title={`${up ? "+" : ""}${pct(delta)} pts vs previous period`}>
      {up ? " +" : " −"}
    </span>
  );
}

function logsFrom(data: DashData, field: "checks" | "skips") {
  const logs: Record<string, string[]> = {};
  for (const habit of data.habits) logs[habit.id] = [];
  for (const [date, ids] of Object.entries(data[field] || {})) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    for (const id of ids) {
      if (!logs[id]) logs[id] = [];
      logs[id].push(date);
    }
  }
  return logs;
}

function tally(date: string, habits: HabitRow[], doneSets: Record<string, Set<string>>, skipSets: Record<string, Set<string>>) {
  let done = 0;
  let skipped = 0;
  for (const habit of habits) {
    if (doneSets[habit.id]?.has(date)) done += 1;
    else if (skipSets[habit.id]?.has(date)) skipped += 1;
  }
  const total = habits.length;
  return { done, skipped, missed: Math.max(total - done - skipped, 0), total, rate: total ? done / total : 0 };
}

export default function ProgressView({ data, today }: { data: DashData; today: string }) {
  const habits = useMemo<HabitRow[]>(
    () =>
      data.habits.map((habit) => ({
        id: habit.id,
        name: habitLabel(habit.name),
        group: stackLabel(data.stacks.find((stack) => stack.id === habit.stackId)?.name || ""),
      })),
    [data],
  );
  const sets = useMemo(() => toSets(logsFrom(data, "checks")), [data]);
  const skipSets = useMemo(() => toSets(logsFrom(data, "skips")), [data]);
  const [range, setRange] = useState<RangeDays>(30);
  const [focus, setFocus] = useState<string | null>(null);
  const [hov, setHov] = useState<number | null>(null);
  const [heat, setHeat] = useState<string | null>(null);

  const visible = useMemo(() => (focus ? habits.filter((habit) => habit.id === focus) : habits), [focus, habits]);
  const series = useMemo<DayPoint[]>(
    () =>
      Array.from({ length: DAYS }, (_, index) => {
        const date = addDays(today, index - (DAYS - 1));
        return { date, k: date, ...tally(date, visible, sets, skipSets), wd: wdOf(date) };
      }),
    [sets, skipSets, visible, today],
  );
  const byKey = useMemo(() => Object.fromEntries(series.map((day) => [day.k, day])), [series]);
  const current = series.slice(-range);
  const previous = series.slice(-2 * range, -range);
  const currentRate = rateOf(current);
  const delta = previous.length === range ? Math.round((currentRate - rateOf(previous)) * 100) : null;
  const streak = run(series.map((day) => day.done > 0));
  const perfect = current.filter((day) => day.total > 0 && day.done === day.total).length;
  const last = series[series.length - 1];

  const rows = useMemo(() => {
    return habits
      .map((habit) => {
        const marks = Array.from({ length: DAYS }, (_, index): Mark => {
          const date = addDays(today, index - (DAYS - 1));
          if (sets[habit.id]?.has(date)) return "done";
          if (skipSets[habit.id]?.has(date)) return "skip";
          return "miss";
        });
        const flags = marks.map((mark) => mark === "done");
        const recent = flags.slice(-range);
        const prior = flags.slice(-2 * range, -range);
        const window = marks.slice(-range);
        return {
          ...habit,
          ...run(flags),
          today: flags[DAYS - 1],
          spark: marks.slice(-14),
          skipped: window.filter((mark) => mark === "skip").length,
          missed: window.filter((mark) => mark === "miss").length,
          rate: sum(recent.map(Number)) / range,
          prev: prior.length === range ? sum(prior.map(Number)) / range : null,
        };
      })
      .sort((a, b) => b.rate - a.rate || a.name.localeCompare(b.name));
  }, [sets, skipSets, habits, range, today]);

  const weekdayStats = WD.map((name, index) => ({ name, rate: rateOf(series.slice(-84).filter((day) => day.wd === index)) }));
  const ranked = [...weekdayStats].sort((a, b) => b.rate - a.rate);
  const spread = ranked[0].rate - ranked[6].rate >= 0.15;
  const groups = [...new Set(habits.map((habit) => habit.group))].map((group) => {
    const members = rows.filter((row) => row.group === group);
    return { group, rate: members.length ? sum(members.map((row) => row.rate)) / members.length : 0 };
  });

  const insights: ReactNode[] = [];
  if (spread) {
    insights.push(
      <li key="wd">
        <b>{ranked[0].name}</b> is your strongest day ({pct(ranked[0].rate)}%) and <b>{ranked[6].name}</b> your weakest ({pct(ranked[6].rate)}%).
      </li>,
    );
  }
  if (!focus && rows.length) {
    const risk = rows.filter((row) => row.now >= 3 && !row.today);
    if (risk.length) {
      insights.push(
        <li key="risk">
          Streaks at risk today: <b>{risk.map((row) => `${row.name} (${row.now}d)`).join(", ")}</b>.
        </li>,
      );
    }
    const weak = rows[rows.length - 1];
    if (weak.rate < 0.5) {
      insights.push(
        <li key="weak">
          <b>{weak.name}</b> is at {pct(weak.rate)}% this period. Make it smaller or move it to an easier time.
        </li>,
      );
    }
  }
  if (!insights.length) insights.push(<li key="ok">Nothing flagged. Your pace is steady.</li>);

  const size = range > 90 ? 7 : 1;
  const buckets: { rate: number; done: number; skipped: number; missed: number; total: number; label: string; k: string | null }[] = [];
  for (let index = 0; index < current.length; index += size) {
    const slice = current.slice(index, index + size);
    buckets.push({
      rate: rateOf(slice),
      done: sum(slice.map((day) => day.done)),
      skipped: sum(slice.map((day) => day.skipped)),
      missed: sum(slice.map((day) => day.missed)),
      total: sum(slice.map((day) => day.total)),
      label: size === 1 ? fmtDay(slice[0].date) : `Week of ${fmtDay(slice[0].date)}`,
      k: size === 1 ? slice[0].k : null,
    });
  }
  const hovered = buckets[hov ?? buckets.length - 1];
  const weeksShown = 53;
  const yearActive = series.filter((day) => day.done > 0).length;
  const yearPerfect = series.filter((day) => day.total > 0 && day.done === day.total).length;
  const monday = addDays(today, -wdOf(today));
  const columnMonday = (week: number) => addDays(monday, (week - (weeksShown - 1)) * 7);
  const weeks = Array.from({ length: weeksShown }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => {
      const date = addDays(columnMonday(week), day);
      if (date > today) return null;
      return byKey[date] ?? { date, k: date, ...tally(date, visible, sets, skipSets), wd: wdOf(date) };
    }),
  );
  const months = Array.from({ length: weeksShown }, (_, week) => {
    const start = columnMonday(week);
    const prior = addDays(start, -7);
    const show = week === 0 ? monthShort(addDays(start, 14)) === monthShort(start) : monthShort(start) !== monthShort(prior);
    return show ? monthShort(start) : "";
  });
  const monthSpans: { label: string; count: number; active: number }[] = [];
  months.forEach((label, week) => {
    const active = weeks[week].filter((day) => day && day.done > 0).length;
    const lastSpan = monthSpans[monthSpans.length - 1];
    if (lastSpan && !label) {
      lastSpan.count += 1;
      lastSpan.active += active;
    } else monthSpans.push({ label, count: 1, active });
  });
  const thisWeekDays = weeks[weeks.length - 1].filter((day) => day && day.done > 0).length;
  const heatDay = heat ? byKey[heat] : null;
  const shown = heatDay ?? last;
  const weekCol = weeks.find((column) => column.some((day) => day?.k === shown.k)) ?? [];
  const weekPoints = weekCol.filter((day): day is DayPoint => Boolean(day));
  const dayList = (focus ? rows.filter((row) => row.id === focus) : rows)
    .map((row) => {
      const mark: Mark = sets[row.id]?.has(shown.date) ? "done" : skipSets[row.id]?.has(shown.date) ? "skip" : "miss";
      return { ...row, mark };
    })
    .sort((a, b) => Number(a.mark !== "done") - Number(b.mark !== "done") || Number(a.mark !== "skip") - Number(b.mark !== "skip") || a.name.localeCompare(b.name));
  const rangeSkipped = sum(current.map((day) => day.skipped));
  const rangeMissed = sum(current.map((day) => day.missed));
  const level = (day: DayPoint | null) => (!day || !day.done ? 0 : day.rate < 0.5 ? 1 : day.rate < 1 ? 2 : 3);
  const focusName = habits.find((habit) => habit.id === focus)?.name;

  if (!habits.length) {
    return (
      <Window
        className="progress flex w-full min-w-0 max-w-full min-h-0 flex-col md:h-auto md:min-h-0 md:flex-1"
        bodyClassName="min-h-0 w-full min-w-0 max-w-full flex-1 overflow-x-hidden overflow-y-auto"
      >
        <style>{`.heytick-app .progress.os-window { overflow: visible; }`}</style>
        <h1 className="font-semibold tracking-tight text-3xl leading-[1.15] sm:text-5xl">Progress</h1>
        <p className="mt-2 text-[14px] text-[#444]">Add a habit to start tracking progress.</p>
      </Window>
    );
  }

  return (
    <Window
      className="progress flex w-full min-w-0 max-w-full min-h-0 flex-col md:h-auto md:min-h-0 md:flex-1"
      bodyClassName="pg min-h-0 w-full min-w-0 max-w-full flex-1 overflow-x-hidden overflow-y-auto"
    >
      <style>{CSS}</style>
        <div className="pg-top">
          <div>
            <h1 className="font-semibold tracking-tight text-3xl leading-[1.15] sm:text-5xl">Progress</h1>
            <p className="pg-meta">
              {last.done} done · {last.skipped} skipped · {last.missed} missed today · {streak.now} day streak {streak.now ? "active" : "to start"}
            </p>
          </div>
          <div className="pg-ctl">
            {focus ? (
              <button type="button" className="pg-chip" onClick={() => setFocus(null)}>
                {focusName} ×
              </button>
            ) : null}
            <Seg value={range} onChange={setRange} />
          </div>
        </div>
        <div className="pg-stats">
          <div className="pg-stat">
            <small>Completion</small>
            <b>{pct(currentRate)}%</b>
            {delta === null ? (
              <span>{RANGE_NAME[range]} average</span>
            ) : (
              <span>
                <em className={delta >= 0 ? "up" : "dn"}>
                  {delta >= 0 ? "+" : "−"} {Math.abs(delta)} pts
                </em>{" "}
                vs previous {RANGE_NAME[range]}
              </span>
            )}
          </div>
          <div className="pg-stat hl">
            <small>Active streak</small>
            <b>{streak.now}d</b>
            <span>best {streak.best}d</span>
          </div>
          <div className="pg-stat">
            <small>Perfect days</small>
            <b>{perfect}</b>
            <span>of {current.length} days</span>
          </div>
          <div className="pg-stat">
            <small>Check-ins</small>
            <b>{sum(current.map((day) => day.done))}</b>
            <span>
              {rangeSkipped} skipped · {rangeMissed} missed
            </span>
          </div>
        </div>
        <ul className="pg-ins">{insights}</ul>

      <section className="pg-block">
        <div className="pg-top">
          <div>
            <h2 className="font-semibold tracking-tight text-xl leading-[1.15] sm:text-2xl">Daily completion</h2>
            {size === 1 ? null : <p className="pg-meta">Weekly average</p>}
          </div>
          {hovered ? (
            <p className="pg-read">
              {hovered.label} · {hovered.done} done · {hovered.skipped} skipped · {hovered.missed} missed
            </p>
          ) : null}
        </div>
        <div className={`pg-bars ${buckets.length > 40 ? "dense" : ""}`} onMouseLeave={() => setHov(null)}>
          {buckets.map((bucket, index) => (
            <button
              key={bucket.k ?? bucket.label}
              type="button"
              aria-label={`${bucket.label}: ${pct(bucket.rate)}%`}
              className={`pg-col ${index === buckets.length - 1 ? "today" : ""}`}
              onMouseEnter={() => setHov(index)}
              onFocus={() => setHov(index)}
            >
              <i style={{ height: `${Math.max(pct(bucket.rate), 2)}%` }} />
            </button>
          ))}
        </div>
        <div className="pg-axis">
          <span>{fmtDay(current[0].date)}</span>
          <span>Today</span>
        </div>
      </section>

      <div className="pg-cols">
        <section className="pg-block">
          <h2 className="font-semibold tracking-tight text-xl leading-[1.15] sm:text-2xl">By habit</h2>
          <p className="pg-meta">Last {RANGE_NAME[range]} · click a habit to focus the whole page on it</p>
          <div style={{ marginTop: 14 }}>
            {rows.map((row) => (
              <button
                key={row.id}
                type="button"
                className="pg-habit"
                aria-pressed={focus === row.id}
                onClick={() => setFocus(focus === row.id ? null : row.id)}
              >
                <span className="pg-hname">
                  <b>{row.name}</b>
                  <small>{row.group}</small>
                </span>
                <span className="pg-spark" aria-hidden="true">
                  {row.spark.map((mark, index) => (
                    <i key={index} className={mark === "miss" ? "" : mark} />
                  ))}
                </span>
                <span className="pg-pct pg-run">{row.now ? `${row.now}d` : ""}</span>
                <span className="pg-meter">
                  <i style={{ width: `${pct(row.rate)}%` }} />
                </span>
                <span className="pg-split">
                  <em className="skip">{row.skipped} skipped</em>
                  <em className="miss">{row.missed} missed</em>
                </span>
                <span className="pg-pct">
                  {pct(row.rate)}%
                  <Trend now={row.rate} prev={row.prev} />
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="pg-block pg-fill">
          <h2 className="font-semibold tracking-tight text-xl leading-[1.15] sm:text-2xl">Patterns</h2>
          <p className="pg-meta">Average completion by weekday, last 12 weeks</p>
          <div className="pg-wd">
            {weekdayStats.map((day) => (
              <div key={day.name} className={spread ? (day.name === ranked[0].name ? "best" : day.name === ranked[6].name ? "worst" : "") : ""}>
                <span className="pg-wdn">{pct(day.rate)}%</span>
                <span className="pg-track">
                  <i style={{ height: `${pct(day.rate)}%` }} />
                </span>
                <span>{day.name}</span>
              </div>
            ))}
          </div>
          <div className="pg-groups">
            <h3 className="pg-h2">By time of day</h3>
            {groups.map((group) => (
              <div key={group.group} className="pg-grp">
                <span>{group.group}</span>
                <span className="pg-meter">
                  <i style={{ width: `${pct(group.rate)}%` }} />
                </span>
                <span className="pg-pct">{pct(group.rate)}%</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="pg-block">
        <div className="pg-top">
          <div>
            <h2 className="font-semibold tracking-tight text-xl leading-[1.15] sm:text-2xl">Last 53 weeks</h2>
            <p className="pg-meta">
              {focus ? focusName : "All habits"} · {fmtStamp(weeks.flat().find((day) => day)?.date ?? today)} – {fmtStamp(today)}
            </p>
          </div>
          <div className="pg-ystats">
            <div className="pg-ystat">
              <b>{yearActive}</b>
              <span>Active days</span>
            </div>
            <div className="pg-ystat">
              <b>{yearPerfect}</b>
              <span>Perfect</span>
            </div>
            <div className="pg-ystat hl">
              <b>{thisWeekDays}</b>
              <span>This week</span>
            </div>
          </div>
        </div>
        <div className="pg-heatwrap">
          <div className="pg-year">
            <div className="pg-months">
              {monthSpans.map((span, index) => {
                const edge = index === 0 || index === monthSpans.length - 1;
                const tight = index === monthSpans.length - 1 && span.count < 3;
                const named = Boolean(span.label && (span.count > 1 || edge));
                return (
                  <span
                    key={index}
                    style={{ gridColumn: `span ${span.count}`, textAlign: tight ? "right" : undefined, overflow: tight ? "visible" : undefined }}
                  >
                    {named ? span.label : ""}
                    {named && span.active > 0 ? <small>{span.active}</small> : null}
                  </span>
                );
              })}
            </div>
            <div className="pg-dayl">
              {WD.map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
            <div className="pg-heat">
              {weeks.flat().map((day, index) =>
                day ? (
                  <button
                    key={day.k}
                    type="button"
                    aria-pressed={shown.k === day.k}
                    aria-label={`${fmtDay(day.date)}: ${day.done} done, ${day.skipped} skipped, ${day.missed} missed`}
                    className={`pg-cell l${level(day)} ${day.k === today ? "today" : ""} ${shown.k === day.k ? "hot" : ""}`}
                    onMouseEnter={() => setHeat(day.k)}
                    onFocus={() => setHeat(day.k)}
                    onClick={() => setHeat(day.k)}
                  />
                ) : (
                  <span key={`empty-${index}`} className="pg-cell void" />
                ),
              )}
            </div>
          </div>
        </div>
        <div className="pg-detail">
          <div className="pg-detail-top">
            <div>
              <b>{shown.k === today ? `Today · ${fmtDay(shown.date)}` : fmtDay(shown.date)}</b>
              <p>
                {shown.done} done · {shown.skipped} skipped · {shown.missed} missed · {pct(shown.rate)}%
                {weekPoints[0]
                  ? ` · week of ${Number(weekPoints[0].date.slice(8))} ${monthShort(weekPoints[0].date)}, ${weekPoints.filter((day) => day.done > 0).length} active`
                  : ""}
              </p>
            </div>
            <div className="pg-legend">
              {(
                [
                  ["l0", "None"],
                  ["l1", "Some"],
                  ["l2", "Most"],
                  ["l3", "All"],
                ] as const
              ).map(([step, label]) => (
                <span key={step}>
                  <i className={`pg-swatch ${step}`} />
                  {label}
                </span>
              ))}
            </div>
          </div>
          <ul className="pg-days">
            {dayList.map((row) => (
              <li key={row.id} className={row.mark}>
                <i />
                <b>{row.name}</b>
                <small>{row.group}</small>
                <em>{row.mark === "done" ? "Done" : row.mark === "skip" ? "Skipped" : "Missed"}</em>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Window>
  );
}

const CSS = `
.heytick-app .progress.os-window{overflow:visible}
.pg{--ink:#1c1917;--yellow:#fde047;--green:#34d399;--muted:#6b6862;--line:#e7e5e4;--mono:var(--font-mono,ui-monospace,SFMono-Regular,Menlo,monospace);display:grid;gap:22px;min-width:0;max-width:100%;color:var(--ink)}
.pg *{box-sizing:border-box}
.pg button{font:inherit;color:inherit;cursor:pointer}
.pg :focus-visible{outline:3px solid var(--ink);outline-offset:2px}
.pg .up{color:#15803d}.pg .dn{color:#dc2626}.pg em{font-style:normal;font-weight:700}
.pg-block{min-width:0;padding:16px;background:#fff;border:2px solid var(--ink);border-radius:14px;box-shadow:2px 2px 0 var(--ink)}
.pg-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:14px}
.pg-h2{margin:0 0 8px;font-size:16px;line-height:1.15;letter-spacing:-.02em}
.pg-meta{margin:8px 0 0;font:12px var(--mono);color:var(--muted)}
.pg-read{margin:0;font:13px var(--mono)}
.pg-ctl{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.pg-seg{display:inline-flex;overflow:hidden;background:#fff;border:2px solid var(--ink);border-radius:999px;box-shadow:2px 2px 0 var(--ink)}
.pg-seg button{padding:6px 14px;border:0;background:#fff;font-size:13px;font-weight:700}
.pg-seg button+button{border-left:2px solid var(--ink)}
.pg-seg [aria-pressed=true]{background:var(--yellow)}
.pg-chip{padding:5px 12px;border:2px solid var(--ink);border-radius:999px;background:#fff;box-shadow:2px 2px 0 var(--ink);font-size:13px;font-weight:700}
.pg-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px}
.pg-stat{padding:12px 14px;background:#fff;border:2px solid var(--ink);border-radius:12px;box-shadow:2px 2px 0 var(--ink)}
.pg-stat.hl{background:var(--yellow)}
.pg-stat small{display:block;font:11px var(--mono);color:var(--muted)}
.pg-stat.hl small,.pg-stat.hl span{color:#44403c}
.pg-stat b{display:block;margin:4px 0 2px;font-size:36px;line-height:1.15;letter-spacing:-.02em;font-weight:600}
.pg-stat span{font-size:13px;color:var(--muted)}
.pg-ins{display:grid;gap:8px;margin:0;padding:0;list-style:none}
.pg-ins li{padding:10px 14px;background:#fffbeb;border:2px solid var(--ink);border-radius:12px;box-shadow:2px 2px 0 var(--ink);font-size:14px}
.pg-bars{display:flex;align-items:stretch;gap:6px;height:190px;margin-top:16px;border-bottom:2px solid var(--ink);background:repeating-linear-gradient(to top,transparent 0 calc(25% - 1px),var(--line) calc(25% - 1px) 25%)}
.pg-bars.dense{gap:2px}
.pg-col{display:flex;align-items:flex-end;flex:1;min-width:0;padding:0;border:0;background:transparent}
.pg-col i{display:block;width:100%;min-height:4px;background:var(--green);border:2px solid var(--ink);border-bottom:0;border-radius:8px 8px 0 0;transition:height .25s}
.pg-bars.dense .pg-col i{border-width:1px;border-radius:3px 3px 0 0}
.pg-col.today i{background:var(--yellow)}
.pg-col:hover i{background:var(--ink)}
.pg-axis{display:flex;justify-content:space-between;margin-top:8px;font:11px var(--mono);color:var(--muted)}
.pg-cols{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:22px;align-items:stretch}
.pg-fill{display:flex;flex-direction:column}
.pg-fill .pg-wd{flex:1}
.pg-habit{display:grid;grid-template-columns:minmax(0,1.3fr) 112px 42px minmax(70px,1fr) 92px 64px;gap:12px;align-items:center;width:100%;padding:12px 10px;text-align:left;background:transparent;border:2px solid transparent;border-radius:12px}
.pg-habit:hover{background:#faf9f6}
.pg-habit[aria-pressed=true]{background:#fffbeb;border-color:var(--ink);box-shadow:2px 2px 0 var(--ink)}
.pg-hname{display:flex;flex-direction:column;gap:2px;min-width:0}
.pg-hname b{overflow:hidden;font-size:15px;font-weight:700;white-space:nowrap;text-overflow:ellipsis}
.pg-hname small{font:11px var(--mono);color:var(--muted)}
.pg-spark{display:flex;gap:2px}
.pg-spark i{width:6px;height:18px;border-radius:3px;background:#e7e5e4;border:1px solid #d6d3d1}
.pg-spark i.done{background:#34d399;border-color:#059669}
.pg-spark i.skip{background:var(--yellow);border-color:var(--ink)}
.pg-split{display:flex;flex-direction:column;align-items:flex-end;gap:2px;font:11px var(--mono);font-style:normal;font-weight:700;line-height:1.2}
.pg-split .skip{color:#44403c}
.pg-split .miss{color:#dc2626}
.pg-pct{font:600 13px var(--mono);text-align:right;white-space:nowrap}
.pg-meter{display:block;height:12px;overflow:hidden;background:#fff;border:2px solid var(--ink);border-radius:999px}
.pg-meter i{display:block;height:100%;background:var(--yellow)}
.pg-ystats{display:flex;flex-wrap:wrap;gap:8px}
.pg-ystat{min-width:96px;padding:8px 12px 9px;background:#fff;border:2px solid var(--ink);border-radius:12px;box-shadow:2px 2px 0 var(--ink)}
.pg-ystat b{display:block;font-size:26px;line-height:1.15;letter-spacing:-.02em;font-weight:600}
.pg-ystat span{display:block;margin-top:4px;font:10px var(--mono);color:var(--muted)}
.pg-ystat.hl{background:var(--yellow)}
.pg-ystat.hl span{color:#44403c}
.pg-heatwrap{margin-top:18px;max-width:100%;min-width:0;overflow-x:auto}
.pg-year{display:grid;grid-template-columns:40px minmax(0,1fr);column-gap:8px;row-gap:8px;width:max(100%,920px);padding:16px 16px 14px;background:#faf9f6;border:2px solid var(--ink);border-radius:12px}
.pg-months{grid-column:2;display:grid;grid-template-columns:repeat(53,minmax(11px,1fr));gap:3px;align-items:end;font:11px var(--mono);color:var(--muted)}
.pg-months span{display:flex;flex-direction:column;gap:2px;overflow:hidden;line-height:1.1;white-space:nowrap}
.pg-months small{font-size:10px;font-weight:700;color:var(--ink)}
.pg-dayl{grid-column:1;grid-row:2;display:grid;grid-template-rows:repeat(7,1fr);align-items:center;font:10px var(--mono);color:var(--muted)}
.pg-dayl span{white-space:nowrap}
.pg-heat{grid-column:2;grid-row:2;display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,minmax(11px,auto));grid-template-columns:repeat(53,minmax(11px,1fr));gap:3px}
.pg-cell{display:block;width:100%;min-width:0;aspect-ratio:1;padding:0;background:#f5f5f4;border:1px solid #d6d3d1;border-radius:3px}
.pg-swatch{display:block;width:12px;height:12px;padding:0;background:#f5f5f4;border:1px solid #d6d3d1;border-radius:3px}
.pg-cell.l1,.pg-swatch.l1{background:#a7f3d0;border-color:#34d399}
.pg-cell.l2,.pg-swatch.l2{background:#34d399;border-color:#059669}
.pg-cell.l3,.pg-swatch.l3{background:#059669;border-color:#1c1917}
.pg-cell.today{box-shadow:inset 0 0 0 2px var(--ink)}
.pg-cell.hot{box-shadow:inset 0 0 0 2px var(--ink)}
.pg-cell.void{visibility:hidden;pointer-events:none}
.pg-cell:focus-visible{outline:2px solid var(--ink);outline-offset:1px}
.pg-detail{margin-top:14px;padding:14px;background:#faf9f6;border:2px solid var(--ink);border-radius:12px}
.pg-detail-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:10px 18px}
.pg-detail-top b{font-size:16px;font-weight:700;letter-spacing:-.02em}
.pg-detail-top p{margin:4px 0 0;font:12px var(--mono);color:var(--muted)}
.pg-days{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px;margin:12px 0 0;padding:0;list-style:none}
.pg-days li{display:grid;grid-template-columns:14px minmax(0,1fr) auto;grid-template-rows:auto auto;column-gap:8px;row-gap:2px;align-items:center;padding:10px 12px;background:#fff;border:2px solid var(--ink);border-radius:12px;box-shadow:2px 2px 0 var(--ink)}
.pg-days i{grid-row:1 / span 2;width:14px;height:14px;border-radius:4px;background:#f5f5f4;border:1px solid #d6d3d1}
.pg-days li.done i{background:#34d399;border-color:#059669}
.pg-days li.skip i{background:var(--yellow);border-color:var(--ink)}
.pg-days li.miss i{background:#fecaca;border-color:#dc2626}
.pg-days b{font-size:14px;font-weight:700;line-height:1.25;overflow-wrap:break-word}
.pg-days small{grid-column:2;font:11px var(--mono);color:var(--muted)}
.pg-days em{grid-row:1 / span 2;grid-column:3;font:11px var(--mono);font-style:normal;font-weight:700;color:var(--muted)}
.pg-days li.done em{color:#15803d}
.pg-days li.skip em{color:#44403c}
.pg-days li.miss em{color:#dc2626}
.pg-legend{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;font:11px var(--mono);color:var(--muted)}
.pg-legend span{display:inline-flex;align-items:center;gap:6px}
.pg-wd{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;align-items:stretch;flex:1;min-height:240px;margin-top:18px}
.pg-wd>div{display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0;padding:8px 4px 10px;background:#fff;border:2px solid var(--ink);border-radius:12px;font:11px var(--mono)}
.pg-wdn{font-weight:700}
.pg-track{display:flex;align-items:flex-end;flex:1;width:100%;min-height:140px;overflow:hidden;background:#faf9f6;border:2px solid var(--ink);border-radius:8px}
.pg-wd i{display:block;width:100%;background:#d6d3d1}
.pg-wd .best{background:#fffbeb}
.pg-wd .best i{background:var(--yellow)}
.pg-wd .worst i{background:#fecaca}
.pg-groups{margin-top:22px}
.pg-grp{display:grid;grid-template-columns:92px minmax(0,1fr) 48px;gap:10px;align-items:center;margin-top:8px;padding:10px 12px;background:#fff;border:2px solid var(--ink);border-radius:12px;box-shadow:2px 2px 0 var(--ink);font-size:14px;font-weight:600}
@media(max-width:980px){.pg-cols{grid-template-columns:1fr}}
@media(max-width:620px){.pg-habit{grid-template-columns:minmax(0,1fr) 42px auto 70px}.pg-spark,.pg-habit .pg-meter{display:none}}
@media(max-width:639px){
  .pg{gap:14px;padding-bottom:8px}
  .pg-block{padding:12px}
  .pg-top{align-items:flex-start;gap:10px}
  .pg-meta,.pg-read{overflow-wrap:anywhere}
  .pg-read{font-size:11px;line-height:1.35}
  .pg-ctl{width:100%;max-width:100%;min-width:0}
  .pg-seg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));width:100%;max-width:100%}
  .pg-seg button{padding:7px 6px;text-align:center}
  .pg-chip{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .pg-stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .pg-stat{padding:10px 12px}
  .pg-stat b{font-size:26px}
  .pg-stat span{font-size:12px;overflow-wrap:anywhere}
  .pg-ins li{padding:10px 12px;font-size:13px}
  .pg-bars{height:140px}
  .pg-habit{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"name pct" "meter meter" "split split";gap:8px 10px;padding:10px 12px;margin-bottom:8px;background:#faf9f6;border-color:#e7e5e4}
  .pg-habit:last-child{margin-bottom:0}
  .pg-hname{grid-area:name}
  .pg-habit>.pg-pct:last-child{grid-area:pct}
  .pg-habit .pg-meter{grid-area:meter;display:block}
  .pg-split{grid-area:split;flex-direction:row;align-items:center;justify-content:flex-start;gap:12px}
  .pg-habit .pg-spark,.pg-habit .pg-run{display:none}
  .pg-wd{gap:4px;min-height:0;margin-top:12px}
  .pg-wd>div{padding:6px 2px 8px;gap:4px;font-size:10px;letter-spacing:-.03em}
  .pg-wdn,.pg-wd>div>span:last-child{max-width:100%;white-space:nowrap}
  .pg-track{min-height:84px}
  .pg-groups{padding-right:2px;padding-bottom:2px}
  .pg-grp{grid-template-columns:minmax(0,.9fr) minmax(0,1.2fr) 36px;gap:8px;padding:8px 10px;font-size:13px}
  .pg-grp>span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .pg-ystats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));width:100%;gap:6px}
  .pg-ystat{min-width:0;padding:8px 8px 9px}
  .pg-ystat b{font-size:22px}
  .pg-heatwrap{margin-top:12px;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;border:2px solid var(--ink);border-radius:12px;background:#faf9f6}
  .pg-year{width:max-content;min-width:100%;padding:10px 12px;border:0;background:transparent;grid-template-columns:14px max-content;column-gap:6px;row-gap:6px}
  .pg-months{grid-template-columns:repeat(53,16px);gap:3px;font-size:10px}
  .pg-heat{grid-template-columns:repeat(53,16px);grid-template-rows:repeat(7,16px);gap:3px}
  .pg-heat .pg-cell{width:16px;height:16px;min-width:16px;aspect-ratio:auto;border-radius:3px}
  .pg-dayl{grid-template-rows:repeat(7,16px);gap:3px;align-content:start;font-size:9px}
  .pg-dayl span{font-size:0;line-height:16px}
  .pg-dayl span::first-letter{font-size:9px}
  .pg-detail{padding:12px}
  .pg-days{grid-template-columns:minmax(0,1fr);padding-right:2px;padding-bottom:2px}
  .pg-days li{min-width:0}
}
@media(prefers-reduced-motion:reduce){.pg-col i{transition:none}}
`;

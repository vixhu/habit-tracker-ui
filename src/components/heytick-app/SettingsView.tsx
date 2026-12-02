"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { addDays } from "@/lib/dates";
import { useAccountProfile } from "./AccountView";
import { habitLabel } from "./labels";
import { type BuddyTheme, type ClockFormat, type DashData, type DashSettings, type LandingPage, mondayOf } from "./store";
import { Sheet, Window } from "./ui";

const ACCENTS: { id: BuddyTheme; color: string; label: string }[] = [
  { id: "yellow", color: "#fde047", label: "Yellow" },
  { id: "mint", color: "#06d6a0", label: "Mint" },
  { id: "sky", color: "#7dd3fc", label: "Sky" },
  { id: "pink", color: "#f9a8d4", label: "Pink" },
];

const LANDINGS: { id: LandingPage; label: string }[] = [
  { id: "habits", label: "Habits" },
  { id: "tasks", label: "Tasks" },
  { id: "calendar", label: "Calendar" },
  { id: "stats", label: "Progress" },
];

type SheetKind = "feedback" | "bug" | "feature" | "keys" | "news" | "about" | "zone" | null;

const ZONES = ["UTC", "America/Los_Angeles", "America/New_York", "Europe/London", "Asia/Kolkata", "Asia/Singapore", "Australia/Sydney"];

function deviceZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

const SUPPORT: { id: Exclude<SheetKind, "zone" | null>; title: string; hint: string }[] = [
  { id: "feedback", title: "Share feedback", hint: "Tell us what feels good." },
  { id: "bug", title: "Report a bug", hint: "Something went sideways." },
  { id: "feature", title: "Request a feature", hint: "An idea for what comes next." },
  { id: "keys", title: "Keyboard shortcuts", hint: "The keys that get you around." },
  { id: "news", title: "What's new", hint: "The latest little changes." },
  { id: "about", title: "About heytick", hint: "Made for humans, not machines." },
];

export default function SettingsView({
  data,
  name,
  today,
  week,
  streak,
  preview,
  onPreview,
  onChange,
  onTime,
  onFreeze,
  onAccount,
  onNote,
}: {
  data: DashData;
  name: string;
  today: string;
  week: number;
  streak: number;
  preview: boolean;
  onPreview: (open: boolean) => void;
  onChange: (patch: Partial<DashSettings>) => void;
  onTime: (value: string) => void;
  onFreeze: () => void;
  onAccount: () => void;
  onNote: (text: string) => void;
}) {
  const profile = useAccountProfile();
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [note, setNote] = useState("");
  const settings = data.settings;
  const start = mondayOf(today);
  const keptIds = new Set<string>();
  for (let index = 0; index < 7; index += 1) {
    for (const id of data.checks[addDays(start, index)] || []) keptIds.add(id);
  }
  const kept = data.habits.filter((habit) => keptIds.has(habit.id));
  const timeZone = settings.timeZone || "Asia/Kolkata";
  const zones = [...new Set([timeZone, deviceZone(), ...ZONES])];
  const displayName = name.trim() || profile.username;
  const letter = (displayName[0] || profile.username[0] || "V").toUpperCase();
  const avatar = ACCENTS.find((item) => item.id === profile.avatar)?.color ?? "#fde047";

  function sendNote() {
    const text = note.trim();
    if (!text) return;
    onNote("Heard. Thank you.");
    setNote("");
    setSheet(null);
  }

  return (
    <Window
      className="set -mb-[2.125rem] flex h-[calc(100dvh-6.375rem)] w-full min-h-0 flex-col md:mb-0 md:h-auto md:min-h-0 md:flex-1"
      bodyClassName="min-h-0 flex-1 overflow-y-auto sm:p-6"
    >
      <style>{CSS}</style>
      <h1 className="set-title">Settings</h1>
      <div className="set-stack">
        <section className="set-span">
          <div className="set-banner">
            <div className="set-who">
              <span className="set-avatar" style={{ background: avatar }} aria-hidden="true">{letter}</span>
              <div className="set-identity">
                <span className="set-name">{displayName}</span>
              </div>
            </div>
            <div className="set-banner-right">
              <div className="set-chips">
                <span className={profile.publicOn ? "set-chip on" : "set-chip"}>
                  <span className="set-dot" aria-hidden="true" />
                  {profile.publicOn ? "Public profile on" : "Public profile off"}
                </span>
                <span className="set-chip">
                  {streak}
                  <Image src="/icons8-fire.gif" alt="" width={14} height={14} className="mix-blend-multiply" />
                  streak
                </span>
              </div>
              <span className="set-vdiv" aria-hidden="true" />
              <button type="button" className="set-manage" onClick={onAccount}>
                <span>Manage account</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </section>
        <Group title="Appearance">
          <Row
            wide
            label="Theme"
            hint="Light, dark, or whatever the device is using."
            control={
              <Segment
                label="Theme"
                value={settings.theme}
                options={[
                  ["light", "Light"],
                  ["dark", "Dark"],
                  ["system", "System"],
                ]}
                onChange={(theme) => onChange({ theme })}
              />
            }
          />
          <Row
            label="Accent color"
            hint="A small splash on the active tab."
            control={
              <div className="set-swatches" role="radiogroup" aria-label="Accent color">
                {ACCENTS.map((accent) => (
                  <button
                    key={accent.id}
                    type="button"
                    role="radio"
                    aria-checked={settings.buddyTheme === accent.id}
                    aria-label={accent.label}
                    className={settings.buddyTheme === accent.id ? "on" : ""}
                    style={{ background: accent.color }}
                    onClick={() => onChange({ buddyTheme: accent.id })}
                  />
                ))}
              </div>
            }
          />
          <Row
            label="Dotted background"
            hint="A little texture for your workspace."
            control={<Toggle on={settings.dots} label="Dotted background" onToggle={() => onChange({ dots: !settings.dots })} />}
          />
        </Group>

        <Group title="Little joys">
          <Row
            label="Sound effects"
            hint="A satisfying little tick."
            control={<Toggle on={settings.sound} label="Sound effects" onToggle={() => onChange({ sound: !settings.sound })} />}
          />
          <Row
            label="Celebrations"
            hint="Confetti for showing up."
            control={<Toggle on={settings.celebrate} label="Celebrations" onToggle={() => onChange({ celebrate: !settings.celebrate })} />}
          />
          <Row
            label="Milestone celebrations"
            hint="Celebrate 7, 30, 100 days and beyond."
            control={<Toggle on={settings.milestones} label="Milestone celebrations" onToggle={() => onChange({ milestones: !settings.milestones })} />}
          />
          <Row
            label="Reduce motion"
            hint="Keep things calm and simple."
            control={<Toggle on={settings.reduceMotion} label="Reduce motion" onToggle={() => onChange({ reduceMotion: !settings.reduceMotion })} />}
          />
        </Group>

        <Group title="Preferences">
          <Row
            label="Start of the week"
            hint="Make your calendar feel right."
            control={
              <Segment
                label="Start of the week"
                value={settings.weekStart === 0 ? "sun" : "mon"}
                options={[
                  ["mon", "Monday"],
                  ["sun", "Sunday"],
                ]}
                onChange={(value) => onChange({ weekStart: value === "sun" ? 0 : 1 })}
              />
            }
          />
          <Row
            label="Day resets at"
            hint="For the night owls."
            control={<ClockField value={settings.dayReset} clock={settings.clock} onChange={(dayReset) => onChange({ dayReset })} />}
          />
          <Row
            label="Time zone"
            hint={timeZone}
            extra={
              <button type="button" className="set-text" onClick={() => setSheet("zone")}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 0 0 18M12 3a14 14 0 0 1 0 18" />
                </svg>
                Change
              </button>
            }
          />
          <Row
            wide
            label="Default landing page"
            hint="Where heytick opens."
            control={
              <Segment
                label="Default landing page"
                value={settings.landing}
                options={LANDINGS.map((item) => [item.id, item.label])}
                onChange={(landing) => onChange({ landing })}
              />
            }
          />
          <Row
            label="Time format"
            hint="How times read."
            control={
              <Segment
                label="Time format"
                value={settings.clock}
                options={[
                  ["12h", "12h"],
                  ["24h", "24h"],
                ]}
                onChange={(clock) => onChange({ clock })}
              />
            }
          />
        </Group>

        <div className="set-pair">
        <Group title="Reminders">
          <Row
            label="Gentle morning ping"
            hint="A small reminder, not an alarm."
            extra={
              settings.morningPing ? (
                <ClockField value={settings.morningTime} clock={settings.clock} label="Morning time" onChange={onTime} />
              ) : null
            }
            control={<Toggle on={settings.morningPing} label="Gentle morning ping" onToggle={() => onChange({ morningPing: !settings.morningPing })} />}
          />
          <Row
            label="Sunday recap"
            hint="A note about the week you just had."
            extra={
              <button type="button" className="set-text" onClick={() => onPreview(true)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                Preview
              </button>
            }
            control={<Toggle on={settings.sundayRecap} label="Sunday recap" onToggle={() => onChange({ sundayRecap: !settings.sundayRecap })} />}
          />
        </Group>

        <Group title="Streaks">
          <Row
            label="Auto streak freeze"
            hint="Keep a shield ready. You still freeze a day by hand."
            control={<Toggle on={settings.autoFreeze} label="Auto streak freeze" onToggle={() => onChange({ autoFreeze: !settings.autoFreeze })} />}
          />
          <Row
            label="Shields"
            hint={`${data.shields} left.`}
            extra={
              <button type="button" className="set-text" onClick={onFreeze}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 2v20M4.9 7l14.2 10M19.1 7 4.9 17" />
                </svg>
                Freeze today
              </button>
            }
          />
        </Group>
        </div>

        <section className="set-span">
          <h2 className="set-title">Support & feedback</h2>
          <div className="set-tiles">
            {SUPPORT.map((item) => (
              <button
                key={item.id}
                type="button"
                className="set-tile"
                onClick={() => {
                  if (item.id === "feedback" || item.id === "bug" || item.id === "feature") setNote("");
                  setSheet(item.id);
                }}
              >
                <span className="ico" aria-hidden="true"><SupportIcon id={item.id} /></span>
                <span className="set-tile-copy">
                  <span className="set-tile-title">{item.title}</span>
                  <span className="set-tile-hint">{item.hint}</span>
                </span>
                <span className="set-arrow" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      </div>

      {sheet === "feedback" || sheet === "bug" || sheet === "feature" ? (
        <Sheet title={sheet} onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">{sheet === "bug" ? "Report a bug" : sheet === "feature" ? "Request a feature" : "Share feedback"}</h2>
          <label className="set-field">
            {sheet === "bug" ? "What went sideways?" : sheet === "feature" ? "What would feel good?" : "What's on your mind?"}
            <textarea value={note} onChange={(event) => setNote(event.target.value)} rows={4} />
          </label>
          <div className="set-actions">
            <button type="button" className="set-text" onClick={() => setSheet(null)}>
              Cancel
            </button>
            <button type="button" className="set-logout-btn" onClick={sendNote}>
              Send
            </button>
          </div>
        </Sheet>
      ) : null}
      {sheet === "keys" ? (
        <Sheet title="shortcuts" onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">Keyboard shortcuts</h2>
          <ul className="set-keys">
            <li><kbd>N</kbd> New task</li>
            <li><kbd>Shift</kbd> + <kbd>Enter</kbd> Add another</li>
            <li><kbd>E</kbd> Edit the open task</li>
            <li><kbd>Del</kbd> Delete a task</li>
            <li><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>T</kbd> Quick check-in</li>
            <li><kbd>Esc</kbd> Close what is open</li>
          </ul>
        </Sheet>
      ) : null}
      {sheet === "news" ? (
        <Sheet title="whats new" onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">What&apos;s new</h2>
          <ul className="set-news">
            <li>Progress keeps a full year, and a day opens into the habits behind it.</li>
            <li>The sidebar stays put while Progress scrolls.</li>
            <li>Settings grew a few little joys.</li>
          </ul>
        </Sheet>
      ) : null}
      {sheet === "about" ? (
        <Sheet title="about" onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">About heytick</h2>
          <p className="set-about">A small place to keep habits, tasks, and the days you showed up. Made for humans, not machines.</p>
        </Sheet>
      ) : null}
      {sheet === "zone" ? (
        <Sheet title="time zone" onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">Time zone</h2>
          <p className="set-hint">Today and the day reset follow this zone.</p>
          <ul className="set-zones">
            {zones.map((zone) => (
              <li key={zone}>
                <button
                  type="button"
                  className={zone === timeZone ? "on" : ""}
                  onClick={() => {
                    onChange({ timeZone: zone });
                    setSheet(null);
                  }}
                >
                  {zone}
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      ) : null}
      {preview ? (
        <Sheet title="recap" onClose={() => onPreview(false)}>
          <p className="set-sheet-title">{week}%</p>
          <p className="set-hint">kept this week</p>
          <p className="set-recap">{streak} day streak</p>
          {kept.length ? (
            <ul className="set-news">
              {kept.map((habit) => (
                <li key={habit.id}>{habitLabel(habit.name)}</li>
              ))}
            </ul>
          ) : (
            <p className="set-hint">No habits kept this week.</p>
          )}
        </Sheet>
      ) : null}
    </Window>
  );
}

function Group({ title, children, span = false }: { title: string; children: ReactNode; span?: boolean }) {
  return (
    <section className={span ? "set-span" : undefined}>
      <h2 className="set-title">{title}</h2>
      <div className="set-card">{children}</div>
    </section>
  );
}

function Row({ label, hint, extra, control, wide = false }: { label: string; hint: string; extra?: ReactNode; control?: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "set-row set-wide" : "set-row"}>
      <div>
        <p className="set-label">{label}</p>
        <p className="set-hint">{hint}</p>
      </div>
      <div className="set-controls">
        {extra}
        {control}
      </div>
    </div>
  );
}

function Toggle({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={on ? "set-toggle on" : "set-toggle"} onClick={onToggle}>
      <span />
    </button>
  );
}

function Segment<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (value: T) => void;
}) {
  return (
    <div className="set-seg" role="radiogroup" aria-label={label}>
      {options.map(([id, text]) => (
        <button key={id} type="button" role="radio" aria-checked={value === id} className={value === id ? "on" : ""} onClick={() => onChange(id)}>
          {text}
        </button>
      ))}
    </div>
  );
}

function ClockField({ value, clock, onChange, label = "Time" }: { value: string; clock: ClockFormat; onChange: (value: string) => void; label?: string }) {
  return (
    <label className="set-clock">
      <span>{formatClock(value, clock)}</span>
      <input
        aria-label={label}
        type="time"
        value={value.slice(0, 5)}
        onChange={(event) => onChange(event.target.value)}
        onClick={(event) => event.currentTarget.showPicker?.()}
      />
    </label>
  );
}

function SupportIcon({ id }: { id: Exclude<SheetKind, "zone" | null> }) {
  const common = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "#1c1917", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (id === "feedback") return <svg {...common}><path d="M5 6h14v9H8l-3 3V6z" /></svg>;
  if (id === "bug") return <svg {...common}><path d="M8 9h8v6a4 4 0 0 1-8 0V9z" /><path d="M12 9V6M8 13H5M19 13h-3M8 7 6 5M16 7l2-2M8 17l-2 2M16 17l2 2" /></svg>;
  if (id === "feature") return <svg {...common}><path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2" /><circle cx="12" cy="12" r="3" /></svg>;
  if (id === "keys") return <svg {...common}><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M7 10h.01M12 10h.01M17 10h.01M8 14h8" /></svg>;
  if (id === "news") return <svg {...common}><path d="M5 6h11v12H5z" /><path d="M16 9h3v9H8" /><path d="M8 10h5M8 13h5" /></svg>;
  return <svg {...common}><circle cx="12" cy="12" r="8" /><path d="M12 11v5M12 8h.01" /></svg>;
}

function formatClock(value: string, clock: ClockFormat) {
  const [hourRaw, minuteRaw] = value.split(":");
  const hour = Number(hourRaw);
  const minute = Number(minuteRaw);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return value;
  if (clock === "24h") return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  const suffix = hour >= 12 ? "PM" : "AM";
  const shown = hour % 12 || 12;
  return `${shown}:${String(minute).padStart(2, "0")} ${suffix}`;
}

const CSS = `
.heytick-app .set h1.set-title,.heytick-app .set h2.set-title,.heytick-app .set h2.set-sheet-title{margin:0;font-family:inherit;font-weight:700;letter-spacing:-.035em}
.heytick-app .set h1.set-title{font-size:clamp(40px,5vw,52px);line-height:1.05}
.heytick-app .set h2.set-title{margin:0 0 12px;font-size:28px;line-height:1.15}
.set{container:settings / inline-size}
.set-stack{display:grid;grid-template-columns:1fr;row-gap:36px;margin-top:28px;align-items:stretch}
.set-stack>section,.set-pair>section{display:flex;flex-direction:column;min-width:0}
.set-pair{display:flex;flex-direction:column;gap:36px;min-width:0}
.heytick-app .set.os-window{overflow:visible}
.set-card{container-type:inline-size;display:flex;flex:1;flex-direction:column;margin:0;padding:0;background:#fff;border:2px solid #1c1917;border-radius:14px;box-shadow:3px 3px 0 #1c1917;overflow:hidden}
.set-banner{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px 20px;width:100%;padding:18px 20px;border:2px solid #1c1917;border-radius:14px;background:#fff;box-shadow:3px 3px 0 #1c1917;text-align:left}
.set-who{display:flex;align-items:center;gap:14px;min-width:0}
.set-identity{display:grid;gap:3px;min-width:0}
.set-avatar{display:grid;place-items:center;width:52px;height:52px;flex:0 0 52px;border:2px solid #1c1917;border-radius:999px;box-shadow:2px 2px 0 #1c1917;font-size:20px;font-weight:700}
.set-name{margin:0;font-size:20px;font-weight:700;line-height:1.15;letter-spacing:-.02em}
.set-banner-right{display:flex;flex-wrap:wrap;align-items:center;gap:12px 14px;margin-left:auto}
.set-chips{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.set-chip{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border:2px solid #1c1917;border-radius:999px;background:#f5f5f4;font-size:12px;font-weight:700;line-height:1}
.set-chip.on{background:#bbf7d0}
.set-dot{width:7px;height:7px;border-radius:999px;border:1.5px solid #1c1917;background:#a8a29e}
.set-chip.on .set-dot{background:#16a34a}
.set-chip img{width:14px;height:14px}
.set-vdiv{width:1px;height:26px;background:#e7e5e4}
.set-manage{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 16px;border:2px solid #1c1917;border-radius:999px;background:var(--tick-accent,#fde047);box-shadow:2px 3px 0 #1c1917;font-size:14px;font-weight:700;cursor:pointer;transition:transform .14s ease,box-shadow .14s ease}
.set-manage:hover{transform:translate(-1px,-1px);box-shadow:4px 4px 0 #1c1917}
.set-manage:active{transform:translate(1px,1px);box-shadow:1px 1px 0 #1c1917}
.set-tiles{display:grid;grid-template-columns:1fr;gap:12px}
.set-tile{display:flex;align-items:center;gap:12px;min-height:84px;padding:14px;border:2px solid #1c1917;border-radius:14px;background:#fff;box-shadow:3px 3px 0 #1c1917;text-align:left;cursor:pointer;transition:transform .14s ease,box-shadow .14s ease,background-color .14s ease}
.set-tile:hover{transform:translate(-1px,-1px);background:#fff7cc;box-shadow:5px 5px 0 #1c1917}
.set-tile:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #1c1917}
.ico{display:grid;place-items:center;width:36px;height:36px;flex:0 0 36px;border:2px solid #1c1917;border-radius:10px;background:var(--tick-accent,#fde047)}
.set-tile-copy{display:grid;gap:2px;min-width:0;flex:1}
.set-tile-title{font-size:14px;font-weight:700;line-height:1.3}
.set-tile-hint{overflow:hidden;font-size:13px;line-height:1.35;color:#78716c;text-overflow:ellipsis;white-space:nowrap}
.set-arrow{flex:0 0 auto;width:8px;height:8px;border-right:2px solid #1c1917;border-bottom:2px solid #1c1917;transform:rotate(-45deg);transition:transform .14s ease}
.set-tile:hover .set-arrow{transform:translateX(4px) rotate(-45deg)}
.set-hint{margin:2px 0 0;font-size:13px;line-height:1.35;color:#78716c}
.set-label{margin:0;font-size:14px;font-weight:650;line-height:1.3}
.set-row{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:64px;padding:12px 20px}
.set-card>.set-row+.set-row{border-top:2px solid #efece6}
.set-controls{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:10px;min-width:0}
.set-text{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 14px;border:2px solid #1c1917;border-radius:999px;background:#fff;box-shadow:2px 2px 0 #1c1917;font-size:13px;font-weight:700;cursor:pointer;transition:transform .14s ease,box-shadow .14s ease,background-color .14s ease}
.set-text:hover{transform:translate(-1px,-1px);background:#fffbeb;box-shadow:3px 3px 0 #1c1917}
.set-text:active{transform:translate(1px,1px);box-shadow:1px 1px 0 #1c1917}
.set-seg{display:inline-flex;align-items:stretch;height:38px;max-width:100%;overflow:hidden;background:#fff;border:2px solid #1c1917;border-radius:999px;box-shadow:2px 3px 0 #1c1917}
.set-seg button{display:inline-flex;align-items:center;height:100%;padding:0 14px;border:0;background:#fff;font-size:14px;font-weight:700;line-height:1;white-space:nowrap}
.set-seg button+button{border-left:2px solid #1c1917}
.set-seg button.on{background:var(--tick-accent,#fde047)}
.set-toggle{position:relative;box-sizing:border-box;flex:0 0 auto;width:64px;height:38px;padding:0;border:2px solid #1c1917;border-radius:999px;background:#fff;box-shadow:2px 2px 0 #1c1917;line-height:0}
.set-toggle span{position:absolute;top:4px;left:4px;box-sizing:border-box;width:26px;height:26px;border:2px solid #1c1917;border-radius:999px;background:#fff}
.set-toggle.on{background:var(--tick-accent,#fde047)}
.set-toggle.on span{left:30px}
.set-swatches{display:flex;align-items:center;gap:8px;height:38px}
.set-swatches button{width:32px;height:32px;padding:0;border:2px solid #1c1917;border-radius:999px;box-shadow:none}
.set-swatches button.on{box-shadow:2px 2px 0 #1c1917}
.set-clock{position:relative;display:inline-flex;align-items:center;justify-content:center;height:38px;min-width:104px;padding:0 14px;border:2px solid #1c1917;border-radius:999px;background:#fff;box-shadow:2px 3px 0 #1c1917;font-size:14px;font-weight:700;line-height:1}
.set-clock input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.set-lead{margin-top:auto;padding:12px 20px;border-top:2px solid #efece6;font-size:14px;color:#78716c}
.set-logout-btn{display:inline-flex;align-items:center;height:38px;padding:0 16px;border:2px solid #1c1917;border-radius:999px;background:var(--tick-accent,#fde047);box-shadow:2px 3px 0 #1c1917;font-size:14px;font-weight:700}
.set-zones{display:grid;gap:8px;margin:12px 0 0;padding:0;list-style:none}
.set-zones button{width:100%;padding:8px 10px;border:2px solid #1c1917;border-radius:12px;background:#fff;font-size:14px;font-weight:700;text-align:left}
.set-zones button.on{background:var(--tick-accent,#fde047)}
.set-sheet-title{margin:0 0 8px;font-family:inherit;font-weight:700;font-size:28px;letter-spacing:-.03em}
.set-field{display:grid;gap:6px;margin-top:12px;font-size:13px;font-weight:700}
.set-field input,.set-field textarea{width:100%;padding:8px 10px;border:2px solid #1c1917;border-radius:12px;background:#fff;font:inherit;font-weight:400}
.set-actions{display:flex;justify-content:flex-end;align-items:center;gap:12px;margin-top:16px}
.set-warn{margin:8px 0 0;font-size:13px;color:#b42318}
.set-keys,.set-news{display:grid;gap:8px;margin:12px 0 0;padding:0;list-style:none;font-size:14px}
.set-keys kbd{padding:1px 6px;border:2px solid #1c1917;border-radius:6px;background:#fff;font-family:inherit;font-size:12px}
.set-about,.set-recap{margin:8px 0 0;font-size:15px}
@container settings (min-width:640px){
  .set-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@container settings (min-width:900px){
  .set-stack{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:28px}
  .set-span{grid-column:1 / -1}
  .set-tiles{grid-template-columns:repeat(3,minmax(0,1fr))}
  .set-stack>section,.set-pair{height:100%}
  .set-pair>section{flex:1}
}
@container settings (max-width:640px){
  .set-banner-right{margin-left:0;width:100%;justify-content:space-between}
  .set-vdiv{display:none}
}
@media (prefers-reduced-motion:reduce){
  .set-banner,.set-manage,.set-tile,.set-arrow{transition:none}
}
@container(max-width:480px){
  .set-row.set-wide{flex-wrap:wrap}
  .set-row.set-wide .set-controls{justify-content:stretch;width:100%}
  .set-row.set-wide .set-seg{width:100%}
  .set-row.set-wide .set-seg button{flex:1 1 0;justify-content:center;padding:0 4px}
}
`;

"use client";

import { useState, type ReactNode } from "react";
import { addDays } from "@/lib/dates";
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

type SheetKind = "feedback" | "bug" | "feature" | "keys" | "news" | "about" | "reset" | "delete" | null;

export default function SettingsView({
  data,
  today,
  week,
  streak,
  preview,
  onPreview,
  onChange,
  onTime,
  onFreeze,
  onExportJson,
  onExportCsv,
  onResetProgress,
  onDeleteAccount,
  onSignOut,
  onNote,
}: {
  data: DashData;
  today: string;
  week: number;
  streak: number;
  preview: boolean;
  onPreview: (open: boolean) => void;
  onChange: (patch: Partial<DashSettings>) => void;
  onTime: (value: string) => void;
  onFreeze: () => void;
  onExportJson: () => void;
  onExportCsv: () => void;
  onResetProgress: () => void;
  onDeleteAccount: () => void;
  onSignOut: () => void;
  onNote: (text: string) => void;
}) {
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [note, setNote] = useState("");
  const settings = data.settings;
  const start = mondayOf(today);
  const keptIds = new Set<string>();
  for (let index = 0; index < 7; index += 1) {
    for (const id of data.checks[addDays(start, index)] || []) keptIds.add(id);
  }
  const kept = data.habits.filter((habit) => keptIds.has(habit.id));

  function sendNote() {
    const text = note.trim();
    if (!text) return;
    onNote("Heard. Thank you.");
    setNote("");
    setSheet(null);
  }

  return (
    <Window className="set w-full" bodyClassName="sm:p-6">
      <style>{CSS}</style>
      <h1 className="set-title">Settings</h1>
      <div className="set-stack">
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
                Freeze today
              </button>
            }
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

        <Group title="Data">
          <p className="set-lead">Your lists stay on this device.</p>
          <Row label="Export JSON" hint="Download this account’s lists." extra={<TextButton onClick={onExportJson}>Export</TextButton>} />
          <Row label="Export CSV" hint="A spreadsheet of checks." extra={<TextButton onClick={onExportCsv}>Export</TextButton>} />
        </Group>

        <Group title="Support & feedback">
          <LinkRow label="Share feedback" onClick={() => { setNote(""); setSheet("feedback"); }} />
          <LinkRow label="Report a bug" onClick={() => { setNote(""); setSheet("bug"); }} />
          <LinkRow label="Request a feature" onClick={() => { setNote(""); setSheet("feature"); }} />
          <LinkRow label="Keyboard shortcuts" onClick={() => setSheet("keys")} />
          <LinkRow label="What's new" onClick={() => setSheet("news")} />
          <LinkRow label="About heytick" onClick={() => setSheet("about")} />
        </Group>

        <Group title="Danger zone" span>
          <Row
            label="Reset progress"
            hint="Start fresh without deleting your habits."
            extra={
              <button type="button" className="set-danger" onClick={() => setSheet("reset")}>
                Reset
              </button>
            }
          />
          <Row
            label="Delete account"
            hint="Permanently delete your account and data."
            extra={
              <button type="button" className="set-danger bad" onClick={() => setSheet("delete")}>
                Delete
              </button>
            }
          />
        </Group>

        <div className="set-logout set-span">
          <button type="button" className="set-logout-btn" onClick={onSignOut}>
            Log out
          </button>
        </div>
      </div>
      <p className="set-foot">made for humans, not machines.</p>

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
      {sheet === "reset" ? (
        <Sheet title="reset progress" onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">Reset progress?</h2>
          <p className="set-hint">Checks and finished tasks clear. Your habits stay.</p>
          <div className="set-actions">
            <button type="button" className="set-text" onClick={() => setSheet(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="set-danger"
              onClick={() => {
                setSheet(null);
                onResetProgress();
              }}
            >
              Reset
            </button>
          </div>
        </Sheet>
      ) : null}
      {sheet === "delete" ? (
        <Sheet title="delete account" onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">Delete account?</h2>
          <p className="set-hint">This removes the local account and the lists on this device.</p>
          <div className="set-actions">
            <button type="button" className="set-text" onClick={() => setSheet(null)}>
              Cancel
            </button>
            <button type="button" className="set-danger bad" onClick={onDeleteAccount}>
              Delete
            </button>
          </div>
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

function LinkRow({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="set-linkrow" onClick={onClick}>
      {label}
    </button>
  );
}

function TextButton({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" className="set-text" onClick={onClick}>
      {children}
    </button>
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
.heytick-app .set h2.set-title{font-size:28px;line-height:1.15}
.set{container:settings / inline-size}
.set-stack{margin-top:20px}
.set-stack>section{container:setgroup / inline-size;min-width:0;margin:0 0 12px}
.set-stack>.set-logout{margin:4px 0 0}
.heytick-app .set.os-window{overflow:visible}
.set-card{container-type:inline-size;margin-top:10px;padding:2px 16px;background:#fff;border:2px solid #1c1917;border-radius:14px;box-shadow:3px 3px 0 #1c1917}
.set-profile{display:flex;align-items:center;gap:12px;padding:14px 0;border-bottom:1px solid #f0eeea}
.set-avatar{display:grid;place-items:center;width:44px;height:44px;flex:0 0 44px;border:2px solid #1c1917;border-radius:999px;background:var(--tick-accent,#fde047);font-size:18px;font-weight:700}
.set-name{margin:0;font-size:16px;font-weight:700}
.set-hint{margin:2px 0 0;font-size:13px;line-height:1.35;color:#78716c}
.set-label{margin:0;font-size:14px;font-weight:650;line-height:1.3}
.set-row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px 18px;padding:14px 0;border-bottom:1px solid #f0eeea}
.set-card>.set-row:last-child,.set-linkrow:last-child{border-bottom:0}
.set-controls{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:10px;min-width:0}
.set-linkrow{display:flex;align-items:center;justify-content:space-between;width:100%;padding:14px 0;border:0;border-bottom:1px solid #f0eeea;background:transparent;font-size:14px;font-weight:650;text-align:left}
.set-linkrow::after{content:">";font-size:16px;line-height:1;color:#78716c}
.set-linkrow:hover{color:#111}
.set-text{border:0;background:transparent;font-size:13px;font-weight:700;text-decoration:underline;text-underline-offset:3px}
.set-seg{display:inline-flex;max-width:100%;overflow:hidden;background:#fff;border:2px solid #1c1917;border-radius:999px;box-shadow:2px 3px 0 #1c1917}
.set-seg button{padding:6px 12px;border:0;background:#fff;font-size:13px;font-weight:700;line-height:1.2;white-space:nowrap}
.set-seg button+button{border-left:2px solid #1c1917}
.set-seg button.on{background:var(--tick-accent,#fde047)}
.set-toggle{position:relative;box-sizing:border-box;flex:0 0 auto;width:52px;height:30px;padding:0;border:2px solid #1c1917;border-radius:999px;background:#fff;box-shadow:2px 2px 0 #1c1917;line-height:0}
.set-toggle span{position:absolute;top:2px;left:2px;box-sizing:border-box;width:22px;height:22px;border:2px solid #1c1917;border-radius:999px;background:#fff}
.set-toggle.on{background:var(--tick-accent,#fde047)}
.set-toggle.on span{left:24px}
.set-swatches{display:flex;gap:8px}
.set-swatches button{width:28px;height:28px;padding:0;border:2px solid #1c1917;border-radius:999px;box-shadow:none}
.set-swatches button.on{box-shadow:2px 2px 0 #1c1917}
.set-clock{position:relative;display:inline-flex;align-items:center;justify-content:center;min-width:96px;padding:6px 12px;border:2px solid #1c1917;border-radius:999px;background:#fff;box-shadow:2px 3px 0 #1c1917;font-size:13px;font-weight:700;line-height:1.2}
.set-clock input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.set-lead{margin:12px 0 0;font-size:13px;color:#78716c}
.set-danger{padding:6px 12px;border:2px solid #1c1917;border-radius:999px;background:#fff;box-shadow:2px 2px 0 #1c1917;font-size:13px;font-weight:700}
.set-danger.bad{color:#b42318}
.set-logout{display:flex;justify-content:flex-end}
.set-logout-btn{padding:8px 16px;border:2px solid #1c1917;border-radius:999px;background:var(--tick-accent,#fde047);box-shadow:2px 3px 0 #1c1917;font-size:14px;font-weight:700}
.set-foot{margin:16px 0 4px;text-align:center;font-size:13px;color:#78716c}
.set-sheet-title{margin:0 0 8px;font-family:inherit;font-weight:700;font-size:28px;letter-spacing:-.03em}
.set-field{display:grid;gap:6px;margin-top:12px;font-size:13px;font-weight:700}
.set-field input,.set-field textarea{width:100%;padding:8px 10px;border:2px solid #1c1917;border-radius:12px;background:#fff;font:inherit;font-weight:400}
.set-actions{display:flex;justify-content:flex-end;align-items:center;gap:12px;margin-top:16px}
.set-warn{margin:8px 0 0;font-size:13px;color:#b42318}
.set-keys,.set-news{display:grid;gap:8px;margin:12px 0 0;padding:0;list-style:none;font-size:14px}
.set-keys kbd{padding:1px 6px;border:2px solid #1c1917;border-radius:6px;background:#fff;font-family:inherit;font-size:12px}
.set-about,.set-recap{margin:8px 0 0;font-size:15px}
@container settings (min-width:960px){
  .set-stack{columns:2;column-gap:12px}
  .set-stack>section,.set-stack>.set-logout{break-inside:avoid}
  .set-span{column-span:all}
}
@container setgroup (min-width:500px){
  .set-card{display:grid;grid-template-columns:minmax(0,1fr) max-content;align-content:start}
  .set-profile,.set-linkrow,.set-lead{grid-column:1 / -1}
  .set-row{grid-column:1 / -1;grid-template-columns:subgrid}
  .set-seg{width:100%;min-width:max-content}
  .set-seg button{flex:1 1 0;text-align:center}
}
@container(max-width:480px){
  .set-row.set-wide{grid-template-columns:minmax(0,1fr);gap:10px}
  .set-row.set-wide .set-controls{justify-content:stretch}
  .set-row.set-wide .set-seg{width:100%;min-width:0}
  .set-row.set-wide .set-seg button{flex:1 1 0;padding:8px 4px}
}
`;

"use client";

import { useState, type ReactNode } from "react";
import { addDays } from "@/lib/dates";
import { habitLabel } from "./labels";
import { type BuddyTheme, type ClockFormat, type DashData, type DashSettings, type LandingPage, mondayOf } from "./store";
import { Sheet, Switch, Window } from "./ui";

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

type SheetKind = "profile" | "password" | "feedback" | "bug" | "feature" | "keys" | "news" | "about" | "reset" | "delete" | null;

export default function SettingsView({
  data,
  today,
  week,
  streak,
  preview,
  name,
  email,
  onPreview,
  onChange,
  onProfile,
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
  name: string;
  email: string;
  onPreview: (open: boolean) => void;
  onChange: (patch: Partial<DashSettings>) => void;
  onProfile: (nextName: string, nextEmail: string) => void;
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
  const [profileName, setProfileName] = useState(name);
  const [profileEmail, setProfileEmail] = useState(email);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [passwordNote, setPasswordNote] = useState("");
  const [note, setNote] = useState("");
  const settings = data.settings;
  const letter = (name.trim()[0] || "V").toUpperCase();
  const start = mondayOf(today);
  const keptIds = new Set<string>();
  for (let index = 0; index < 7; index += 1) {
    for (const id of data.checks[addDays(start, index)] || []) keptIds.add(id);
  }
  const kept = data.habits.filter((habit) => keptIds.has(habit.id));

  function openProfile() {
    setProfileName(name);
    setProfileEmail(email);
    setSheet("profile");
  }

  function saveProfile() {
    const nextName = profileName.trim();
    const nextEmail = profileEmail.trim();
    if (!nextName) return;
    onProfile(nextName, nextEmail || email);
    setSheet(null);
    onNote("Profile updated on this device.");
  }

  function savePassword() {
    if (password.length < 8) {
      setPasswordNote("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setPasswordNote("Those two don't match yet.");
      return;
    }
    setPassword("");
    setConfirm("");
    setPasswordNote("");
    setSheet(null);
    onNote("This demo keeps the sign-in on this device. Nothing was sent.");
  }

  function sendNote() {
    const text = note.trim();
    if (!text) return;
    onNote("Heard. Thank you.");
    setNote("");
    setSheet(null);
  }

  return (
    <Window className="set mx-auto w-full max-w-[720px]" bodyClassName="sm:p-6">
      <style>{CSS}</style>
      <h1 className="set-title">Settings</h1>
      <div className="set-stack">
        <Group title="Account">
          <div className="set-profile">
            <span className="set-avatar" aria-hidden="true">
              {letter}
            </span>
            <div>
              <p className="set-name">{name}</p>
              <p className="set-hint">Manage your personal profile.</p>
            </div>
          </div>
          <Row label="Email address" hint={email || "Add an email when you want one."} extra={<TextButton onClick={openProfile}>Manage</TextButton>} />
          <button type="button" className="set-linkrow" onClick={() => { setPasswordNote(""); setSheet("password"); }}>
            Change password
          </button>
        </Group>

        <Group title="Appearance">
          <Row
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
            control={<Switch on={settings.dots} label="Dotted background" onToggle={() => onChange({ dots: !settings.dots })} />}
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
            hint={settings.clock === "12h" ? "12h" : "24h"}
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
            control={<Switch on={settings.morningPing} label="Gentle morning ping" onToggle={() => onChange({ morningPing: !settings.morningPing })} />}
          />
          <Row
            label="Sunday recap"
            hint="A note about the week you just had."
            extra={
              <button type="button" className="set-text" onClick={() => onPreview(true)}>
                Preview
              </button>
            }
            control={<Switch on={settings.sundayRecap} label="Sunday recap" onToggle={() => onChange({ sundayRecap: !settings.sundayRecap })} />}
          />
        </Group>

        <Group title="Streaks">
          <Row
            label="Auto streak freeze"
            hint="Keep a shield ready. You still freeze a day by hand."
            control={<Switch on={settings.autoFreeze} label="Auto streak freeze" onToggle={() => onChange({ autoFreeze: !settings.autoFreeze })} />}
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
            control={<Switch on={settings.sound} label="Sound effects" onToggle={() => onChange({ sound: !settings.sound })} />}
          />
          <Row
            label="Celebrations"
            hint="Confetti for showing up."
            control={<Switch on={settings.celebrate} label="Celebrations" onToggle={() => onChange({ celebrate: !settings.celebrate })} />}
          />
          <Row
            label="Milestone celebrations"
            hint="Celebrate 7, 30, 100 days and beyond."
            control={<Switch on={settings.milestones} label="Milestone celebrations" onToggle={() => onChange({ milestones: !settings.milestones })} />}
          />
          <Row
            label="Reduce motion"
            hint="Keep things calm and simple."
            control={<Switch on={settings.reduceMotion} label="Reduce motion" onToggle={() => onChange({ reduceMotion: !settings.reduceMotion })} />}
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

        <Group title="Danger zone">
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

        <div className="set-logout">
          <button type="button" className="set-logout-btn" onClick={onSignOut}>
            Log out
          </button>
        </div>
      </div>
      <p className="set-foot">made for humans, not machines.</p>

      {sheet === "profile" ? (
        <Sheet title="profile" onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">Your profile</h2>
          <label className="set-field">
            Name
            <input value={profileName} onChange={(event) => setProfileName(event.target.value)} />
          </label>
          <label className="set-field">
            Email address
            <input value={profileEmail} onChange={(event) => setProfileEmail(event.target.value)} inputMode="email" />
          </label>
          <div className="set-actions">
            <button type="button" className="set-text" onClick={() => setSheet(null)}>
              Cancel
            </button>
            <button type="button" className="set-logout-btn" onClick={saveProfile}>
              Save
            </button>
          </div>
        </Sheet>
      ) : null}
      {sheet === "password" ? (
        <Sheet title="password" onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">Change password</h2>
          <p className="set-hint">This demo signs you in on this device. A new password is not sent anywhere.</p>
          <label className="set-field">
            New password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" />
          </label>
          <label className="set-field">
            Confirm
            <input type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} autoComplete="new-password" />
          </label>
          {passwordNote ? <p className="set-warn">{passwordNote}</p> : null}
          <div className="set-actions">
            <button type="button" className="set-text" onClick={() => setSheet(null)}>
              Cancel
            </button>
            <button type="button" className="set-logout-btn" onClick={savePassword}>
              Update
            </button>
          </div>
        </Sheet>
      ) : null}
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

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="set-title">{title}</h2>
      <div className="set-card">{children}</div>
    </section>
  );
}

function Row({ label, hint, extra, control }: { label: string; hint: string; extra?: ReactNode; control?: ReactNode }) {
  return (
    <div className="set-row">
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
      <input aria-label={label} type="time" value={value.slice(0, 5)} onChange={(event) => onChange(event.target.value)} />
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
.set-stack{display:grid;gap:28px;margin-top:28px}
.set-card{margin-top:10px;padding:4px 16px;background:#fff;border:2px solid #1c1917;border-radius:14px;box-shadow:3px 3px 0 #1c1917}
.set-profile{display:flex;align-items:center;gap:12px;padding:14px 0;border-bottom:1px solid #f0eeea}
.set-avatar{display:grid;place-items:center;width:44px;height:44px;border:2px solid #1c1917;border-radius:999px;background:var(--tick-accent,#fde047);font-size:18px;font-weight:700}
.set-name{margin:0;font-size:16px;font-weight:700}
.set-hint{margin:2px 0 0;font-size:13px;color:#78716c}
.set-label{margin:0;font-size:14px}
.set-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 16px;padding:14px 0;border-bottom:1px solid #f0eeea}
.set-row:last-child,.set-linkrow:last-child{border-bottom:0}
.set-controls{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:10px}
.set-linkrow{display:flex;width:100%;padding:14px 0;border:0;border-bottom:1px solid #f0eeea;background:transparent;font-size:14px;text-align:left}
.set-text{border:0;background:transparent;font-size:13px;font-weight:700;text-decoration:underline;text-underline-offset:3px}
.set-seg{display:inline-flex;overflow:hidden;background:#fff;border:2px solid #1c1917;border-radius:999px;box-shadow:2px 3px 0 #1c1917}
.set-seg button{padding:6px 12px;border:0;background:#fff;font-size:13px;font-weight:700}
.set-seg button+button{border-left:2px solid #1c1917}
.set-seg button.on{background:var(--tick-accent,#fde047)}
.set-swatches{display:flex;gap:8px}
.set-swatches button{width:28px;height:28px;padding:0;border:2px solid transparent;border-radius:999px;box-shadow:0 0 0 2px transparent}
.set-swatches button.on{border-color:#fff;box-shadow:0 0 0 2px #1c1917}
.set-clock{position:relative;display:inline-flex;align-items:center;min-width:92px;padding:6px 12px;border:2px solid #1c1917;border-radius:999px;background:#fff;box-shadow:2px 3px 0 #1c1917;font-size:13px;font-weight:700}
.set-clock input{position:absolute;inset:0;opacity:0;cursor:pointer}
.set-lead{margin:12px 0 0;font-size:13px;color:#78716c}
.set-danger{padding:6px 12px;border:2px solid #1c1917;border-radius:999px;background:#fff;box-shadow:2px 2px 0 #1c1917;font-size:13px;font-weight:700}
.set-danger.bad{color:#b42318}
.set-logout{display:flex;justify-content:flex-end}
.set-logout-btn{padding:8px 16px;border:2px solid #1c1917;border-radius:999px;background:var(--tick-accent,#fde047);box-shadow:2px 3px 0 #1c1917;font-size:14px;font-weight:700}
.set-foot{margin:28px 0 4px;text-align:center;font-size:13px;color:#78716c}
.set-sheet-title{margin:0 0 8px;font-family:inherit;font-weight:700;font-size:28px;letter-spacing:-.03em}
.set-field{display:grid;gap:6px;margin-top:12px;font-size:13px;font-weight:700}
.set-field input,.set-field textarea{width:100%;padding:8px 10px;border:2px solid #1c1917;border-radius:12px;background:#fff;font:inherit;font-weight:400}
.set-actions{display:flex;justify-content:flex-end;align-items:center;gap:12px;margin-top:16px}
.set-warn{margin:8px 0 0;font-size:13px;color:#b42318}
.set-keys,.set-news{display:grid;gap:8px;margin:12px 0 0;padding:0;list-style:none;font-size:14px}
.set-keys kbd{padding:1px 6px;border:2px solid #1c1917;border-radius:6px;background:#fff;font-family:inherit;font-size:12px}
.set-about,.set-recap{margin:8px 0 0;font-size:15px}
@media(max-width:720px){.set-seg{max-width:100%}.set-seg button{padding:6px 10px}}
`;

"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { addDays } from "@/lib/dates";
import { patchAccountProfile, useAccountProfile } from "./AccountView";
import { habitLabel } from "./labels";
import { type BuddyTheme, type ClockFormat, type DashData, type DashSettings, type DateFormat, type HabitFrequency, type LandingPage, mondayOf } from "./store";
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

type SheetKind = "feedback" | "bug" | "feature" | "keys" | "help" | "zone" | "name" | "username" | "email" | "password" | "habits" | "social" | "reset" | "delete" | "invoices" | "payments" | "add-payment" | null;
type SocialId = "x" | "instagram" | "github" | "linkedin" | "website";

const SOCIALS: { id: SocialId; label: string }[] = [
  { id: "x", label: "X" },
  { id: "instagram", label: "Instagram" },
  { id: "github", label: "GitHub" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "website", label: "Website" },
];
type SupportId = "feedback" | "bug" | "feature" | "keys" | "help" | "news" | "about";

const ZONES = ["UTC", "America/Los_Angeles", "America/New_York", "Europe/London", "Asia/Kolkata", "Asia/Singapore", "Australia/Sydney"];

function deviceZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

const SUPPORT: { id: SupportId; title: string; hint: string; href?: string }[] = [
  { id: "help", title: "Help centre", hint: "Short answers for the everyday stuff." },
  { id: "feedback", title: "Share feedback", hint: "Tell us what feels good." },
  { id: "bug", title: "Report a bug", hint: "Something went sideways." },
  { id: "keys", title: "Keyboard shortcuts", hint: "The keys that get you around." },
  { id: "news", title: "What's new", hint: "The latest little changes.", href: "/whats-new" },
  { id: "about", title: "About heytick", hint: "Made for humans, not machines.", href: "/about" },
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
  onPlus,
  onName,
  onExportCsv,
  onImportCsv,
  onImportJson,
  onResetSample,
  onResetProgress,
  onDeleteAccount,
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
  onPlus: () => void;
  onName: (nextName: string) => void;
  onExportCsv: () => void;
  onImportCsv: (text: string) => void;
  onImportJson: (raw: unknown) => void;
  onResetSample: () => void;
  onResetProgress: () => void;
  onDeleteAccount: () => void;
  onNote: (text: string) => void;
}) {
  const profile = useAccountProfile();
  const fileRef = useRef<HTMLInputElement>(null);
  const jsonRef = useRef<HTMLInputElement>(null);
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [note, setNote] = useState("");
  const [draft, setDraft] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [socialId, setSocialId] = useState<SocialId>("x");
  const [lockNote, setLockNote] = useState(0);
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

  function sendNote() {
    const text = note.trim();
    if (!text) return;
    onNote("Heard. Thank you.");
    setNote("");
    setSheet(null);
  }

  function saveDisplayName() {
    const next = draft.trim();
    if (!next) return;
    onName(next);
    setSheet(null);
    onNote("Display name updated on this device.");
  }

  function saveUsername() {
    const next = draft.trim().toLowerCase();
    if (lockNote) return;
    if (!/^[a-z0-9_]{3,20}$/.test(next)) {
      setNote("Use 3 to 20 letters, numbers, or underscores.");
      return;
    }
    if (next === "heytick" || next === "admin" || next === "support") {
      setNote("That name is taken.");
      return;
    }
    if (next !== profile.username) patchAccountProfile({ username: next, usernameChangedAt: Date.now() });
    setNote("");
    setSheet(null);
    onNote("Username saved on this device.");
  }

  function saveEmail() {
    const next = draft.trim();
    if (next && !next.includes("@")) {
      setNote("That email needs an @.");
      return;
    }
    patchAccountProfile({ email: next });
    setNote("");
    setSheet(null);
    onNote(next ? "Email saved on this device." : "Email cleared on this device.");
  }

  function savePassword() {
    if (password.length < 8) {
      setNote("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setNote("Those two don't match yet.");
      return;
    }
    setPassword("");
    setConfirm("");
    setNote("");
    setSheet(null);
    onNote("This demo keeps the sign-in on this device. Nothing was sent.");
  }

  const dateHint = settings.dateFormat === "mdy" ? "12/02/2026" : settings.dateFormat === "ymd" ? "2026-12-02" : "02/12/2026";
  const publicLink = `https://heytick.app/${profile.username}`;
  const visibleCount = profile.visible.filter((id) => data.habits.some((habit) => habit.id === id)).length;

  return (
    <Window
      className="set flex w-full min-w-0 max-w-full min-h-0 flex-col md:h-auto md:min-h-0 md:flex-1"
      bodyClassName="min-h-0 w-full min-w-0 max-w-full flex-1 overflow-x-hidden overflow-y-auto sm:p-6"
    >
      <style>{CSS}</style>
      <h1 className="font-semibold tracking-tight text-3xl leading-[1.15] sm:text-5xl">Settings</h1>
      <input
        ref={fileRef}
        className="set-file"
        hidden
        type="file"
        accept=".csv,text/csv"
        aria-label="Import CSV"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => onImportCsv(String(reader.result || ""));
          reader.readAsText(file);
        }}
      />
      <input
        ref={jsonRef}
        className="set-file"
        hidden
        type="file"
        accept="application/json,.json"
        aria-label="Import backup"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            try {
              onImportJson(JSON.parse(String(reader.result || "")));
            } catch {
              onNote("That file is not a heytick backup.");
            }
          };
          reader.readAsText(file);
        }}
      />
      <div className="set-stack">
          <Group title="Account">
          <Row
            label="Name"
            hint={displayName}
            extra={<button type="button" className="set-text" onClick={() => { setDraft(name); setNote(""); setSheet("name"); }}>Edit</button>}
          />
          <Row
            label="Username"
            hint={`@${profile.username}`}
            extra={<button type="button" className="set-text" onClick={() => {
              const until = profile.usernameChangedAt ? profile.usernameChangedAt + 30 * 24 * 60 * 60 * 1000 : 0;
              setLockNote(until > Date.now() ? until : 0);
              setDraft(profile.username);
              setNote("");
              setSheet("username");
            }}>Change</button>}
          />
          <Row
            label="Avatar"
            hint="The circle next to your name."
            control={
              <div className="set-swatches" role="radiogroup" aria-label="Avatar">
                {ACCENTS.map((accent) => (
                  <button
                    key={accent.id}
                    type="button"
                    role="radio"
                    aria-checked={profile.avatar === accent.id}
                    aria-label={accent.label}
                    className={profile.avatar === accent.id ? "on" : ""}
                    style={{ background: accent.color }}
                    onClick={() => patchAccountProfile({ avatar: accent.id })}
                  />
                ))}
              </div>
            }
          />
          <Row
            label="Email"
            hint={profile.email || "Not added"}
            extra={<button type="button" className="set-text" onClick={() => { setDraft(profile.email); setNote(""); setSheet("email"); }}>{profile.email ? "Edit" : "Add"}</button>}
          />
          <Row
            label="Password"
            hint="Used to sign in on this device."
            extra={<button type="button" className="set-text" onClick={() => { setPassword(""); setConfirm(""); setNote(""); setSheet("password"); }}>Change</button>}
          />
          </Group>
          <Group title="Profile">
          <Row label="Public profile" hint={profile.publicOn ? "People with your link can see it." : "Only you can see it."} control={<Toggle on={profile.publicOn} label="Public profile" onToggle={() => patchAccountProfile({ publicOn: !profile.publicOn })} />} />
          <div className={profile.publicOn ? undefined : "set-off"}>
            <Row
              label="Profile link"
              hint={publicLink}
              extra={
                <button
                  type="button"
                  className="set-text"
                  onClick={() => {
                    navigator.clipboard.writeText(publicLink).then(
                      () => onNote("Public link copied."),
                      () => onNote(publicLink),
                    );
                  }}
                >
                  Copy
                </button>
              }
            />
            <Row
              label="Visibility"
              hint={`${visibleCount} of ${data.habits.length} habits`}
              extra={<button type="button" className="set-text" onClick={() => { setPicked(profile.visible); setSheet("habits"); }}>Choose</button>}
            />
            <Row label="Show streak" hint="The number beside your name." control={<Toggle on={profile.showStreak} label="Show streak" onToggle={() => patchAccountProfile({ showStreak: !profile.showStreak })} />} />
            <Row label="Show progress charts" hint="The year board and the bars." control={<Toggle on={profile.showCharts} label="Show progress charts" onToggle={() => patchAccountProfile({ showCharts: !profile.showCharts })} />} />
          </div>
          </Group>
        <div className="set-pair">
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
            label="Accent colours"
            hint="A small splash on the active tab."
            control={
              <div className="set-swatches" role="radiogroup" aria-label="Accent colours">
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

          <Group title="Notifications">
          <Row label="Email" hint="Notes by email stay off until a mail service is connected." control={<Toggle on={settings.emailNotes} label="Email" onToggle={() => onChange({ emailNotes: !settings.emailNotes })} />} />
          <Row label="Push notifications" hint="Saved here. This browser is not asked for permission yet." control={<Toggle on={settings.pushNotes} label="Push notifications" onToggle={() => onChange({ pushNotes: !settings.pushNotes })} />} />
          <Row
            label="Habit reminders"
            hint="A small morning reminder, not an alarm."
            extra={settings.morningPing ? <ClockField value={settings.morningTime} clock={settings.clock} label="Morning time" onChange={onTime} /> : null}
            control={<Toggle on={settings.morningPing} label="Habit reminders" onToggle={() => onChange({ morningPing: !settings.morningPing })} />}
          />
          <Row
            label="Weekly reports"
            hint="A note about the week you just had."
            extra={<button type="button" className="set-text" onClick={() => onPreview(true)}>Preview</button>}
            control={<Toggle on={settings.sundayRecap} label="Weekly reports" onToggle={() => onChange({ sundayRecap: !settings.sundayRecap })} />}
          />
          <Row
            label="Notification sounds"
            hint="A tick when you check a habit."
            control={<Toggle on={settings.sound} label="Notification sounds" onToggle={() => onChange({ sound: !settings.sound })} />}
          />
          </Group>

          <Group title="Focus preferences">
          <Row
            label="Focus duration"
            hint="The length of a focus block."
            control={
              <Segment
                label="Focus duration"
                value={String(settings.focusMinutes)}
                options={[
                  ["10", "10"],
                  ["15", "15"],
                  ["25", "25"],
                  ["45", "45"],
                  ["50", "50"],
                  ["90", "90"],
                ]}
                onChange={(value) => onChange({ focusMinutes: Number(value) as 10 | 15 | 25 | 45 | 50 | 90 })}
              />
            }
          />
          <Row
            label="Breaks"
            hint="The pause after a block."
            control={
              <Segment
                label="Breaks"
                value={String(settings.breakMinutes)}
                options={[
                  ["5", "5"],
                  ["10", "10"],
                  ["15", "15"],
                ]}
                onChange={(value) => onChange({ breakMinutes: Number(value) as 5 | 10 | 15 })}
              />
            }
          />
          </Group>

          <Group title="Little joys">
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

          <Group title="Integrations">
            <Row label="Calendar" hint={settings.calendarLink ? "Marked on this device. No outside calendar is connected." : "No calendar is connected."} control={<Toggle on={settings.calendarLink} label="Calendar" onToggle={() => onChange({ calendarLink: !settings.calendarLink })} />} />
            <Row label="Third-party services" hint="None connected." />
          </Group>
        </div>

        <div className="set-pair">
          <Group title="Socials">
            {SOCIALS.map((item) => {
              const value = profile.socials[item.id];
              return (
                <Row
                  key={item.id}
                  label={item.label}
                  hint={value || "Not added"}
                  extra={
                    <button
                      type="button"
                      className="set-text"
                      onClick={() => {
                        setSocialId(item.id);
                        setDraft(value);
                        setSheet("social");
                      }}
                    >
                      {value ? "Edit" : "Add"}
                    </button>
                  }
                />
              );
            })}
          </Group>

          <Group title="Preferences">
            <Row
              label="Timezone"
              hint={timeZone}
              extra={<button type="button" className="set-text" onClick={() => setSheet("zone")}>Change</button>}
            />
            <Row
              label="Language"
              hint="The words in heytick."
              control={
                <Segment
                  label="Language"
                  value={settings.language}
                  options={[["en", "English"]]}
                  onChange={(language) => onChange({ language })}
                />
              }
            />
            <Row
              label="Week start"
              hint="Make your calendar feel right."
              control={
                <Segment
                  label="Week start"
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
              label="Date format"
              hint={dateHint}
              control={
                <Segment
                  label="Date format"
                  value={settings.dateFormat}
                  options={[
                    ["dmy", "DD/MM"],
                    ["mdy", "MM/DD"],
                    ["ymd", "YYYY"],
                  ]}
                  onChange={(dateFormat: DateFormat) => onChange({ dateFormat })}
                />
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

          <Group title="Habit preferences">
            <Row
              label="Streak rules"
              hint="A shield can hold a missed day. You still freeze a day by hand."
              extra={<button type="button" className="set-text" onClick={onFreeze}>{`${data.shields} shields · Freeze today`}</button>}
              control={<Toggle on={settings.autoFreeze} label="Streak rules" onToggle={() => onChange({ autoFreeze: !settings.autoFreeze })} />}
            />
            <Row
              label="Daily reset time"
              hint="For the night owls."
              control={<ClockField value={settings.dayReset} clock={settings.clock} label="Daily reset time" onChange={(dayReset) => onChange({ dayReset })} />}
            />
            <Row
              label="Default frequency"
              hint="New habits start with this rhythm."
              control={
                <Segment
                  label="Default frequency"
                  value={settings.defaultFrequency}
                  options={[
                    ["daily", "Daily"],
                    ["days", "Days"],
                    ["weekly", "Weekly"],
                  ]}
                  onChange={(defaultFrequency: HabitFrequency) => onChange({ defaultFrequency })}
                />
              }
            />
          </Group>

          <Group title="Security">
            <Row label="Two-factor authentication" hint="Saved on this device. Sign-in still uses your password." control={<Toggle on={profile.twoFactor} label="Two-factor authentication" onToggle={() => patchAccountProfile({ twoFactor: !profile.twoFactor })} />} />
            <Row label="Active sessions" hint="This browser is the only session." extra={<button type="button" className="set-text" onClick={() => onNote("This device is the only session.")}>Sign out others</button>} />
          </Group>

          <Group title="Billing">
            <Row
              label="Current plan"
              hint="Free"
              extra={
                <>
                  <button type="button" className="set-text" onClick={onPlus}>Upgrade plan</button>
                  <button type="button" className="set-text" onClick={() => onNote("You're on the free plan. Cancel anytime once you're on Pro.")}>Cancel plan</button>
                </>
              }
            />
            <Row label="Invoices" hint="None yet." extra={<button type="button" className="set-text" onClick={() => setSheet("invoices")}>View</button>} />
            <Row
              label="Payment methods"
              hint="None on file."
              extra={
                <>
                  <button type="button" className="set-text" onClick={() => setSheet("payments")}>View payment method</button>
                  <button type="button" className="set-text" onClick={() => setSheet("add-payment")}>Add</button>
                </>
              }
            />
          </Group>
        </div>

        <Group title="Data management" span grid2>
          <Row label="Export CSV" hint="Checks, plus each journal entry." extra={<button type="button" className="set-text" onClick={onExportCsv}>Export</button>} />
          <Row label="Import CSV" hint="A file with date, habit, stack, and done." extra={<button type="button" className="set-text" onClick={() => fileRef.current?.click()}>Import</button>} />
          <Row label="Import backup" hint="Replace the lists on this device." extra={<button type="button" className="set-text" onClick={() => jsonRef.current?.click()}>Import</button>} />
          <Row label="Reset sample data" hint="Bring back the starter day." extra={<button type="button" className="set-text" onClick={onResetSample}>Reset</button>} />
          <Row label="Reset progress" hint="Checks clear. Your habits stay." extra={<button type="button" className="set-text set-danger" onClick={() => setSheet("reset")}>Reset</button>} />
          <Row label="Account deletion" hint="Removes this account and the lists on this device." extra={<button type="button" className="set-text set-danger" onClick={() => setSheet("delete")}>Delete account</button>} />
        </Group>

        <section className="set-span">
          <h2 className="set-title">Support</h2>
          <div className="set-tiles">
            {SUPPORT.map((item) => {
              const body = (
                <>
                  <span className="ico" aria-hidden="true"><SupportIcon id={item.id} /></span>
                  <span className="set-tile-copy">
                    <span className="set-tile-title">{item.title}</span>
                    <span className="set-tile-hint">{item.hint}</span>
                  </span>
                  <span className="set-arrow" aria-hidden="true" />
                </>
              );
              if (item.href) {
                return (
                  <Link key={item.id} href={item.href} className="set-tile">
                    {body}
                  </Link>
                );
              }
              return (
                <button
                  key={item.id}
                  type="button"
                  className="set-tile"
                  onClick={() => {
                    if (item.id === "feedback" || item.id === "bug" || item.id === "feature") setNote("");
                    if (item.id === "feedback" || item.id === "bug" || item.id === "feature" || item.id === "keys" || item.id === "help") setSheet(item.id);
                  }}
                >
                  {body}
                </button>
              );
            })}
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
      {sheet === "help" ? (
        <Sheet title="help" onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">Help centre</h2>
          <ul className="set-news">
            <li>Check a habit from Today. A quantity or a timer fills when you hit the target.</li>
            <li>Freeze today spends a shield and keeps the streak.</li>
            <li>Export CSV from Data management, then import that same file on this device.</li>
          </ul>
        </Sheet>
      ) : null}
      {sheet === "name" || sheet === "username" || sheet === "email" ? (
        <Sheet title={sheet} onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">{sheet === "name" ? "Name" : sheet === "username" ? "Username" : "Email"}</h2>
          {sheet === "username" ? <p className="set-hint">3 to 20 letters, numbers, or underscores. You can change it once every 30 days.</p> : null}
          {lockNote && sheet === "username" ? <p className="set-warn">You can change it again on {new Date(lockNote).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}.</p> : null}
          {note ? <p className="set-warn">{note}</p> : null}
          <label className="set-field">
            {sheet === "name" ? "Display name" : sheet === "username" ? "Username" : "Email"}
            <input value={draft} onChange={(event) => setDraft(sheet === "username" ? event.target.value.toLowerCase() : event.target.value)} autoComplete="off" disabled={sheet === "username" && Boolean(lockNote)} />
          </label>
          <div className="set-actions">
            <button type="button" className="set-text" onClick={() => setSheet(null)}>Cancel</button>
            <button type="button" className="set-logout-btn" disabled={sheet === "username" && Boolean(lockNote)} onClick={sheet === "name" ? saveDisplayName : sheet === "username" ? saveUsername : saveEmail}>Save</button>
          </div>
        </Sheet>
      ) : null}
      {sheet === "password" ? (
        <Sheet title="password" onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">Password</h2>
          {note ? <p className="set-warn">{note}</p> : null}
          <label className="set-field">New password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          <label className="set-field">Confirm<input type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} /></label>
          <div className="set-actions">
            <button type="button" className="set-text" onClick={() => setSheet(null)}>Cancel</button>
            <button type="button" className="set-logout-btn" onClick={savePassword}>Save</button>
          </div>
        </Sheet>
      ) : null}
      {sheet === "habits" ? (
        <Sheet title="visibility" onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">Visibility</h2>
          <p className="set-hint">Habits that show when the public profile is on.</p>
          <ul className="set-zones">
            {data.habits.map((habit) => {
              const on = picked.includes(habit.id);
              return (
                <li key={habit.id}>
                  <button
                    type="button"
                    className={on ? "on" : ""}
                    aria-pressed={on}
                    onClick={() => setPicked((current) => on ? current.filter((id) => id !== habit.id) : [...current, habit.id])}
                  >
                    {habitLabel(habit.name)}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="set-actions">
            <button type="button" className="set-text" onClick={() => setSheet(null)}>Cancel</button>
            <button type="button" className="set-logout-btn" onClick={() => { patchAccountProfile({ visible: picked }); setSheet(null); }}>Save</button>
          </div>
        </Sheet>
      ) : null}
      {sheet === "social" ? (
        <Sheet title={socialId} onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">{SOCIALS.find((item) => item.id === socialId)?.label}</h2>
          <label className="set-field">
            Handle or link
            <input value={draft} onChange={(event) => setDraft(event.target.value)} />
          </label>
          <div className="set-actions">
            <button type="button" className="set-text" onClick={() => setSheet(null)}>Cancel</button>
            <button type="button" className="set-logout-btn" onClick={() => { patchAccountProfile({ socials: { ...profile.socials, [socialId]: draft.trim() } }); setSheet(null); }}>Save</button>
          </div>
        </Sheet>
      ) : null}
      {sheet === "reset" ? (
        <Sheet title="reset progress" onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">Reset progress</h2>
          <p className="set-hint">Checks and finished tasks clear. Your habits stay.</p>
          <div className="set-actions">
            <button type="button" className="set-text" onClick={() => setSheet(null)}>Cancel</button>
            <button type="button" className="set-logout-btn" onClick={() => { setSheet(null); onResetProgress(); }}>Reset</button>
          </div>
        </Sheet>
      ) : null}

      {sheet === "payments" ? (
        <Sheet title="payment methods" onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">Payment methods</h2>
          <p className="set-hint">None on file.</p>
        </Sheet>
      ) : null}
      {sheet === "add-payment" ? (
        <Sheet title="add payment method" onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">Add a payment method</h2>
          <p className="set-hint">Cards are not saved on this device.</p>
          <div className="set-actions">
            <button type="button" className="set-logout-btn" onClick={() => setSheet(null)}>Close</button>
          </div>
        </Sheet>
      ) : null}
      {sheet === "invoices" ? (
        <Sheet title="invoices" onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">Invoices</h2>
          <p className="set-hint">None yet.</p>
        </Sheet>
      ) : null}
      {sheet === "delete" ? (
        <Sheet title="delete account" onClose={() => setSheet(null)}>
          <h2 className="set-sheet-title">Delete account</h2>
          <p className="set-hint">This removes the account and the lists stored on this device.</p>
          <div className="set-actions">
            <button type="button" className="set-text" onClick={() => setSheet(null)}>Cancel</button>
            <button type="button" className="set-logout-btn set-danger" onClick={onDeleteAccount}>Delete account</button>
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

function Group({ title, children, span = false, grid2 = false }: { title: string; children: ReactNode; span?: boolean; grid2?: boolean }) {
  return (
    <section className={span ? "set-span" : undefined}>
      <h2 className="set-title">{title}</h2>
      <div className={grid2 ? "set-card set-grid-2" : "set-card"}>{children}</div>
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

function SupportIcon({ id }: { id: SupportId }) {
  const common = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "#1c1917", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (id === "feedback") return <svg {...common}><path d="M5 6h14v9H8l-3 3V6z" /></svg>;
  if (id === "bug") return <svg {...common}><path d="M8 9h8v6a4 4 0 0 1-8 0V9z" /><path d="M12 9V6M8 13H5M19 13h-3M8 7 6 5M16 7l2-2M8 17l-2 2M16 17l2 2" /></svg>;
  if (id === "feature") return <svg {...common}><path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2" /><circle cx="12" cy="12" r="3" /></svg>;
  if (id === "help") return <svg {...common}><circle cx="12" cy="12" r="8" /><path d="M9.5 9a2.5 2.5 0 1 1 3.2 2.4c-.7.3-1.2.9-1.2 1.6V14M12 17h.01" /></svg>;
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
.set-stack{display:grid;grid-template-columns:1fr;row-gap:36px;margin-top:28px;align-items:stretch;min-width:0}
.set-stack>section,.set-pair>section{display:flex;flex-direction:column;min-width:0;height:100%}
.set-pair{display:flex;flex-direction:column;gap:36px;min-width:0}
.heytick-app .set.os-window{overflow:visible}
.set-card{container-type:inline-size;display:flex;flex-direction:column;flex:1;min-width:0;max-width:100%;margin:0;padding:0;background:#fff;border:2px solid #1c1917;border-radius:14px;box-shadow:3px 3px 0 #1c1917;overflow:hidden}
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
a.set-tile{color:inherit;font:inherit;text-decoration:none}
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
.set-row>div:first-child{min-width:0}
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
.set-clock{position:relative;display:inline-flex;align-items:center;justify-content:center;height:38px;min-width:104px;padding:0 14px;border:2px solid #1c1917;border-radius:999px;background:#fff;box-shadow:2px 3px 0 #1c1917;font-size:14px;font-weight:700;line-height:1;cursor:pointer}
.set-clock input{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);border:0}
.set-lead{margin-top:auto;padding:12px 20px;border-top:2px solid #efece6;font-size:14px;color:#78716c}
.set-logout-btn{display:inline-flex;align-items:center;height:38px;padding:0 16px;border:2px solid #1c1917;border-radius:999px;background:var(--tick-accent,#fde047);box-shadow:2px 3px 0 #1c1917;font-size:14px;font-weight:700}
.set-zones{display:grid;gap:8px;margin:12px 0 0;padding:0;list-style:none}
.set-zones button{width:100%;padding:8px 10px;border:2px solid #1c1917;border-radius:12px;background:#fff;font-size:14px;font-weight:700;text-align:left}
.set-zones button.on{background:var(--tick-accent,#fde047)}
.set-sheet-title{margin:0 0 8px;font-family:inherit;font-weight:700;font-size:28px;letter-spacing:-.03em}
.set-field{display:grid;gap:6px;margin-top:12px;font-size:13px;font-weight:700}
.set-field input,.set-field textarea{width:100%;padding:8px 10px;border:2px solid #1c1917;border-radius:12px;background:#fff;font:inherit;font-weight:400}
.set-field input:focus,.set-field textarea:focus{outline:none;box-shadow:2px 2px 0 #1c1917}
.set-actions{display:flex;justify-content:flex-end;align-items:center;gap:12px;margin-top:16px}
.set-warn,.set-danger{color:#b42318}
.set-warn{margin:8px 0 0;font-size:13px}
.set-file{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);border:0}
.set-off{opacity:.4;pointer-events:none}
.set-off>.set-row{border-top:2px solid #efece6}
.set-logout-btn:disabled{opacity:.45}
.set-keys,.set-news{display:grid;gap:8px;margin:12px 0 0;padding:0;list-style:none;font-size:14px}
.set-keys kbd{padding:1px 6px;border:2px solid #1c1917;border-radius:6px;background:#fff;font-family:inherit;font-size:12px}
.set-about,.set-recap{margin:8px 0 0;font-size:15px}
@container settings (min-width:640px){
  .set-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}
  .set-card.set-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
  .set-card.set-grid-2>.set-row{border-top:0}
  .set-card.set-grid-2>.set-row:nth-child(n+3){border-top:2px solid #efece6}
  .set-card.set-grid-2>.set-row:nth-child(even){border-left:2px solid #efece6}
}
@container settings (min-width:900px){
  .set-stack{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:28px}
  .set-span{grid-column:1 / -1}
  .set-tiles{grid-template-columns:repeat(3,minmax(0,1fr))}
  .set-pair{display:grid;grid-template-rows:subgrid;grid-row:span 5}
}
@container settings (max-width:640px){
  .set-banner-right{margin-left:0;width:100%;justify-content:space-between}
  .set-vdiv{display:none}
  .set-row{flex-wrap:wrap;align-items:center;gap:10px;padding:12px 14px}
  .set-row>div:first-child{flex:1 1 auto}
  .set-hint{overflow-wrap:anywhere}
  .set-controls{flex:0 0 auto;margin-left:auto;justify-content:flex-end}
  .set-controls:has(.set-seg){flex:1 1 100%}
  .set-seg{max-width:100%;height:auto;flex-wrap:wrap;justify-content:flex-end;border-radius:14px}
  .set-seg button{justify-content:center;height:36px;padding:0 10px}
  .set-swatches{flex-wrap:wrap;height:auto;max-width:100%;justify-content:flex-end}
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

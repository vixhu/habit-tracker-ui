"use client";

import { useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { habitLabel } from "./labels";
import { type BuddyTheme, type Habit } from "./store";
import { Check, Sheet, Window } from "./ui";

const ACCOUNT_KEY = "heytick_account_v1";
const USERNAME = /^[a-z0-9_]{3,20}$/;
const RESERVED = new Set(["heytick", "admin", "support"]);
const MONTH = 30 * 24 * 60 * 60 * 1000;

const COLORS: { id: BuddyTheme; color: string; label: string }[] = [
  { id: "yellow", color: "#fde047", label: "Yellow" },
  { id: "mint", color: "#06d6a0", label: "Mint" },
  { id: "sky", color: "#7dd3fc", label: "Sky" },
  { id: "pink", color: "#f9a8d4", label: "Pink" },
];

const SOCIALS: { id: SocialId; label: string }[] = [
  { id: "x", label: "X" },
  { id: "instagram", label: "Instagram" },
  { id: "github", label: "GitHub" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "website", label: "Website" },
];

type SocialId = "x" | "instagram" | "github" | "linkedin" | "website";
type SheetKind = "username" | "name" | "email" | "habits" | "social" | "password" | "reset" | "deactivate" | "delete" | null;

type AccountProfile = {
  username: string;
  usernameChangedAt: number | null;
  email: string;
  avatar: BuddyTheme;
  publicOn: boolean;
  visible: string[];
  showStreak: boolean;
  showCharts: boolean;
  shareData: boolean;
  twoFactor: boolean;
  socials: Record<SocialId, string>;
};

function blankProfile(): AccountProfile {
  return {
    username: "vichu",
    usernameChangedAt: null,
    email: "",
    avatar: "yellow",
    publicOn: false,
    visible: [],
    showStreak: true,
    showCharts: true,
    shareData: false,
    twoFactor: false,
    socials: { x: "", instagram: "", github: "", linkedin: "", website: "" },
  };
}

function parseProfile(raw: string): AccountProfile {
  const base = blankProfile();
  if (!raw) return base;
  try {
    const parsed = JSON.parse(raw) as Partial<AccountProfile>;
    if (!parsed || typeof parsed !== "object") return base;
    return {
      ...base,
      ...parsed,
      socials: { ...base.socials, ...(parsed.socials || {}) },
      visible: Array.isArray(parsed.visible) ? parsed.visible.filter((id) => typeof id === "string") : [],
      shareData: parsed.shareData === true,
      twoFactor: parsed.twoFactor === true,
    };
  } catch {
    return base;
  }
}

const listeners = new Set<() => void>();
let cache = "";
let emptySnap = "";
const serverSnap = "";

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key === ACCOUNT_KEY || event.key === null) {
      cache = "";
      onChange();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function clientSnapshot() {
  const stored = window.localStorage.getItem(ACCOUNT_KEY);
  if (stored) {
    if (cache !== stored) cache = stored;
    return cache;
  }
  if (!emptySnap) emptySnap = JSON.stringify(blankProfile());
  return emptySnap;
}

function writeProfile(profile: AccountProfile) {
  const next = JSON.stringify(profile);
  window.localStorage.setItem(ACCOUNT_KEY, next);
  if (cache !== next) cache = next;
  listeners.forEach((listener) => listener());
}

function nextUsernameChange(at: number | null) {
  if (!at) return null;
  const next = at + MONTH;
  return Date.now() >= next ? null : next;
}

function formatDay(ms: number) {
  return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function patchAccountProfile(patch: Partial<AccountProfile>) {
  const current = parseProfile(window.localStorage.getItem(ACCOUNT_KEY) || "");
  writeProfile({
    ...current,
    ...patch,
    socials: patch.socials ? { ...current.socials, ...patch.socials } : current.socials,
    visible: patch.visible ?? current.visible,
  });
}

export function useAccountProfile() {
  const raw = useSyncExternalStore(subscribe, clientSnapshot, () => serverSnap);
  return useMemo(() => parseProfile(raw), [raw]);
}

export function AccountView({
  name,
  habits,
  onName,
  onNote,
  onExportJson,
  onExportCsv,
  onImport,
  onReset,
  onResetProgress,
  onDeactivate,
  onDeleteAccount,
  onSignOut,
}: {
  name: string;
  habits: Habit[];
  onName: (nextName: string) => void;
  onNote: (text: string) => void;
  onExportJson: () => void;
  onExportCsv: () => void;
  onImport: (raw: unknown) => void;
  onReset: () => void;
  onResetProgress: () => void;
  onDeactivate: () => void;
  onDeleteAccount: () => void;
  onSignOut: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const raw = useSyncExternalStore(subscribe, clientSnapshot, () => serverSnap);
  const profile = useMemo(() => parseProfile(raw), [raw]);
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [socialId, setSocialId] = useState<SocialId>("x");
  const [draft, setDraft] = useState("");
  const [emailDraft, setEmailDraft] = useState("");
  const [nameDraft, setNameDraft] = useState(name);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [note, setNote] = useState("");
  const [picked, setPicked] = useState<string[]>([]);

  function update(patch: Partial<AccountProfile>) {
    writeProfile({ ...profile, ...patch });
  }

  const color = COLORS.find((item) => item.id === profile.avatar)?.color ?? "#fde047";
  const letter = (name.trim()[0] || profile.username[0] || "V").toUpperCase();
  const publicLink = `https://heytick.app/${profile.username}`;
  const visibleCount = profile.visible.filter((id) => habits.some((habit) => habit.id === id)).length;
  const lockedUntil = nextUsernameChange(profile.usernameChangedAt);

  function openUsername() {
    setDraft(profile.username);
    setNote("");
    setSheet("username");
  }

  function saveUsername() {
    const next = draft.trim().toLowerCase();
    if (lockedUntil) return;
    if (!USERNAME.test(next)) {
      setNote("Use 3 to 20 letters, numbers, or underscores.");
      return;
    }
    if (RESERVED.has(next)) {
      setNote("That name is taken.");
      return;
    }
    if (next === profile.username) {
      setSheet(null);
      return;
    }
    update({ username: next, usernameChangedAt: Date.now() });
    setSheet(null);
    onNote("Username saved on this device. You can change it again in 30 days.");
  }

  function saveDisplayName() {
    const next = nameDraft.trim();
    if (!next) return;
    onName(next);
    setSheet(null);
    onNote("Display name updated on this device.");
  }

  function saveEmail() {
    const next = emailDraft.trim();
    if (next && !next.includes("@")) {
      setNote("That email needs an @.");
      return;
    }
    update({ email: next });
    setSheet(null);
    onNote(next ? "Email saved on this device." : "Email cleared on this device.");
  }

  function saveSocial() {
    update({ socials: { ...profile.socials, [socialId]: draft.trim() } });
    setSheet(null);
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

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(publicLink);
      onNote("Public link copied.");
    } catch {
      onNote(publicLink);
    }
  }

  function onFile(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        onImport(JSON.parse(String(reader.result)));
      } catch {
        onNote("That file is not a heytick backup.");
      }
    };
    reader.readAsText(file);
  }

  return (
    <Window
      className="set acct -mb-[2.125rem] flex h-[calc(100dvh-6.375rem)] w-full min-h-0 flex-col md:mb-0 md:h-auto md:min-h-0 md:flex-1"
      bodyClassName="min-h-0 flex-1 overflow-y-auto sm:p-6"
    >
      <style>{CSS}</style>
      <h1 className="set-title">Account</h1>
      <div className="acct-grid">
        <Card title="Profile">
          <div className="acct-id">
            <span className="acct-avatar" style={{ background: color }} aria-hidden="true">{letter}</span>
            <div>
              <p className="acct-name">{name}</p>
              <p className="acct-hint">@{profile.username}</p>
            </div>
          </div>
          <Row label="Username" hint={profile.username} action="Change" onAction={openUsername} />
          <Row label="Display name" hint={name} action="Edit" onAction={() => { setNameDraft(name); setSheet("name"); }} />
          <Row label="Email address" hint={profile.email || "Not added"} action={profile.email ? "Edit" : "Add"} onAction={() => { setEmailDraft(profile.email); setNote(""); setSheet("email"); }} />
          <div className="acct-row">
            <div>
              <p className="acct-label">Avatar color</p>
              <p className="acct-hint">The circle next to your name.</p>
            </div>
            <div className="acct-swatches" role="radiogroup" aria-label="Avatar color">
              {COLORS.map((item) => (
                <button key={item.id} type="button" role="radio" aria-checked={profile.avatar === item.id} aria-label={item.label} className={profile.avatar === item.id ? "on" : ""} style={{ background: item.color }} onClick={() => update({ avatar: item.id })} />
              ))}
            </div>
          </div>
        </Card>

        <Card title="Public profile">
          <div className="acct-row">
            <div>
              <p className="acct-label">Public profile</p>
              <p className="acct-hint">{profile.publicOn ? "Active" : "Inactive"}</p>
            </div>
            <Toggle on={profile.publicOn} label="Public profile" onToggle={() => update({ publicOn: !profile.publicOn })} />
          </div>
          <div className={profile.publicOn ? "acct-rest" : "acct-rest is-off"}>
            <Row label="Profile link" hint={publicLink} action="Copy" onAction={copyLink} />
            <Row label="Publicly visible habits" hint={`${visibleCount} of ${habits.length}`} action="Choose" onAction={() => { setPicked(profile.visible); setSheet("habits"); }} />
            <div className="acct-row">
              <div>
                <p className="acct-label">Show streak</p>
                <p className="acct-hint">The number beside your name.</p>
              </div>
              <Toggle on={profile.showStreak} label="Show streak" onToggle={() => update({ showStreak: !profile.showStreak })} />
            </div>
            <div className="acct-row">
              <div>
                <p className="acct-label">Show progress charts</p>
                <p className="acct-hint">The year board and the bars.</p>
              </div>
              <Toggle on={profile.showCharts} label="Show progress charts" onToggle={() => update({ showCharts: !profile.showCharts })} />
            </div>
          </div>
        </Card>

        <Card title="Socials">
          {SOCIALS.map((item) => {
            const value = profile.socials[item.id];
            return (
              <Row
                key={item.id}
                label={item.label}
                hint={value || "Not added"}
                action={value ? "Edit" : "Add"}
                onAction={() => { setSocialId(item.id); setDraft(value); setSheet("social"); }}
              />
            );
          })}
        </Card>

        <Card title="Data">
          <Row label="Export JSON" hint="Download this account’s lists." action="Export" onAction={onExportJson} />
          <Row label="Export CSV" hint="A spreadsheet of checks." action="Export" onAction={onExportCsv} />
          <Row label="Import backup" hint="Replace the lists on this device." action="Import" onAction={() => fileRef.current?.click()} />
          <Row label="Reset sample data" hint="Bring back the starter day." action="Reset" onAction={onReset} />
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(event) => { onFile(event.target.files?.[0]); event.target.value = ""; }} />
        </Card>

        <Card title="Security">
          <Row label="Change password" hint="Kept on this device in the demo." action="Change" onAction={() => { setPassword(""); setConfirm(""); setNote(""); setSheet("password"); }} />
          <Row label="Sign out other devices" hint="This browser is the only session." action="Sign out" onAction={() => onNote("This device is the only session.")} />
          <Row label="Log out" hint="End the session on this device." action="Log out" onAction={onSignOut} />
        </Card>

        <Card title="Danger zone">
          <Row label="Reset progress" hint="Checks clear. Your habits stay." action="Reset" danger onAction={() => setSheet("reset")} />
          <Row label="Deactivate account" hint="Sign out and leave your lists here." action="Deactivate" danger onAction={() => setSheet("deactivate")} />
          <Row label="Delete account" hint="Remove the local account and the lists." action="Delete" bad onAction={() => setSheet("delete")} />
        </Card>
      </div>
      <p className="acct-foot">made for humans, not machines.</p>

      {sheet === "username" ? (
        <Sheet title="username" onClose={() => setSheet(null)}>
          <h2 className="acct-sheet-title">Username</h2>
          <p className="acct-hint">3 to 20 letters, numbers, or underscores. You can change it once every 30 days, and it updates the public link.</p>
          <label className="acct-field">
            Username
            <input value={draft} onChange={(event) => setDraft(event.target.value.toLowerCase())} autoCapitalize="none" disabled={Boolean(lockedUntil)} />
          </label>
          {lockedUntil ? <p className="acct-warn">You can change it again on {formatDay(lockedUntil)}.</p> : null}
          {note ? <p className="acct-warn">{note}</p> : null}
          <Actions onCancel={() => setSheet(null)} label="Save" disabled={Boolean(lockedUntil)} onSave={saveUsername} />
        </Sheet>
      ) : null}
      {sheet === "name" ? (
        <Sheet title="display name" onClose={() => setSheet(null)}>
          <h2 className="acct-sheet-title">Display name</h2>
          <label className="acct-field">
            Name
            <input value={nameDraft} onChange={(event) => setNameDraft(event.target.value)} />
          </label>
          <Actions onCancel={() => setSheet(null)} label="Save" onSave={saveDisplayName} />
        </Sheet>
      ) : null}
      {sheet === "email" ? (
        <Sheet title="email" onClose={() => setSheet(null)}>
          <h2 className="acct-sheet-title">Email address</h2>
          <label className="acct-field">
            Email
            <input value={emailDraft} onChange={(event) => setEmailDraft(event.target.value)} inputMode="email" />
          </label>
          {note ? <p className="acct-warn">{note}</p> : null}
          <Actions onCancel={() => setSheet(null)} label="Save" onSave={saveEmail} />
        </Sheet>
      ) : null}
      {sheet === "habits" ? (
        <Sheet title="visible habits" onClose={() => setSheet(null)}>
          <h2 className="acct-sheet-title">Publicly visible habits</h2>
          <p className="acct-hint">New habits stay hidden until you choose them.</p>
          <ul className="acct-habits">
            {habits.map((habit) => (
              <li key={habit.id}>
                <Check on={picked.includes(habit.id)} label={habitLabel(habit.name)} onToggle={() => setPicked((prev) => prev.includes(habit.id) ? prev.filter((id) => id !== habit.id) : [...prev, habit.id])} />
                <span>{habitLabel(habit.name)}</span>
              </li>
            ))}
          </ul>
          <Actions onCancel={() => setSheet(null)} label="Save" onSave={() => { update({ visible: picked }); setSheet(null); }} />
        </Sheet>
      ) : null}
      {sheet === "social" ? (
        <Sheet title={socialId} onClose={() => setSheet(null)}>
          <h2 className="acct-sheet-title">{SOCIALS.find((item) => item.id === socialId)?.label}</h2>
          <label className="acct-field">
            Handle or link
            <input value={draft} onChange={(event) => setDraft(event.target.value)} />
          </label>
          <Actions onCancel={() => setSheet(null)} label="Save" onSave={saveSocial} />
        </Sheet>
      ) : null}
      {sheet === "password" ? (
        <Sheet title="password" onClose={() => setSheet(null)}>
          <h2 className="acct-sheet-title">Change password</h2>
          <p className="acct-hint">This demo signs you in on this device. A new password is not sent anywhere.</p>
          <label className="acct-field">
            New password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" />
          </label>
          <label className="acct-field">
            Confirm
            <input type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} autoComplete="new-password" />
          </label>
          {note ? <p className="acct-warn">{note}</p> : null}
          <Actions onCancel={() => setSheet(null)} label="Update" onSave={savePassword} />
        </Sheet>
      ) : null}
      {sheet === "reset" ? (
        <Sheet title="reset progress" onClose={() => setSheet(null)}>
          <h2 className="acct-sheet-title">Reset progress?</h2>
          <p className="acct-hint">Checks and finished tasks clear. Your habits stay.</p>
          <Actions onCancel={() => setSheet(null)} label="Reset" onSave={() => { setSheet(null); onResetProgress(); }} />
        </Sheet>
      ) : null}
      {sheet === "deactivate" ? (
        <Sheet title="deactivate" onClose={() => setSheet(null)}>
          <h2 className="acct-sheet-title">Deactivate account?</h2>
          <p className="acct-hint">This signs you out and leaves your lists on this device.</p>
          <Actions onCancel={() => setSheet(null)} label="Deactivate" onSave={onDeactivate} />
        </Sheet>
      ) : null}
      {sheet === "delete" ? (
        <Sheet title="delete account" onClose={() => setSheet(null)}>
          <h2 className="acct-sheet-title">Delete account?</h2>
          <p className="acct-hint">This removes the local account and the lists on this device.</p>
          <Actions onCancel={() => setSheet(null)} label="Delete" bad onSave={onDeleteAccount} />
        </Sheet>
      ) : null}
    </Window>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      <div className="acct-card">{children}</div>
    </section>
  );
}

function Row({ label, hint, action, onAction, danger = false, bad = false }: { label: string; hint: string; action: string; onAction: () => void; danger?: boolean; bad?: boolean }) {
  return (
    <div className="acct-row">
      <div>
        <p className="acct-label">{label}</p>
        <p className="acct-hint">{hint}</p>
      </div>
      <button type="button" className={bad ? "acct-pill bad" : danger ? "acct-pill" : "acct-text"} onClick={onAction}>
        {action}
      </button>
    </div>
  );
}

function Toggle({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={on ? "acct-toggle on" : "acct-toggle"} onClick={onToggle}>
      <span />
    </button>
  );
}

function Actions({ onCancel, onSave, label, disabled = false, bad = false }: { onCancel: () => void; onSave: () => void; label: string; disabled?: boolean; bad?: boolean }) {
  return (
    <div className="acct-actions">
      <button type="button" className="acct-text" onClick={onCancel}>Cancel</button>
      <button type="button" className={bad ? "acct-pill bad" : "acct-save"} disabled={disabled} onClick={onSave}>{label}</button>
    </div>
  );
}

const CSS = `
.acct{container:account / inline-size}
.heytick-app .acct.os-window{overflow:visible}
.heytick-app .acct h1.set-title,.heytick-app .acct h2,.heytick-app .acct .acct-sheet-title{font-family:inherit;font-weight:700;letter-spacing:-.035em}
.heytick-app .acct h1.set-title{margin:0;font-size:clamp(40px,5vw,52px);line-height:1.05}
.acct-grid{display:grid;grid-template-columns:1fr;row-gap:36px;margin-top:28px;align-items:stretch}
.acct-grid>section{display:flex;flex-direction:column;min-width:0;height:100%}
.acct-grid h2{margin:0 0 12px;font-size:28px;line-height:1.15}
.acct-card{display:flex;flex:1;flex-direction:column;background:#fff;border:2px solid #1c1917;border-radius:14px;box-shadow:3px 3px 0 #1c1917;overflow:hidden}
.acct-id{display:flex;align-items:center;gap:12px;min-height:72px;padding:12px 20px}
.acct-avatar{display:grid;place-items:center;width:44px;height:44px;flex:0 0 44px;border:2px solid #1c1917;border-radius:999px;font-size:18px;font-weight:700}
.acct-name{margin:0;font-size:16px;font-weight:700}
.acct-label{margin:0;font-size:14px;font-weight:700;line-height:1.3}
.acct-hint{margin:2px 0 0;font-size:13px;line-height:1.35;color:#78716c;overflow-wrap:anywhere}
.acct-row{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:64px;padding:12px 20px}
.acct-id+.acct-row,.acct-row+.acct-row,.acct-rest>.acct-row{border-top:2px solid #efece6}
.acct-rest.is-off{opacity:.4;pointer-events:none}
.acct-text{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 14px;border:2px solid #1c1917;border-radius:999px;background:#fff;box-shadow:2px 2px 0 #1c1917;font-size:13px;font-weight:700;cursor:pointer;transition:transform .14s ease,box-shadow .14s ease,background-color .14s ease}
.acct-text:hover{transform:translate(-1px,-1px);background:#fffbeb;box-shadow:3px 3px 0 #1c1917}
.acct-text:active{transform:translate(1px,1px);box-shadow:1px 1px 0 #1c1917}
.acct-pill,.acct-save{display:inline-flex;align-items:center;height:38px;padding:0 14px;border:2px solid #1c1917;border-radius:999px;background:#fff;box-shadow:2px 2px 0 #1c1917;font-size:14px;font-weight:700}
.acct-save{background:var(--tick-accent,#fde047);box-shadow:2px 3px 0 #1c1917}
.acct-save:disabled{opacity:.45}
.acct-pill.bad{color:#b42318}
.acct-toggle{position:relative;box-sizing:border-box;flex:0 0 auto;width:64px;height:38px;padding:0;border:2px solid #1c1917;border-radius:999px;background:#fff;box-shadow:2px 2px 0 #1c1917}
.acct-toggle span{position:absolute;top:4px;left:4px;box-sizing:border-box;width:26px;height:26px;border:2px solid #1c1917;border-radius:999px;background:#fff}
.acct-toggle.on{background:var(--tick-accent,#fde047)}
.acct-toggle.on span{left:30px}
.acct-swatches{display:flex;align-items:center;gap:8px;height:38px}
.acct-swatches button{width:32px;height:32px;padding:0;border:2px solid #1c1917;border-radius:999px}
.acct-swatches button.on{box-shadow:2px 2px 0 #1c1917}
.acct-sheet-title{margin:0 0 8px;font-size:28px}
.acct-field{display:grid;gap:6px;margin-top:12px;font-size:13px;font-weight:700}
.acct-field input{width:100%;padding:8px 10px;border:2px solid #1c1917;border-radius:12px;background:#fff;font:inherit;font-weight:400}
.acct-field input:focus{outline:none;box-shadow:2px 2px 0 #1c1917}
.acct-actions{display:flex;justify-content:flex-end;align-items:center;gap:12px;margin-top:16px}
.acct-warn{margin:8px 0 0;font-size:13px;color:#b42318}
.acct-habits{display:grid;gap:8px;margin:12px 0 0;padding:0;list-style:none}
.acct-habits li{display:flex;align-items:center;gap:10px;min-height:36px;font-size:15px;font-weight:700}
.acct-foot{margin:36px 0 0;font-size:13px;color:#78716c}
@container account (min-width:900px){
  .acct-grid{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:28px}
}
`;

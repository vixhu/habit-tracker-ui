"use client";

import { useState } from "react";
import { habitLabel, stackLabel } from "./labels";
import { TasksView } from "./TasksView";
import { type DashData, isChecked } from "./store";
import { Sheet, Window } from "./ui";
import MonthCalendar from "./MonthCalendar";
import ProgressView from "./ProgressView";

export { TasksView };

export function CalendarView(props: {
  data: DashData;
  today: string;
  onCheck: (habitId: string, date: string) => void;
  onToggleTask: (id: string) => void;
}) {
  return <MonthCalendar data={props.data} today={props.today} onCheck={props.onCheck} onToggleTask={props.onToggleTask} />;
}

export function RoutinesView({ data }: { data: DashData }) {
  return (
    <Window>
      <h1 className="font-semibold tracking-tight text-5xl leading-[1.15]">Routines</h1>
      <p className="font-mono-retro mt-2 text-[12px] text-[#6b6862]">{data.stacks.length} stacks</p>
      <div className="mt-5 grid gap-4">
        {data.stacks.map((stack) => {
          const habits = data.habits.filter((habit) => habit.stackId === stack.id);
          return (
            <section key={stack.id} className="rounded-xl border-2 border-[#1c1917] bg-white p-3 shadow-[2px_2px_0_#1c1917]">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-[18px] font-semibold tracking-tight">{stackLabel(stack.name)}</h2>
                <span className="font-mono-retro text-[11px] text-[#6b6862]">{habits.length}</span>
              </div>
              {habits.length ? (
                <ul className="mt-2 grid gap-1">
                  {habits.map((habit) => (
                    <li key={habit.id} className="text-[14px] font-bold">
                      {habitLabel(habit.name)}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[13px] text-[#6b6862]">No habits in this routine yet.</p>
              )}
            </section>
          );
        })}
      </div>
    </Window>
  );
}

export function ChallengesView({
  data,
  today,
  streak,
  best,
  week,
}: {
  data: DashData;
  today: string;
  streak: number;
  best: number;
  week: number;
}) {
  const done = data.habits.filter((habit) => isChecked(data, today, habit.id)).length;
  const total = data.habits.length;
  const cards = [
    { title: "Seven-day streak", detail: `${Math.min(streak, 7)} of 7 days`, met: streak >= 7 },
    { title: "Clear today", detail: `${done} of ${total} habits`, met: total > 0 && done === total },
    { title: "Strong week", detail: `${week}% this week`, met: week >= 80 },
    { title: "Personal best", detail: `${streak} now · ${best} best`, met: streak > 0 && streak >= best },
  ];
  return (
    <Window>
      <h1 className="font-semibold tracking-tight text-5xl leading-[1.15]">Challenges</h1>
      <p className="font-mono-retro mt-2 text-[12px] text-[#6b6862]">{data.shields} shields left</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {cards.map((card) => (
          <article key={card.title} className={`rounded-xl border-2 border-[#1c1917] p-4 shadow-[2px_2px_0_#1c1917] ${card.met ? "bg-[#fde047]" : "bg-white"}`}>
            <h2 className="text-[16px] font-semibold tracking-tight">{card.title}</h2>
            <p className="mt-1 text-[14px] font-bold">{card.detail}</p>
          </article>
        ))}
      </div>
    </Window>
  );
}

export function StatsView({ data, today }: { data: DashData; today: string }) {
  return <ProgressView data={data} today={today} />;
}

export function AccountView({
  name,
  email,
  onProfile,
  onNote,
  onExportJson,
  onExportCsv,
  onReset,
  onSignOut,
}: {
  name: string;
  email: string;
  onProfile: (nextName: string, nextEmail: string) => void;
  onNote: (text: string) => void;
  onExportJson: () => void;
  onExportCsv: () => void;
  onReset: () => void;
  onSignOut: () => void;
}) {
  const [sheet, setSheet] = useState<"profile" | "password" | null>(null);
  const [profileName, setProfileName] = useState(name);
  const [profileEmail, setProfileEmail] = useState(email);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [passwordNote, setPasswordNote] = useState("");
  const letter = (name.trim()[0] || "V").toUpperCase();
  const shownEmail = email.includes("@") ? email : "";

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

  return (
    <Window className="set w-full" bodyClassName="sm:p-6">
      <style>{ACCOUNT_CSS}</style>
      <h1 className="set-title">Account</h1>
      <div className="set-card">
        <div className="set-profile">
          <span className="set-avatar" aria-hidden="true">
            {letter}
          </span>
          <div>
            <p className="set-name">{name}</p>
            <p className="set-hint">Manage your personal profile.</p>
          </div>
        </div>
        <div className="set-row">
          <div>
            <p className="set-label">Email address</p>
            <p className="set-hint">{shownEmail || "Add an email when you want one."}</p>
          </div>
          <div className="set-controls">
            <button type="button" className="set-text" onClick={openProfile}>
              Manage
            </button>
          </div>
        </div>
        <button type="button" className="set-linkrow" onClick={() => { setPasswordNote(""); setSheet("password"); }}>
          Change password
        </button>
      </div>
      <section className="set-block">
        <h2 className="set-title">Data</h2>
        <div className="set-card">
          <div className="set-row">
            <div>
              <p className="set-label">Export JSON</p>
              <p className="set-hint">Download this account’s lists.</p>
            </div>
            <div className="set-controls">
              <button type="button" className="set-text" onClick={onExportJson}>
                Export
              </button>
            </div>
          </div>
          <div className="set-row">
            <div>
              <p className="set-label">Export CSV</p>
              <p className="set-hint">A spreadsheet of checks.</p>
            </div>
            <div className="set-controls">
              <button type="button" className="set-text" onClick={onExportCsv}>
                Export
              </button>
            </div>
          </div>
          <p className="set-lead">Your lists stay on this device.</p>
        </div>
      </section>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className="btn-retro rounded-xl bg-white px-3 py-1.5 text-[13px] font-bold" onClick={onReset}>
          Reset sample data
        </button>
        <button type="button" className="btn-retro rounded-xl bg-[#fde047] px-3 py-1.5 text-[13px] font-bold" onClick={onSignOut}>
          Log out
        </button>
      </div>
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
    </Window>
  );
}

const ACCOUNT_CSS = `
.heytick-app .set h1.set-title,.heytick-app .set h2.set-sheet-title{margin:0;font-family:inherit;font-weight:700;letter-spacing:-.035em}
.heytick-app .set h1.set-title{font-size:clamp(40px,5vw,52px);line-height:1.05}
.set-card{margin-top:28px;padding:2px 16px;background:#fff;border:2px solid #1c1917;border-radius:14px;box-shadow:3px 3px 0 #1c1917}
.set-block{margin-top:28px}
.set-block h2{margin:0;font-size:28px;font-weight:700;letter-spacing:-.035em;line-height:1.15}
.set-block .set-card{margin-top:12px}
.set-lead{margin:0;padding:14px 0 12px;border-top:1px solid #f0eeea;font-size:14px;color:#78716c}
.set-card>.set-row:has(+ .set-lead){border-bottom:0}
.set-profile{display:flex;align-items:center;gap:12px;padding:14px 0;border-bottom:1px solid #f0eeea}
.set-avatar{display:grid;place-items:center;width:44px;height:44px;flex:0 0 44px;border:2px solid #1c1917;border-radius:999px;background:var(--tick-accent,#fde047);font-size:18px;font-weight:700}
.set-name{margin:0;font-size:16px;font-weight:700}
.set-hint{margin:2px 0 0;font-size:13px;line-height:1.35;color:#78716c}
.set-label{margin:0;font-size:14px;font-weight:650;line-height:1.3}
.set-row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px 18px;padding:14px 0;border-bottom:1px solid #f0eeea}
.set-controls{display:flex;align-items:center;justify-content:flex-end}
.set-linkrow{display:flex;align-items:center;justify-content:space-between;width:100%;padding:14px 0;border:0;background:transparent;font-size:14px;font-weight:650;text-align:left}
.set-linkrow::after{content:">";font-size:16px;line-height:1;color:#78716c}
.set-text{border:0;background:transparent;font-size:13px;font-weight:700;text-decoration:underline;text-underline-offset:3px}
.set-sheet-title{margin:0 0 8px;font-family:inherit;font-weight:700;font-size:28px;letter-spacing:-.03em}
.set-field{display:grid;gap:6px;margin-top:12px;font-size:13px;font-weight:700}
.set-field input{width:100%;padding:8px 10px;border:2px solid #1c1917;border-radius:12px;background:#fff;font:inherit;font-weight:400}
.set-actions{display:flex;justify-content:flex-end;align-items:center;gap:12px;margin-top:16px}
.set-warn{margin:8px 0 0;font-size:13px;color:#b42318}
.set-logout-btn{padding:8px 16px;border:2px solid #1c1917;border-radius:999px;background:var(--tick-accent,#fde047);box-shadow:2px 3px 0 #1c1917;font-size:14px;font-weight:700}
`;

"use client";

import type { ReactNode } from "react";
import { addDays } from "@/lib/dates";
import { habitLabel } from "./labels";
import { type DashData, mondayOf } from "./store";
import { Sheet, Switch, Window } from "./ui";

export default function SettingsView({
  data,
  today,
  week,
  streak,
  preview,
  onPreview,
  onToggle,
  onTime,
  onFreeze,
  onExportJson,
  onExportCsv,
  onAskReset,
}: {
  data: DashData;
  today: string;
  week: number;
  streak: number;
  preview: boolean;
  onPreview: (open: boolean) => void;
  onToggle: (key: "morningPing" | "autoFreeze" | "sundayRecap") => void;
  onTime: (value: string) => void;
  onFreeze: () => void;
  onExportJson: () => void;
  onExportCsv: () => void;
  onAskReset: () => void;
}) {
  const start = mondayOf(today);
  const keptIds = new Set<string>();
  for (let index = 0; index < 7; index += 1) {
    for (const id of data.checks[addDays(start, index)] || []) keptIds.add(id);
  }
  const kept = data.habits.filter((habit) => keptIds.has(habit.id));

  return (
    <Window title="settings.txt" className="mx-auto max-w-[640px]">
      <h1 className="font-semibold tracking-tight text-5xl leading-[1.15]">Settings</h1>
      <div className="mt-8 grid gap-8">
        <Group title="Reminders">
          <Row
            label="Gentle morning ping"
            hint="A small reminder, not an alarm."
            extra={
              data.settings.morningPing ? (
                <input
                  type="time"
                  aria-label="Morning time"
                  value={data.settings.morningTime}
                  onChange={(event) => onTime(event.target.value)}
                  className="rounded-lg border-2 border-[#1c1917] bg-white px-2 py-1 font-mono text-[12px]"
                />
              ) : null
            }
            control={<Switch on={data.settings.morningPing} label="Gentle morning ping" onToggle={() => onToggle("morningPing")} />}
          />
          <Row
            label="Sunday recap"
            hint="A note about the week you just had."
            extra={
              <button type="button" className="text-[13px] text-[#78716c]" onClick={() => onPreview(true)}>
                Preview
              </button>
            }
            control={<Switch on={data.settings.sundayRecap} label="Sunday recap" onToggle={() => onToggle("sundayRecap")} />}
          />
        </Group>
        <Group title="Streaks">
          <Row
            label="Auto streak freeze"
            hint="Stores a preference. A missed day is still frozen by hand."
            control={<Switch on={data.settings.autoFreeze} label="Auto streak freeze" onToggle={() => onToggle("autoFreeze")} />}
          />
          <Row
            label="Shields"
            hint={`${data.shields} left.`}
            extra={
              <button type="button" className="text-[13px] text-[#78716c]" onClick={onFreeze}>
                Freeze today
              </button>
            }
          />
        </Group>
        <Group title="Data">
          <Row label="Export JSON" hint="Download this account’s lists." extra={<TextButton onClick={onExportJson}>Export</TextButton>} />
          <Row label="Export CSV" hint="A spreadsheet of checks." extra={<TextButton onClick={onExportCsv}>Export</TextButton>} />
          <Row label="Reset sample data" hint="Replaces your lists with the starter day." extra={<TextButton onClick={onAskReset}>Reset</TextButton>} />
        </Group>
      </div>
      {preview ? (
        <Sheet title="recap.txt" onClose={() => onPreview(false)}>
          <p className="font-semibold tracking-tight text-6xl leading-[1.15]">{week}%</p>
          <p className="mt-1 text-[13px] text-[#78716c]">kept this week</p>
          <p className="mt-4 text-[15px]">{streak} day streak</p>
          {kept.length ? (
            <ul className="mt-4 grid gap-1">
              {kept.map((habit) => (
                <li key={habit.id} className="text-[14px]">
                  {habitLabel(habit.name)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-[14px] text-[#78716c]">No habits kept this week.</p>
          )}
        </Sheet>
      ) : null}
    </Window>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-semibold tracking-tight text-3xl leading-[1.15]">{title}</h2>
      <div className="mt-2 rounded-xl border-2 border-[#1c1917] bg-white px-4 shadow-[3px_3px_0_#1c1917]">{children}</div>
    </section>
  );
}

function Row({ label, hint, extra, control }: { label: string; hint: string; extra?: ReactNode; control?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#f0eeea] py-4 last:border-b-0">
      <div>
        <p className="text-[14px]">{label}</p>
        <p className="mt-0.5 text-[13px] text-[#78716c]">{hint}</p>
      </div>
      <div className="flex items-center gap-3">
        {extra}
        {control}
      </div>
    </div>
  );
}

function TextButton({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" className="text-[13px] text-[#1c1917]" onClick={onClick}>
      {children}
    </button>
  );
}

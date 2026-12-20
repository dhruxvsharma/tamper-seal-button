import * as React from "react";
import { TamperSealButton } from "@/components/tamper-seal-button";
import { cn } from "@/lib/utils";
import { Icon } from "@/site/icons";

const DEFAULTS = {
  children: "Delete project",
  sealLabel: "Peel to unlock",
  serial: 4213,
  tearThreshold: 0.4,
  resealAfter: 1600,
  size: "default" as Size,
};

type Size = "compact" | "default" | "large";
type Settings = typeof DEFAULTS;

const SIZES: { value: Size; label: string; className?: string }[] = [
  { value: "compact", label: "Compact", className: "h-9" },
  { value: "default", label: "Default" },
  { value: "large", label: "Large", className: "h-14" },
];

const row = "relative flex h-11 items-center justify-between gap-4 overflow-hidden rounded-[10px] bg-well px-4 text-[0.93rem]";

function TextRow({ label, value, onChange, maxLength = 32, inputMode }: { label: string; value: string; onChange: (value: string) => void; maxLength?: number; inputMode?: "numeric" }) {
  const id = React.useId();
  return (
    <div className={cn(row, "focus-within:outline-2 focus-within:outline-ring")}>
      <label htmlFor={id} className="shrink-0 text-muted">
        {label}
      </label>
      <input
        id={id}
        value={value}
        maxLength={maxLength}
        inputMode={inputMode}
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 bg-transparent text-right font-medium outline-none"
      />
    </div>
  );
}

/** A row that is itself the slider: drag anywhere along it, the fill shows the value. */
function SliderRow({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (value: number) => string;
  onChange: (value: number) => void;
}) {
  const id = React.useId();
  const share = (value - min) / (max - min);
  return (
    <div className={cn(row, "group cursor-ew-resize has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring")}>
      <span aria-hidden className="absolute inset-y-0 left-0 bg-foreground/[0.09] transition-[width] duration-75" style={{ width: `${share * 100}%` }} />
      <span aria-hidden className="absolute inset-y-2 w-[3px] -translate-x-1/2 rounded-full bg-foreground/70" style={{ left: `${share * 100}%` }} />
      <label htmlFor={id} className="relative text-muted">
        {label}
      </label>
      <span className="relative font-mono text-[0.8rem] tabular-nums">{format(value)}</span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={format(value)}
        onChange={(event) => onChange(Number(event.target.value))}
        className="absolute inset-0 cursor-ew-resize opacity-0"
      />
    </div>
  );
}

function SegmentRow<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  return (
    <div className={cn(row, "pr-1")} role="radiogroup" aria-label={label}>
      <span className="text-muted">{label}</span>
      <div className="flex gap-0.5">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-8 rounded-[7px] px-3 text-[0.82rem] font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
              value === option.value && "bg-segment text-foreground shadow-[0_1px_3px_rgb(0_0_0/0.2)]",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function SwitchRow({ label, hint, on, onChange }: { label: string; hint: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className={cn(row, "w-full text-left focus-visible:outline-2 focus-visible:outline-ring")}>
      <span className="text-muted">
        {label} <span className="hidden text-subtle sm:inline">({hint})</span>
      </span>
      <span className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors", on ? "bg-accent" : "bg-foreground/15")}>
        <span className={cn("absolute top-0.5 size-4 rounded-full bg-white shadow transition-[left]", on ? "left-[1.125rem]" : "left-0.5")} />
      </span>
    </button>
  );
}

/** The JSX for the current settings, with only the props that differ from the defaults. */
function toCode(settings: Settings, sound: boolean) {
  const props: string[] = [];
  const size = SIZES.find((option) => option.value === settings.size)?.className;
  if (size) props.push(`className="${size}"`);
  if (settings.sealLabel !== DEFAULTS.sealLabel) props.push(`sealLabel=${JSON.stringify(settings.sealLabel)}`);
  if (settings.serial && settings.serial !== DEFAULTS.serial) props.push(`serial={${settings.serial}}`);
  if (settings.tearThreshold !== DEFAULTS.tearThreshold) props.push(`tearThreshold={${settings.tearThreshold}}`);
  if (settings.resealAfter !== DEFAULTS.resealAfter) props.push(`resealAfter={${settings.resealAfter}}`);
  if (sound) props.push("sound");
  props.push("onClick={handleClick}");
  const label = settings.children.trim() || DEFAULTS.children;
  return `<TamperSealButton\n${props.map((prop) => `  ${prop}`).join("\n")}\n>\n  ${label}\n</TamperSealButton>`;
}

export function Playground({ sound, onSound }: { sound: boolean; onSound: (on: boolean) => void }) {
  const [settings, setSettings] = React.useState<Settings>(DEFAULTS);
  const [copied, setCopied] = React.useState(false);
  const [events, setEvents] = React.useState(0);
  const set = <K extends keyof Settings>(key: K) => (value: Settings[K]) => setSettings((current) => ({ ...current, [key]: value }));
  const code = toCode(settings, sound);
  const changed = JSON.stringify(settings) !== JSON.stringify(DEFAULTS);

  React.useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(id);
  }, [copied]);

  const size = SIZES.find((option) => option.value === settings.size)?.className;

  return (
    <div className="grid overflow-hidden rounded-[20px] bg-field shadow-[inset_0_0_0_1px_var(--line)] lg:grid-cols-[minmax(0,1fr)_25rem]">
      <div className="flex min-w-0 flex-col">
        <div className="relative flex min-h-72 flex-1 items-center justify-center px-4 py-16 sm:min-h-96">
          {/* A new serial means a new roll of seals: start the button over. */}
          <TamperSealButton
            key={settings.serial || DEFAULTS.serial}
            className={size}
            sound={sound}
            sealLabel={settings.sealLabel.trim() || DEFAULTS.sealLabel}
            serial={settings.serial || DEFAULTS.serial}
            tearThreshold={settings.tearThreshold}
            resealAfter={settings.resealAfter}
            onSealBreak={() => setEvents((count) => count + 1)}
          >
            {settings.children.trim() || DEFAULTS.children}
          </TamperSealButton>
          <p aria-live="polite" className="absolute inset-x-0 bottom-5 text-center text-sm text-subtle tabular-nums">
            {events === 0 ? "Seal intact" : `${events} ${events === 1 ? "seal" : "seals"} broken`}
          </p>
        </div>
        <div className="relative border-t border-line">
          <pre className="overflow-x-auto px-5 py-5 font-mono text-[0.8rem] leading-relaxed text-muted sm:px-7" tabIndex={0} aria-label="Code for this button">
            <code>{code}</code>
          </pre>
          <button
            type="button"
            onClick={() => void navigator.clipboard?.writeText(code).then(() => setCopied(true))}
            className="btn !absolute top-3.5 right-3.5 !h-9 !rounded-[9px] bg-field !px-3 !text-[0.82rem]"
          >
            <span key={String(copied)} className="swap-in">
              <Icon name={copied ? "check" : "copy"} className="size-3.5" />
            </span>
            {copied ? "Copied" : "Copy code"}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-line p-4 max-lg:border-t sm:p-6 lg:border-l">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-[1.05rem] font-semibold tracking-[-0.015em]">Settings</h3>
          <button
            type="button"
            disabled={!changed}
            onClick={() => setSettings(DEFAULTS)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-[0.82rem] font-medium text-muted transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
          >
            <Icon name="undo" className="size-3.5" />
            Reset
          </button>
        </div>
        <TextRow label="Action" value={settings.children} onChange={set("children")} />
        <TextRow label="Seal text" value={settings.sealLabel} onChange={set("sealLabel")} maxLength={28} />
        <TextRow
          label="Serial"
          value={settings.serial ? String(settings.serial) : ""}
          inputMode="numeric"
          maxLength={6}
          onChange={(value) => set("serial")(Number(value.replace(/\D/g, "")) || 0)}
        />
        <SliderRow
          label="Tear point"
          value={settings.tearThreshold}
          min={0.1}
          max={0.9}
          step={0.05}
          format={(value) => `${Math.round(value * 100)}% lifted`}
          onChange={(value) => set("tearThreshold")(Math.round(value * 100) / 100)}
        />
        <SliderRow
          label="Reseal after"
          value={settings.resealAfter}
          min={0}
          max={5000}
          step={100}
          format={(value) => (value === 0 ? "never" : `${(value / 1000).toFixed(1)} s`)}
          onChange={set("resealAfter")}
        />
        <SegmentRow label="Size" value={settings.size} options={SIZES} onChange={set("size")} />
        <SwitchRow label="Sound" hint="crackle, rip, reseal" on={sound} onChange={onSound} />
      </div>
    </div>
  );
}

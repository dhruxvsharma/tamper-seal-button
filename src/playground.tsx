import * as React from "react";
import { TamperSealButton } from "@/components/tamper-seal-button";
import { cn } from "@/lib/utils";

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

const row = "relative flex h-11 items-center justify-between gap-4 overflow-hidden rounded-md border border-line bg-background px-3.5 text-sm";

function TextRow({ label, value, onChange, maxLength = 32, inputMode }: { label: string; value: string; onChange: (value: string) => void; maxLength?: number; inputMode?: "numeric" }) {
  const id = React.useId();
  return (
    <div className={cn(row, "focus-within:border-foreground/30")}>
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
    <div className={cn(row, "group cursor-ew-resize has-[:focus-visible]:border-foreground/30")}>
      <span aria-hidden className="absolute inset-y-0 left-0 bg-ink/15 transition-[width] duration-75" style={{ width: `${share * 100}%` }} />
      <span aria-hidden className="absolute inset-y-2 w-0.5 -translate-x-1/2 rounded-full bg-ink" style={{ left: `${share * 100}%` }} />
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
      <div className="flex gap-0.5 rounded-[5px] bg-foreground/[0.05] p-0.5">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-7 rounded-[4px] px-2.5 text-xs font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
              value === option.value && "bg-panel text-foreground shadow-[0_1px_2px_oklch(0_0_0/0.15)]",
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
        {label} <span className="hidden text-faint sm:inline">· {hint}</span>
      </span>
      <span className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors", on ? "bg-ink" : "bg-foreground/15")}>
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

const iconProps = { "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", className: "size-3.5" } as const;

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
    <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:grid-rows-[1fr_auto]">
        <div className="blueprint relative flex min-h-72 flex-col border-b border-line lg:col-start-1 lg:row-start-1 lg:min-h-96 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between px-4 pt-3.5 font-mono text-[0.68rem] uppercase tracking-wider text-faint sm:px-6">
            <span>Fig. 5 · Your seal</span>
            <span className="tabular-nums">{events > 0 ? `Torn ${events}×` : "Intact"}</span>
          </div>
          <div className="flex flex-1 items-center justify-center px-6 py-12">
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
          </div>
        </div>
        <div className="relative order-last border-t border-line bg-panel lg:order-none lg:col-start-1 lg:row-start-2 lg:border-r">
          <pre className="overflow-x-auto px-4 py-4 font-mono text-[0.76rem] leading-relaxed text-muted sm:px-6">
            <code>{code}</code>
          </pre>
          <button
            type="button"
            onClick={() => void navigator.clipboard?.writeText(code).then(() => setCopied(true))}
            className="absolute right-3 top-3 inline-flex h-7 items-center gap-1.5 rounded-md border border-line bg-background px-2 text-xs font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <svg {...iconProps}>{copied ? <path d="m5 12.5 4.5 4.5L19 7.5" /> : <><rect x="8.5" y="8.5" width="11" height="11" rx="2" /><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" /></>}</svg>
            {copied ? "Copied" : "Copy code"}
          </button>
        </div>

      <div className="flex flex-col gap-2 p-4 sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-sm font-medium">Make it yours</span>
          <button
            type="button"
            disabled={!changed}
            onClick={() => setSettings(DEFAULTS)}
            className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <svg {...iconProps}>
              <path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5" />
            </svg>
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
        <p className="mt-2 text-pretty text-xs leading-relaxed text-faint">
          Changes apply straight away. A new serial starts a fresh roll of seals.
        </p>
      </div>
    </div>
  );
}

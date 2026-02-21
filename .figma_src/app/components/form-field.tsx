import { ChevronDown } from "lucide-react";

const mono = '"Space Mono", monospace';

interface SelectFieldProps {
  label: string;
  options: string[];
  value: string;
  onChange: (val: string) => void;
}

export function SelectField({ label, options, value, onChange }: SelectFieldProps) {
  return (
    <div className="space-y-1.5">
      <label
        className="block text-[#6b6560] uppercase"
        style={{
          fontFamily: mono,
          fontSize: "10px",
          fontWeight: 400,
          letterSpacing: "0.08em",
        }}
      >
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded border border-[#2a2a2a] bg-[#0a0a0a] px-2.5 py-1.5 pr-7 text-[#e8e4d9] outline-none transition-all focus:border-[#818cf8]/50 focus:ring-1 focus:ring-[#818cf8]/20"
          style={{ fontFamily: mono, fontSize: "12px", fontWeight: 400 }}
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[#6b6560]" />
      </div>
    </div>
  );
}

interface SliderFieldProps {
  label: string;
  min: number;
  max: number;
  value: number;
  unit?: string;
  prefix?: string;
  onChange: (val: number) => void;
}

export function SliderField({
  label,
  min,
  max,
  value,
  unit,
  prefix,
  onChange,
}: SliderFieldProps) {
  const percent = ((value - min) / (max - min)) * 100;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label
          className="text-[#6b6560] uppercase"
          style={{
            fontFamily: mono,
            fontSize: "10px",
            fontWeight: 400,
            letterSpacing: "0.08em",
          }}
        >
          {label}
        </label>
        <span
          className="rounded border border-[#818cf8]/20 bg-[#818cf8]/5 px-2 py-0.5 text-[#818cf8]"
          style={{ fontFamily: mono, fontSize: "11px", fontWeight: 700 }}
        >
          {prefix}
          {value}
          {unit}
        </span>
      </div>
      <div className="relative">
        <div className="h-1 w-full rounded-full bg-[#2a2a2a]">
          <div
            className="h-1 rounded-full bg-[#818cf8] transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 h-1 w-full cursor-pointer opacity-0"
        />
      </div>
    </div>
  );
}

interface NumberFieldProps {
  label: string;
  value: number;
  prefix?: string;
  onChange: (val: number) => void;
}

export function NumberField({ label, value, prefix, onChange }: NumberFieldProps) {
  return (
    <div className="space-y-1.5">
      <label
        className="block text-[#6b6560] uppercase"
        style={{
          fontFamily: mono,
          fontSize: "10px",
          fontWeight: 400,
          letterSpacing: "0.08em",
        }}
      >
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6b6560]"
            style={{ fontFamily: mono, fontSize: "12px" }}
          >
            {prefix}
          </span>
        )}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`w-full rounded border border-[#2a2a2a] bg-[#0a0a0a] py-1.5 text-[#e8e4d9] outline-none transition-all focus:border-[#818cf8]/50 focus:ring-1 focus:ring-[#818cf8]/20 ${prefix ? "pl-6 pr-2.5" : "px-2.5"}`}
          style={{ fontFamily: mono, fontSize: "12px", fontWeight: 400 }}
        />
      </div>
    </div>
  );
}

import { LuChevronDown } from "react-icons/lu";

//a labelled "HH:MM" dropdown
export default function TimeSelect({ label, value, options, onChange }) {
  return (
    <label className="flex min-w-0 flex-1 flex-col">
      <span className="field-label">{label}</span>
      <span className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="field appearance-none pr-9 text-[17px] font-medium tabular"
        >
          {options.map((time) => (
            <option key={time} value={time}>
              {time}
            </option>
          ))}
        </select>
        <LuChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
        />
      </span>
    </label>
  );
}

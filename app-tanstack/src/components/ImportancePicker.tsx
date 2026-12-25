import { importanceLevels } from '@app/utils/importance';

interface ImportancePickerProps {
  value: number;
  onChange: (importance: number) => void;
}

export default function ImportancePicker({ value, onChange }: ImportancePickerProps) {
  return (
    <div role="group" aria-labelledby="importance-label" className="mb-8 flex w-full max-w-prose flex-col items-center">
      <span id="importance-label" className="mb-2 text-sm text-gray-600">
        Pour moi, cette question est
      </span>
      <div className="grid w-full max-w-lg grid-cols-4 gap-1.5 max-lg:grid-cols-2">
        {importanceLevels.map((level) => {
          const isSelected = level.value === value;
          return (
            <button
              key={level.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onChange(level.value)}
              className={`cursor-pointer rounded-full border px-3 py-2 text-sm ${isSelected ? 'border-yellow-400 bg-yellow-400 font-semibold text-black' : 'border-gray-300 bg-white text-gray-700'}`}
            >
              {level.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface Option<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  tone?: 'blue' | 'orange';
  label?: string;
}

export function Segmented<T extends string>({ options, value, onChange, tone = 'blue', label }: Props<T>) {
  return (
    <div className="segmented-wrap">
      {label && <span className="segmented-label">{label}</span>}
      <div className={`segmented ${tone}`}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={option.value === value ? 'active' : ''}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

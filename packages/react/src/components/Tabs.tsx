export interface TabOption<T extends string = string> {
  value: T;
  label: string;
}

export interface TabsProps<T extends string = string> {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  fullWidth?: boolean;
  ariaLabel?: string;
  className?: string;
}

/**
 * 세그먼트 탭 컴포넌트 (거래내역 필터, 기간 선택 등)
 */
export function Tabs<T extends string = string>({
  options,
  value,
  onChange,
  fullWidth = false,
  ariaLabel = '탭 선택',
  className = '',
}: TabsProps<T>) {
  return (
    <div
      className={`dm-tabs${fullWidth ? ' is-full' : ''} ${className}`.trim()}
      role="tablist"
      aria-label={ariaLabel}
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`dm-tab${isActive ? ' is-active' : ''}`}
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

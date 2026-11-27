import React from 'react';
import { formatKRW, numberToKoreanAmount, parseAmountDigits } from '../utils/finance';

export interface QuickAmountOption {
  label: string;
  /** 'all'이면 maxAmount 전체 입력, 숫자이면 현재 금액에 가산 */
  amount: number | 'all' | 'clear';
}

export interface AmountInputProps {
  /** 현재 금액 (원 단위 정수) */
  value: number;
  /** 금액 변경 콜백 */
  onChange: (nextValue: number) => void;
  /** 출금 가능 잔액 또는 이체 한도 (초과 시 자동 에러 상태 전환) */
  maxAmount?: number;
  /** 입력창 플레이스홀더 */
  placeholder?: string;
  /** 빠른 금액 추가 칩 옵션 (기본값: +1만, +5만, +10만, 전액) */
  quickOptions?: QuickAmountOption[];
  /** 커스텀 에러 메시지 (전달 시 기본 한도 초과 메시지보다 우선 표시) */
  errorMessage?: string;
  /** 입력창 비활성화 여부 */
  disabled?: boolean;
  /** 접근성 라벨 */
  ariaLabel?: string;
}

const DEFAULT_QUICK_OPTIONS: QuickAmountOption[] = [
  { label: '+1만', amount: 10_000 },
  { label: '+5만', amount: 50_000 },
  { label: '+10만', amount: 100_000 },
  { label: '전액', amount: 'all' },
];

/**
 * 금융 금액 입력기 컴포넌트
 * - 자동 천 단위 콤마 포맷 및 tabular-nums 고정폭 정렬
 * - 실시간 한글 금액 병기 (예: 1,250,000원 -> 백이십오만 원)
 * - 출금 가능 잔액 초과 시 즉각적 오류 피드백
 */
export function AmountInput({
  value,
  onChange,
  maxAmount,
  placeholder = '얼마를 보낼까요?',
  quickOptions = DEFAULT_QUICK_OPTIONS,
  errorMessage,
  disabled = false,
  ariaLabel = '금액 입력',
}: AmountInputProps) {
  const isOverLimit = maxAmount !== undefined && value > maxAmount;
  const hasError = Boolean(errorMessage) || isOverLimit;

  const helperText = errorMessage
    ? errorMessage
    : isOverLimit && maxAmount !== undefined
      ? `출금 가능 잔액(${formatKRW(maxAmount)}원)을 초과했어요. 금액을 줄여 주세요.`
      : value > 0
        ? numberToKoreanAmount(value)
        : maxAmount !== undefined
          ? `출금 가능 잔액 ${formatKRW(maxAmount)}원`
          : '송금할 금액을 입력해 주세요.';

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(parseAmountDigits(e.target.value));
  };

  const handleQuickClick = (opt: QuickAmountOption) => {
    if (disabled) return;
    if (opt.amount === 'clear') {
      onChange(0);
    } else if (opt.amount === 'all') {
      if (maxAmount !== undefined) onChange(maxAmount);
    } else {
      onChange(value + opt.amount);
    }
  };

  return (
    <div className="dm-amount-field">
      <div className={`dm-amount-box${hasError ? ' is-error' : ''}`}>
        <input
          className="dm-amount-input"
          type="text"
          inputMode="numeric"
          aria-label={ariaLabel}
          aria-invalid={hasError}
          disabled={disabled}
          placeholder={placeholder}
          value={value > 0 ? formatKRW(value) : ''}
          onChange={handleInputChange}
        />
        <span className="dm-amount-unit">원</span>
      </div>

      <div className={`dm-amount-helper${hasError ? ' is-error' : ''}`} role={hasError ? 'alert' : undefined}>
        <span>{helperText}</span>
      </div>

      {quickOptions.length > 0 && (
        <div className="dm-chip-group">
          {quickOptions.map((opt) => (
            <button
              key={opt.label}
              type="button"
              className="dm-chip"
              disabled={disabled || (opt.amount === 'all' && maxAmount === undefined)}
              onClick={() => handleQuickClick(opt)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

import React from 'react';
import { formatKRW } from '../utils/finance';

export interface AccountCardProps {
  /** 계좌명 또는 카드 제목 */
  title: string;
  /** 계좌번호 (전달 시 원탭 복사 버튼 표시) */
  accountNumber?: string;
  /** 잔액 (원 단위 정수) */
  balance: number;
  /** 잔액 숨김(프라이버시 마스킹) 상태 */
  hideBalance?: boolean;
  /** 우측 상단 배지 또는 부가 요소 */
  headerRight?: React.ReactNode;
  /** 계좌번호 복사 콜백 */
  onCopyAccount?: (accountNumber: string) => void;
  /** 하단 액션 영역 (예: 송금/거래내역 버튼) */
  actions?: React.ReactNode;
  className?: string;
}

/**
 * 계좌 잔액 및 프라이버시 마스킹 지원 카드 컴포넌트
 */
export function AccountCard({
  title,
  accountNumber,
  balance,
  hideBalance = false,
  headerRight,
  onCopyAccount,
  actions,
  className = '',
}: AccountCardProps) {
  const handleCopy = () => {
    if (!accountNumber) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(accountNumber).catch(() => {});
    }
    onCopyAccount?.(accountNumber);
  };

  return (
    <section className={`dm-account-card ${className}`.trim()}>
      <div className="dm-account-header">
        <div>
          <div className="dm-t-caption1" style={{ color: 'var(--dm-text-secondary)' }}>
            {title}
          </div>
          {accountNumber && (
            <button
              type="button"
              className="dm-account-number dm-num"
              onClick={handleCopy}
              title="계좌번호 복사"
            >
              {accountNumber} 복사
            </button>
          )}
        </div>
        {headerRight}
      </div>

      <div className="dm-account-balance-row">
        <div className="dm-t-display dm-num">
          {hideBalance ? '••••••••원' : `${formatKRW(balance)}원`}
        </div>
      </div>

      {actions && <div style={{ display: 'flex', gap: '8px' }}>{actions}</div>}
    </section>
  );
}

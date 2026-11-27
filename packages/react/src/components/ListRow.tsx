import React from 'react';

export interface ListRowProps {
  /** 좌측 아이콘 또는 은행 배지 슬롯 */
  left?: React.ReactNode;
  /** 주 텍스트 */
  title: React.ReactNode;
  /** 보조 설명 텍스트 */
  subtitle?: React.ReactNode;
  /** 우측 금액 또는 주요 값 */
  rightTitle?: React.ReactNode;
  /** 우측 보조 텍스트 (잔액, 시간 등) */
  rightSubtitle?: React.ReactNode;
  /** 금액 색상 강조 ('default' | 'deposit' | 'rise' | 'fall') */
  amountTone?: 'default' | 'deposit' | 'rise' | 'fall';
  /** 클릭 이벤트 핸들러 (지정 시 클릭 가능한 로우 스타일 적용) */
  onClick?: () => void;
  className?: string;
}

/**
 * 계좌 목록·거래내역·설정 항목에 공용으로 쓰이는 금융 리스트 로우 컴포넌트
 */
export function ListRow({
  left,
  title,
  subtitle,
  rightTitle,
  rightSubtitle,
  amountTone = 'default',
  onClick,
  className = '',
}: ListRowProps) {
  const toneClass = amountTone !== 'default' ? `is-${amountTone}` : '';
  const clickable = Boolean(onClick);

  return (
    <div
      className={`dm-list-row${clickable ? ' is-clickable' : ''} ${className}`.trim()}
      onClick={onClick}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
    >
      <div className="dm-list-left">
        {left}
        <div className="dm-list-text">
          <span className="dm-list-title">{title}</span>
          {subtitle && <span className="dm-list-sub">{subtitle}</span>}
        </div>
      </div>

      {(rightTitle !== undefined || rightSubtitle !== undefined) && (
        <div className="dm-list-right">
          {rightTitle !== undefined && (
            <span className={`dm-list-amount ${toneClass}`.trim()}>{rightTitle}</span>
          )}
          {rightSubtitle !== undefined && (
            <span className="dm-list-sub dm-num">{rightSubtitle}</span>
          )}
        </div>
      )}
    </div>
  );
}

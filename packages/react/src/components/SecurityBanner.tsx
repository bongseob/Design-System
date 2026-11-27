import React from 'react';

export interface SecurityBannerProps {
  /** 'info'(기본 보안 안내) 또는 'warning'(착오송금·한도 주의) */
  tone?: 'info' | 'warning';
  children: React.ReactNode;
  className?: string;
}

/**
 * 금융 거래 전 보안 상태·수수료 면제·주의사항을 명시하는 신뢰 배너 컴포넌트
 */
export function SecurityBanner({
  tone = 'info',
  children,
  className = '',
}: SecurityBannerProps) {
  return (
    <div
      className={`dm-security-banner${tone === 'warning' ? ' is-warning' : ''} ${className}`.trim()}
      role="note"
    >
      <svg
        className="dm-security-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
      <div>{children}</div>
    </div>
  );
}

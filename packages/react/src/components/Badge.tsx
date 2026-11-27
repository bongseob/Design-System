import React from 'react';

export type BadgeVariant =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'rise'
  | 'fall'
  | 'neutral';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** 시스템 상태(success/warning/danger/info) 또는 금융 등락(rise/fall/neutral) */
  variant?: BadgeVariant;
}

/**
 * 상태 및 금융 수익률 등락 배지 컴포넌트
 * 시스템 상태와 금융 수익률 토큰을 시각적으로 분리해 표현합니다.
 */
export function Badge({
  variant = 'neutral',
  className = '',
  children,
  ...rest
}: BadgeProps) {
  return (
    <span className={`dm-badge dm-badge-${variant} ${className}`.trim()} {...rest}>
      {children}
    </span>
  );
}

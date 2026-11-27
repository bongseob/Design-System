import React, { forwardRef } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** 버튼 시각적 스타일 변형 */
  variant?: ButtonVariant;
  /** 버튼 크기 (sm: 34px, md: 44px, lg: 52px) */
  size?: ButtonSize;
  /** 가로 전체 너비 확장 여부 */
  block?: boolean;
  /** 로딩 스피너 표시 및 중복 클릭 방지 */
  loading?: boolean;
}

/**
 * DailyMaker 핵심 버튼 컴포넌트
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    block = false,
    loading = false,
    disabled,
    className = '',
    type = 'button',
    children,
    ...rest
  },
  ref
) {
  const classes = [
    'dm-btn',
    `dm-btn-${variant}`,
    size !== 'md' ? `dm-btn-${size}` : '',
    block ? 'dm-btn-block' : '',
    loading ? 'is-loading' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {children}
    </button>
  );
});

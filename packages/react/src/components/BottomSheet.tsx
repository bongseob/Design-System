import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

export interface BottomSheetProps {
  /** 열림 상태 */
  open: boolean;
  /** 닫기 콜백 (백드롭 클릭 및 ESC 키 호출) */
  onClose: () => void;
  /** 바텀시트 제목 */
  title: string;
  /** 제목 하단 부가 안내 문구 */
  description?: string;
  /** 본문 내용 */
  children: React.ReactNode;
  /** 하단 고정 액션 영역 */
  footer?: React.ReactNode;
}

/**
 * 적정 마찰(Calibrated Friction) 의사결정용 바텀시트 컴포넌트
 * - createPortal 렌더링, ESC 닫기, 열림 중 배경 스크롤 잠금 지원
 */
export function BottomSheet({
  open,
  onClose,
  title,
  description,
  children,
  footer,
}: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className={`dm-sheet-backdrop${open ? ' is-open' : ''}`}
      aria-hidden={!open}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="dm-sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div className="dm-sheet-handle" />
        <h3 className="dm-t-title2" style={{ margin: 0 }}>
          {title}
        </h3>
        {description && (
          <p className="dm-t-body2" style={{ margin: '6px 0 0', color: 'var(--dm-text-secondary)' }}>
            {description}
          </p>
        )}

        <div style={{ margin: '16px 0' }}>{children}</div>

        {footer && <div style={{ display: 'flex', gap: '10px' }}>{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

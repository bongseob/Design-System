import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export type ThemeMode = 'light' | 'dark';
export type FinancePalette = 'kr' | 'global';

interface ToastItem {
  id: number;
  message: string;
  visible: boolean;
}

interface DailyMakerContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  financePalette: FinancePalette;
  setFinancePalette: (palette: FinancePalette) => void;
  toggleFinancePalette: () => void;
  showToast: (message: string, duration?: number) => void;
}

const DailyMakerContext = createContext<DailyMakerContextValue | null>(null);

export interface DailyMakerProviderProps {
  /** 초기 컬러 테마 (기본값: 'light') */
  defaultTheme?: ThemeMode;
  /** 초기 금융 수익률 팔레트 ('kr': 상승 빨강 / 'global': 상승 초록) */
  defaultFinancePalette?: FinancePalette;
  children: React.ReactNode;
}

/**
 * DailyMaker Design System 전역 프로바이더
 * HTML data-theme 및 data-finance-palette 속성과 토스트 알림을 통합 관리합니다.
 */
export function DailyMakerProvider({
  defaultTheme = 'light',
  defaultFinancePalette = 'kr',
  children,
}: DailyMakerProviderProps) {
  const [theme, setTheme] = useState<ThemeMode>(defaultTheme);
  const [financePalette, setFinancePalette] = useState<FinancePalette>(defaultFinancePalette);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-finance-palette', financePalette);
  }, [financePalette]);

  const showToast = useCallback((message: string, duration = 2400) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, visible: false }]);

    requestAnimationFrame(() => {
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, visible: true } : t)));
    });

    window.setTimeout(() => {
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, visible: false } : t)));
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 240);
    }, duration);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      showToast(next === 'dark' ? '다크 모드로 전환했어요.' : '라이트 모드로 전환했어요.');
      return next;
    });
  }, [showToast]);

  const toggleFinancePalette = useCallback(() => {
    setFinancePalette((prev) => {
      const next: FinancePalette = prev === 'global' ? 'kr' : 'global';
      showToast(
        next === 'global'
          ? '글로벌 금융 기준(상승 초록 / 하락 빨강)을 적용했어요.'
          : '한국 금융 기준(상승 빨강 / 하락 파랑)을 적용했어요.'
      );
      return next;
    });
  }, [showToast]);

  return (
    <DailyMakerContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        financePalette,
        setFinancePalette,
        toggleFinancePalette,
        showToast,
      }}
    >
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="dm-toast-container" aria-live="polite">
            {toasts.map((toast) => (
              <div
                key={toast.id}
                className={`dm-toast${toast.visible ? ' is-visible' : ''}`}
                role="status"
              >
                {toast.message}
              </div>
            ))}
          </div>,
          document.body
        )}
    </DailyMakerContext.Provider>
  );
}

/** 테마·수익률 팔레트·토스트 제어 훅 */
export function useDailyMaker(): DailyMakerContextValue {
  const ctx = useContext(DailyMakerContext);
  if (!ctx) {
    throw new Error('useDailyMaker는 반드시 DailyMakerProvider 내부에서 사용해야 합니다.');
  }
  return ctx;
}

/** 토스트 전용 편의 훅 */
export function useToast() {
  return useDailyMaker().showToast;
}

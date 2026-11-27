/**
 * DailyMaker Design System (DMDS) - 금융 숫자 포맷 및 검증 유틸리티
 */

/** 원화(KRW) 기준 JavaScript 안전 최대 정수 상한 (1조 원 미만 권장 표시) */
export const MAX_SAFE_KRW_AMOUNT = 999_999_999_999;

/**
 * 숫자를 천 단위 콤마가 포함된 원화 문자열로 포맷합니다.
 * 예: 4280000 -> "4,280,000"
 */
export function formatKRW(value: number): string {
  const safe = Number.isFinite(value) ? Math.trunc(value) : 0;
  return safe.toLocaleString('ko-KR');
}

/**
 * 사용자 입력 문자열에서 숫자만 안전하게 추출합니다.
 */
export function parseAmountDigits(raw: string): number {
  const digitsOnly = raw.replace(/[^0-9]/g, '');
  if (!digitsOnly) return 0;
  const parsed = Number(digitsOnly);
  if (!Number.isSafeInteger(parsed)) return MAX_SAFE_KRW_AMOUNT;
  return parsed;
}

/**
 * 숫자를 한국어 금액 표기로 변환합니다. (예: 1250000 -> "백이십오만 원")
 * 고액 송금 시 0 개수 오입력을 방지하기 위한 금융 UX 핵심 유틸리티입니다.
 */
export function numberToKoreanAmount(num: number): string {
  const n = Math.floor(Number(num) || 0);
  if (n <= 0) return '';
  if (n >= 1_000_000_000_000) return '1조 원 이상';

  const digits = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  const smallUnits = ['', '십', '백', '천'];
  const bigUnits = ['', '만', '억'];

  let result = '';
  let unitIndex = 0;
  let remaining = n;

  while (remaining > 0) {
    const chunk = remaining % 10000;
    if (chunk > 0) {
      let chunkStr = '';
      let temp = chunk;
      for (let i = 0; i < 4; i++) {
        const d = temp % 10;
        if (d > 0) {
          // '일십', '일백', '일천'에서 앞의 '일'은 자연스럽게 생략
          const digitText = d === 1 && i > 0 ? '' : digits[d];
          chunkStr = digitText + smallUnits[i] + chunkStr;
        }
        temp = Math.floor(temp / 10);
      }
      result = chunkStr + bigUnits[unitIndex] + (result ? ` ${result}` : '');
    }
    remaining = Math.floor(remaining / 10000);
    unitIndex++;
  }

  return `${result.trim()} 원`;
}

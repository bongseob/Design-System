/**
 * DailyMaker Design System (DMDS) - 인터랙티브 컴포넌트 & 금융 유틸리티 스크립트
 */

const DMDS = (() => {
  /* ------------------------------------------------------------------------
   * 1. 금융 숫자 포맷 및 한글 금액 변환 유틸리티
   * ---------------------------------------------------------------------- */
  function formatKRW(value) {
    const num = Number(value) || 0;
    return num.toLocaleString('ko-KR');
  }

  /**
   * 숫자를 한국어 금액 표기로 변환 (예: 1250000 -> "백이십오만 원")
   * 고액 송금 시 0 개수 오입력을 방지하기 위한 금융 UX 핵심 유틸리티
   */
  function numberToKoreanAmount(num) {
    const n = Math.floor(Number(num) || 0);
    if (n <= 0) return '';
    if (n >= 1000000000000) return '1조 원 이상';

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
        result = chunkStr + bigUnits[unitIndex] + (result ? ' ' + result : '');
      }
      remaining = Math.floor(remaining / 10000);
      unitIndex++;
    }

    return result.trim() + ' 원';
  }

  /* ------------------------------------------------------------------------
   * 2. 토스트 알림 (Toast)
   * ---------------------------------------------------------------------- */
  function showToast(message, duration = 2400) {
    let container = document.getElementById('dm-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'dm-toast-container';
      container.className = 'dm-toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'dm-toast';
    toast.textContent = message;
    container.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('is-visible'));

    setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => toast.remove(), 250);
    }, duration);
  }

  /* ------------------------------------------------------------------------
   * 3. 클립보드 복사 유틸리티 (컬러 토큰 / 계좌번호)
   * ---------------------------------------------------------------------- */
  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(successMsg || `복사했어요: ${text}`))
        .catch(() => showToast(successMsg || `복사했어요: ${text}`));
    } else {
      showToast(successMsg || `복사했어요: ${text}`);
    }
  }

  /* ------------------------------------------------------------------------
   * 4. 테마(라이트/다크) 및 금융 팔레트(한국형/글로벌형) 제어
   * ---------------------------------------------------------------------- */
  function toggleTheme() {
    const html = document.documentElement;
    const isDark = html.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    const btn = document.getElementById('btn-theme-toggle');
    if (btn) {
      btn.textContent = next === 'dark' ? '라이트 모드' : '다크 모드';
    }
    showToast(next === 'dark' ? '다크 모드로 전환했어요.' : '라이트 모드로 전환했어요.');
  }

  function toggleFinancePalette() {
    const html = document.documentElement;
    const isGlobal = html.getAttribute('data-finance-palette') === 'global';
    const next = isGlobal ? 'kr' : 'global';
    html.setAttribute('data-finance-palette', next);
    const btn = document.getElementById('btn-palette-toggle');
    if (btn) {
      btn.textContent = next === 'global' ? '수익률: 글로벌(초록↑)' : '수익률: 한국형(빨강↑)';
    }
    showToast(
      next === 'global'
        ? '글로벌 금융 기준(상승 초록 / 하락 빨강)을 적용했어요.'
        : '한국 금융 기준(상승 빨강 / 하락 파랑)을 적용했어요.'
    );
  }

  /* ------------------------------------------------------------------------
   * 5. 바텀시트 제어 (ESC 및 백드롭 닫기 지원)
   * ---------------------------------------------------------------------- */
  function openSheet(sheetId) {
    const el = document.getElementById(sheetId);
    if (!el) return;
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
  }

  function closeSheet(sheetId) {
    const el = document.getElementById(sheetId);
    if (!el) return;
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.dm-sheet-backdrop.is-open').forEach((sheet) => {
        sheet.classList.remove('is-open');
        sheet.setAttribute('aria-hidden', 'true');
      });
    }
  });

  /* ------------------------------------------------------------------------
   * 6. 금액 입력기 바인딩 (플레이그라운드 및 데모 앱 공용)
   * ---------------------------------------------------------------------- */
  function bindAmountInput({ inputId, boxId, helperId, maxAmount, onChange }) {
    const input = document.getElementById(inputId);
    const box = document.getElementById(boxId);
    const helper = document.getElementById(helperId);
    if (!input || !box || !helper) return null;

    let rawValue = 0;

    function updateUI(val) {
      rawValue = Math.max(0, Math.floor(Number(val) || 0));
      input.value = rawValue > 0 ? formatKRW(rawValue) : '';

      const limit = typeof maxAmount === 'function' ? maxAmount() : maxAmount;
      const isOver = limit !== undefined && rawValue > limit;

      box.classList.toggle('is-error', isOver);
      helper.classList.toggle('is-error', isOver);

      if (isOver) {
        helper.textContent = `출금 가능 잔액(${formatKRW(limit)}원)을 초과했어요. 금액을 줄여 주세요.`;
      } else if (rawValue > 0) {
        helper.textContent = numberToKoreanAmount(rawValue);
      } else {
        helper.textContent =
          limit !== undefined ? `출금 가능 잔액 ${formatKRW(limit)}원` : '송금할 금액을 입력해 주세요.';
      }

      if (typeof onChange === 'function') {
        onChange(rawValue, isOver);
      }
    }

    input.addEventListener('input', (e) => {
      const digitsOnly = e.target.value.replace(/[^0-9]/g, '');
      updateUI(digitsOnly ? Number(digitsOnly) : 0);
    });

    updateUI(0);

    return {
      getValue: () => rawValue,
      setValue: (v) => updateUI(v),
      addValue: (delta) => updateUI(rawValue + delta),
      refresh: () => updateUI(rawValue),
    };
  }

  /* ------------------------------------------------------------------------
   * 7. 모바일 금융 앱 데모 상태 관리 (홈 / 송금 / 거래내역 실시간 연동)
   * ---------------------------------------------------------------------- */
  function initAppDemo() {
    const state = {
      balance: 4280000,
      investmentBalance: 18650000,
      hideBalance: false,
      recipient: { name: '김서연', bank: '데일리메이커', account: '1002-849-291042' },
      txFilter: 'all',
      transactions: [
        { id: 1, title: '월급 입금 (주)데일리테크', sub: '오늘 09:00 · 입금', amount: 4200000, type: 'deposit', balanceAfter: 4280000 },
        { id: 2, title: '스타벅스 여의도점', sub: '어제 14:22 · 체크카드', amount: -6500, type: 'withdraw', balanceAfter: 80000 },
        { id: 3, title: '관리비 자동이체', sub: '11월 24일 · 자동납부', amount: -184000, type: 'withdraw', balanceAfter: 86500 },
        { id: 4, title: '배당금 입금 (S&P500 ETF)', sub: '11월 21일 · 배당', amount: 92400, type: 'deposit', balanceAfter: 270500 },
      ],
    };

    const elTotal = document.getElementById('demo-total-asset');
    const elChecking = document.getElementById('demo-checking-balance');
    const elInvest = document.getElementById('demo-invest-balance');
    const elPrivacyBtn = document.getElementById('demo-privacy-toggle');
    const elTxList = document.getElementById('demo-tx-list');
    const elSendBtn = document.getElementById('demo-open-confirm-btn');

    if (!elTotal) return;

    function renderBalances() {
      const total = state.balance + state.investmentBalance;
      if (state.hideBalance) {
        elTotal.textContent = '••••••••원';
        elChecking.textContent = '••••••원';
        elInvest.textContent = '••••••원';
        elPrivacyBtn.textContent = '잔액 보기';
      } else {
        elTotal.textContent = `${formatKRW(total)}원`;
        elChecking.textContent = `${formatKRW(state.balance)}원`;
        elInvest.textContent = `${formatKRW(state.investmentBalance)}원`;
        elPrivacyBtn.textContent = '잔액 숨김';
      }
    }

    function renderTransactions() {
      const filtered = state.transactions.filter((tx) => {
        if (state.txFilter === 'all') return true;
        return tx.type === state.txFilter;
      });

      if (filtered.length === 0) {
        elTxList.innerHTML = `<div class="dm-t-body2" style="padding:24px 0;text-align:center;color:var(--dm-text-tertiary);">표시할 거래내역이 없어요.</div>`;
        return;
      }

      elTxList.innerHTML = filtered
        .map((tx) => {
          const isDeposit = tx.type === 'deposit';
          const sign = isDeposit ? '+' : '';
          const badgeChar = isDeposit ? '입' : '출';
          const badgeClass = isDeposit ? 'is-emerald' : '';
          return `
            <div class="dm-list-row">
              <div class="dm-list-left">
                <span class="dm-bank-badge ${badgeClass}">${badgeChar}</span>
                <div class="dm-list-text">
                  <span class="dm-list-title">${tx.title}</span>
                  <span class="dm-list-sub">${tx.sub}</span>
                </div>
              </div>
              <div class="dm-list-right">
                <span class="dm-list-amount ${isDeposit ? 'is-deposit' : ''}">${sign}${formatKRW(tx.amount)}원</span>
                <span class="dm-list-sub dm-num">잔액 ${formatKRW(tx.balanceAfter)}원</span>
              </div>
            </div>
          `;
        })
        .join('');
    }

    // 잔액 숨김 토글
    elPrivacyBtn.addEventListener('click', () => {
      state.hideBalance = !state.hideBalance;
      renderBalances();
    });

    // 앱 내부 하단/상단 탭 전환
    document.querySelectorAll('[data-demo-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-demo-tab');
        document.querySelectorAll('[data-demo-tab]').forEach((b) => b.classList.remove('is-active'));
        document.querySelectorAll(`[data-demo-tab="${target}"]`).forEach((b) => b.classList.add('is-active'));
        document.querySelectorAll('[data-demo-panel]').forEach((p) => {
          p.style.display = p.getAttribute('data-demo-panel') === target ? 'block' : 'none';
        });
      });
    });

    // 거래내역 필터
    document.querySelectorAll('[data-tx-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.txFilter = btn.getAttribute('data-tx-filter');
        document.querySelectorAll('[data-tx-filter]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        renderTransactions();
      });
    });

    // 받는 분 선택
    document.querySelectorAll('[data-recipient]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const [name, bank, account] = chip.getAttribute('data-recipient').split('|');
        state.recipient = { name, bank, account };
        document.querySelectorAll('[data-recipient]').forEach((c) => {
          c.style.borderColor = '';
          c.style.backgroundColor = '';
          c.style.color = '';
        });
        chip.style.borderColor = 'var(--dm-brand-primary)';
        chip.style.backgroundColor = 'var(--dm-bg-brand-subtle)';
        chip.style.color = 'var(--dm-brand-text)';
        document.getElementById('demo-recipient-label').textContent = `${name} (${bank} ${account})`;
      });
    });

    // 송금 금액 입력기 연결
    const transferCtrl = bindAmountInput({
      inputId: 'demo-transfer-input',
      boxId: 'demo-transfer-box',
      helperId: 'demo-transfer-helper',
      maxAmount: () => state.balance,
      onChange: (val, isOver) => {
        elSendBtn.disabled = val <= 0 || isOver;
        elSendBtn.textContent = val > 0 && !isOver ? `${formatKRW(val)}원 보내기` : '금액을 입력해 주세요';
      },
    });

    document.querySelectorAll('[data-demo-add]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const val = chip.getAttribute('data-demo-add');
        if (val === 'all') {
          transferCtrl.setValue(state.balance);
        } else {
          transferCtrl.addValue(Number(val));
        }
      });
    });

    // 송금 확인 바텀시트 열기 (적정 마찰 단계)
    elSendBtn.addEventListener('click', () => {
      const amt = transferCtrl.getValue();
      if (amt <= 0 || amt > state.balance) return;

      document.getElementById('sheet-recipient').textContent = `${state.recipient.name} (${state.recipient.bank})`;
      document.getElementById('sheet-account').textContent = state.recipient.account;
      document.getElementById('sheet-amount').textContent = `${formatKRW(amt)}원 (${numberToKoreanAmount(amt)})`;
      document.getElementById('sheet-after').textContent = `${formatKRW(state.balance - amt)}원`;
      openSheet('transfer-confirm-sheet');
    });

    // 최종 송금 실행
    const finalConfirmBtn = document.getElementById('sheet-confirm-transfer-btn');
    finalConfirmBtn.addEventListener('click', () => {
      const amt = transferCtrl.getValue();
      finalConfirmBtn.classList.add('is-loading');

      setTimeout(() => {
        finalConfirmBtn.classList.remove('is-loading');
        state.balance -= amt;
        state.transactions.unshift({
          id: Date.now(),
          title: `${state.recipient.name}님에게 송금`,
          sub: '방금 전 · 수수료 0원',
          amount: -amt,
          type: 'withdraw',
          balanceAfter: state.balance,
        });

        closeSheet('transfer-confirm-sheet');
        transferCtrl.setValue(0);
        renderBalances();
        renderTransactions();
        showToast(`${state.recipient.name}님께 ${formatKRW(amt)}원을 보냈어요.`);

        // 거래내역 탭으로 이동하여 결과 확인
        const txTab = document.querySelector('[data-demo-tab="history"]');
        if (txTab) txTab.click();
      }, 650);
    });

    renderBalances();
    renderTransactions();
  }

  return {
    formatKRW,
    numberToKoreanAmount,
    showToast,
    copyText,
    toggleTheme,
    toggleFinancePalette,
    openSheet,
    closeSheet,
    bindAmountInput,
    initAppDemo,
  };
})();

document.addEventListener('DOMContentLoaded', () => {
  // 1. 플레이그라운드 금액 입력기 초기화
  const pgCtrl = DMDS.bindAmountInput({
    inputId: 'pg-amount-input',
    boxId: 'pg-amount-box',
    helperId: 'pg-amount-helper',
    maxAmount: 5000000,
  });

  document.querySelectorAll('[data-pg-add]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const v = chip.getAttribute('data-pg-add');
      if (v === 'all') pgCtrl.setValue(5000000);
      else if (v === 'clear') pgCtrl.setValue(0);
      else pgCtrl.addValue(Number(v));
    });
  });

  // 2. 로딩 버튼 데모
  const loadingBtn = document.getElementById('pg-loading-btn');
  if (loadingBtn) {
    loadingBtn.addEventListener('click', () => {
      loadingBtn.classList.add('is-loading');
      setTimeout(() => {
        loadingBtn.classList.remove('is-loading');
        DMDS.showToast('안전하게 인증을 완료했어요.');
      }, 1000);
    });
  }

  // 3. 모바일 금융 앱 데모 초기화
  DMDS.initAppDemo();
});

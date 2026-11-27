import { useState } from 'react';
import {
  AccountCard,
  AmountInput,
  Badge,
  BottomSheet,
  Button,
  DailyMakerProvider,
  ListRow,
  SecurityBanner,
  Tabs,
  formatKRW,
  numberToKoreanAmount,
  useDailyMaker,
  useToast,
} from '../index';

interface Transaction {
  id: number;
  title: string;
  sub: string;
  amount: number;
  type: 'deposit' | 'withdraw';
  balanceAfter: number;
}

const RECIPIENTS = [
  { name: '김서연', bank: '데일리메이커', account: '1002-849-291042' },
  { name: '박민준', bank: '국민은행', account: '042-21-984102' },
  { name: '이도현', bank: '신한은행', account: '110-482-991204' },
];

function BankingDemoContent() {
  const { theme, toggleTheme, financePalette, toggleFinancePalette } = useDailyMaker();
  const showToast = useToast();

  const [activeTab, setActiveTab] = useState<'home' | 'transfer' | 'history'>('home');
  const [checkingBalance, setCheckingBalance] = useState(4_280_000);
  const [investBalance] = useState(18_650_000);
  const [hideBalance, setHideBalance] = useState(false);

  const [recipient, setRecipient] = useState(RECIPIENTS[0]);
  const [sendAmount, setSendAmount] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sending, setSending] = useState(false);

  const [txFilter, setTxFilter] = useState<'all' | 'deposit' | 'withdraw'>('all');
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: 1,
      title: '월급 입금 (주)데일리테크',
      sub: '오늘 09:00 · 입금',
      amount: 4_200_000,
      type: 'deposit',
      balanceAfter: 4_280_000,
    },
    {
      id: 2,
      title: '스타벅스 여의도점',
      sub: '어제 14:22 · 체크카드',
      amount: -6_500,
      type: 'withdraw',
      balanceAfter: 80_000,
    },
    {
      id: 3,
      title: '관리비 자동이체',
      sub: '11월 24일 · 자동납부',
      amount: -184_000,
      type: 'withdraw',
      balanceAfter: 86_500,
    },
  ]);

  const isOverLimit = sendAmount > checkingBalance;
  const filteredTx = transactions.filter((tx) => txFilter === 'all' || tx.type === txFilter);

  const handleConfirmTransfer = () => {
    setSending(true);
    window.setTimeout(() => {
      const nextBalance = checkingBalance - sendAmount;
      setCheckingBalance(nextBalance);
      setTransactions((prev) => [
        {
          id: Date.now(),
          title: `${recipient.name}님에게 송금`,
          sub: '방금 전 · 수수료 0원',
          amount: -sendAmount,
          type: 'withdraw',
          balanceAfter: nextBalance,
        },
        ...prev,
      ]);
      setSending(false);
      setSheetOpen(false);
      showToast(`${recipient.name}님께 ${formatKRW(sendAmount)}원을 보냈어요.`);
      setSendAmount(0);
      setActiveTab('history');
    }, 600);
  };

  return (
    <div style={{ maxWidth: 460, margin: '0 auto', padding: '24px 16px 64px' }}>
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
          gap: 8,
        }}
      >
        <div>
          <div className="dm-t-title3">DailyMaker React Demo</div>
          <div className="dm-t-caption2" style={{ color: 'var(--dm-text-tertiary)' }}>
            @dailymaker/design-system-react
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <Button size="sm" variant="secondary" onClick={toggleFinancePalette}>
            {financePalette === 'kr' ? '한국형' : '글로벌'}
          </Button>
          <Button size="sm" variant="primary" onClick={toggleTheme}>
            {theme === 'dark' ? '라이트' : '다크'}
          </Button>
        </div>
      </header>

      <div style={{ marginBottom: 16 }}>
        <Tabs
          fullWidth
          value={activeTab}
          onChange={setActiveTab}
          options={[
            { value: 'home', label: '홈 · 자산' },
            { value: 'transfer', label: '송금' },
            { value: 'history', label: '거래내역' },
          ]}
        />
      </div>

      {activeTab === 'home' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <AccountCard
            title="총 자산"
            balance={checkingBalance + investBalance}
            hideBalance={hideBalance}
            headerRight={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Badge variant="rise">▲ +2.48%</Badge>
                <Button size="sm" variant="ghost" onClick={() => setHideBalance((v) => !v)}>
                  {hideBalance ? '보기' : '숨김'}
                </Button>
              </div>
            }
            actions={
              <>
                <Button size="sm" block onClick={() => setActiveTab('transfer')}>
                  송금하기
                </Button>
                <Button size="sm" variant="secondary" block onClick={() => setActiveTab('history')}>
                  거래내역
                </Button>
              </>
            }
          />

          <div className="dm-card" style={{ padding: '14px 16px' }}>
            <div className="dm-t-caption1" style={{ color: 'var(--dm-text-secondary)', marginBottom: 8 }}>
              내 계좌
            </div>
            <div className="dm-list">
              <ListRow
                left={<span className="dm-bank-badge">DM</span>}
                title="데일리 입출금 통장"
                subtitle="1002-119-048210"
                rightTitle={hideBalance ? '••••••원' : `${formatKRW(checkingBalance)}원`}
                onClick={() => showToast('계좌번호(1002-119-048210)를 복사했어요.')}
              />
              <ListRow
                left={<span className="dm-bank-badge is-emerald">투</span>}
                title="글로벌 ETF 투자 계좌"
                subtitle="수익금 +452,000원"
                rightTitle={hideBalance ? '••••••원' : `${formatKRW(investBalance)}원`}
                rightSubtitle="▲ +2.48%"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'transfer' && (
        <div className="dm-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div className="dm-t-title2">누구에게 보낼까요?</div>
            <div className="dm-t-caption1" style={{ color: 'var(--dm-brand-text)', marginTop: 4 }}>
              {recipient.name} ({recipient.bank} {recipient.account})
            </div>
          </div>

          <div className="dm-chip-group">
            {RECIPIENTS.map((item) => {
              const selected = item.account === recipient.account;
              return (
                <button
                  key={item.account}
                  type="button"
                  className="dm-chip"
                  style={
                    selected
                      ? {
                          borderColor: 'var(--dm-brand-primary)',
                          backgroundColor: 'var(--dm-bg-brand-subtle)',
                          color: 'var(--dm-brand-text)',
                        }
                      : undefined
                  }
                  onClick={() => setRecipient(item)}
                >
                  {item.name}
                </button>
              );
            })}
          </div>

          <AmountInput
            value={sendAmount}
            onChange={setSendAmount}
            maxAmount={checkingBalance}
            placeholder="보낼 금액"
          />

          <SecurityBanner>
            데일리메이커 FDS 실시간 이상거래 탐지가 활성화되어 있습니다.
          </SecurityBanner>

          <Button
            size="lg"
            block
            disabled={sendAmount <= 0 || isOverLimit}
            onClick={() => setSheetOpen(true)}
          >
            {sendAmount > 0 && !isOverLimit
              ? `${formatKRW(sendAmount)}원 보내기`
              : '금액을 입력해 주세요'}
          </Button>
        </div>
      )}

      {activeTab === 'history' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Tabs
            fullWidth
            value={txFilter}
            onChange={setTxFilter}
            options={[
              { value: 'all', label: '전체' },
              { value: 'deposit', label: '입금' },
              { value: 'withdraw', label: '출금' },
            ]}
          />
          <div className="dm-card" style={{ padding: '8px 12px' }}>
            <div className="dm-list">
              {filteredTx.map((tx) => (
                <ListRow
                  key={tx.id}
                  left={
                    <span className={`dm-bank-badge${tx.type === 'deposit' ? ' is-emerald' : ''}`}>
                      {tx.type === 'deposit' ? '입' : '출'}
                    </span>
                  }
                  title={tx.title}
                  subtitle={tx.sub}
                  amountTone={tx.type === 'deposit' ? 'deposit' : 'default'}
                  rightTitle={`${tx.type === 'deposit' ? '+' : ''}${formatKRW(tx.amount)}원`}
                  rightSubtitle={`잔액 ${formatKRW(tx.balanceAfter)}원`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="이체 내용을 확인해 주세요"
        description="수수료는 무료이며, 이체 완료 후에는 취소할 수 없어요."
        footer={
          <>
            <Button size="lg" variant="secondary" style={{ flex: 1 }} onClick={() => setSheetOpen(false)}>
              취소
            </Button>
            <Button size="lg" style={{ flex: 2 }} loading={sending} onClick={handleConfirmTransfer}>
              이대로 보내기
            </Button>
          </>
        }
      >
        <div className="dm-sheet-summary" style={{ margin: 0 }}>
          <div className="dm-summary-row">
            <span>받는 분</span>
            <strong>
              {recipient.name} ({recipient.bank})
            </strong>
          </div>
          <div className="dm-summary-row">
            <span>계좌번호</span>
            <strong className="dm-num">{recipient.account}</strong>
          </div>
          <div className="dm-summary-row">
            <span>보낼 금액</span>
            <strong style={{ color: 'var(--dm-brand-text)' }}>
              {formatKRW(sendAmount)}원 ({numberToKoreanAmount(sendAmount)})
            </strong>
          </div>
          <div className="dm-summary-row">
            <span>수수료</span>
            <strong>0원 (면제)</strong>
          </div>
          <div className="dm-summary-row">
            <span>출금 후 예상 잔액</span>
            <strong>{formatKRW(checkingBalance - sendAmount)}원</strong>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}

export default function App() {
  return (
    <DailyMakerProvider defaultTheme="light" defaultFinancePalette="kr">
      <BankingDemoContent />
    </DailyMakerProvider>
  );
}

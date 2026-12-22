import { useState } from 'react';
import { ArrowRightIcon, ChevronDownIcon, ChevronLeftIcon, FaceIdIcon } from '../icons/Icons';
import { OtpInput } from '../web/auth';
import {
  MobileBottomSheet,
  MobileHairlineList,
  MobileHairlineRow,
  MobileShell,
} from './primitives';

/* 1. MobileProgressiveAuth (2-step airy login/register + Country Code + 6-box OTP + Face ID + Legal Sheet) */
export interface MobileProgressiveAuthProps {
  brand?: string;
  defaultPhone?: string;
  onAuthenticated?: (payload: { account: string; code: string; mode: 'login' | 'register' }) => void;
  onFaceId?: () => void;
}

const COUNTRY_CODES = [
  { code: '+86', label: '中国大陆' },
  { code: '+852', label: '中国香港' },
  { code: '+1', label: '美国 / 加拿大' },
  { code: '+81', label: '日本' },
];

export function MobileProgressiveAuth({
  brand = 'NEXORA',
  defaultPhone = '138 0013 6688',
  onAuthenticated,
  onFaceId,
}: MobileProgressiveAuthProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [step, setStep] = useState<1 | 2>(1);
  const [countryCode, setCountryCode] = useState('+86');
  const [account, setAccount] = useState(defaultPhone);
  const [otp, setOtp] = useState('5928');
  const [ccOpen, setCcOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1900);
  };

  return (
    <MobileShell
      toast={toast}
      overlays={
        <>
          <MobileBottomSheet open={ccOpen} onClose={() => setCcOpen(false)} title="选择国家 / 地区">
            <MobileHairlineList>
              {COUNTRY_CODES.map((c) => (
                <MobileHairlineRow
                  key={c.code}
                  label={c.label}
                  value={<strong>{c.code}</strong>}
                  onClick={() => {
                    setCountryCode(c.code);
                    setCcOpen(false);
                  }}
                />
              ))}
            </MobileHairlineList>
          </MobileBottomSheet>

          <MobileBottomSheet
            open={legalOpen}
            onClose={() => setLegalOpen(false)}
            title="服务协议与隐私保护"
            headerExtra={<span style={{ fontSize: 12, color: 'var(--nxm-muted)' }}>2026.12 更新</span>}
          >
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--nxm-ink-2)', lineHeight: 1.7 }}>
              NEXORA 严格遵循数据最小化与多租户隔离原则。店铺订单、客户及支付密钥均采用 AES-256-GCM 独立加密，你可随时导出数据副本。
            </p>
            <button
              type="button"
              className="nxm-cta"
              style={{ height: 50 }}
              onClick={() => {
                setLegalOpen(false);
                flash('已确认协议条款');
              }}
            >
              我已了解并同意
            </button>
          </MobileBottomSheet>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, paddingTop: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40 }}>
          <span className="nxm-eyebrow">{brand}</span>
          <button
            type="button"
            className="nxm-text-btn"
            onClick={() => {
              setMode((m) => (m === 'login' ? 'register' : 'login'));
              setStep(1);
            }}
          >
            {mode === 'login' ? '注册新店' : '已有账号去登录'}
          </button>
        </div>

        {step === 1 ? (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <h1 className="nxm-h1">{mode === 'login' ? '欢迎回来' : '开启品牌之旅'}</h1>
            <p className="nxm-lead" style={{ marginBottom: 38 }}>
              {mode === 'login'
                ? '输入手机号或工作邮箱，进入你的 NEXORA 品牌店铺。'
                : '1 分钟注册店主账号，即刻创建你的首间独立站。'}
            </p>

            <div style={{ marginBottom: 24 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--nxm-muted)', display: 'block', marginBottom: 8 }}>
                手机号 / 工作邮箱
              </span>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setCcOpen(true)}
                  style={{
                    height: 54,
                    padding: '0 14px',
                    borderRadius: 16,
                    border: '1.5px solid var(--nxm-border)',
                    background: '#fff',
                    font: 'inherit',
                    fontSize: 15,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    flexShrink: 0,
                  }}
                >
                  <span>{countryCode}</span>
                  <ChevronDownIcon size={14} />
                </button>
                <input
                  className="nxm-input"
                  type="tel"
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                />
              </div>
            </div>

            <button
              type="button"
              className="nxm-cta"
              style={{ marginBottom: 14 }}
              onClick={() => setStep(2)}
            >
              <span>{mode === 'login' ? '继续' : '获取验证码并注册'}</span>
              <ArrowRightIcon size={17} />
            </button>

            <button
              type="button"
              className="nxm-ghost-btn"
              onClick={() => {
                onFaceId?.();
                flash('Face ID 验证通过，正在进入工作台');
              }}
            >
              <FaceIdIcon size={19} />
              <span>使用 Face ID 登录</span>
            </button>

            <p style={{ margin: 'auto 0 0', paddingTop: 22, textAlign: 'center', fontSize: 12, color: 'var(--nxm-muted)' }}>
              继续即代表你同意{' '}
              <button type="button" className="nxm-text-btn" style={{ fontSize: 12 }} onClick={() => setLegalOpen(true)}>
                服务协议
              </button>{' '}
              与{' '}
              <button type="button" className="nxm-text-btn" style={{ fontSize: 12 }} onClick={() => setLegalOpen(true)}>
                隐私政策
              </button>
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <button
              type="button"
              onClick={() => setStep(1)}
              style={{
                appearance: 'none',
                border: 'none',
                background: 'none',
                padding: 0,
                color: 'var(--nxm-muted)',
                font: 'inherit',
                fontSize: 13.5,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                cursor: 'pointer',
                marginBottom: 18,
                width: 'fit-content',
              }}
            >
              <ChevronLeftIcon size={15} />
              <span>返回修改账号</span>
            </button>
            <h1 className="nxm-h1">输入验证码</h1>
            <p className="nxm-lead" style={{ marginBottom: 32 }}>
              已发送 6 位安全码至 <strong style={{ color: 'var(--nxm-ink)' }}>{countryCode} 138****6688</strong>
            </p>

            <div style={{ marginBottom: 28 }}>
              <OtpInput
                value={otp}
                onChange={setOtp}
                className="nxm-otp-override"
              />
            </div>

            <button
              type="button"
              className="nxm-cta"
              onClick={() => {
                onAuthenticated?.({ account: `${countryCode} ${account}`, code: otp, mode });
                flash('验证通过，欢迎回到 AURORA 旗舰店');
              }}
            >
              验证并进入店铺
            </button>

            <div style={{ textAlign: 'center', marginTop: 18 }}>
              <button type="button" className="nxm-text-btn" onClick={() => flash('已重新发送验证码')}>
                未收到？重新获取
              </button>
            </div>
          </div>
        )}
      </div>
    </MobileShell>
  );
}

/* 2. MobileStoreSwitcher (Bottom Sheet Multi-Store Switcher) */
export interface MobileStoreItem {
  id: string;
  name: string;
  meta: string;
  gmv?: string;
  pendingOrders?: number;
  tag?: string;
}

export interface MobileStoreSwitcherProps {
  open: boolean;
  onClose: () => void;
  stores: MobileStoreItem[];
  activeStoreId: string;
  onSelect: (store: MobileStoreItem) => void;
  onCreateStore?: () => void;
}

export function MobileStoreSwitcher({
  open,
  onClose,
  stores,
  activeStoreId,
  onSelect,
  onCreateStore,
}: MobileStoreSwitcherProps) {
  return (
    <MobileBottomSheet
      open={open}
      onClose={onClose}
      title={`我的店铺（${stores.length}）`}
      headerExtra={
        onCreateStore ? (
          <button
            type="button"
            className="nxm-text-btn"
            onClick={() => {
              onClose();
              onCreateStore();
            }}
          >
            + 创建新店
          </button>
        ) : null
      }
    >
      <MobileHairlineList>
        {stores.map((s) => {
          const isCurrent = s.id === activeStoreId;
          return (
            <MobileHairlineRow
              key={s.id}
              label={<strong>{s.name}</strong>}
              description={s.meta}
              value={
                isCurrent ? (
                  <strong style={{ color: 'var(--nx-accent-500)' }}>当前</strong>
                ) : (
                  <span>{s.tag ?? '切换'}</span>
                )
              }
              chevron={!isCurrent}
              onClick={() => {
                onSelect(s);
                onClose();
              }}
            />
          );
        })}
      </MobileHairlineList>
    </MobileBottomSheet>
  );
}

/* 3. MobileCreateStoreWizard (Progressive Step + #111113 Black Currency Chips) */
export interface MobileCreateStoreWizardProps {
  defaultName?: string;
  currencies?: string[];
  onComplete?: (payload: { storeName: string; currency: string }) => void;
}

export function MobileCreateStoreWizard({
  defaultName = 'VORTEX 运动实验室',
  currencies = ['CNY', 'USD', 'EUR', 'JPY'],
  onComplete,
}: MobileCreateStoreWizardProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [storeName, setStoreName] = useState(defaultName);
  const [currency, setCurrency] = useState(currencies[0] ?? 'CNY');
  const [toast, setToast] = useState<string | null>(null);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1900);
  };

  return (
    <MobileShell toast={toast}>
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, paddingTop: 10 }}>
        <div style={{ height: 3, borderRadius: 999, background: 'var(--nxm-hair)', marginBottom: 30, overflow: 'hidden' }}>
          <div style={{ width: step === 1 ? '50%' : '100%', height: '100%', background: 'var(--nx-accent-500)', transition: 'width 200ms ease' }} />
        </div>

        <div className="nxm-eyebrow" style={{ marginBottom: 10 }}>
          STEP 0{step} / 02
        </div>
        <h1 className="nxm-h1">{step === 1 ? '命名你的新店铺' : '确认站点默认设置'}</h1>
        <p className="nxm-lead" style={{ marginBottom: 30 }}>
          {step === 1
            ? '稍后可随时在独立站设置中绑定自定义域名与多语言站点。'
            : '系统将自动为你初始化品牌主题与多币种收款草稿。'}
        </p>

        {step === 1 ? (
          <>
            <div style={{ marginBottom: 24 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--nxm-muted)', display: 'block', marginBottom: 8 }}>
                品牌或店铺名称
              </span>
              <input
                className="nxm-input"
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
              />
            </div>

            <div style={{ marginBottom: 'auto' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--nxm-muted)', display: 'block', marginBottom: 10 }}>
                默认结算币种
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                {currencies.map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    className={`nxm-black-chip ${currency === cur ? 'is-on' : ''}`}
                    onClick={() => setCurrency(cur)}
                  >
                    {cur}
                  </button>
                ))}
              </div>
            </div>

            <button type="button" className="nxm-cta" onClick={() => setStep(2)}>
              下一步：确认配置
            </button>
          </>
        ) : (
          <>
            <MobileHairlineList>
              <MobileHairlineRow label="店铺名称" value={<strong>{storeName}</strong>} />
              <MobileHairlineRow label="默认币种" value={<strong>{currency}</strong>} />
              <MobileHairlineRow label="预览域名" value={<code style={{ fontSize: 12 }}>store.example.com</code>} />
            </MobileHairlineList>

            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                className="nxm-cta"
                onClick={() => {
                  onComplete?.({ storeName, currency });
                  flash(`已创建店铺草稿：${storeName}`);
                }}
              >
                立即生成品牌店铺
              </button>
              <button type="button" className="nxm-ghost-btn" onClick={() => setStep(1)}>
                返回上一步
              </button>
            </div>
          </>
        )}
      </div>
    </MobileShell>
  );
}

import React, { useMemo, useRef, useState } from 'react';
import { cn } from '../utils/cn';
import { useClickOutside } from '../utils/useClickOutside';
import { CheckIcon, ChevronDownIcon, ShieldIcon, SparklesIcon } from '../icons/Icons';
import { Button } from './buttons';
import { Input, SegmentedControl } from './forms';

/* ==========================================================================
   1. OtpInput (6-box auto-advance, paste & backspace)
   ========================================================================== */
export interface OtpInputProps {
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (code: string) => void;
  onComplete?: (code: string) => void;
  disabled?: boolean;
  className?: string;
}

export function OtpInput({
  length = 6,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  disabled = false,
  className,
}: OtpInputProps) {
  const [internal, setInternal] = useState(defaultValue.slice(0, length));
  const code = (value !== undefined ? value : internal).padEnd(length, '');
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  const setCode = (next: string) => {
    const clean = next.replace(/\D/g, '').slice(0, length);
    if (value === undefined) setInternal(clean);
    onChange?.(clean);
    if (clean.length === length) onComplete?.(clean);
  };

  const handleChange = (idx: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1);
    const chars = Array.from({ length }, (_, i) => code[i] ?? '');
    chars[idx] = digit;
    setCode(chars.join(''));
    if (digit && idx < length - 1) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      const chars = Array.from({ length }, (_, i) => code[i] ?? '');
      if (!chars[idx] && idx > 0) {
        chars[idx - 1] = '';
        setCode(chars.join(''));
        inputsRef.current[idx - 1]?.focus();
        e.preventDefault();
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < length - 1) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (!pasted) return;
    setCode(pasted);
    const focusIdx = Math.min(pasted.length, length - 1);
    inputsRef.current[focusIdx]?.focus();
  };

  return (
    <div className={cn('nx-otp-row', className)} role="group" aria-label="One-time verification code">
      {Array.from({ length }, (_, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputsRef.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          disabled={disabled}
          aria-label={`Verification digit ${idx + 1}`}
          className="nx-otp-box"
          value={code[idx] ?? ''}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={handlePaste}
        />
      ))}
    </div>
  );
}

/* ==========================================================================
   2. AuthSplitLayout (Password/SMS toggle, Passkey/SSO, Password Strength)
   ========================================================================== */
export interface AuthSplitLayoutProps {
  brand?: string;
  headline?: string;
  description?: string;
  securityNote?: string;
  defaultAccount?: string;
  onSubmit?: (payload: { mode: 'password' | 'sms'; account: string; secret: string }) => void;
  onPasskey?: () => void;
  onSso?: () => void;
  onSendSms?: (account: string) => void;
  className?: string;
}

function calcStrength(pwd: string): { score: number; label: string; color: string } {
  if (!pwd) return { score: 0, label: '未输入', color: 'var(--nx-muted)' };
  let s = 0;
  if (pwd.length >= 8) s += 1;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) s += 1;
  if (/\d/.test(pwd)) s += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) s += 1;
  if (s <= 1) return { score: 25, label: '弱', color: 'var(--nx-danger)' };
  if (s === 2) return { score: 55, label: '中', color: 'var(--nx-warning)' };
  if (s === 3) return { score: 80, label: '较强', color: 'var(--nx-info)' };
  return { score: 100, label: '强安全', color: 'var(--nx-success)' };
}

export function AuthSplitLayout({
  brand = 'NEXORA',
  headline = 'AI 驱动的全球品牌全渠道经营底座',
  description = '统一管理独立站、订单履约、多币种收款与开放应用市场，一次配置，全球同步。',
  securityNote = '支持硬件密钥、TOTP 双因素与敏感操作 Step-Up 强校验',
  defaultAccount = 'founder@example.com',
  onSubmit,
  onPasskey,
  onSso,
  onSendSms,
  className,
}: AuthSplitLayoutProps) {
  const [mode, setMode] = useState<'password' | 'sms'>('password');
  const [account, setAccount] = useState(defaultAccount);
  const [password, setPassword] = useState('');
  const [smsCode, setSmsCode] = useState('');
  const [remember, setRemember] = useState(true);

  const strength = useMemo(() => calcStrength(password), [password]);

  return (
    <div className={cn('nx-auth-split', className)}>
      <div className="nx-auth-brand">
        <div>
          <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '0.16em', marginBottom: 22 }}>
            {brand}
          </div>
          <h2 style={{ margin: '0 0 12px', fontSize: 24, lineHeight: 1.3 }}>{headline}</h2>
          <p style={{ margin: 0, fontSize: 13.5, color: 'rgba(246,244,249,0.78)', lineHeight: 1.65 }}>
            {description}
          </p>
        </div>
        <div
          style={{
            padding: '14px 16px',
            borderRadius: 14,
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.12)',
            fontSize: 12.5,
            color: '#e5dff2',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, marginBottom: 4 }}>
            <ShieldIcon size={15} />
            <span>多租户安全隔离</span>
          </div>
          <div>{securityNote}</div>
        </div>
      </div>

      <form
        className="nx-auth-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit?.({ mode, account, secret: mode === 'password' ? password : smsCode });
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>登录商家控制台</h3>
          <SegmentedControl
            value={mode}
            onChange={(v) => setMode(v as 'password' | 'sms')}
            options={[
              { value: 'password', label: '密码登录' },
              { value: 'sms', label: '验证码' },
            ]}
          />
        </div>

        <Input
          label="工作邮箱或手机号"
          value={account}
          onChange={(e) => setAccount(e.target.value)}
          placeholder="founder@example.com"
        />

        {mode === 'password' ? (
          <div>
            <Input
              label="登录密码"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="输入登录密码"
            />
            {password ? (
              <div style={{ marginTop: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                  <span style={{ color: 'var(--nx-muted)' }}>密码强度</span>
                  <strong style={{ color: strength.color }}>{strength.label}</strong>
                </div>
                <div className="nx-prog-track" style={{ height: 5 }}>
                  <div style={{ width: `${strength.score}%`, height: '100%', background: strength.color, borderRadius: 999 }} />
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="nx-field">
            <span className="nx-label">短信验证码</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="nx-input"
                type="text"
                inputMode="numeric"
                value={smsCode}
                onChange={(e) => setSmsCode(e.target.value)}
                placeholder="输入 6 位短信验证码"
              />
              <Button variant="soft" onClick={() => onSendSms?.(account)}>
                获取验证码
              </Button>
            </div>
          </div>
        )}

        <label className="nx-check-label" style={{ fontSize: 13 }}>
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          <span>7 天内保持登录状态 · 我已阅读服务协议与隐私条款</span>
        </label>

        <Button type="submit" variant="primary" size="lg">
          登录控制台
        </Button>

        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="outline" style={{ flex: 1 }} onClick={onPasskey}>
            <SparklesIcon size={15} />
            <span>Passkey 登录</span>
          </Button>
          <Button variant="outline" style={{ flex: 1 }} onClick={onSso}>
            企业 SSO
          </Button>
        </div>
      </form>
    </div>
  );
}

/* ==========================================================================
   3. StoreSwitcher (L0 Obsidian Chrome Tenant Switcher)
   ========================================================================== */
export interface StoreOption {
  id: string;
  name: string;
  domain: string;
  plan?: string;
  activeStatus?: 'live' | 'draft';
}

export interface StoreSwitcherProps {
  stores: StoreOption[];
  activeStoreId: string;
  onSelect: (store: StoreOption) => void;
  onCreateStore?: () => void;
  className?: string;
}

export function StoreSwitcher({
  stores,
  activeStoreId,
  onSelect,
  onCreateStore,
  className,
}: StoreSwitcherProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  useClickOutside(wrapRef, open, () => setOpen(false));
  const current = stores.find((s) => s.id === activeStoreId) ?? stores[0];

  return (
    <div ref={wrapRef} className={cn('nx-pop-wrap is-inline', className)}>
      <button
        type="button"
        className="nx-top-btn"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((v) => !v)}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: current?.activeStatus === 'draft' ? '#f7be5c' : '#45dca6',
          }}
        />
        <span>{current?.name ?? '选择店铺'}</span>
        <ChevronDownIcon size={14} />
      </button>

      {open ? (
        <div className="nx-pop-menu" role="listbox" style={{ minWidth: 268 }}>
          <div className="nx-pop-group">切换租户店铺</div>
          {stores.map((store) => {
            const isSel = store.id === activeStoreId;
            return (
              <button
                key={store.id}
                type="button"
                role="option"
                aria-selected={isSel}
                className={cn('nx-opt', isSel && 'is-selected')}
                onClick={() => {
                  onSelect(store);
                  setOpen(false);
                }}
              >
                <span className="nx-opt-main">
                  <span>
                    <strong style={{ display: 'block' }}>{store.name}</strong>
                    <span className="nx-opt-sub">
                      {store.domain}
                      {store.plan ? ` · ${store.plan}` : ''}
                    </span>
                  </span>
                </span>
                {isSel ? <CheckIcon size={15} /> : null}
              </button>
            );
          })}
          {onCreateStore ? (
            <>
              <div className="nx-pop-div" />
              <button
                type="button"
                className="nx-opt"
                style={{ color: 'var(--nx-accent-500)', fontWeight: 600 }}
                onClick={() => {
                  setOpen(false);
                  onCreateStore();
                }}
              >
                + 新建租户店铺
              </button>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

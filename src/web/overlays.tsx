import React, { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import { cn } from '../utils/cn';
import { useDialogModal } from '../utils/useDialogModal';
import { ClockIcon, CommandIcon, SearchIcon, SparklesIcon, XIcon } from '../icons/Icons';
import { Button } from './buttons';
import { StatusDotBadge } from './data-display';
import type { SemanticTone } from './types';

/* ==========================================================================
   1. Native <dialog> Modal (closedby="any" + Safari fallback)
   ========================================================================== */
export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  lightDismiss?: boolean;
  className?: string;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  lightDismiss = true,
  className,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useDialogModal(ref, open, onClose, lightDismiss);

  return (
    <dialog
      ref={ref}
      className={cn('nx-dialog', className)}
      aria-labelledby={titleId}
      {...({ closedby: lightDismiss ? 'any' : 'none' } as Record<string, string>)}
    >
      <div className="nx-dialog-head">
        <div>
          <h2 id={titleId} style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
            {title}
          </h2>
          {subtitle ? <div style={{ fontSize: 13, color: 'var(--nx-muted)', marginTop: 3 }}>{subtitle}</div> : null}
        </div>
        <button
          type="button"
          className="nx-btn nx-btn-sm nx-btn-outline"
          style={{ width: 34, padding: 0 }}
          onClick={onClose}
          aria-label="Close modal"
        >
          <XIcon size={15} />
        </button>
      </div>
      <div className="nx-dialog-body">{children}</div>
      {footer ? <div className="nx-dialog-footer">{footer}</div> : null}
    </dialog>
  );
}

/* ==========================================================================
   2. SlideOverDrawer (540px / 720px right drawer, tabs, 3-axis state grid)
   ========================================================================== */
export interface DrawerTab {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface StateAxisItem {
  label: string;
  value: string;
  tone?: SemanticTone;
}

export interface SlideOverDrawerProps {
  open: boolean;
  onClose: () => void;
  eyebrow?: string;
  title: React.ReactNode;
  badges?: Array<{ label: string; tone?: SemanticTone }>;
  size?: 'md' | 'lg';
  tabs?: DrawerTab[];
  stateAxes?: StateAxisItem[];
  children?: React.ReactNode;
  footerLeft?: React.ReactNode;
  footerRight?: React.ReactNode;
  className?: string;
}

export function SlideOverDrawer({
  open,
  onClose,
  eyebrow,
  title,
  badges,
  size = 'lg',
  tabs,
  stateAxes,
  children,
  footerLeft,
  footerRight,
  className,
}: SlideOverDrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [activeTab, setActiveTab] = useState(tabs?.[0]?.id ?? '');
  useDialogModal(ref, open, onClose, true);

  useEffect(() => {
    if (tabs?.length && !tabs.some((t) => t.id === activeTab)) {
      setActiveTab(tabs[0].id);
    }
  }, [tabs, activeTab]);

  const currentTab = tabs?.find((t) => t.id === activeTab);

  return (
    <dialog
      ref={ref}
      className={cn('nx-drawer', className)}
      data-size={size}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="nx-drawer-head">
        <div>
          {eyebrow ? (
            <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--nx-accent-500)', letterSpacing: '0.06em', marginBottom: 4 }}>
              {eyebrow}
            </div>
          ) : null}
          <h2 id={titleId} className="nx-tabular" style={{ margin: '0 0 6px', fontSize: 21, fontWeight: 800 }}>
            {title}
          </h2>
          {badges?.length ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {badges.map((b) => (
                <StatusDotBadge key={b.label} tone={b.tone ?? 'neutral'}>
                  {b.label}
                </StatusDotBadge>
              ))}
            </div>
          ) : null}
        </div>
        <button
          type="button"
          className="nx-btn nx-btn-sm nx-btn-outline"
          style={{ width: 36, height: 36, padding: 0 }}
          onClick={onClose}
          aria-label="Close drawer"
        >
          <XIcon size={16} />
        </button>
      </div>

      {tabs?.length ? (
        <div className="nx-drawer-tabs" role="tablist">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={tab.id === activeTab}
              className="nx-tab-btn"
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      ) : (
        <div />
      )}

      <div className="nx-drawer-body">
        {stateAxes?.length ? (
          <div className="nx-axis-grid">
            {stateAxes.map((axis) => (
              <div key={axis.label} className="nx-axis-box">
                <div style={{ fontSize: 11.5, color: 'var(--nx-muted)', marginBottom: 3 }}>{axis.label}</div>
                <strong
                  style={{
                    color:
                      axis.tone === 'success'
                        ? 'var(--nx-success)'
                        : axis.tone === 'accent'
                        ? 'var(--nx-accent-500)'
                        : axis.tone === 'warning'
                        ? 'var(--nx-warning)'
                        : axis.tone === 'danger'
                        ? 'var(--nx-danger)'
                        : 'var(--nx-text)',
                  }}
                >
                  {axis.value}
                </strong>
              </div>
            ))}
          </div>
        ) : null}
        {currentTab ? currentTab.content : children}
      </div>

      {footerLeft || footerRight ? (
        <div className="nx-drawer-footer">
          <div>{footerLeft}</div>
          <div style={{ display: 'flex', gap: 8 }}>{footerRight}</div>
        </div>
      ) : null}
    </dialog>
  );
}

/* ==========================================================================
   3. RefundCalculatorModal (Dispute Countdown + Itemized Refund Sum)
   ========================================================================== */
export interface RefundLineItem {
  id: string;
  label: string;
  amount: number;
  defaultChecked?: boolean;
}

export interface RefundCalculatorModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  deadlineNotice?: string;
  currency?: string;
  items: RefundLineItem[];
  onSubmit: (selectedIds: string[], total: number) => void;
}

export function RefundCalculatorModal({
  open,
  onClose,
  title = '退款工作流与争议金额计算',
  deadlineNotice = '争议响应倒计时：剩余 23 小时 14 分 · 超时未处理将按平台规则自动赔付。',
  currency = '¥',
  items,
  onSubmit,
}: RefundCalculatorModalProps) {
  const [checkedIds, setCheckedIds] = useState<string[]>(() =>
    items.filter((i) => i.defaultChecked).map((i) => i.id),
  );

  const total = useMemo(
    () => items.filter((i) => checkedIds.includes(i.id)).reduce((sum, i) => sum + i.amount, 0),
    [items, checkedIds],
  );

  const toggle = (id: string) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button
            variant="danger"
            disabled={total <= 0}
            onClick={() => {
              onSubmit(checkedIds, total);
              onClose();
            }}
          >
            确认原路退款
          </Button>
        </>
      }
    >
      {deadlineNotice ? (
        <div className="nx-alert" data-tone="warning">
          <ClockIcon size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{deadlineNotice}</span>
        </div>
      ) : null}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map((item) => {
          const isOn = checkedIds.includes(item.id);
          return (
            <label
              key={item.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: 12,
                border: '1px solid var(--nx-border)',
                borderRadius: 10,
                cursor: 'pointer',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
                <input
                  type="checkbox"
                  checked={isOn}
                  onChange={() => toggle(item.id)}
                  style={{ width: 16, height: 16, accentColor: 'var(--nx-accent-500)' }}
                />
                <strong>{item.label}</strong>
              </span>
              <strong className="nx-tabular">
                {currency} {item.amount.toLocaleString()}
              </strong>
            </label>
          );
        })}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 14px',
          borderRadius: 10,
          background: 'var(--nx-surface-subtle)',
        }}
      >
        <span>预计原路退回总额</span>
        <strong className="nx-tabular" style={{ fontSize: 20, color: 'var(--nx-accent-500)' }}>
          {currency} {total.toLocaleString()}
        </strong>
      </div>
    </Modal>
  );
}

/* ==========================================================================
   4. CommandPalette (⌘K Quick Switcher)
   ========================================================================== */
export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  shortcut?: string;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  items: CommandItem[];
  placeholder?: string;
}

export function CommandPalette({
  open,
  onClose,
  items,
  placeholder = '快速跳转组件模块、订单或租户设置...',
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        (i.group && i.group.toLowerCase().includes(q)),
    );
  }, [items, query]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <CommandIcon size={17} />
          <span>全局命令面板</span>
        </span>
      }
      footer={
        <Button variant="outline" size="sm" onClick={onClose}>
          关闭 (Esc)
        </Button>
      }
    >
      <div className="nx-input-box">
        <SearchIcon size={16} style={{ color: 'var(--nx-muted)' }} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          autoFocus
        />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3, maxHeight: 280, overflowY: 'auto' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: 14, textAlign: 'center', color: 'var(--nx-muted)', fontSize: 13 }}>
            未找到匹配命令
          </div>
        ) : (
          filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              className="nx-opt"
              onClick={() => {
                onClose();
                item.onSelect();
              }}
            >
              <span>{item.label}</span>
              <span className="nx-opt-shortcut">{item.shortcut ?? item.group}</span>
            </button>
          ))
        )}
      </div>
    </Modal>
  );
}

/* ==========================================================================
   5. ToastProvider & useToast
   ========================================================================== */
export interface ToastItem {
  id: string;
  message: string;
  tone?: SemanticTone;
}

interface ToastContextValue {
  push: (message: string, tone?: SemanticTone) => void;
}

const ToastContext = createContext<ToastContextValue>({
  push: () => {},
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const push = useCallback((message: string, tone: SemanticTone = 'accent') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="nx-toast-stack" aria-live="polite" aria-atomic="true">
        {toasts.map((t) => (
          <div key={t.id} className="nx-toast" role="status">
            <SparklesIcon size={14} style={{ color: 'var(--nx-accent-300)', flexShrink: 0 }} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}

/* ==========================================================================
   6. Tooltip
   ========================================================================== */
export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function Tooltip({ content, children, className }: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const tipId = useId();

  return (
    <span
      className={cn('nx-tooltip-wrap', className)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      aria-describedby={visible ? tipId : undefined}
    >
      {children}
      {visible ? (
        <span id={tipId} role="tooltip" className="nx-tooltip-bubble">
          {content}
        </span>
      ) : null}
    </span>
  );
}

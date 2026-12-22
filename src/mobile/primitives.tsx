import React, { useState } from 'react';
import { cn } from '../utils/cn';
import { ChevronRightIcon, SparklesIcon } from '../icons/Icons';
import type { NexoraSkin } from '../web/types';

/* 1. MobileFrame (Optional Titanium iPhone Wrapper) */
export interface MobileFrameProps {
  children: React.ReactNode;
  skin?: NexoraSkin;
  className?: string;
}

export function MobileFrame({ children, skin = 'plum', className }: MobileFrameProps) {
  return (
    <div className={cn('nxm-frame', className)} data-nx-skin={skin}>
      {children}
    </div>
  );
}

/* 2. MobileShell (Pure #FFFFFF Seamless Canvas or #09080E OLED Dark) */
export interface MobileShellProps {
  variant?: 'light' | 'oled';
  showStatusBar?: boolean;
  statusTime?: string;
  skin?: NexoraSkin;
  dock?: React.ReactNode;
  toast?: string | null;
  overlays?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function MobileShell({
  variant = 'light',
  showStatusBar = true,
  statusTime = '9:41',
  skin,
  dock,
  toast,
  overlays,
  children,
  className,
}: MobileShellProps) {
  return (
    <div
      className={cn('nxm-shell', variant === 'oled' && 'is-oled', className)}
      data-nx-skin={skin}
    >
      {showStatusBar ? (
        <div className="nxm-status" aria-hidden="true">
          <span>{statusTime}</span>
          <div className="nxm-island" />
          <span>5G</span>
        </div>
      ) : null}
      <div className={cn('nxm-wrap', !dock && 'is-nodock')}>{children}</div>
      {dock}
      {overlays}
      <MobileDynamicToast message={toast ?? null} />
    </div>
  );
}

/* 3. MobileLargeHeader */
export interface MobileLargeHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  className?: string;
}

export function MobileLargeHeader({
  eyebrow,
  title,
  subtitle,
  right,
  className,
}: MobileLargeHeaderProps) {
  return (
    <div
      className={className}
      style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}
    >
      <div>
        {eyebrow ? <div className="nxm-eyebrow" style={{ marginBottom: 4 }}>{eyebrow}</div> : null}
        <h1 className="nxm-h1">{title}</h1>
        {subtitle ? <p className="nxm-lead">{subtitle}</p> : null}
      </div>
      {right}
    </div>
  );
}

/* 4. MobileFloatingDock (Frosted Glass blur(22px) Pill Dock) */
export interface MobileDockItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

export interface MobileFloatingDockProps {
  items: MobileDockItem[];
  activeId: string;
  onSelect: (id: string) => void;
  className?: string;
}

export function MobileFloatingDock({
  items,
  activeId,
  onSelect,
  className,
}: MobileFloatingDockProps) {
  return (
    <nav className={cn('nxm-dock', className)} aria-label="Mobile bottom navigation">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={cn('nxm-dock-item', item.id === activeId && 'is-on')}
          aria-current={item.id === activeId ? 'page' : undefined}
          onClick={() => onSelect(item.id)}
        >
          {item.icon}
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}

/* 5. MobileUnderlineTabs */
export interface MobileUnderlineTabItem {
  id: string;
  label: string;
}

export interface MobileUnderlineTabsProps {
  items: MobileUnderlineTabItem[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}

export function MobileUnderlineTabs({
  items,
  activeId,
  onChange,
  className,
}: MobileUnderlineTabsProps) {
  return (
    <div className={cn('nxm-ftabs', className)} role="tablist">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={item.id === activeId}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

/* 6. MobileHairlineList & MobileHairlineRow (60–64px Open-Canvas Rows) */
export function MobileHairlineList({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn('nxm-list', className)}>{children}</div>;
}

export interface MobileHairlineRowProps {
  icon?: React.ReactNode;
  label: React.ReactNode;
  description?: React.ReactNode;
  value?: React.ReactNode;
  trailing?: React.ReactNode;
  chevron?: boolean;
  danger?: boolean;
  onClick?: () => void;
  className?: string;
}

export function MobileHairlineRow({
  icon,
  label,
  description,
  value,
  trailing,
  chevron = false,
  danger = false,
  onClick,
  className,
}: MobileHairlineRowProps) {
  const content = (
    <>
      <span className="nxm-row-l" style={danger ? { color: 'var(--nx-danger)' } : undefined}>
        {icon}
        <span>
          <span style={{ display: 'block' }}>{label}</span>
          {description ? (
            <span style={{ display: 'block', fontSize: 12.5, color: 'var(--nxm-muted)', fontWeight: 400 }}>
              {description}
            </span>
          ) : null}
        </span>
      </span>
      <span className="nxm-row-r">
        {value}
        {trailing}
        {chevron ? <ChevronRightIcon size={15} /> : null}
      </span>
    </>
  );

  if (onClick) {
    return (
      <button type="button" className={cn('nxm-row', className)} onClick={onClick}>
        {content}
      </button>
    );
  }

  return (
    <div className={cn('nxm-row', className)} style={{ cursor: 'default' }}>
      {content}
    </div>
  );
}

/* 7. MobileSwipeRow */
export interface MobileSwipeAction {
  id: string;
  label: string;
  background?: string;
  onClick: () => void;
}

export interface MobileSwipeRowProps {
  actions: MobileSwipeAction[];
  defaultSwiped?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function MobileSwipeRow({
  actions,
  defaultSwiped = false,
  children,
  className,
}: MobileSwipeRowProps) {
  const [swiped, setSwiped] = useState(defaultSwiped);
  return (
    <div className={cn('nxm-swipe-wrap', swiped && 'is-swiped', className)}>
      <div className="nxm-swipe-actions">
        {actions.slice(0, 2).map((act, idx) => (
          <button
            key={act.id}
            type="button"
            className="nxm-swipe-btn"
            style={{ background: act.background ?? (idx === 0 ? 'var(--nx-accent-500)' : '#14101b') }}
            onClick={() => {
              setSwiped(false);
              act.onClick();
            }}
          >
            {act.label}
          </button>
        ))}
      </div>
      <div
        className="nxm-swipe-front"
        role="button"
        tabIndex={0}
        onClick={() => setSwiped((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setSwiped((v) => !v);
          }
        }}
      >
        {children}
      </div>
    </div>
  );
}

/* 8. MobileBottomSheet */
export interface MobileBottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  headerExtra?: React.ReactNode;
  dark?: boolean;
  children: React.ReactNode;
}

export function MobileBottomSheet({
  open,
  onClose,
  title,
  headerExtra,
  dark = false,
  children,
}: MobileBottomSheetProps) {
  if (!open) return null;
  return (
    <div
      className="nxm-overlay"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={cn('nxm-sheet', dark && 'is-dark')}>
        <div className="nxm-handle" />
        {title || headerExtra ? (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <strong style={{ fontSize: 18 }}>{title}</strong>
            {headerExtra}
          </div>
        ) : null}
        {children}
      </div>
    </div>
  );
}

/* 9. MobileActionSheet */
export interface MobileActionSheetItem {
  id: string;
  label: string;
  danger?: boolean;
  onSelect: () => void;
}

export interface MobileActionSheetProps {
  open: boolean;
  onClose: () => void;
  actions: MobileActionSheetItem[];
  cancelLabel?: string;
}

export function MobileActionSheet({
  open,
  onClose,
  actions,
  cancelLabel = '取消',
}: MobileActionSheetProps) {
  if (!open) return null;
  return (
    <div
      className="nxm-overlay"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="nxm-as">
        <div className="nxm-as-box">
          {actions.map((act) => (
            <button
              key={act.id}
              type="button"
              className={cn('nxm-as-btn', act.danger && 'is-danger')}
              onClick={() => {
                onClose();
                act.onSelect();
              }}
            >
              {act.label}
            </button>
          ))}
        </div>
        <div className="nxm-as-box">
          <button type="button" className="nxm-as-btn" onClick={onClose}>
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* 10. MobileDynamicToast (Top Pill Toast) */
export function MobileDynamicToast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="nxm-toast" role="status" aria-live="polite">
      {message}
    </div>
  );
}

/* 11. MobileSwitch */
export interface MobileSwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  ariaLabel?: string;
}

export function MobileSwitch({
  checked,
  defaultChecked = false,
  onChange,
  ariaLabel = 'Toggle switch',
}: MobileSwitchProps) {
  const [internal, setInternal] = useState(defaultChecked);
  const isOn = checked !== undefined ? checked : internal;

  return (
    <button
      type="button"
      role="switch"
      aria-label={ariaLabel}
      aria-checked={isOn}
      className="nxm-sw"
      onClick={() => {
        const next = !isOn;
        if (checked === undefined) setInternal(next);
        onChange?.(next);
      }}
    />
  );
}

/* 12. MobileEmptyState (Soft L2 Wash Empty Card) */
export interface MobileEmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function MobileEmptyState({ title, description, action, className }: MobileEmptyStateProps) {
  return (
    <div
      className={className}
      style={{
        padding: '24px 18px',
        textAlign: 'center',
        borderRadius: 18,
        background: 'var(--nxm-wash)',
        border: '1px solid var(--nx-rail-border)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
      }}
    >
      <SparklesIcon size={20} style={{ color: 'var(--nx-accent-500)' }} />
      <strong style={{ fontSize: 15 }}>{title}</strong>
      {description ? <span style={{ fontSize: 12.5, color: 'var(--nxm-muted)' }}>{description}</span> : null}
      {action ? <div style={{ marginTop: 6 }}>{action}</div> : null}
    </div>
  );
}

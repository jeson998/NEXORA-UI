import React from 'react';
import { cn } from '../utils/cn';
import { PanelLeftIcon, XIcon } from '../icons/Icons';
import type { NexoraSkin, NexoraTheme } from './types';

export interface AppShellProps {
  theme?: NexoraTheme;
  skin?: NexoraSkin;
  topbar?: React.ReactNode;
  banner?: React.ReactNode;
  sidebar?: React.ReactNode;
  actionRail?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function AppShell({
  theme = 'light',
  skin = 'plum',
  topbar,
  banner,
  sidebar,
  actionRail,
  children,
  className,
}: AppShellProps) {
  return (
    <div
      className={cn('nx-root nx-app-shell', className)}
      data-nx-theme={theme}
      data-nx-skin={skin}
    >
      {topbar}
      {banner}
      <div className="nx-workspace">
        {sidebar}
        <main className="nx-main">{children}</main>
        {actionRail}
      </div>
    </div>
  );
}

export interface TopbarProps {
  brand?: React.ReactNode;
  left?: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
}

export function Topbar({ brand = 'NEXORA', left, right, className }: TopbarProps) {
  return (
    <header className={cn('nx-topbar', className)}>
      <div className="nx-topbar-left">
        <span className="nx-brand-mark">{brand}</span>
        {left}
      </div>
      {right ? <div className="nx-topbar-right">{right}</div> : null}
    </header>
  );
}

export interface SidebarNavItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
  disabled?: boolean;
}

export interface SidebarNavSection {
  title?: string;
  items: SidebarNavItem[];
}

export interface SidebarNavProps {
  sections: SidebarNavSection[];
  activeId: string;
  onSelect: (id: string) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  collapsible?: boolean;
  footer?: React.ReactNode;
  className?: string;
}

export function SidebarNav({
  sections,
  activeId,
  onSelect,
  collapsed = false,
  onToggleCollapse,
  collapsible = false,
  footer,
  className,
}: SidebarNavProps) {
  return (
    <aside
      className={cn('nx-sidebar', collapsed && 'is-collapsed', className)}
      aria-label="Primary navigation"
    >
      {collapsible && onToggleCollapse ? (
        <div style={{ display: 'flex', justifyContent: collapsed ? 'center' : 'flex-end', marginBottom: 6 }}>
          <button
            type="button"
            className="nx-btn nx-btn-sm nx-btn-ghost"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <PanelLeftIcon size={16} />
          </button>
        </div>
      ) : null}

      {sections.map((section, sIdx) => (
        <React.Fragment key={section.title ?? sIdx}>
          {section.title ? <div className="nx-sidebar-sec">{section.title}</div> : null}
          {section.items.map((item) => {
            const active = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                className="nx-nav-item"
                aria-current={active ? 'page' : undefined}
                disabled={item.disabled}
                title={collapsed ? item.label : undefined}
                onClick={() => onSelect(item.id)}
              >
                <span className="nx-nav-item-main">
                  {item.icon}
                  <span className="nx-nav-label">{item.label}</span>
                </span>
                {item.badge !== undefined ? <span className="nx-nav-badge">{item.badge}</span> : null}
              </button>
            );
          })}
        </React.Fragment>
      ))}
      {footer ? <div style={{ marginTop: 'auto', paddingTop: 12 }}>{footer}</div> : null}
    </aside>
  );
}

export interface ActionRailProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  floating?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function ActionRail({
  title,
  subtitle,
  floating = false,
  children,
  className,
}: ActionRailProps) {
  return (
    <aside className={cn('nx-action-rail', floating && 'is-floating', className)}>
      {title ? (
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--nx-accent-500)' }}>{title}</div>
          {subtitle ? <div style={{ fontSize: 12.5, color: 'var(--nx-muted)', marginTop: 3 }}>{subtitle}</div> : null}
        </div>
      ) : null}
      {children}
    </aside>
  );
}

export interface SubscriptionBannerProps {
  message: React.ReactNode;
  tone?: 'accent' | 'warning' | 'danger';
  action?: React.ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
}

export function SubscriptionBanner({
  message,
  tone = 'accent',
  action,
  dismissible = false,
  onDismiss,
  className,
}: SubscriptionBannerProps) {
  const [hidden, setHidden] = React.useState(false);
  if (hidden) return null;
  return (
    <div className={cn('nx-sub-banner', className)} data-tone={tone} role="status">
      <div>{message}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {action}
        {dismissible ? (
          <button
            type="button"
            className="nx-btn nx-btn-sm nx-btn-ghost"
            onClick={() => {
              setHidden(true);
              onDismiss?.();
            }}
            aria-label="Dismiss banner"
          >
            <XIcon size={14} />
          </button>
        ) : null}
      </div>
    </div>
  );
}

export interface StickySaveBarProps {
  visible?: boolean;
  message?: React.ReactNode;
  added?: string[];
  removed?: string[];
  saving?: boolean;
  saveLabel?: string;
  discardLabel?: string;
  onSave?: () => void;
  onDiscard?: () => void;
  className?: string;
}

export function StickySaveBar({
  visible = true,
  message = 'Unsaved changes detected',
  added = [],
  removed = [],
  saving = false,
  saveLabel = '保存更改',
  discardLabel = '放弃',
  onSave,
  onDiscard,
  className,
}: StickySaveBarProps) {
  if (!visible) return null;
  return (
    <div className={cn('nx-savebar', className)} role="region" aria-label="Unsaved changes">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#f7be5c', flexShrink: 0 }} />
        <span style={{ fontSize: 13.5 }}>{message}</span>
        {added.map((item) => (
          <span key={`add-${item}`} className="nx-diff-chip nx-diff-add">
            + {item}
          </span>
        ))}
        {removed.map((item) => (
          <span key={`del-${item}`} className="nx-diff-chip nx-diff-del">
            - {item}
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {onDiscard ? (
          <button
            type="button"
            className="nx-btn nx-btn-sm"
            style={{ background: 'rgba(255,255,255,0.1)', color: '#ebe6f5' }}
            onClick={onDiscard}
            disabled={saving}
          >
            {discardLabel}
          </button>
        ) : null}
        {onSave ? (
          <button
            type="button"
            className="nx-btn nx-btn-sm nx-btn-primary"
            onClick={onSave}
            disabled={saving}
          >
            {saving ? <span className="nx-spinner" aria-hidden="true" /> : null}
            <span>{saveLabel}</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}

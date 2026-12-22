import React, { useMemo, useState } from 'react';
import { cn } from '../utils/cn';
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronsUpDownIcon,
  CopyIcon,
  InfoIcon,
  ShieldIcon,
  SparklesIcon,
} from '../icons/Icons';
import type { SemanticTone } from './types';

/* Card */
export interface CardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: React.ReactNode;
  extra?: React.ReactNode;
}

export function Card({ title, extra, children, className, ...rest }: CardProps) {
  return (
    <div className={cn('nx-card', className)} {...rest}>
      {title || extra ? (
        <div className="nx-card-header">
          {title ? <h3 className="nx-card-title">{title}</h3> : <span />}
          {extra}
        </div>
      ) : null}
      {children}
    </div>
  );
}

/* KvDetailCard */
export interface KvDetailItem {
  label: string;
  value: React.ReactNode;
}

export interface KvDetailCardProps {
  title?: React.ReactNode;
  extra?: React.ReactNode;
  items: KvDetailItem[];
  className?: string;
}

export function KvDetailCard({ title, extra, items, className }: KvDetailCardProps) {
  return (
    <Card title={title} extra={extra} className={className}>
      <dl className="nx-kv-list">
        {items.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

/* KpiCard */
export interface KpiCardProps {
  label: string;
  value: React.ReactNode;
  delta?: string;
  deltaTone?: 'success' | 'danger' | 'neutral';
  hint?: string;
  className?: string;
}

export function KpiCard({
  label,
  value,
  delta,
  deltaTone = 'success',
  hint,
  className,
}: KpiCardProps) {
  return (
    <div className={cn('nx-card', className)} style={{ padding: '18px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: 13, color: 'var(--nx-muted)', fontWeight: 500 }}>{label}</span>
        {delta ? <Badge tone={deltaTone} pill>{delta}</Badge> : null}
      </div>
      <div className="nx-kpi-value">{value}</div>
      {hint ? <div style={{ fontSize: 12.5, color: 'var(--nx-muted)', marginTop: 6 }}>{hint}</div> : null}
    </div>
  );
}

/* PriorityTaskCard (L2 Soft Royal Wash) */
export interface PriorityTaskCardProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function PriorityTaskCard({ title, description, action, className }: PriorityTaskCardProps) {
  return (
    <div className={cn('nx-priority-card', className)}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, color: 'var(--nx-accent-500)' }}>
          <SparklesIcon size={15} />
          <span>{title}</span>
        </div>
        {description ? (
          <div style={{ fontSize: 13, color: 'var(--nx-muted)', marginTop: 4 }}>{description}</div>
        ) : null}
      </div>
      {action}
    </div>
  );
}

/* Badge & StatusDotBadge (6px dot) */
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: SemanticTone;
  pill?: boolean;
}

export function Badge({ tone = 'neutral', pill = false, className, children, ...rest }: BadgeProps) {
  return (
    <span className={cn('nx-badge', pill && 'is-pill', className)} data-tone={tone} {...rest}>
      {children}
    </span>
  );
}

export interface StatusDotBadgeProps extends Omit<BadgeProps, 'pill'> {
  pill?: boolean;
}

export function StatusDotBadge({ tone = 'accent', pill = true, children, ...rest }: StatusDotBadgeProps) {
  return (
    <Badge tone={tone} pill={pill} {...rest}>
      <i className="nx-dot-6" aria-hidden="true" />
      <span>{children}</span>
    </Badge>
  );
}

/* ShortId (One-click copy) */
export interface ShortIdProps {
  value: string;
  display?: string;
  onCopy?: (value: string) => void;
  className?: string;
}

export function ShortId({ value, display, onCopy, className }: ShortIdProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopied(true);
    onCopy?.(value);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      type="button"
      className={cn('nx-shortid', className)}
      onClick={handleCopy}
      title={`Copy ${value}`}
    >
      <span>{display ?? value}</span>
      {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
    </button>
  );
}

/* CopyValueBox */
export interface CopyValueBoxProps {
  label?: string;
  value: string;
  copyLabel?: string;
  copiedLabel?: string;
  onCopy?: (value: string) => void;
  className?: string;
}

export function CopyValueBox({
  label,
  value,
  copyLabel = '复制',
  copiedLabel = '已复制',
  onCopy,
  className,
}: CopyValueBoxProps) {
  const [copied, setCopied] = useState(false);
  return (
    <div className={cn('nx-copy-box', className)}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        {label ? <code style={{ fontSize: 12, color: 'var(--nx-muted)' }}>{label}</code> : null}
        <strong className="nx-mono" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {value}
        </strong>
      </div>
      <button
        type="button"
        className="nx-btn nx-btn-sm nx-btn-soft"
        onClick={() => {
          if (typeof navigator !== 'undefined' && navigator.clipboard) {
            navigator.clipboard.writeText(value).catch(() => {});
          }
          setCopied(true);
          onCopy?.(value);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        {copied ? copiedLabel : copyLabel}
      </button>
    </div>
  );
}

/* DataTable (Sorting, Bulk Selection, Sticky Header, Row Detail Trigger) */
export interface DataTableColumn<T> {
  key: string;
  header: React.ReactNode;
  sortable?: boolean;
  sortAccessor?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
  align?: 'left' | 'right' | 'center';
}

export interface DataTableProps<T extends { id: string }> {
  columns: DataTableColumn<T>[];
  data: T[];
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  stickyHeader?: boolean;
  maxHeight?: number | string;
  onRowDetail?: (row: T) => void;
  detailLabel?: string;
  emptyText?: string;
  className?: string;
}

export function DataTable<T extends { id: string }>({
  columns,
  data,
  selectable = false,
  selectedIds,
  onSelectionChange,
  stickyHeader = false,
  maxHeight,
  onRowDetail,
  detailLabel = '查看详情',
  emptyText = '暂无数据',
  className,
}: DataTableProps<T>) {
  const [internalSel, setInternalSel] = useState<string[]>([]);
  const selected = selectedIds !== undefined ? selectedIds : internalSel;
  const [sortState, setSortState] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null);

  const setSelection = (next: string[]) => {
    if (selectedIds === undefined) setInternalSel(next);
    onSelectionChange?.(next);
  };

  const sortedData = useMemo(() => {
    if (!sortState) return data;
    const col = columns.find((c) => c.key === sortState.key);
    if (!col?.sortAccessor) return data;
    const acc = col.sortAccessor;
    return [...data].sort((a, b) => {
      const av = acc(a);
      const bv = acc(b);
      if (av === bv) return 0;
      const cmp = av < bv ? -1 : 1;
      return sortState.dir === 'asc' ? cmp : -cmp;
    });
  }, [data, columns, sortState]);

  const allSelected = data.length > 0 && selected.length === data.length;

  const toggleSort = (key: string) => {
    setSortState((prev) => {
      if (!prev || prev.key !== key) return { key, dir: 'asc' };
      if (prev.dir === 'asc') return { key, dir: 'desc' };
      return null;
    });
  };

  return (
    <div
      className={cn('nx-table-wrap', className)}
      style={maxHeight ? { maxHeight, overflowY: 'auto' } : undefined}
    >
      <table className={cn('nx-table', stickyHeader && 'is-sticky')}>
        <thead>
          <tr>
            {selectable ? (
              <th style={{ width: 42 }}>
                <input
                  type="checkbox"
                  aria-label="Select all rows"
                  checked={allSelected}
                  onChange={(e) => setSelection(e.target.checked ? data.map((r) => r.id) : [])}
                />
              </th>
            ) : null}
            {columns.map((col) => (
              <th key={col.key} style={{ textAlign: col.align ?? 'left' }}>
                {col.sortable ? (
                  <button
                    type="button"
                    onClick={() => toggleSort(col.key)}
                    style={{
                      appearance: 'none',
                      border: 'none',
                      background: 'transparent',
                      color: 'inherit',
                      font: 'inherit',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    <span>{col.header}</span>
                    <ChevronsUpDownIcon size={13} />
                  </button>
                ) : (
                  col.header
                )}
              </th>
            ))}
            {onRowDetail ? <th style={{ textAlign: 'right' }}>操作</th> : null}
          </tr>
        </thead>
        <tbody>
          {sortedData.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (selectable ? 1 : 0) + (onRowDetail ? 1 : 0)}
                style={{ textAlign: 'center', padding: 28, color: 'var(--nx-muted)' }}
              >
                {emptyText}
              </td>
            </tr>
          ) : (
            sortedData.map((row) => {
              const isChecked = selected.includes(row.id);
              return (
                <tr key={row.id}>
                  {selectable ? (
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Select row ${row.id}`}
                        checked={isChecked}
                        onChange={(e) => {
                          setSelection(
                            e.target.checked
                              ? [...selected, row.id]
                              : selected.filter((id) => id !== row.id),
                          );
                        }}
                      />
                    </td>
                  ) : null}
                  {columns.map((col) => (
                    <td key={col.key} style={{ textAlign: col.align ?? 'left' }}>
                      {col.render(row)}
                    </td>
                  ))}
                  {onRowDetail ? (
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="nx-btn nx-btn-sm nx-btn-soft"
                        onClick={() => onRowDetail(row)}
                      >
                        {detailLabel}
                      </button>
                    </td>
                  ) : null}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

/* Accordion */
export interface AccordionItem {
  id: string;
  title: React.ReactNode;
  content: React.ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  defaultOpenIds?: string[];
  multiple?: boolean;
  className?: string;
}

export function Accordion({
  items,
  defaultOpenIds = [],
  multiple = false,
  className,
}: AccordionProps) {
  const [openIds, setOpenIds] = useState<string[]>(defaultOpenIds);

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      return multiple ? [...prev, id] : [id];
    });
  };

  return (
    <div className={className} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        return (
          <div key={item.id} className="nx-accordion-item">
            <button
              type="button"
              className="nx-accordion-trigger"
              aria-expanded={isOpen}
              onClick={() => toggle(item.id)}
            >
              <span>{item.title}</span>
              <ChevronDownIcon
                size={16}
                style={{
                  transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 160ms ease',
                  color: 'var(--nx-muted)',
                }}
              />
            </button>
            {isOpen ? <div className="nx-accordion-body">{item.content}</div> : null}
          </div>
        );
      })}
    </div>
  );
}

/* Timeline */
export interface TimelineItem {
  id: string;
  time: string;
  title: string;
  description?: string;
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'neutral';
}

export interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

export function Timeline({ items, className }: TimelineProps) {
  return (
    <div className={cn('nx-timeline', className)}>
      {items.map((item) => (
        <div key={item.id} className="nx-timeline-item" data-tone={item.tone ?? 'neutral'}>
          <div style={{ fontSize: 13.5, fontWeight: 600 }}>
            <span className="nx-tabular" style={{ color: 'var(--nx-muted)', marginRight: 8 }}>
              {item.time}
            </span>
            <span>{item.title}</span>
          </div>
          {item.description ? (
            <div style={{ fontSize: 12.5, color: 'var(--nx-muted)', marginTop: 3 }}>
              {item.description}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

/* Alert & ReadonlyNotice */
export interface AlertProps {
  tone?: SemanticTone;
  title?: React.ReactNode;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function Alert({ tone = 'info', title, children, action, className }: AlertProps) {
  const Icon =
    tone === 'success'
      ? CheckCircleIcon
      : tone === 'warning' || tone === 'danger'
      ? AlertTriangleIcon
      : InfoIcon;

  return (
    <div className={cn('nx-alert', className)} data-tone={tone} role="alert">
      <Icon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
      <div style={{ flex: 1 }}>
        {title ? <div style={{ fontWeight: 700, marginBottom: 2 }}>{title}</div> : null}
        <div>{children}</div>
      </div>
      {action}
    </div>
  );
}

export interface ReadonlyNoticeProps {
  badge?: string;
  message: React.ReactNode;
  className?: string;
}

export function ReadonlyNotice({ badge = '只读视角', message, className }: ReadonlyNoticeProps) {
  return (
    <div className={cn('nx-alert', className)} data-tone="neutral" role="status">
      <Badge tone="info">{badge}</Badge>
      <span style={{ color: 'var(--nx-text-2)' }}>{message}</span>
    </div>
  );
}

/* EmptyState & ErrorState (403 / 404 / 500) */
export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('nx-card nx-empty', className)}>
      <div className="nx-empty-icon">{icon ?? <SparklesIcon size={22} />}</div>
      <strong style={{ fontSize: 16 }}>{title}</strong>
      {description ? (
        <div style={{ fontSize: 13, color: 'var(--nx-muted)', maxWidth: 340 }}>{description}</div>
      ) : null}
      {action ? <div style={{ marginTop: 4 }}>{action}</div> : null}
    </div>
  );
}

export interface ErrorStateProps {
  code: 403 | 404 | 500;
  title?: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

const ERROR_DEFAULTS: Record<403 | 404 | 500, { badge: string; title: string; desc: string }> = {
  403: {
    badge: '403 Forbidden',
    title: '无权访问该资源域',
    desc: '当前角色缺少所需权限键，请联系店铺所有者在权限矩阵中授权。',
  },
  404: {
    badge: '404 Not Found',
    title: '页面或记录不存在',
    desc: '请检查目标 ID 是否已被归档或移除，或返回工作台首页继续操作。',
  },
  500: {
    badge: '500 System Error',
    title: '服务暂时不可用',
    desc: '系统检测到上游响应异常，已自动记录追踪编号，请稍后重试。',
  },
};

export function ErrorState({ code, title, description, action, className }: ErrorStateProps) {
  const def = ERROR_DEFAULTS[code];
  return (
    <div className={cn('nx-card nx-empty', className)}>
      <Badge tone={code === 404 ? 'warning' : 'danger'} pill>
        {def.badge}
      </Badge>
      <div className="nx-empty-icon" style={{ background: 'var(--nx-danger-bg)', color: 'var(--nx-danger)' }}>
        <ShieldIcon size={22} />
      </div>
      <strong style={{ fontSize: 17 }}>{title ?? def.title}</strong>
      <div style={{ fontSize: 13, color: 'var(--nx-muted)', maxWidth: 380 }}>
        {description ?? def.desc}
      </div>
      {action ? <div style={{ marginTop: 6 }}>{action}</div> : null}
    </div>
  );
}

/* Skeleton */
export interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  radius?: number | string;
  className?: string;
}

export function Skeleton({ width = '100%', height = 16, radius = 8, className }: SkeletonProps) {
  return (
    <div
      className={cn('nx-skeleton', className)}
      style={{ width, height, borderRadius: radius }}
      aria-hidden="true"
    />
  );
}

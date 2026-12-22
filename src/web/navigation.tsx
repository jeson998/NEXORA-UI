import React, { useState } from 'react';
import { cn } from '../utils/cn';
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon } from '../icons/Icons';

/* Tabs (accessible aria-selected border underline, zero layout shift) */
export interface TabItem {
  id: string;
  label: string;
  badge?: string | number;
  content?: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  activeId?: string;
  defaultActiveId?: string;
  onChange?: (id: string) => void;
  className?: string;
}

export function Tabs({ items, activeId, defaultActiveId, onChange, className }: TabsProps) {
  const [internal, setInternal] = useState(defaultActiveId ?? items[0]?.id ?? '');
  const current = activeId !== undefined ? activeId : internal;
  const activeTab = items.find((i) => i.id === current);

  return (
    <div className={className}>
      <div className="nx-tabs-bar" role="tablist">
        {items.map((item) => {
          const selected = item.id === current;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              disabled={item.disabled}
              className="nx-tab-btn"
              onClick={() => {
                if (activeId === undefined) setInternal(item.id);
                onChange?.(item.id);
              }}
            >
              <span>{item.label}</span>
              {item.badge !== undefined ? <span className="nx-nav-badge">{item.badge}</span> : null}
            </button>
          );
        })}
      </div>
      {activeTab?.content ? (
        <div role="tabpanel" style={{ paddingTop: 16 }}>
          {activeTab.content}
        </div>
      ) : null}
    </div>
  );
}

/* Breadcrumb */
export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn('nx-breadcrumb', className)}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {idx > 0 ? <ChevronRightIcon size={14} /> : null}
            {isLast ? (
              <span aria-current="page">{item.label}</span>
            ) : item.href ? (
              <a href={item.href}>{item.label}</a>
            ) : (
              <button type="button" onClick={item.onClick}>
                {item.label}
              </button>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

/* Stepper */
export interface StepperItem {
  title: string;
  description?: string;
}

export interface StepperProps {
  steps: StepperItem[];
  current: number; // 0-based index
  className?: string;
}

export function Stepper({ steps, current, className }: StepperProps) {
  return (
    <ol className={cn('nx-stepper', className)} style={{ listStyle: 'none', padding: 0, margin: 0 }}>
      {steps.map((step, idx) => {
        const state = idx < current ? 'done' : idx === current ? 'active' : 'upcoming';
        return (
          <li key={step.title} className={cn('nx-step-item', state === 'done' && 'is-done', state === 'active' && 'is-active')}>
            <span className="nx-step-dot">{state === 'done' ? <CheckIcon size={14} /> : idx + 1}</span>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: state === 'upcoming' ? 500 : 700 }}>{step.title}</div>
              {step.description ? <div style={{ fontSize: 12, color: 'var(--nx-muted)' }}>{step.description}</div> : null}
            </div>
            {idx < steps.length - 1 ? <span className="nx-step-line" aria-hidden="true" /> : null}
          </li>
        );
      })}
    </ol>
  );
}

/* Pagination */
export interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems?: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({ page, totalPages, totalItems, onPageChange, className }: PaginationProps) {
  const pages = Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1);
  return (
    <div className={cn('nx-pagination', className)}>
      <span style={{ fontSize: 13, color: 'var(--nx-muted)' }}>
        第 {page} / {totalPages} 页{totalItems !== undefined ? ` · 共 ${totalItems} 条` : ''}
      </span>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <button
          type="button"
          className="nx-btn nx-btn-sm nx-btn-outline"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeftIcon size={14} />
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            className={cn('nx-btn nx-btn-sm', p === page ? 'nx-btn-primary' : 'nx-btn-outline')}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          className="nx-btn nx-btn-sm nx-btn-outline"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRightIcon size={14} />
        </button>
      </div>
    </div>
  );
}

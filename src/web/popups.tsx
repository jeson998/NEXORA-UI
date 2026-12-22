import React, { useId, useMemo, useRef, useState } from 'react';
import { cn } from '../utils/cn';
import { useClickOutside } from '../utils/useClickOutside';
import { CalendarIcon, CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, XIcon } from '../icons/Icons';

/* ==========================================================================
   1. Custom Select (ZERO bare <select>, keyboard ArrowUp/Down/Enter/Esc)
   ========================================================================== */
export interface SelectOption {
  value: string;
  label: string;
  subtitle?: string;
  group?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface SelectProps {
  label?: string;
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, option: SelectOption) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function Select({
  label,
  options,
  value,
  defaultValue,
  onChange,
  placeholder = '请选择...',
  disabled = false,
  className,
}: SelectProps) {
  const [internalValue, setInternalValue] = useState<string | undefined>(defaultValue);
  const selectedValue = value !== undefined ? value : internalValue;
  const [open, setOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState<number>(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const labelId = useId();

  useClickOutside(wrapRef, open, () => setOpen(false));

  const selectedOpt = useMemo(
    () => options.find((o) => o.value === selectedValue),
    [options, selectedValue],
  );

  const grouped = useMemo(() => {
    const groups: Array<{ group?: string; items: Array<{ opt: SelectOption; idx: number }> }> = [];
    options.forEach((opt, idx) => {
      const last = groups[groups.length - 1];
      if (last && last.group === opt.group) {
        last.items.push({ opt, idx });
      } else {
        groups.push({ group: opt.group, items: [{ opt, idx }] });
      }
    });
    return groups;
  }, [options]);

  const commit = (opt: SelectOption) => {
    if (opt.disabled) return;
    if (value === undefined) setInternalValue(opt.value);
    onChange?.(opt.value, opt);
    setOpen(false);
  };

  const moveHighlight = (dir: 1 | -1) => {
    if (!options.length) return;
    let next = highlightIdx;
    for (let i = 0; i < options.length; i++) {
      next = (next + dir + options.length) % options.length;
      if (!options[next].disabled) {
        setHighlightIdx(next);
        return;
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        const cur = options.findIndex((o) => o.value === selectedValue);
        setHighlightIdx(cur >= 0 ? cur : 0);
      } else {
        moveHighlight(1);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setHighlightIdx(Math.max(0, options.length - 1));
      } else {
        moveHighlight(-1);
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (open && options[highlightIdx]) {
        e.preventDefault();
        commit(options[highlightIdx]);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        setOpen(true);
      }
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div className={cn('nx-field', className)}>
      {label ? (
        <span id={labelId} className="nx-label">
          {label}
        </span>
      ) : null}
      <div ref={wrapRef} className="nx-pop-wrap">
        <button
          type="button"
          className="nx-sel-trigger"
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={listId}
          aria-labelledby={label ? labelId : undefined}
          disabled={disabled}
          onClick={() => {
            const next = !open;
            setOpen(next);
            if (next) {
              const cur = options.findIndex((o) => o.value === selectedValue);
              setHighlightIdx(cur >= 0 ? cur : 0);
            }
          }}
          onKeyDown={handleKeyDown}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            {selectedOpt ? (
              <>
                {selectedOpt.icon}
                <strong style={{ fontWeight: 600 }}>{selectedOpt.label}</strong>
                {selectedOpt.subtitle ? (
                  <span style={{ color: 'var(--nx-muted)', fontSize: 12.5 }}>{selectedOpt.subtitle}</span>
                ) : null}
              </>
            ) : (
              <span style={{ color: 'var(--nx-muted)' }}>{placeholder}</span>
            )}
          </span>
          <ChevronDownIcon size={16} className="nx-sel-caret" />
        </button>

        {open ? (
          <div id={listId} className="nx-pop-menu" role="listbox" aria-labelledby={label ? labelId : undefined}>
            {grouped.map((g, gIdx) => (
              <React.Fragment key={g.group ?? gIdx}>
                {gIdx > 0 && g.group ? <div className="nx-pop-div" /> : null}
                {g.group ? <div className="nx-pop-group">{g.group}</div> : null}
                {g.items.map(({ opt, idx }) => {
                  const isSel = opt.value === selectedValue;
                  const isHi = idx === highlightIdx;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={isSel}
                      disabled={opt.disabled}
                      className={cn('nx-opt', isSel && 'is-selected', isHi && 'is-highlighted')}
                      onMouseEnter={() => setHighlightIdx(idx)}
                      onClick={() => commit(opt)}
                    >
                      <span className="nx-opt-main">
                        {opt.icon}
                        <span>
                          <span>{opt.label}</span>
                          {opt.subtitle ? <span className="nx-opt-sub">{opt.subtitle}</span> : null}
                        </span>
                      </span>
                      {isSel ? <CheckIcon size={15} /> : null}
                    </button>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ==========================================================================
   2. MultiSelect Combobox (Searchable + Removable Tag Chips)
   ========================================================================== */
export interface MultiSelectProps {
  label?: string;
  options: SelectOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (values: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  className?: string;
}

export function MultiSelect({
  label,
  options,
  value,
  defaultValue = [],
  onChange,
  placeholder = '请选择多项...',
  searchPlaceholder = '搜索选项...',
  disabled = false,
  className,
}: MultiSelectProps) {
  const [internal, setInternal] = useState<string[]>(defaultValue);
  const selected = value !== undefined ? value : internal;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  useClickOutside(wrapRef, open, () => setOpen(false));

  const update = (next: string[]) => {
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  const toggleVal = (v: string) => {
    const exists = selected.includes(v);
    update(exists ? selected.filter((item) => item !== v) : [...selected, v]);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.subtitle && o.subtitle.toLowerCase().includes(q)) ||
        o.value.toLowerCase().includes(q),
    );
  }, [options, query]);

  const optMap = useMemo(() => new Map(options.map((o) => [o.value, o])), [options]);

  return (
    <div className={cn('nx-field', className)}>
      {label ? <span className="nx-label">{label}</span> : null}
      <div ref={wrapRef} className="nx-pop-wrap">
        <div
          role="combobox"
          tabIndex={disabled ? -1 : 0}
          aria-expanded={open}
          aria-controls={listId}
          aria-disabled={disabled}
          className="nx-sel-trigger"
          onClick={() => {
            if (!disabled) setOpen((v) => !v);
          }}
          onKeyDown={(e) => {
            if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              setOpen((v) => !v);
            }
          }}
        >
          <span className="nx-tags-wrap">
            {selected.length === 0 ? (
              <span style={{ color: 'var(--nx-muted)' }}>{placeholder}</span>
            ) : (
              selected.map((v) => {
                const o = optMap.get(v);
                return (
                  <span key={v} className="nx-tag-chip">
                    <span>{o?.label ?? v}</span>
                    <button
                      type="button"
                      className="nx-tag-x"
                      aria-label={`Remove ${o?.label ?? v}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleVal(v);
                      }}
                    >
                      <XIcon size={12} />
                    </button>
                  </span>
                );
              })
            )}
          </span>
          <ChevronDownIcon size={16} className="nx-sel-caret" />
        </div>

        {open ? (
          <div id={listId} className="nx-pop-menu" role="listbox" aria-multiselectable="true">
            <input
              type="search"
              className="nx-pop-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
            />
            {filtered.length === 0 ? (
              <div style={{ padding: '10px 12px', fontSize: 12.5, color: 'var(--nx-muted)' }}>
                无匹配选项
              </div>
            ) : (
              filtered.map((opt) => {
                const isSel = selected.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSel}
                    disabled={opt.disabled}
                    className={cn('nx-opt', isSel && 'is-selected')}
                    onClick={() => toggleVal(opt.value)}
                  >
                    <span className="nx-opt-main">
                      <span>
                        <span>{opt.label}</span>
                        {opt.subtitle ? <span className="nx-opt-sub">{opt.subtitle}</span> : null}
                      </span>
                    </span>
                    {isSel ? <CheckIcon size={15} /> : null}
                  </button>
                );
              })
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ==========================================================================
   3. DateRangePicker (Interactive Calendar + Presets + Range Highlight)
   ========================================================================== */
export interface DateRangeValue {
  start: string; // YYYY-MM-DD
  end: string;   // YYYY-MM-DD
}

export interface DateRangePickerProps {
  label?: string;
  value?: DateRangeValue;
  defaultValue?: DateRangeValue;
  onChange?: (range: DateRangeValue) => void;
  referenceDate?: Date;
  className?: string;
}

function fmtDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(base: Date, delta: number): Date {
  const copy = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  copy.setDate(copy.getDate() + delta);
  return copy;
}

export function DateRangePicker({
  label,
  value,
  defaultValue,
  onChange,
  referenceDate,
  className,
}: DateRangePickerProps) {
  const refDate = useMemo(() => referenceDate ?? new Date(2026, 11, 22), [referenceDate]);
  const fallbackDefault: DateRangeValue = useMemo(
    () => defaultValue ?? { start: fmtDate(addDays(refDate, -6)), end: fmtDate(refDate) },
    [defaultValue, refDate],
  );
  const [internal, setInternal] = useState<DateRangeValue>(fallbackDefault);
  const range = value ?? internal;

  const [open, setOpen] = useState(false);
  const [pickingEnd, setPickingEnd] = useState(false);
  const [viewYear, setViewYear] = useState(() => Number(range.end.slice(0, 4)) || refDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(() => (Number(range.end.slice(5, 7)) || refDate.getMonth() + 1) - 1);
  const wrapRef = useRef<HTMLDivElement>(null);
  useClickOutside(wrapRef, open, () => setOpen(false));

  const commitRange = (next: DateRangeValue) => {
    if (!value) setInternal(next);
    onChange?.(next);
  };

  const presets = useMemo(
    () => [
      { id: 'today', label: '今天', range: { start: fmtDate(refDate), end: fmtDate(refDate) } },
      { id: '7d', label: '近 7 天', range: { start: fmtDate(addDays(refDate, -6)), end: fmtDate(refDate) } },
      { id: '30d', label: '近 30 天', range: { start: fmtDate(addDays(refDate, -29)), end: fmtDate(refDate) } },
      {
        id: 'month',
        label: '本月',
        range: { start: fmtDate(new Date(refDate.getFullYear(), refDate.getMonth(), 1)), end: fmtDate(refDate) },
      },
    ],
    [refDate],
  );

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  // Monday-first weekday offset (0..6)
  const firstDow = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;

  const handleDayClick = (dayNum: number) => {
    const picked = fmtDate(new Date(viewYear, viewMonth, dayNum));
    if (!pickingEnd) {
      commitRange({ start: picked, end: picked });
      setPickingEnd(true);
    } else {
      if (picked < range.start) {
        commitRange({ start: picked, end: range.start });
      } else {
        commitRange({ start: range.start, end: picked });
      }
      setPickingEnd(false);
    }
  };

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  return (
    <div className={cn('nx-field', className)}>
      {label ? <span className="nx-label">{label}</span> : null}
      <div ref={wrapRef} className="nx-pop-wrap">
        <button
          type="button"
          className="nx-sel-trigger"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="nx-tabular">
            {range.start} → {range.end}
          </span>
          <CalendarIcon size={16} style={{ color: 'var(--nx-accent-500)', flexShrink: 0 }} />
        </button>

        {open ? (
          <div className="nx-pop-menu nx-cal-pop" role="dialog" aria-label="Date range calendar">
            <div className="nx-cal-head">
              <button type="button" className="nx-btn nx-btn-sm nx-btn-ghost" onClick={() => shiftMonth(-1)} aria-label="Previous month">
                <ChevronLeftIcon size={15} />
              </button>
              <strong style={{ fontSize: 14 }} className="nx-tabular">
                {viewYear} 年 {viewMonth + 1} 月
              </strong>
              <button type="button" className="nx-btn nx-btn-sm nx-btn-ghost" onClick={() => shiftMonth(1)} aria-label="Next month">
                <ChevronRightIcon size={15} />
              </button>
            </div>

            <div className="nx-cal-presets">
              {presets.map((p) => {
                const active = p.range.start === range.start && p.range.end === range.end;
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={cn('nx-cal-preset', active && 'is-on')}
                    onClick={() => {
                      commitRange(p.range);
                      setPickingEnd(false);
                      setViewYear(Number(p.range.end.slice(0, 4)));
                      setViewMonth(Number(p.range.end.slice(5, 7)) - 1);
                    }}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <div className="nx-cal-grid">
              {['一', '二', '三', '四', '五', '六', '日'].map((dow) => (
                <div key={dow} className="nx-cal-dow">
                  {dow}
                </div>
              ))}
              {Array.from({ length: firstDow }).map((_, idx) => (
                <div key={`pad-${idx}`} />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => {
                const iso = fmtDate(new Date(viewYear, viewMonth, d));
                const isEdge = iso === range.start || iso === range.end;
                const inRange = iso > range.start && iso < range.end;
                return (
                  <button
                    key={iso}
                    type="button"
                    className={cn('nx-cal-day', isEdge && 'is-edge', inRange && 'in-range')}
                    aria-pressed={isEdge}
                    onClick={() => handleDayClick(d)}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ==========================================================================
   4. Cascader (Hierarchical Category / Region Picker)
   ========================================================================== */
export interface CascaderOption {
  value: string;
  label: string;
  children?: CascaderOption[];
}

export interface CascaderProps {
  label?: string;
  options: CascaderOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (path: string[], labels: string[]) => void;
  placeholder?: string;
  className?: string;
}

export function Cascader({
  label,
  options,
  value,
  defaultValue = [],
  onChange,
  placeholder = '选择类目或地区...',
  className,
}: CascaderProps) {
  const [internal, setInternal] = useState<string[]>(defaultValue);
  const path = value !== undefined ? value : internal;
  const [activePath, setActivePath] = useState<string[]>(path);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  useClickOutside(wrapRef, open, () => setOpen(false));

  const resolveLabels = (vals: string[]): string[] => {
    const res: string[] = [];
    let level = options;
    for (const v of vals) {
      const found = level.find((o) => o.value === v);
      if (!found) break;
      res.push(found.label);
      level = found.children ?? [];
    }
    return res;
  };

  const columns = useMemo(() => {
    const cols: CascaderOption[][] = [options];
    let level = options;
    for (const v of activePath) {
      const found = level.find((o) => o.value === v);
      if (found?.children?.length) {
        cols.push(found.children);
        level = found.children;
      } else {
        break;
      }
    }
    return cols;
  }, [options, activePath]);

  const displayLabels = resolveLabels(path);

  return (
    <div className={cn('nx-field', className)}>
      {label ? <span className="nx-label">{label}</span> : null}
      <div ref={wrapRef} className="nx-pop-wrap">
        <button
          type="button"
          className="nx-sel-trigger"
          aria-expanded={open}
          onClick={() => {
            setActivePath(path);
            setOpen((v) => !v);
          }}
        >
          <span>
            {displayLabels.length ? (
              displayLabels.join(' / ')
            ) : (
              <span style={{ color: 'var(--nx-muted)' }}>{placeholder}</span>
            )}
          </span>
          <ChevronDownIcon size={16} className="nx-sel-caret" />
        </button>

        {open ? (
          <div className="nx-pop-menu" role="menu">
            <div className="nx-cascader-cols">
              {columns.map((col, depth) => (
                <div key={depth} className="nx-cascader-col">
                  {col.map((node) => {
                    const isActive = activePath[depth] === node.value;
                    const hasKids = Boolean(node.children?.length);
                    return (
                      <button
                        key={node.value}
                        type="button"
                        className={cn('nx-opt', isActive && 'is-selected')}
                        onClick={() => {
                          const nextPath = [...activePath.slice(0, depth), node.value];
                          setActivePath(nextPath);
                          if (!hasKids) {
                            if (value === undefined) setInternal(nextPath);
                            onChange?.(nextPath, resolveLabels(nextPath));
                            setOpen(false);
                          }
                        }}
                      >
                        <span>{node.label}</span>
                        {hasKids ? <ChevronRightIcon size={14} /> : isActive ? <CheckIcon size={14} /> : null}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ==========================================================================
   5. DropdownMenu (Shortcuts, Groups, Dividers, Danger Items)
   ========================================================================== */
export interface DropdownMenuItem {
  id: string;
  label?: string;
  icon?: React.ReactNode;
  shortcut?: string;
  group?: string;
  divider?: boolean;
  danger?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface DropdownMenuProps {
  trigger: React.ReactNode;
  items: DropdownMenuItem[];
  align?: 'left' | 'right';
  className?: string;
}

export function DropdownMenu({
  trigger,
  items,
  align = 'left',
  className,
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  useClickOutside(wrapRef, open, () => setOpen(false));

  return (
    <div ref={wrapRef} className={cn('nx-pop-wrap is-inline', className)}>
      <div
        role="button"
        tabIndex={0}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen((v) => !v);
          }
        }}
      >
        {trigger}
      </div>
      {open ? (
        <div className={cn('nx-pop-menu', align === 'right' && 'is-right')} role="menu" style={{ minWidth: 224 }}>
          {items.map((item) => {
            if (item.divider) return <div key={item.id} className="nx-pop-div" role="separator" />;
            if (item.group && !item.label) return <div key={item.id} className="nx-pop-group">{item.group}</div>;
            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                className={cn('nx-opt', item.danger && 'is-danger')}
                onClick={() => {
                  setOpen(false);
                  item.onSelect?.();
                }}
              >
                <span className="nx-opt-main">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.shortcut ? <span className="nx-opt-shortcut">{item.shortcut}</span> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

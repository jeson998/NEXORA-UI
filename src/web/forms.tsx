import React, { useEffect, useId, useRef, useState } from 'react';
import { cn } from '../utils/cn';
import { EyeIcon, EyeOffIcon, MinusIcon, PlusIcon, SearchIcon, XIcon } from '../icons/Icons';

/* Input */
export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label?: string;
  hint?: string;
  error?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  clearable?: boolean;
  onClear?: () => void;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      hint,
      error,
      prefix,
      suffix,
      clearable = false,
      onClear,
      type = 'text',
      value,
      defaultValue,
      onChange,
      className,
      id: externalId,
      ...rest
    },
    ref,
  ) => {
    const autoId = useId();
    const id = externalId ?? autoId;
    const [showPwd, setShowPwd] = useState(false);
    const [internalVal, setInternalVal] = useState(String(defaultValue ?? ''));
    const controlled = value !== undefined;
    const currentVal = controlled ? String(value) : internalVal;
    const isPassword = type === 'password';
    const resolvedType = isPassword ? (showPwd ? 'text' : 'password') : type;

    return (
      <div className={cn('nx-field', className)}>
        {label ? (
          <label htmlFor={id} className="nx-label">
            {label}
          </label>
        ) : null}
        <div className={cn('nx-input-box', Boolean(error) && 'is-error')}>
          {prefix ? <span style={{ color: 'var(--nx-muted)', display: 'inline-flex' }}>{prefix}</span> : null}
          <input
            ref={ref}
            id={id}
            type={resolvedType}
            value={controlled ? value : internalVal}
            aria-invalid={Boolean(error) || undefined}
            onChange={(e) => {
              if (!controlled) setInternalVal(e.target.value);
              onChange?.(e);
            }}
            {...rest}
          />
          {clearable && currentVal ? (
            <button
              type="button"
              className="nx-btn nx-btn-sm nx-btn-ghost"
              style={{ height: 26, width: 26, padding: 0 }}
              aria-label="Clear input"
              onClick={() => {
                if (!controlled) setInternalVal('');
                onClear?.();
              }}
            >
              <XIcon size={14} />
            </button>
          ) : null}
          {isPassword ? (
            <button
              type="button"
              className="nx-btn nx-btn-sm nx-btn-ghost"
              style={{ height: 28, width: 28, padding: 0 }}
              aria-label={showPwd ? 'Hide password' : 'Show password'}
              onClick={() => setShowPwd((v) => !v)}
            >
              {showPwd ? <EyeOffIcon size={15} /> : <EyeIcon size={15} />}
            </button>
          ) : null}
          {suffix ? <span style={{ color: 'var(--nx-muted)', display: 'inline-flex' }}>{suffix}</span> : null}
        </div>
        {error ? <span className="nx-error-text">{error}</span> : hint ? <span className="nx-hint">{hint}</span> : null}
      </div>
    );
  },
);
Input.displayName = 'Input';

/* SearchInput (with ⌘K shortcut hint) */
export interface SearchInputProps extends Omit<InputProps, 'prefix' | 'suffix' | 'type'> {
  shortcutHint?: string;
}

export function SearchInput({ shortcutHint = '⌘K', placeholder = '搜索...', ...rest }: SearchInputProps) {
  return (
    <Input
      type="search"
      placeholder={placeholder}
      prefix={<SearchIcon size={16} />}
      suffix={shortcutHint ? <kbd className="nx-kbd">{shortcutHint}</kbd> : undefined}
      {...rest}
    />
  );
}

/* Textarea (with char count) */
export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  showCount?: boolean;
}

export function Textarea({
  label,
  hint,
  error,
  showCount = false,
  maxLength,
  value,
  defaultValue,
  onChange,
  className,
  id: externalId,
  ...rest
}: TextareaProps) {
  const autoId = useId();
  const id = externalId ?? autoId;
  const [internal, setInternal] = useState(String(defaultValue ?? ''));
  const controlled = value !== undefined;
  const current = controlled ? String(value) : internal;

  return (
    <div className={cn('nx-field', className)}>
      {label ? (
        <label htmlFor={id} className="nx-label">
          {label}
        </label>
      ) : null}
      <textarea
        id={id}
        className="nx-textarea"
        maxLength={maxLength}
        value={controlled ? value : internal}
        aria-invalid={Boolean(error) || undefined}
        onChange={(e) => {
          if (!controlled) setInternal(e.target.value);
          onChange?.(e);
        }}
        {...rest}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <div>{error ? <span className="nx-error-text">{error}</span> : hint ? <span className="nx-hint">{hint}</span> : null}</div>
        {showCount ? (
          <span className="nx-hint nx-tabular">
            {current.length}
            {maxLength ? ` / ${maxLength}` : ''}
          </span>
        ) : null}
      </div>
    </div>
  );
}

/* Switch */
export interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export function Switch({
  checked,
  defaultChecked = false,
  onChange,
  label,
  disabled = false,
  className,
}: SwitchProps) {
  const [internal, setInternal] = useState(defaultChecked);
  const isOn = checked !== undefined ? checked : internal;

  const toggle = () => {
    if (disabled) return;
    const next = !isOn;
    if (checked === undefined) setInternal(next);
    onChange?.(next);
  };

  return (
    <div className={cn(className)} style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <button
        type="button"
        role="switch"
        aria-checked={isOn}
        disabled={disabled}
        className="nx-switch"
        onClick={toggle}
      />
      {label ? <span style={{ fontSize: 14 }}>{label}</span> : null}
    </div>
  );
}

/* Checkbox (with indeterminate support) */
export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  indeterminate?: boolean;
}

export function Checkbox({
  label,
  description,
  indeterminate = false,
  className,
  ...rest
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <label className={cn('nx-check-label', className)}>
      <input ref={inputRef} type="checkbox" {...rest} />
      {label || description ? (
        <span>
          {label ? <span style={{ display: 'block', fontWeight: 500 }}>{label}</span> : null}
          {description ? <span className="nx-hint" style={{ display: 'block' }}>{description}</span> : null}
        </span>
      ) : null}
    </label>
  );
}

/* RadioGroup & RadioCard */
export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  name?: string;
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  direction?: 'row' | 'column';
  className?: string;
}

export function RadioGroup({
  name,
  options,
  value,
  defaultValue,
  onChange,
  direction = 'row',
  className,
}: RadioGroupProps) {
  const autoName = useId();
  const groupName = name ?? autoName;
  const [internal, setInternal] = useState(defaultValue ?? options[0]?.value);
  const current = value !== undefined ? value : internal;

  return (
    <div
      role="radiogroup"
      className={className}
      style={{ display: 'flex', flexDirection: direction, flexWrap: 'wrap', gap: 14 }}
    >
      {options.map((opt) => (
        <label key={opt.value} className="nx-check-label">
          <input
            type="radio"
            name={groupName}
            value={opt.value}
            checked={current === opt.value}
            disabled={opt.disabled}
            onChange={() => {
              if (value === undefined) setInternal(opt.value);
              onChange?.(opt.value);
            }}
          />
          <span>
            <span style={{ fontWeight: 500 }}>{opt.label}</span>
            {opt.description ? <span className="nx-hint" style={{ display: 'block' }}>{opt.description}</span> : null}
          </span>
        </label>
      ))}
    </div>
  );
}

export interface RadioCardProps {
  checked: boolean;
  title: React.ReactNode;
  description?: React.ReactNode;
  badge?: React.ReactNode;
  onSelect: () => void;
  className?: string;
}

export function RadioCard({ checked, title, description, badge, onSelect, className }: RadioCardProps) {
  return (
    <label className={cn('nx-radio-card', checked && 'is-checked', className)}>
      <input
        type="radio"
        checked={checked}
        onChange={onSelect}
        style={{ marginTop: 3, accentColor: 'var(--nx-accent-500)' }}
      />
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <strong style={{ fontSize: 14.5 }}>{title}</strong>
          {badge}
        </div>
        {description ? <div style={{ fontSize: 13, color: 'var(--nx-muted)', marginTop: 4 }}>{description}</div> : null}
      </div>
    </label>
  );
}

/* SegmentedControl */
export interface SegmentedOption {
  value: string;
  label: string;
}

export interface SegmentedControlProps {
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
}

export function SegmentedControl({
  options,
  value,
  defaultValue,
  onChange,
  className,
}: SegmentedControlProps) {
  const [internal, setInternal] = useState(defaultValue ?? options[0]?.value);
  const current = value !== undefined ? value : internal;

  return (
    <div className={cn('nx-seg', className)} role="group">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={current === opt.value}
          onClick={() => {
            if (value === undefined) setInternal(opt.value);
            onChange?.(opt.value);
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

/* ChoiceChips */
export interface ChoiceChipsProps {
  options: SegmentedOption[];
  value?: string[];
  defaultValue?: string[];
  multiple?: boolean;
  onChange?: (values: string[]) => void;
  className?: string;
}

export function ChoiceChips({
  options,
  value,
  defaultValue = [],
  multiple = true,
  onChange,
  className,
}: ChoiceChipsProps) {
  const [internal, setInternal] = useState<string[]>(defaultValue);
  const selected = value !== undefined ? value : internal;

  const toggle = (v: string) => {
    let next: string[];
    if (multiple) {
      next = selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v];
    } else {
      next = [v];
    }
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  return (
    <div className={cn('nx-chips', className)}>
      {options.map((opt) => {
        const isSel = selected.includes(opt.value);
        return (
          <button
            key={opt.value}
            type="button"
            className={cn('nx-chip', isSel && 'is-selected')}
            aria-pressed={isSel}
            onClick={() => toggle(opt.value)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* NumberStepper */
export interface NumberStepperProps {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  onChange?: (value: number) => void;
  className?: string;
}

export function NumberStepper({
  value,
  defaultValue = 1,
  min = 0,
  max = 999,
  step = 1,
  onChange,
  className,
}: NumberStepperProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;

  const update = (next: number) => {
    const clamped = Math.min(max, Math.max(min, next));
    if (value === undefined) setInternal(clamped);
    onChange?.(clamped);
  };

  return (
    <div className={cn('nx-stepper-num', className)}>
      <button type="button" aria-label="Decrease" disabled={current <= min} onClick={() => update(current - step)}>
        <MinusIcon size={14} />
      </button>
      <span>{current}</span>
      <button type="button" aria-label="Increase" disabled={current >= max} onClick={() => update(current + step)}>
        <PlusIcon size={14} />
      </button>
    </div>
  );
}

/* Slider */
export interface SliderProps {
  label?: string;
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  onChange?: (value: number) => void;
  className?: string;
}

export function Slider({
  label,
  value,
  defaultValue = 50,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  onChange,
  className,
}: SliderProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;
  const id = useId();

  return (
    <div className={cn('nx-field', className)}>
      {label ? (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label htmlFor={id} className="nx-label">{label}</label>
          <span className="nx-tabular" style={{ fontSize: 13, fontWeight: 600, color: 'var(--nx-accent-500)' }}>
            {current}{unit}
          </span>
        </div>
      ) : null}
      <input
        id={id}
        type="range"
        className="nx-slider"
        min={min}
        max={max}
        step={step}
        value={current}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (value === undefined) setInternal(n);
          onChange?.(n);
        }}
      />
    </div>
  );
}

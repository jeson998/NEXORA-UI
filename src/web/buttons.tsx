import React, { useRef, useState } from 'react';
import { cn } from '../utils/cn';
import { useClickOutside } from '../utils/useClickOutside';
import { ChevronDownIcon } from '../icons/Icons';
import type { ControlSize } from './types';

export type ButtonVariant = 'primary' | 'soft' | 'outline' | 'ghost' | 'danger' | 'ai-round';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ControlSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled,
      leftIcon,
      rightIcon,
      className,
      children,
      type = 'button',
      ...rest
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn('nx-btn', `nx-btn-${size}`, `nx-btn-${variant}`, className)}
        {...rest}
      >
        {loading ? <span className="nx-spinner" aria-hidden="true" /> : leftIcon}
        {children}
        {!loading ? rightIcon : null}
      </button>
    );
  },
);
Button.displayName = 'Button';

export interface SplitButtonMenuItem {
  id: string;
  label: string;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

export interface SplitButtonProps {
  label: React.ReactNode;
  onClick: () => void;
  items: SplitButtonMenuItem[];
  variant?: 'primary' | 'soft' | 'outline';
  size?: ControlSize;
  disabled?: boolean;
  menuLabel?: string;
  className?: string;
}

export function SplitButton({
  label,
  onClick,
  items,
  variant = 'primary',
  size = 'md',
  disabled = false,
  menuLabel = 'More actions',
  className,
}: SplitButtonProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  useClickOutside(wrapRef, open, () => setOpen(false));

  return (
    <div ref={wrapRef} className={cn('nx-split-group', className)}>
      <Button
        variant={variant}
        size={size}
        disabled={disabled}
        className="nx-split-main"
        onClick={onClick}
      >
        {label}
      </Button>
      <Button
        variant={variant}
        size={size}
        disabled={disabled}
        className="nx-split-caret"
        aria-label={menuLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <ChevronDownIcon size={15} />
      </Button>

      {open ? (
        <div className="nx-pop-menu is-right" role="menu">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              className={cn('nx-opt', item.danger && 'is-danger')}
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
            >
              <span>{item.label}</span>
              {item.shortcut ? <span className="nx-opt-shortcut">{item.shortcut}</span> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

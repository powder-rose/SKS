import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Arrow } from './Arrow';
import styles from './Button.module.css';

type Variant = 'primary' | 'secondary' | 'text';

interface ButtonAppearance {
  variant?: Variant;
  arrow?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
  className?: string;
}

function classes({ variant = 'primary', fullWidth, className }: ButtonAppearance): string {
  return [styles.button, styles[variant], fullWidth && styles.fullWidth, className]
    .filter(Boolean)
    .join(' ');
}

type ActionButtonProps = ButtonAppearance &
  ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean };

export function ActionButton({
  variant,
  arrow = true,
  fullWidth,
  children,
  className,
  loading = false,
  disabled,
  type = 'button',
  ...props
}: ActionButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={classes({ variant, fullWidth, children, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading ? (
        <>
          <span className={styles.spinner} aria-hidden="true" />
          Отправляем…
        </>
      ) : (
        <>
          <span>{children}</span>
          {arrow && <Arrow />}
        </>
      )}
    </button>
  );
}

type ActionLinkProps = ButtonAppearance & AnchorHTMLAttributes<HTMLAnchorElement>;

export function ActionLink({
  variant,
  arrow = true,
  fullWidth,
  className,
  children,
  ...props
}: ActionLinkProps) {
  return (
    <a {...props} className={classes({ variant, fullWidth, className, children })}>
      <span>{children}</span>
      {arrow && <Arrow />}
    </a>
  );
}

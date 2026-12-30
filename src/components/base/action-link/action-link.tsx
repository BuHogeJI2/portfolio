import { ReactElement, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export type TActionLinkVariant = 'primary' | 'secondary' | 'tertiary';
export type TActionLinkSize = 'small' | 'medium' | 'large';

interface IActionLinkBaseProps {
  children: ReactNode;
  variant?: TActionLinkVariant;
  size?: TActionLinkSize;
  className?: string;
  ariaLabel?: string;
}

interface IInternalActionLinkProps extends IActionLinkBaseProps {
  to: string;
  href?: never;
  external?: never;
  download?: never;
}

interface IExternalActionLinkProps extends IActionLinkBaseProps {
  href: string;
  to?: never;
  external?: boolean;
  download?: boolean | string;
}

export type TActionLinkProps =
  | IInternalActionLinkProps
  | IExternalActionLinkProps;

const variantStyles: Record<TActionLinkVariant, string> = {
  primary: 'bg-content text-canvas hover:bg-accent hover:text-content',
  secondary:
    'border border-control text-content hover:border-content hover:bg-line/50',
  tertiary: 'text-content underline hover:decoration-2',
};

const sizeStyles: Record<TActionLinkSize, string> = {
  small: 'min-h-11 px-3 py-2 text-sm',
  medium: 'min-h-11 px-4 py-2 text-sm',
  large: 'min-h-12 px-5 py-3 text-base',
};

export function ActionLink(props: TActionLinkProps): ReactElement {
  const {
    children,
    variant = 'primary',
    size = 'medium',
    className,
    ariaLabel,
  } = props;
  const styles = cn(
    'inline-flex max-w-full items-center justify-center gap-3 rounded-control text-center font-medium transition-colors',
    variantStyles[variant],
    sizeStyles[size],
    className,
  );

  if ('href' in props && props.href !== undefined) {
    return (
      <a
        href={props.href}
        className={styles}
        aria-label={ariaLabel}
        target={props.external ? '_blank' : undefined}
        rel={props.external ? 'noopener noreferrer' : undefined}
        download={props.download}
      >
        {children}
      </a>
    );
  }

  return (
    <Link to={props.to} className={styles} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}

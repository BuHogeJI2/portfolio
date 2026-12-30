import { PropsWithChildren, ReactElement } from 'react';
import { cn } from '@/lib/utils';

export type TSurfaceVariant = 'default' | 'subtle' | 'elevated';
export type TSurfacePadding = 'none' | 'small' | 'medium' | 'large';

interface ISurfaceProps extends PropsWithChildren {
  variant?: TSurfaceVariant;
  padding?: TSurfacePadding;
  className?: string;
}

const variantStyles: Record<TSurfaceVariant, string> = {
  default: 'border border-line',
  subtle: 'border-t border-line',
  elevated: 'border border-control',
};

const paddingStyles: Record<TSurfacePadding, string> = {
  none: '',
  small: 'p-4 md:p-5',
  medium: 'p-4 md:p-8',
  large: 'p-4 md:p-10',
};

export function Surface({
  children,
  variant = 'default',
  padding = 'medium',
  className,
}: ISurfaceProps): ReactElement {
  return (
    <div
      className={cn(
        'min-w-0',
        variantStyles[variant],
        paddingStyles[padding],
        className,
      )}
    >
      {children}
    </div>
  );
}

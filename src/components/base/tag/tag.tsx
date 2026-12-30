import { PropsWithChildren, ReactElement, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type TTagTone = 'neutral' | 'accent';

interface ITagProps extends PropsWithChildren {
  tone?: TTagTone;
  icon?: ReactNode;
  className?: string;
}

const toneStyles: Record<TTagTone, string> = {
  neutral: 'border-line text-content-muted',
  accent: 'border-accent bg-accent text-content',
};

export function Tag({
  children,
  tone = 'neutral',
  icon,
  className,
}: ITagProps): ReactElement {
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-2 rounded-control border px-2 py-1 text-sm',
        toneStyles[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

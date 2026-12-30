import clsx from 'clsx';

export const labelStyles = 'mb-2 block text-sm font-semibold text-content';

export const inputStyles = clsx(
  'w-full rounded-control border border-control bg-canvas px-4 py-3 text-content',
  'placeholder:text-content-muted focus:border-content focus:outline-content focus:ring-[3px] focus:ring-accent',
  'disabled:cursor-not-allowed disabled:opacity-60',
);

export const textareaStyles = clsx(inputStyles, 'min-h-40 resize-y leading-6');

export const buttonStyles = clsx(
  'flex min-h-12 w-full items-center justify-center rounded-control bg-content px-6 py-3 text-sm font-semibold text-canvas',
  'transition-colors hover:bg-accent hover:text-content disabled:cursor-not-allowed disabled:opacity-60',
);

export const successMessageStyles = 'border-l-4 border-accent p-4 text-content';

export const errorMessageStyles = 'border-l-4 border-red-800 p-4 text-red-900';

import clsx from 'clsx';

interface DividerProps {
  className?: string;
}

export function Divider({ className }: DividerProps) {
  return <div className={clsx('h-px w-full bg-slate-200 my-2', className)} />;
}

import React from 'react';

const badgeVariants = {
  default: "border-transparent bg-slate-900 text-slate-50 dark:bg-slate-50 dark:text-slate-900",
  secondary: "border-transparent bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-slate-50",
  destructive: "border-transparent bg-red-500 text-slate-50 dark:bg-red-900 dark:text-slate-50",
  success: "border-transparent bg-green-500 text-slate-50 dark:bg-green-700 dark:text-slate-50",
  warning: "border-transparent bg-yellow-500 text-slate-900 dark:bg-yellow-600 dark:text-slate-900",
  outline: "text-slate-950 dark:text-slate-50",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: keyof typeof badgeVariants;
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${badgeVariants[variant]} ${className}`}
      {...props}
    />
  );
}

export { Badge };
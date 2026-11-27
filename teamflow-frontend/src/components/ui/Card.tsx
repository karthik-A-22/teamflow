
import type { HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {}
interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {}
interface CardDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {}

export function Card({
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={[
        'rounded-xl border border-slate-200 bg-white shadow-sm',
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`flex flex-col gap-1 p-5 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  className = '',
  children,
  ...props
}: CardTitleProps) {
  return (
    <h3
      className={`text-base font-semibold text-slate-900 ${className}`}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({
  className = '',
  children,
  ...props
}: CardDescriptionProps) {
  return (
    <p
      className={`text-sm text-slate-500 ${className}`}
      {...props}
    >
      {children}
    </p>
  );
}

export function CardContent({
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`px-5 pb-5 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardFooter({
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`flex items-center border-t border-slate-100 px-5 py-3 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

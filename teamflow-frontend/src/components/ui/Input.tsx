
import {
  forwardRef,
  type InputHTMLAttributes,
} from 'react';

interface InputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<
  HTMLInputElement,
  InputProps
>(function Input(
  {
    label,
    error,
    helperText,
    id,
    className = '',
    ...props
  },
  ref,
) {
  const inputId =
    id ?? props.name ?? `input-${label ?? 'field'}`;

  const messageId = `${inputId}-message`;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-slate-700"
        >
          {label}
          {props.required && (
            <span className="ml-1 text-red-500">*</span>
          )}
        </label>
      )}

      <input
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error || helperText ? messageId : undefined
        }
        className={[
          'h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-900',
          'placeholder:text-slate-400',
          'focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100',
          'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
            : 'border-slate-300',
          className,
        ].join(' ')}
        {...props}
      />

      {(error || helperText) && (
        <p
          id={messageId}
          className={`text-xs ${
            error ? 'text-red-600' : 'text-slate-500'
          }`}
        >
          {error || helperText}
        </p>
      )}
    </div>
  );
});

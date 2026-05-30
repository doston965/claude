import { forwardRef } from 'react';

/**
 * Labeled input that forwards its ref so it plugs straight into
 * react-hook-form's `register`. Supports an inline error message and can render
 * as <input>, <select>, or <textarea> via the `as` prop.
 *
 * Usage:
 *   <Input label="Email" error={errors.email?.message} {...register('email')} />
 *   <Input as="select" label="Gender" {...register('gender')}>...options...</Input>
 */
const Input = forwardRef(function Input(
  { label, error, as = 'input', className = '', children, ...rest },
  ref
) {
  const base =
    'w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 ' +
    'focus:ring-brand-500 disabled:bg-slate-100 ' +
    (error ? 'border-red-400' : 'border-slate-300');

  const Element = as;

  return (
    <div className={className}>
      {label && (
        <label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
      )}
      <Element ref={ref} className={base} {...rest}>
        {children}
      </Element>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
});

export default Input;

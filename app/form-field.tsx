'use client';

import { useId, useState, type ComponentProps } from 'react';

type FieldProps = ComponentProps<'input'> & {
  label: string;
  wide?: boolean;
};

// Keep browser constraints, but show persistent errors without a second popover.
export function validateRequest(form: HTMLFormElement) {
  if (form.checkValidity()) return true;
  const first = form.querySelector<HTMLInputElement>('input:invalid');
  requestAnimationFrame(() => {
    first?.focus({ preventScroll: true });
    first?.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  return false;
}

export function FormField({ label, wide, ...input }: FieldProps) {
  const id = useId();
  const [error, setError] = useState('');
  function message(field: HTMLInputElement) {
    if (field.validity.valueMissing) {
      if (input.type === 'date') return 'Choose a preferred day.';
      if (input.name === 'materials') return 'List the materials you need.';
      return `Enter your ${label.toLowerCase()}.`;
    }
    if (field.validity.typeMismatch) return 'Enter an email address such as name@example.com.';
    if (field.validity.rangeUnderflow) return 'Choose today or a future date.';
    if (field.validity.patternMismatch) return 'Enter a value that includes more than spaces.';
    return field.validationMessage;
  }
  return (
    <div className={wide ? 'field wide' : 'field'}>
      <label htmlFor={id}>
        {label}
        {input.required && <span aria-hidden="true"> *</span>}
      </label>
      <input
        id={id}
        pattern={input.required && !input.type ? '.*\\S.*' : undefined}
        {...input}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? id + '-error' : undefined}
        onInvalid={(event) => setError(message(event.currentTarget))}
        onChange={(event) => {
          if (error) setError(message(event.currentTarget));
          input.onChange?.(event);
        }}
      />
      {error && (
        <p className="field-error" id={id + '-error'}>
          {error}
        </p>
      )}
    </div>
  );
}

import type React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** `id` is required so the label's `htmlFor` is always wired up correctly */
  id: string
  label?: string
  /** Shows a red error message below the input and adds an error border */
  error?: string
}

/**
 * Reusable labelled input field.
 * Renders a `.field` wrapper containing an optional label, the input,
 * and an optional error message — all using design-system classes.
 */
export function Input({ id, label, error, className, ...rest }: InputProps) {
  const inputClass = ['input', error ? 'input-error' : '', className ?? '']
    .filter(Boolean)
    .join(' ')

  return (
    <div className="field">
      {label && (
        <label htmlFor={id} className="field-label">
          {label}
        </label>
      )}
      <input id={id} className={inputClass} aria-describedby={error ? `${id}-error` : undefined} {...rest} />
      {error && (
        <span id={`${id}-error`} className="field-error" role="alert">
          {error}
        </span>
      )}
    </div>
  )
}

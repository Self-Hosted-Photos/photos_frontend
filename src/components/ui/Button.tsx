import type React from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  /** Shows a spinner and disables interaction while true */
  isLoading?: boolean
  /** Stretches to full width of its container */
  fullWidth?: boolean
}

/**
 * Reusable button built on the `.btn` design-system classes.
 * Forwards all native button attributes so callers can pass `type`, `onClick`, etc.
 */
export function Button({
  variant = 'primary',
  size,
  isLoading = false,
  fullWidth = false,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) {
  const classes = [
    'btn',
    `btn-${variant}`,
    size === 'sm' ? 'btn-sm' : size === 'lg' ? 'btn-lg' : '',
    isLoading ? 'btn-loading' : '',
    fullWidth ? 'btn-block' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button className={classes} disabled={disabled || isLoading} {...rest}>
      {children}
    </button>
  )
}

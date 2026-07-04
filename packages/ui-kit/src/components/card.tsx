import { HTMLAttributes, ReactNode } from 'react'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: string
  children: ReactNode
}

export const Card = ({ title, children, className = '', ...props }: CardProps) => {
  return (
    <div className={`rounded-lg border border-border bg-surface p-4 shadow-sm ${className}`} {...props}>
      {title ? <h2 className="mb-3 text-lg font-semibold text-gray-900">{title}</h2> : null}
      {children}
    </div>
  )
}

import { ReactNode } from 'react'

interface AppLayoutProps {
  title: string
  nav?: ReactNode
  children: ReactNode
}

export const AppLayout = ({ title, nav, children }: AppLayoutProps) => {
  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-surface px-6 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <h1 className="text-xl font-bold">{title}</h1>
          <nav className="flex gap-4">{nav}</nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-8">{children}</main>
    </div>
  )
}

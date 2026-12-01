import { NavLink } from 'react-router'
import { cn } from '@/lib/utils'
import type { NavItem } from './navItems'

type AccountNavLinkProps = {
  item: NavItem
}

export function AccountNavLink({ item }: AccountNavLinkProps) {
  const { to, label, icon: Icon } = item

  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
          isActive && 'bg-brand/10 text-brand hover:bg-brand/10 hover:text-brand',
        )
      }
    >
      <Icon className="size-4" />
      {label}
    </NavLink>
  )
}
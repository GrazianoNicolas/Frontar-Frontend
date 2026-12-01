import { Outlet } from 'react-router'
import { ACCOUNT_NAV_ITEMS } from './accountNavItems'
import { AccountNavLink } from './AccountNavLink'

export function AccountLayout() {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-[13rem_1fr] lg:items-start lg:gap-10">
      <aside className="lg:sticky lg:top-6">
        <p className="mb-2 hidden px-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase lg:block">
          Mi cuenta
        </p>
        {/* En el celular es una fila que se desliza; en la compu, una columna. */}
        <nav aria-label="Mi cuenta" className="-mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:grid lg:px-0">
          {ACCOUNT_NAV_ITEMS.map((item) => (
            <AccountNavLink key={item.to} item={item} />
          ))}
        </nav>
      </aside>

      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  )
}
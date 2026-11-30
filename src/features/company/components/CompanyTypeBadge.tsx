import { cn } from '@/lib/utils'
import { COMPANY_TYPES } from '../constants'
import type { CompanyType } from '../types'

const COLORS: Record<CompanyType, string> = {
  carrier: 'bg-sky-50 text-sky-700',
  shipper: 'bg-violet-50 text-violet-700',
}

type CompanyTypeBadgeProps = {
  type: CompanyType
}

export function CompanyTypeBadge({ type }: CompanyTypeBadgeProps) {
  const { label, icon: Icon } = COMPANY_TYPES[type]

  return (
    <span className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap', COLORS[type])}>
      <Icon className="size-3.5" aria-hidden />
      {label}
    </span>
  )
}
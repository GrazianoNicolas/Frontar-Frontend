import { ChevronDown } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { LOAD_STATUSES, STATUS_LABELS } from '../constants'
import type { LoadStatus } from '../types'
import { StatusBadge } from './StatusBadge'

type ChangeStatusMenuProps = {
  current?: LoadStatus // si es uno solo, no ofrecemos el estado que ya tiene
  disabled?: boolean
  onChange: (status: LoadStatus) => void
}

// El botón "Cambiar estado" con la lista de estados. Lo usan la lista de MIC y la de CRT.
export function ChangeStatusMenu({ current, disabled, onChange }: ChangeStatusMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger disabled={disabled} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
        Cambiar estado
        <ChevronDown />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Pasar a</DropdownMenuLabel>
          {LOAD_STATUSES.filter((status) => status !== current).map((status) => (
            <DropdownMenuItem key={status} onClick={() => onChange(status)}>
              <StatusBadge status={status} />
              <span className="sr-only">{STATUS_LABELS[status]}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
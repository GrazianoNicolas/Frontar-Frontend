import type { ComponentProps, ReactNode } from 'react'
import { Link } from 'react-router'
import { Button, buttonVariants } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

type IconButtonProps = Omit<ComponentProps<typeof Button>, 'children' | 'size'> & {
  label: string // lo que dice el cartelito y lo que lee un lector de pantalla
  size?: 'icon' | 'icon-sm' | 'icon-lg'
  to?: string // si está, es un link en vez de un botón
  children: ReactNode // el ícono
}

// Un botón que sólo muestra el ícono. Al pasar el mouse (o llegar con Tab) aparece qué hace.
export function IconButton({ label, size = 'icon-sm', variant = 'ghost', to, className, children, ...props }: IconButtonProps) {
  const trigger = to ? (
    <Link to={to} aria-label={label} className={buttonVariants({ variant, size, className })} />
  ) : (
    <Button variant={variant} size={size} aria-label={label} className={className} {...props} />
  )

  return (
    <Tooltip>
      <TooltipTrigger render={trigger}>{children}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
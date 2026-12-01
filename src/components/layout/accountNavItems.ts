import { Building, Settings, UserRound } from 'lucide-react'
import type { NavItem } from './navItems'

// La barra de la izquierda de Mi cuenta. Para sumar una opción, agregás una línea acá y su ruta.
export const ACCOUNT_NAV_ITEMS: NavItem[] = [
  { to: '/cuenta/empresa', label: 'Mi empresa', icon: Building },
  { to: '/cuenta/perfil', label: 'Mi perfil', icon: UserRound },
  { to: '/cuenta/configuracion', label: 'Configuración', icon: Settings },
]
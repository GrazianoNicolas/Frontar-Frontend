import type {Role} from '@/features/auth'
import { Building2, CircleUserRound, House, Truck } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type NavItem={
    to:string
    label:string
    roles?:Role[]
    icon:LucideIcon

}

export const NAV_ITEMS:NavItem[]=[
    {to:'/',label:'Inicio',icon:House},
    {to:'/cargas',label:'Cargas',icon:Truck},
    {to:'/empresas',label:'Empresas',icon:Building2},
    { to: '/cuenta', label: 'Mi cuenta', icon: CircleUserRound },
    
]
import type {Role} from '@/features/auth'
import { Building, Building2, House, Settings, Truck, UserRound } from 'lucide-react'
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
    {to: '/empresa', label: 'Mi empresa', icon: Building },
    {to:'/perfil',label:'Mi Perfil',icon:UserRound},
    {to:'/configuracion',label:'Configuracion',icon:Settings,roles:['admin']},
]
import { PackageOpen, Store, Truck } from 'lucide-react'
import type { Party } from '../types'
import { PartyCard } from './PartyCard'

type LoadPartiesProps = {
  carrier: Party
  sender: Party
  receiver: Party
}

// Las tres empresas de un viaje, siempre en el mismo orden: quién lleva, quién manda, quién recibe.
export function LoadParties({ carrier, sender, receiver }: LoadPartiesProps) {
  return (
    <section className="grid gap-4 md:grid-cols-3">
      <PartyCard role="Transportista" hint="Lleva la mercadería" icon={Truck} party={carrier} />
      <PartyCard role="Remitente" hint="La empresa que envía" icon={PackageOpen} party={sender} />
      <PartyCard role="Destinatario" hint="La empresa que recibe" icon={Store} party={receiver} />
    </section>
  )
}
import type { MouseEvent } from 'react'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { cn } from '@/lib/utils'

type ListPaginationProps = {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

// Es tu LoadsPagination, movido a shared/ para que lo usen todas las listas.
export function ListPagination({ page, totalPages, onChange }: ListPaginationProps) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
  const isFirst = page === 1
  const isLast = page === totalPages

  function goTo(destination: number) {
    return (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault()
      if (destination >= 1 && destination <= totalPages) onChange(destination)
    }
  }

  return (
    <Pagination className="mx-0 w-auto">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href="#"
            text="Anterior"
            onClick={goTo(page - 1)}
            aria-disabled={isFirst}
            className={cn(isFirst && 'pointer-events-none opacity-50')}
          />
        </PaginationItem>

        {pages.map((pageNumber) => (
          <PaginationItem key={pageNumber}>
            <PaginationLink href="#" isActive={pageNumber === page} onClick={goTo(pageNumber)}>
              {pageNumber}
            </PaginationLink>
          </PaginationItem>
        ))}

        <PaginationItem>
          <PaginationNext
            href="#"
            text="Siguiente"
            onClick={goTo(page + 1)}
            aria-disabled={isLast}
            className={cn(isLast && 'pointer-events-none opacity-50')}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
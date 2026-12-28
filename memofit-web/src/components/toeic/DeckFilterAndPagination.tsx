import { useMemo } from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { Button } from '../ui/button';

export type TierFilter = 'ALL' | 'FREE' | 'PRO';

export const DECK_PAGE_SIZE = 12;

export interface TierCounts {
  ALL: number;
  FREE: number;
  PRO: number;
}

export function useFilteredPaginatedDecks<T>(
  items: T[],
  getTier: (item: T) => string | undefined | null,
  tierFilter: TierFilter,
  page: number,
  pageSize = DECK_PAGE_SIZE
) {
  return useMemo(() => {
    let freeCount = 0;
    let proCount = 0;
    const filteredItems: T[] = [];

    for (const item of items) {
      const normalizedTier = String(getTier(item) || 'FREE').toUpperCase() === 'PRO' ? 'PRO' : 'FREE';
      if (normalizedTier === 'PRO') {
        proCount += 1;
      } else {
        freeCount += 1;
      }
      if (tierFilter === 'ALL' || normalizedTier === tierFilter) {
        filteredItems.push(item);
      }
    }

    const counts: TierCounts = {
      ALL: items.length,
      FREE: freeCount,
      PRO: proCount
    };

    const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const startIndex = (safePage - 1) * pageSize;
    const paginatedItems = filteredItems.slice(startIndex, startIndex + pageSize);

    return {
      counts,
      filteredItems,
      paginatedItems,
      safePage,
      totalPages,
      startIndex
    };
  }, [items, getTier, tierFilter, page, pageSize]);
}

interface DeckTierFilterBarProps {
  value: TierFilter;
  onChange: (next: TierFilter) => void;
  counts: TierCounts;
}

const TIER_OPTIONS: Array<{ id: TierFilter; label: string }> = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'FREE', label: 'Miễn phí' },
  { id: 'PRO', label: 'PRO' }
];

export function DeckTierFilterBar({ value, onChange, counts }: DeckTierFilterBarProps) {
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-2"
      data-testid="deck-tier-filter"
      role="group"
      aria-label="Lọc theo gói truy cập"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {TIER_OPTIONS.map((option) => {
          const isActive = value === option.id;
          return (
            <Button
              key={option.id}
              type="button"
              size="xs"
              variant={isActive ? 'soft' : 'outline'}
              aria-pressed={isActive}
              onClick={() => onChange(option.id)}
              data-testid={`tier-filter-${option.id.toLowerCase()}`}
              className="min-w-[92px] justify-center gap-1 px-3 leading-none"
            >
              <span>{option.label}</span>
              <span className="opacity-75 tabular-nums">({counts[option.id]})</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}

interface DeckPaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize?: number;
  onPageChange: (nextPage: number) => void;
}

function buildPageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);

  if (left > 2) pages.push('ellipsis');
  for (let p = left; p <= right; p += 1) {
    pages.push(p);
  }
  if (right < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export function DeckPagination({
  page,
  totalPages,
  totalItems,
  pageSize = DECK_PAGE_SIZE,
  onPageChange
}: DeckPaginationProps) {
  if (totalItems === 0) return null;

  const startItem = (page - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, page * pageSize);
  const pageNumbers = buildPageNumbers(page, totalPages);

  return (
    <div
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-line"
      data-testid="deck-pagination"
    >
      <span className="text-xs font-semibold text-ink-muted tabular-nums">
        Hiển thị {startItem}–{endItem} / {totalItems} đề
      </span>

      {totalPages > 1 && (
        <div className="flex items-center gap-1 flex-wrap" role="navigation" aria-label="Phân trang danh sách đề">
          <Button
            type="button"
            size="xs"
            variant="outline"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Trang trước"
          >
            <CaretLeft />
          </Button>

          {pageNumbers.map((entry, idx) =>
            entry === 'ellipsis' ? (
              <span key={`e-${idx}`} className="px-1.5 text-xs text-ink-muted">
                ...
              </span>
            ) : (
              <Button
                key={entry}
                type="button"
                size="xs"
                variant={entry === page ? 'primary' : 'outline'}
                aria-current={entry === page ? 'page' : undefined}
                onClick={() => onPageChange(entry)}
              >
                {entry}
              </Button>
            )
          )}

          <Button
            type="button"
            size="xs"
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Trang tiếp"
          >
            <CaretRight />
          </Button>
        </div>
      )}
    </div>
  );
}

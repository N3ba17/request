import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types';

type Props<T> = {
    paginator: Paginated<T>;
    itemLabel?: string;
};

function stripHtml(value: string): string {
    return value.replace(/<[^>]*>/g, '');
}

export function ResourcePagination<T>({
    paginator,
    itemLabel = 'items',
}: Props<T>) {
    const links = paginator.links ?? [];
    const lastPage = paginator.last_page ?? 1;

    if (lastPage <= 1 || links.length === 0) {
        return null;
    }

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-muted-foreground tabular-nums">
                Showing {paginator.from ?? 0}–{paginator.to ?? 0} of{' '}
                {paginator.total ?? 0} {itemLabel}
            </p>

            <div className="flex flex-wrap items-center gap-1">
                {links.map((link, position) => {
                    const label = stripHtml(link.label).trim();

                    if (!link.url) {
                        return (
                            <Button
                                key={position}
                                variant="outline"
                                size="sm"
                                className="h-8 rounded-full px-3 text-xs"
                                disabled
                            >
                                {label}
                            </Button>
                        );
                    }

                    return (
                        <Link
                            key={position}
                            href={link.url}
                            preserveState
                            preserveScroll
                            className={cn(
                                'flex h-8 min-w-8 items-center justify-center rounded-full px-3 text-xs font-medium transition',
                                link.active
                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                    : 'border border-input text-muted-foreground hover:bg-muted hover:text-foreground',
                            )}
                        >
                            {label}
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}

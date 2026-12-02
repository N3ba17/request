import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight, Package, Plus, SearchX } from 'lucide-react';
import { useState } from 'react';
import Heading from '@/components/heading';
import { MaterialRequestFilterBar } from '@/components/material-request-filter-bar';
import { MaterialRequestStatusBadge } from '@/components/material-request-status-badge';
import { ResourcePagination } from '@/components/resource-pagination';
import { Button } from '@/components/ui/button';
import {
    countByStatus,
    filterRequests,
    formatRequestDate,
    getItemsPreview,
    getProjectNames,
    getTotalQuantity,
    type RequestStatusFilter,
} from '@/lib/material-requests';
import { create, index, show } from '@/routes/material-requests';
import type { MaterialRequest, Paginated } from '@/types';

type Props = {
    requests: Paginated<MaterialRequest>;
};

export default function Index({ requests }: Props) {
    const items = requests?.data ?? [];
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] =
        useState<RequestStatusFilter>('all');

    const counts = countByStatus(items);
    const filteredRequests = filterRequests(items, search, statusFilter);
    const hasActiveFilter = search.trim() !== '' || statusFilter !== 'all';

    const resetFilters = () => {
        setSearch('');
        setStatusFilter('all');
    };

    return (
        <>
            <Head title="Material Requests" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <Heading
                        title="Material Requests"
                        description="Submit and track material or BOQ requests for your projects."
                    />

                    <Button asChild className="w-fit shrink-0">
                        <Link href={create()} prefetch>
                            <Plus data-icon="inline-start" />
                            New request
                        </Link>
                    </Button>
                </div>

                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-card/30 px-6 py-16 text-center">
                        <div className="flex size-11 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground">
                            <Package className="size-5" />
                        </div>
                        <h3 className="mt-4 text-sm font-semibold">
                            No material requests yet
                        </h3>
                        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                            Create a material request to specify project items
                            and submit them for approval.
                        </p>
                        <Button asChild size="sm" className="mt-5">
                            <Link href={create()} prefetch>
                                <Plus data-icon="inline-start" />
                                Create request
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <>
                        <MaterialRequestFilterBar
                            search={search}
                            onSearchChange={setSearch}
                            status={statusFilter}
                            onStatusChange={setStatusFilter}
                            counts={counts}
                        />

                        <div className="overflow-hidden rounded-xl border border-border/70 bg-card/40">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="border-b border-border/70 bg-muted/40 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-4 py-3">
                                                Request
                                            </th>
                                            <th className="hidden px-4 py-3 md:table-cell">
                                                Items
                                            </th>
                                            <th className="hidden px-4 py-3 lg:table-cell">
                                                Submitted
                                            </th>
                                            <th className="px-4 py-3">
                                                Status
                                            </th>
                                            <th className="px-4 py-3 text-right">
                                                <span className="sr-only">
                                                    Actions
                                                </span>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/70">
                                        {filteredRequests.map((request) => {
                                            const projectNames =
                                                getProjectNames(request.items);
                                            const lineCount =
                                                request.items?.length ?? 0;
                                            const totalUnits = getTotalQuantity(
                                                request.items,
                                            );

                                            return (
                                                <tr
                                                    key={request.id}
                                                    className="group transition-colors hover:bg-muted/30"
                                                >
                                                    <td className="px-4 py-3.5 align-middle">
                                                        <div className="flex flex-col gap-0.5">
                                                            <div className="flex items-center gap-2">
                                                                <Link
                                                                    href={show(
                                                                        request.id,
                                                                    )}
                                                                    prefetch
                                                                    className="font-mono text-xs font-semibold text-foreground tabular-nums underline-offset-4 group-hover:underline"
                                                                >
                                                                    #
                                                                    {request.id}
                                                                </Link>
                                                                <span className="font-medium text-foreground">
                                                                    {projectNames.length >
                                                                    0
                                                                        ? projectNames.join(
                                                                              ', ',
                                                                          )
                                                                        : 'Unassigned project'}
                                                                </span>
                                                            </div>
                                                            {request.notes && (
                                                                <p className="max-w-md truncate text-xs text-muted-foreground">
                                                                    {
                                                                        request.notes
                                                                    }
                                                                </p>
                                                            )}
                                                            <div className="flex items-center gap-2 text-xs text-muted-foreground md:hidden">
                                                                <span className="tabular-nums">
                                                                    {lineCount}{' '}
                                                                    {lineCount ===
                                                                    1
                                                                        ? 'item'
                                                                        : 'items'}
                                                                </span>
                                                                <span>·</span>
                                                                <span>
                                                                    {formatRequestDate(
                                                                        request.created_at,
                                                                    )}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="hidden px-4 py-3.5 align-middle md:table-cell">
                                                        <div className="flex flex-col gap-0.5">
                                                            <span className="max-w-xs truncate font-medium text-foreground">
                                                                {getItemsPreview(
                                                                    request.items,
                                                                )}
                                                            </span>
                                                            <span className="text-xs text-muted-foreground tabular-nums">
                                                                {lineCount}{' '}
                                                                {lineCount === 1
                                                                    ? 'line'
                                                                    : 'lines'}{' '}
                                                                · {totalUnits}{' '}
                                                                {totalUnits ===
                                                                1
                                                                    ? 'unit'
                                                                    : 'units'}
                                                            </span>
                                                        </div>
                                                    </td>

                                                    <td className="hidden px-4 py-3.5 align-middle lg:table-cell">
                                                        <div className="flex flex-col gap-0.5">
                                                            <span className="text-foreground tabular-nums">
                                                                {formatRequestDate(
                                                                    request.created_at,
                                                                )}
                                                            </span>
                                                            {request.user
                                                                ?.name && (
                                                                <span className="text-xs text-muted-foreground">
                                                                    {
                                                                        request
                                                                            .user
                                                                            .name
                                                                    }
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>

                                                    <td className="px-4 py-3.5 align-middle">
                                                        <MaterialRequestStatusBadge
                                                            status={
                                                                request.status
                                                            }
                                                            compact
                                                        />
                                                    </td>

                                                    <td className="px-4 py-3.5 text-right align-middle">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            asChild
                                                            className="text-muted-foreground hover:text-foreground"
                                                        >
                                                            <Link
                                                                href={show(
                                                                    request.id,
                                                                )}
                                                                prefetch
                                                            >
                                                                View
                                                                <ArrowUpRight data-icon="inline-end" />
                                                            </Link>
                                                        </Button>
                                                    </td>
                                                </tr>
                                            );
                                        })}

                                        {filteredRequests.length === 0 &&
                                            hasActiveFilter && (
                                                <tr>
                                                    <td
                                                        colSpan={5}
                                                        className="px-4 py-12 text-center"
                                                    >
                                                        <div className="flex flex-col items-center gap-2">
                                                            <SearchX className="size-5 text-muted-foreground" />
                                                            <p className="text-sm font-medium">
                                                                No matching
                                                                requests
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                Try adjusting
                                                                your search
                                                                query or status
                                                                filter.
                                                            </p>
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={
                                                                    resetFilters
                                                                }
                                                                className="mt-2"
                                                            >
                                                                Clear filters
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <ResourcePagination
                            paginator={requests}
                            itemLabel="requests"
                        />
                    </>
                )}
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Material Requests', href: index() }],
};

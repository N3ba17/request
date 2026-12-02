import { Head, Link, router } from '@inertiajs/react';
import { ArrowUpRight, Check, ClipboardCheck, SearchX, X } from 'lucide-react';
import { useState } from 'react';
import Heading from '@/components/heading';
import { MaterialRequestFilterBar } from '@/components/material-request-filter-bar';
import { MaterialRequestStatusBadge } from '@/components/material-request-status-badge';
import { ResourcePagination } from '@/components/resource-pagination';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useInitials } from '@/hooks/use-initials';
import {
    countByStatus,
    filterRequests,
    formatRequestDate,
    getItemsPreview,
    getProjectNames,
    getTotalQuantity,
    type RequestStatusFilter,
} from '@/lib/material-requests';
import { show } from '@/routes/material-requests';
import {
    approve as approveRoute,
    index as pmApprovalsIndex,
    reject as rejectRoute,
} from '@/routes/pm-approvals';
import type { MaterialRequest, Paginated } from '@/types';

type Props = {
    requests: Paginated<MaterialRequest>;
};

type PendingAction = {
    id: number;
    type: 'approve' | 'reject';
} | null;

export default function Index({ requests }: Props) {
    const items = requests?.data ?? [];
    const getInitials = useInitials();

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] =
        useState<RequestStatusFilter>('all');
    const [pendingAction, setPendingAction] = useState<PendingAction>(null);

    const counts = countByStatus(items);
    const filteredRequests = filterRequests(items, search, statusFilter);
    const hasActiveFilter = search.trim() !== '' || statusFilter !== 'all';

    const resetFilters = () => {
        setSearch('');
        setStatusFilter('all');
    };

    const handleDecision = (
        requestId: number,
        action: 'approve' | 'reject',
    ) => {
        const url =
            action === 'approve'
                ? approveRoute.url(requestId)
                : rejectRoute.url(requestId);

        router.post(
            url,
            {},
            {
                preserveScroll: true,
                onStart: () =>
                    setPendingAction({ id: requestId, type: action }),
                onFinish: () => setPendingAction(null),
            },
        );
    };

    return (
        <>
            <Head title="PM Approvals" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <Heading
                        title="Project Manager Approvals"
                        description="Review and action material requests submitted for your assigned projects."
                    />

                    {items.length > 0 && (
                        <Badge
                            variant="outline"
                            className="w-fit rounded-full px-3 py-1 text-xs font-medium tabular-nums"
                        >
                            {counts.pending} pending ·{' '}
                            {requests.total ?? items.length} total
                        </Badge>
                    )}
                </div>

                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-card/30 px-6 py-16 text-center">
                        <div className="flex size-11 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground">
                            <ClipboardCheck className="size-5" />
                        </div>
                        <h3 className="mt-4 text-sm font-semibold">
                            No pending requests
                        </h3>
                        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                            Material requests submitted for your projects will
                            appear here when they are ready for review.
                        </p>
                    </div>
                ) : (
                    <>
                        <MaterialRequestFilterBar
                            search={search}
                            onSearchChange={setSearch}
                            status={statusFilter}
                            onStatusChange={setStatusFilter}
                            counts={counts}
                            searchPlaceholder="Search by #ID, requester, project, or item…"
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
                                                Requester
                                            </th>
                                            <th className="hidden px-4 py-3 lg:table-cell">
                                                Items
                                            </th>
                                            <th className="px-4 py-3">
                                                Status
                                            </th>
                                            <th className="px-4 py-3 text-right">
                                                Actions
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
                                            const requesterName =
                                                request.user?.name ??
                                                'Unknown user';
                                            const isRowBusy =
                                                pendingAction?.id ===
                                                request.id;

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
                                                                <span>
                                                                    {
                                                                        requesterName
                                                                    }
                                                                </span>
                                                                <span>·</span>
                                                                <span className="tabular-nums">
                                                                    {lineCount}{' '}
                                                                    {lineCount ===
                                                                    1
                                                                        ? 'item'
                                                                        : 'items'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="hidden px-4 py-3.5 align-middle md:table-cell">
                                                        <div className="flex items-center gap-2.5">
                                                            <Avatar className="size-7">
                                                                <AvatarFallback className="text-[11px] font-medium">
                                                                    {getInitials(
                                                                        requesterName,
                                                                    )}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            <div className="flex flex-col">
                                                                <span className="font-medium text-foreground">
                                                                    {
                                                                        requesterName
                                                                    }
                                                                </span>
                                                                <span className="text-xs text-muted-foreground tabular-nums">
                                                                    {formatRequestDate(
                                                                        request.created_at,
                                                                    )}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="hidden px-4 py-3.5 align-middle lg:table-cell">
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

                                                    <td className="px-4 py-3.5 align-middle">
                                                        <MaterialRequestStatusBadge
                                                            status={
                                                                request.status
                                                            }
                                                            compact
                                                        />
                                                    </td>

                                                    <td className="px-4 py-3.5 text-right align-middle">
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            {request.status ===
                                                                'pending' && (
                                                                <>
                                                                    <Button
                                                                        type="button"
                                                                        variant="outline"
                                                                        size="sm"
                                                                        disabled={
                                                                            pendingAction !==
                                                                            null
                                                                        }
                                                                        onClick={() =>
                                                                            handleDecision(
                                                                                request.id,
                                                                                'approve',
                                                                            )
                                                                        }
                                                                        className="h-8 px-2.5 text-xs"
                                                                    >
                                                                        {isRowBusy &&
                                                                        pendingAction?.type ===
                                                                            'approve' ? (
                                                                            <Spinner data-icon="inline-start" />
                                                                        ) : (
                                                                            <Check data-icon="inline-start" />
                                                                        )}
                                                                        Approve
                                                                    </Button>

                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        disabled={
                                                                            pendingAction !==
                                                                            null
                                                                        }
                                                                        onClick={() =>
                                                                            handleDecision(
                                                                                request.id,
                                                                                'reject',
                                                                            )
                                                                        }
                                                                        aria-label={`Reject request #${request.id}`}
                                                                        className="size-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                                                    >
                                                                        {isRowBusy &&
                                                                        pendingAction?.type ===
                                                                            'reject' ? (
                                                                            <Spinner />
                                                                        ) : (
                                                                            <X />
                                                                        )}
                                                                    </Button>
                                                                </>
                                                            )}

                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                asChild
                                                                className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                                                            >
                                                                <Link
                                                                    href={show(
                                                                        request.id,
                                                                    )}
                                                                    prefetch
                                                                >
                                                                    Review
                                                                    <ArrowUpRight data-icon="inline-end" />
                                                                </Link>
                                                            </Button>
                                                        </div>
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
    breadcrumbs: [{ title: 'PM Approvals', href: pmApprovalsIndex() }],
};

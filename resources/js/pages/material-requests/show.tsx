import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Building2,
    Calendar,
    Check,
    ClipboardList,
    Layers,
    Package,
    User as UserIcon,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { MaterialRequestStatusBadge } from '@/components/material-request-status-badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { useInitials } from '@/hooks/use-initials';
import {
    formatRequestDate,
    getProjectNames,
    getTotalQuantity,
} from '@/lib/material-requests';
import { index, show } from '@/routes/material-requests';
import {
    approve as approveRoute,
    index as pmApprovalsIndex,
    reject as rejectRoute,
} from '@/routes/pm-approvals';
import type { Auth, MaterialRequest } from '@/types';

function DetailRow({
    label,
    value,
    icon,
}: {
    label: string;
    value: React.ReactNode;
    icon: React.ReactNode;
}) {
    return (
        <div className="flex items-center justify-between gap-4 px-4 py-3">
            <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <span className="text-muted-foreground/70">{icon}</span>
                {label}
            </span>
            <span className="text-right text-sm font-medium">{value}</span>
        </div>
    );
}

type ShowProps = {
    request: MaterialRequest;
};

export default function Show({ request: req }: ShowProps) {
    const page = usePage<{ auth?: Auth }>();
    const user = page.props.auth?.user;
    const isPm = user?.role?.slug === 'project-manager';
    const backHref = isPm ? pmApprovalsIndex() : index();
    const getInitials = useInitials();

    const [processingAction, setProcessingAction] = useState<
        'approve' | 'reject' | null
    >(null);

    const items = req.items ?? [];
    const totalUnits = getTotalQuantity(items);
    const projectNames = getProjectNames(items);
    const requesterName = req.user?.name ?? 'Unknown user';

    const handleDecision = (action: 'approve' | 'reject') => {
        const url =
            action === 'approve'
                ? approveRoute.url(req.id)
                : rejectRoute.url(req.id);

        router.post(
            url,
            {},
            {
                preserveScroll: true,
                onStart: () => setProcessingAction(action),
                onFinish: () => setProcessingAction(null),
            },
        );
    };

    return (
        <>
            <Head title={`Request #${req.id}`} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex flex-col gap-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-xl font-semibold tracking-tight tabular-nums">
                                Request #{req.id}
                            </h1>
                            <MaterialRequestStatusBadge status={req.status} />
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Submitted by {requesterName} on{' '}
                            <span className="tabular-nums">
                                {formatRequestDate(req.created_at, true)}
                            </span>
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={backHref} prefetch>
                                <ArrowLeft data-icon="inline-start" />
                                {isPm ? 'Approvals' : 'All requests'}
                            </Link>
                        </Button>

                        {isPm && req.status === 'pending' && (
                            <>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={processingAction !== null}
                                    onClick={() => handleDecision('reject')}
                                    className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                >
                                    {processingAction === 'reject' ? (
                                        <Spinner data-icon="inline-start" />
                                    ) : (
                                        <X data-icon="inline-start" />
                                    )}
                                    Reject
                                </Button>

                                <Button
                                    size="sm"
                                    disabled={processingAction !== null}
                                    onClick={() => handleDecision('approve')}
                                >
                                    {processingAction === 'approve' ? (
                                        <Spinner data-icon="inline-start" />
                                    ) : (
                                        <Check data-icon="inline-start" />
                                    )}
                                    Approve
                                </Button>
                            </>
                        )}
                    </div>
                </div>

                <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] lg:items-start">
                    <div className="overflow-hidden rounded-xl border border-border/70 bg-card/40">
                        <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-3">
                            <div className="flex items-center gap-2">
                                <Package className="size-4 text-muted-foreground" />
                                <h2 className="text-sm font-semibold">
                                    Requested items
                                </h2>
                            </div>
                            <Badge
                                variant="secondary"
                                className="rounded-full tabular-nums"
                            >
                                {items.length}{' '}
                                {items.length === 1 ? 'item' : 'items'} ·{' '}
                                {totalUnits}{' '}
                                {totalUnits === 1 ? 'unit' : 'units'}
                            </Badge>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="border-b border-border/70 bg-muted/40 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    <tr>
                                        <th className="w-12 px-4 py-3">#</th>
                                        <th className="px-4 py-3">Material</th>
                                        <th className="hidden px-4 py-3 sm:table-cell">
                                            Project
                                        </th>
                                        <th className="hidden px-4 py-3 text-right md:table-cell">
                                            BOQ
                                        </th>
                                        <th className="px-4 py-3 text-right">
                                            Qty
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/70">
                                    {items.map((item, position) => (
                                        <tr
                                            key={item.id}
                                            className="transition-colors hover:bg-muted/30"
                                        >
                                            <td className="px-4 py-3 font-mono text-xs text-muted-foreground tabular-nums">
                                                {String(position + 1).padStart(
                                                    2,
                                                    '0',
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="font-medium text-foreground">
                                                        {item.name}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground sm:hidden">
                                                        {item.project?.name ??
                                                            '—'}
                                                        {item.boq_number
                                                            ? ` · BOQ ${item.boq_number}`
                                                            : ''}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">
                                                {item.project?.name ?? '—'}
                                            </td>
                                            <td className="hidden px-4 py-3 text-right font-mono text-xs text-muted-foreground md:table-cell">
                                                {item.boq_number || '—'}
                                            </td>
                                            <td className="px-4 py-3 text-right font-medium tabular-nums">
                                                {item.quantity}
                                            </td>
                                        </tr>
                                    ))}

                                    {items.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={5}
                                                className="px-4 py-10 text-center text-muted-foreground"
                                            >
                                                No items on this request.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                                {items.length > 0 && (
                                    <tfoot className="border-t border-border/70 bg-muted/20 text-xs font-medium">
                                        <tr>
                                            <td
                                                colSpan={4}
                                                className="hidden px-4 py-2.5 text-muted-foreground md:table-cell"
                                            >
                                                Total across {items.length}{' '}
                                                {items.length === 1
                                                    ? 'line item'
                                                    : 'line items'}
                                            </td>
                                            <td
                                                colSpan={2}
                                                className="px-4 py-2.5 text-muted-foreground md:hidden"
                                            >
                                                Total ({items.length}{' '}
                                                {items.length === 1
                                                    ? 'item'
                                                    : 'items'}
                                                )
                                            </td>
                                            <td className="px-4 py-2.5 text-right text-sm font-semibold tabular-nums">
                                                {totalUnits}
                                            </td>
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        <Card className="gap-0 overflow-hidden border-border/70 bg-card/40 py-0 shadow-none">
                            <CardHeader className="border-b border-border/70 px-4 py-3">
                                <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                                    <ClipboardList className="size-4 text-muted-foreground" />
                                    Summary
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="divide-y divide-border/70 p-0">
                                <DetailRow
                                    icon={<UserIcon className="size-3.5" />}
                                    label="Requested by"
                                    value={
                                        <span className="inline-flex items-center gap-2">
                                            <Avatar className="size-5">
                                                <AvatarFallback className="text-[10px] font-medium">
                                                    {getInitials(requesterName)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <span>{requesterName}</span>
                                        </span>
                                    }
                                />
                                <DetailRow
                                    icon={<Building2 className="size-3.5" />}
                                    label="Project"
                                    value={
                                        projectNames.length > 0
                                            ? projectNames.join(', ')
                                            : '—'
                                    }
                                />
                                <DetailRow
                                    icon={<Calendar className="size-3.5" />}
                                    label="Submitted"
                                    value={
                                        <span className="tabular-nums">
                                            {formatRequestDate(
                                                req.created_at,
                                                true,
                                            )}
                                        </span>
                                    }
                                />
                                <DetailRow
                                    icon={<Layers className="size-3.5" />}
                                    label="Line items"
                                    value={
                                        <span className="tabular-nums">
                                            {items.length}
                                        </span>
                                    }
                                />
                                <DetailRow
                                    icon={<Package className="size-3.5" />}
                                    label="Total units"
                                    value={
                                        <span className="tabular-nums">
                                            {totalUnits}
                                        </span>
                                    }
                                />
                                {req.reviewed_at && (
                                    <DetailRow
                                        icon={<Check className="size-3.5" />}
                                        label="Reviewed"
                                        value={
                                            <span className="tabular-nums">
                                                {formatRequestDate(
                                                    req.reviewed_at,
                                                    true,
                                                )}
                                            </span>
                                        }
                                    />
                                )}
                            </CardContent>
                        </Card>

                        <Card className="gap-0 overflow-hidden border-border/70 bg-card/40 py-0 shadow-none">
                            <CardHeader className="border-b border-border/70 px-4 py-3">
                                <CardTitle className="text-sm font-semibold">
                                    Notes
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="px-4 py-3.5">
                                {req.notes ? (
                                    <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                                        {req.notes}
                                    </p>
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        No notes were provided with this
                                        request.
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}

Show.layout = (props: ShowProps & { auth?: Auth }) => {
    const isPm = props.auth?.user?.role?.slug === 'project-manager';

    return {
        breadcrumbs: [
            isPm
                ? { title: 'PM Approvals', href: pmApprovalsIndex() }
                : { title: 'Material Requests', href: index() },
            {
                title: `Request #${props.request.id}`,
                href: show(props.request.id),
            },
        ],
    };
};

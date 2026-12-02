import type { MaterialRequest, RequestItem } from '@/types';

export type RequestStatusFilter =
    | 'all'
    | 'pending'
    | 'pm_approved'
    | 'pm_rejected';

export function statusLabel(status: string): string {
    switch (status) {
        case 'pending':
            return 'Pending approval';
        case 'pm_approved':
            return 'PM approved';
        case 'pm_rejected':
            return 'PM rejected';
        default:
            return status
                .split('_')
                .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
                .join(' ');
    }
}

export function formatRequestDate(
    value: string | null | undefined,
    withTime = false,
): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    if (withTime) {
        return date.toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    }

    return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

export function getProjectNames(items: RequestItem[] | undefined): string[] {
    if (!items || items.length === 0) {
        return [];
    }

    const seen = new Set<string>();
    const names: string[] = [];

    for (const item of items) {
        const name = item.project?.name?.trim();
        if (name && !seen.has(name)) {
            seen.add(name);
            names.push(name);
        }
    }

    return names;
}

export function getTotalQuantity(items: RequestItem[] | undefined): number {
    if (!items || items.length === 0) {
        return 0;
    }

    return items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
}

export function getItemsPreview(items: RequestItem[] | undefined): string {
    if (!items || items.length === 0) {
        return 'No items';
    }

    const firstTwo = items
        .slice(0, 2)
        .map((item) => item.name)
        .filter(Boolean);

    if (firstTwo.length === 0) {
        return `${items.length} ${items.length === 1 ? 'item' : 'items'}`;
    }

    const remaining = items.length - firstTwo.length;
    return remaining > 0
        ? `${firstTwo.join(', ')} +${remaining} more`
        : firstTwo.join(', ');
}

export function countByStatus(requests: MaterialRequest[]): {
    all: number;
    pending: number;
    pm_approved: number;
    pm_rejected: number;
} {
    let pending = 0;
    let pm_approved = 0;
    let pm_rejected = 0;

    for (const request of requests) {
        if (request.status === 'pending') {
            pending += 1;
        } else if (request.status === 'pm_approved') {
            pm_approved += 1;
        } else if (request.status === 'pm_rejected') {
            pm_rejected += 1;
        }
    }

    return {
        all: requests.length,
        pending,
        pm_approved,
        pm_rejected,
    };
}

export function filterRequests(
    requests: MaterialRequest[],
    search: string,
    status: RequestStatusFilter,
): MaterialRequest[] {
    const query = search.trim().toLowerCase();

    return requests.filter((request) => {
        if (status !== 'all' && request.status !== status) {
            return false;
        }

        if (!query) {
            return true;
        }

        const idText = `#${request.id}`;
        const userName = request.user?.name?.toLowerCase() ?? '';
        const notes = request.notes?.toLowerCase() ?? '';
        const projectMatch = getProjectNames(request.items).some((name) =>
            name.toLowerCase().includes(query),
        );
        const itemMatch = (request.items ?? []).some(
            (item) =>
                item.name.toLowerCase().includes(query) ||
                (item.boq_number ?? '').toLowerCase().includes(query),
        );

        return (
            idText.includes(query) ||
            String(request.id).includes(query) ||
            userName.includes(query) ||
            notes.includes(query) ||
            projectMatch ||
            itemMatch
        );
    });
}

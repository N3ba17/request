import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { RequestStatusFilter } from '@/lib/material-requests';

type StatusCounts = {
    all: number;
    pending: number;
    pm_approved: number;
    pm_rejected: number;
};

type Props = {
    search: string;
    onSearchChange: (value: string) => void;
    status: RequestStatusFilter;
    onStatusChange: (value: RequestStatusFilter) => void;
    counts: StatusCounts;
    searchPlaceholder?: string;
};

const STATUS_OPTIONS: Array<{
    value: RequestStatusFilter;
    label: string;
}> = [
    { value: 'all', label: 'All' },
    { value: 'pending', label: 'Pending' },
    { value: 'pm_approved', label: 'Approved' },
    { value: 'pm_rejected', label: 'Rejected' },
];

export function MaterialRequestFilterBar({
    search,
    onSearchChange,
    status,
    onStatusChange,
    counts,
    searchPlaceholder = 'Search by #ID, project, item, or notes…',
}: Props) {
    return (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-sm">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder={searchPlaceholder}
                    aria-label={searchPlaceholder}
                    className="h-9 bg-background pr-9 pl-9"
                />
                {search && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => onSearchChange('')}
                        aria-label="Clear search"
                        className="absolute top-1/2 right-1 size-7 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                        <X />
                    </Button>
                )}
            </div>

            <ToggleGroup
                type="single"
                variant="outline"
                size="sm"
                value={status}
                onValueChange={(value) => {
                    if (value) {
                        onStatusChange(value as RequestStatusFilter);
                    }
                }}
                aria-label="Filter requests by status"
                className="w-fit"
            >
                {STATUS_OPTIONS.map((option) => (
                    <ToggleGroupItem
                        key={option.value}
                        value={option.value}
                        className="gap-1.5 px-3 text-xs"
                    >
                        <span>{option.label}</span>
                        <span className="text-[11px] text-muted-foreground tabular-nums">
                            {counts[option.value]}
                        </span>
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
        </div>
    );
}

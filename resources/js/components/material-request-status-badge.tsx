import { Check, Clock, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { statusLabel } from '@/lib/material-requests';
import { cn } from '@/lib/utils';

type Props = {
    status: string;
    compact?: boolean;
    className?: string;
};

export function MaterialRequestStatusBadge({
    status,
    compact = false,
    className,
}: Props) {
    if (status === 'pm_approved') {
        return (
            <Badge
                variant="secondary"
                className={cn(
                    'rounded-full border-transparent bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
                    className,
                )}
            >
                <Check />
                {compact ? 'Approved' : statusLabel(status)}
            </Badge>
        );
    }

    if (status === 'pm_rejected') {
        return (
            <Badge
                variant="secondary"
                className={cn(
                    'rounded-full border-transparent bg-destructive/12 text-destructive dark:bg-destructive/15 dark:text-destructive',
                    className,
                )}
            >
                <X />
                {compact ? 'Rejected' : statusLabel(status)}
            </Badge>
        );
    }

    return (
        <Badge
            variant="outline"
            className={cn(
                'rounded-full border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-400',
                className,
            )}
        >
            <Clock />
            {compact ? 'Pending' : statusLabel(status)}
        </Badge>
    );
}

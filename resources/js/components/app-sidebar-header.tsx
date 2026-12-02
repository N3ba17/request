import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useAppearance } from '@/hooks/use-appearance';
import type { BreadcrumbItem } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItem[];
}) {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const [mounted, setMounted] = useState(false);
    const [currentDate, setCurrentDate] = useState('');

    useEffect(() => {
        setMounted(true);
        setCurrentDate(
            new Date().toLocaleDateString(undefined, {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
            }),
        );
    }, []);

    const dark = resolvedAppearance === 'dark';

    return (
        <header className="sticky top-0 z-10 flex h-12 shrink-0 items-center gap-3 border-b border-sidebar-border/70 bg-background/80 px-4 backdrop-blur md:px-6">
            <SidebarTrigger className="size-8 shrink-0 rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground" />
            <div className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden">
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-3">
                {currentDate ? (
                    <span className="hidden text-xs font-medium text-muted-foreground sm:block">
                        {currentDate}
                    </span>
                ) : null}
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant="outline"
                            size="icon"
                            className="size-9 shrink-0 rounded-full border-border text-muted-foreground transition hover:text-foreground"
                            onClick={() =>
                                updateAppearance(dark ? 'light' : 'dark')
                            }
                            aria-label={
                                dark
                                    ? 'Switch to light mode'
                                    : 'Switch to dark mode'
                            }
                        >
                            {mounted ? (
                                dark ? (
                                    <Moon className="size-4" />
                                ) : (
                                    <Sun className="size-4" />
                                )
                            ) : (
                                <Sun className="size-4" />
                            )}
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{dark ? 'Dark mode' : 'Light mode'}</p>
                    </TooltipContent>
                </Tooltip>
            </div>
        </header>
    );
}

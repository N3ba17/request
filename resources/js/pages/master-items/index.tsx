import { Form, Head, Link } from '@inertiajs/react';
import { Database, Layers, Pencil, Plus, Search, Scale } from 'lucide-react';
import ConfirmDeleteDialog from '@/components/confirm-delete-dialog';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { create, destroy, edit, index } from '@/routes/master-items';
import type {
    MasterItem,
    MasterItemCategoryOption,
    MasterItemSummary,
} from '@/types';

type PaginatedMasterItems = {
    data: MasterItem[];
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
};

type Filters = {
    search?: string | null;
    category?: string | null;
    status?: string | null;
};

type Props = {
    masterItems: PaginatedMasterItems;
    summary: MasterItemSummary;
    categories: MasterItemCategoryOption[];
    filters: Filters;
};

function stripHtml(value: string): string {
    return value.replace(/<[^>]*>/g, '');
}

function statusVariant(
    isActive: boolean,
): 'default' | 'secondary' | 'destructive' | 'outline' {
    return isActive ? 'default' : 'outline';
}

export default function MasterItemsIndex({
    masterItems,
    summary,
    categories,
    filters,
}: Props) {
    const stats = [
        {
            label: 'Catalog items',
            value: summary.total,
            detail: `${summary.active} active`,
            icon: Database,
        },
        {
            label: 'Material',
            value: summary.material,
            detail: 'SKUs and consumables',
            icon: Layers,
        },
        {
            label: 'Services & machinery',
            value: summary.service + summary.machine,
            detail: `${summary.service} services · ${summary.machine} machinery`,
            icon: Layers,
        },
        {
            label: 'Multi-UOM items',
            value: summary.multi_uom,
            detail: 'More than one unit configured',
            icon: Scale,
        },
    ];

    return (
        <>
            <Head title="Master Data" />

            <div className="flex flex-1 flex-col gap-6 p-4">
                <Heading
                    title="Master Data"
                    description="Central catalog of materials, services and machinery with their units of measurement."
                />

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat) => (
                        <div
                            key={stat.label}
                            className="rounded-xl border border-sidebar-border/70 bg-card/40 p-4 dark:border-sidebar-border"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-muted-foreground">
                                    {stat.label}
                                </span>
                                <stat.icon className="size-4 text-muted-foreground" />
                            </div>

                            <div className="mt-2 text-2xl font-bold tabular-nums">
                                {stat.value}
                            </div>

                            <div className="mt-1 text-xs text-muted-foreground">
                                {stat.detail}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Button asChild>
                        <Link href={create()} prefetch>
                            <Plus />
                            Add master item
                        </Link>
                    </Button>
                </div>

                <Form
                    method="get"
                    action={index()}
                    className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-center"
                >
                    {() => (
                        <>
                            <div className="relative">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    name="search"
                                    defaultValue={filters.search ?? ''}
                                    placeholder="Search code, name or UOM"
                                    className="h-10 rounded-md border-border/70 bg-background pl-10"
                                    aria-label="Search master items"
                                />
                            </div>

                            <select
                                name="category"
                                defaultValue={filters.category ?? ''}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
                                onChange={(event) =>
                                    event.currentTarget.form?.requestSubmit()
                                }
                            >
                                <option value="">All categories</option>
                                {categories.map((category) => (
                                    <option
                                        key={category.value}
                                        value={category.value}
                                    >
                                        {category.label}
                                    </option>
                                ))}
                            </select>

                            <select
                                name="status"
                                defaultValue={filters.status ?? ''}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
                                onChange={(event) =>
                                    event.currentTarget.form?.requestSubmit()
                                }
                            >
                                <option value="">All statuses</option>
                                <option value="active">Active only</option>
                                <option value="inactive">Inactive only</option>
                            </select>

                            <Link
                                href={index()}
                                className="flex h-10 items-center justify-center rounded-md px-3 text-sm font-medium text-muted-foreground transition hover:text-foreground"
                            >
                                Clear
                            </Link>
                        </>
                    )}
                </Form>

                <div className="overflow-hidden rounded-xl border border-sidebar-border/70 bg-card/40 dark:border-sidebar-border">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Item
                                    </th>
                                    <th className="hidden px-4 py-3 font-medium md:table-cell">
                                        Category
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Units of measurement
                                    </th>
                                    <th className="hidden px-4 py-3 font-medium lg:table-cell">
                                        Specifications
                                    </th>
                                    <th className="px-4 py-3 text-right font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {masterItems.data.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="transition-colors hover:bg-muted/30"
                                    >
                                        <td className="px-4 py-3">
                                            <div className="flex flex-col">
                                                <span className="font-mono text-xs font-semibold text-muted-foreground">
                                                    {item.code}
                                                </span>
                                                <span className="font-medium">
                                                    {item.name}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="hidden px-4 py-3 md:table-cell">
                                            <div className="flex flex-col gap-1">
                                                <Badge
                                                    variant="secondary"
                                                    className="w-fit rounded-full"
                                                >
                                                    {item.category_label}
                                                </Badge>
                                                <span className="text-xs text-muted-foreground">
                                                    Base: {item.base_uom}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-1">
                                                {(item.uoms ?? []).map(
                                                    (uom) => (
                                                        <Badge
                                                            key={uom.id}
                                                            variant={
                                                                uom.is_default
                                                                    ? 'default'
                                                                    : 'outline'
                                                            }
                                                            className="rounded-full"
                                                        >
                                                            {uom.uom}
                                                        </Badge>
                                                    ),
                                                )}

                                                {(item.uoms ?? []).length ===
                                                    0 && (
                                                    <span className="text-muted-foreground">
                                                        —
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                        <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">
                                            {item.default_specifications &&
                                            Object.keys(
                                                item.default_specifications,
                                            ).length > 0 ? (
                                                <span className="text-xs">
                                                    {
                                                        Object.keys(
                                                            item.default_specifications,
                                                        ).length
                                                    }{' '}
                                                    attributes
                                                </span>
                                            ) : (
                                                <span className="text-xs">
                                                    —
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-1">
                                                <Badge
                                                    variant={statusVariant(
                                                        item.is_active,
                                                    )}
                                                    className="rounded-full"
                                                >
                                                    {item.is_active
                                                        ? 'Active'
                                                        : 'Inactive'}
                                                </Badge>

                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-muted-foreground"
                                                    asChild
                                                >
                                                    <Link
                                                        href={edit(item)}
                                                        prefetch
                                                        aria-label={`Edit ${item.name}`}
                                                    >
                                                        <Pencil />
                                                    </Link>
                                                </Button>

                                                <ConfirmDeleteDialog
                                                    title={item.name}
                                                    description="This permanently deletes the master item and its units of measurement. This action cannot be undone."
                                                    url={destroy.url(item)}
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {masterItems.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No master items found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {masterItems.last_page > 1 && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground">
                            {masterItems.from}–{masterItems.to} of{' '}
                            {masterItems.total} items
                        </p>

                        <div className="flex items-center gap-1">
                            {masterItems.links.map((link, position) => {
                                const label = stripHtml(link.label).trim();

                                if (!link.url) {
                                    return (
                                        <Button
                                            key={position}
                                            variant="outline"
                                            size="sm"
                                            className="rounded-full"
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
                                        className={`flex h-9 min-w-9 items-center justify-center rounded-full px-3 text-sm font-medium transition ${
                                            link.active
                                                ? 'bg-primary text-primary-foreground shadow-sm'
                                                : 'border border-input text-muted-foreground hover:bg-muted hover:text-foreground'
                                        }`}
                                    >
                                        {label}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

MasterItemsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Master Data',
            href: index(),
        },
    ],
};

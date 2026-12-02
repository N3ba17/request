import { Form, Head, Link } from '@inertiajs/react';
import { Pencil, Plus, Search, ShieldCheck } from 'lucide-react';
import ConfirmDeleteDialog from '@/components/confirm-delete-dialog';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { index as rolesIndex } from '@/routes/roles';
import { create as roleCreate } from '@/routes/roles';
import { edit as roleEdit } from '@/routes/roles';
import type { Role } from '@/types';

type PaginatedRoles = {
    data: (Role & { users_count?: number })[];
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
};

type Props = {
    roles: PaginatedRoles;
    filters: Filters;
};

function stripHtml(value: string): string {
    return value.replace(/<[^>]*>/g, '');
}

export default function RolesIndex({ roles, filters }: Props) {
    return (
        <>
            <Head title="Roles" />

            <div className="flex flex-1 flex-col gap-6 p-4">
                <Heading
                    title="Roles"
                    description="Create roles and choose what each user can access."
                />

                <div className="flex flex-wrap items-center gap-2">
                    <Button asChild>
                        <Link href={roleCreate()} prefetch>
                            <Plus />
                            Create role
                        </Link>
                    </Button>
                </div>

                <Form
                    method="get"
                    action={rolesIndex()}
                    className="flex flex-col gap-3 sm:flex-row sm:items-center"
                >
                    {() => (
                        <>
                            <div className="relative flex-1">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    name="search"
                                    defaultValue={filters.search ?? ''}
                                    placeholder="Search by name, slug or description"
                                    className="h-10 rounded-md border-border/70 bg-background pl-10"
                                    aria-label="Search roles"
                                />
                            </div>

                            <Link
                                href={rolesIndex()}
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
                                        Role
                                    </th>
                                    <th className="hidden px-4 py-3 font-medium md:table-cell">
                                        Description
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Users
                                    </th>
                                    <th className="px-4 py-3 text-right font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {roles.data.map((role) => (
                                    <tr
                                        key={role.id}
                                        className="transition-colors hover:bg-muted/30"
                                    >
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                {role.slug === 'admin' && (
                                                    <ShieldCheck className="size-4 text-primary" />
                                                )}
                                                <div className="flex flex-col">
                                                    <span className="font-medium">
                                                        {role.name}
                                                    </span>
                                                    <span className="text-muted-foreground">
                                                        {role.slug}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="hidden max-w-sm px-4 py-3 text-muted-foreground md:table-cell">
                                            {role.description || '—'}
                                        </td>
                                        <td className="px-4 py-3">
                                            {role.users_count ?? 0}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-muted-foreground"
                                                    asChild
                                                >
                                                    <Link
                                                        href={roleEdit(role)}
                                                        prefetch
                                                        aria-label={`Edit ${role.name}`}
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Link>
                                                </Button>

                                                {role.slug !== 'admin' && (
                                                    <ConfirmDeleteDialog
                                                        title={role.name}
                                                        description="This permanently deletes the role. Roles assigned to users cannot be deleted."
                                                        url={`/roles/${role.id}`}
                                                    />
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {roles.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No roles found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {roles.last_page > 1 && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground">
                            {roles.from}–{roles.to} of {roles.total} roles
                        </p>

                        <div className="flex items-center gap-1">
                            {roles.links.map((link, index) => {
                                const label = stripHtml(link.label).trim();

                                if (!link.url) {
                                    return (
                                        <Button
                                            key={index}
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
                                        key={index}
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

RolesIndex.layout = {
    breadcrumbs: [
        {
            title: 'Roles',
            href: rolesIndex(),
        },
    ],
};

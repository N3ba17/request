import { Form, Head, Link } from '@inertiajs/react';
import { Pencil, Plus, Search, Users } from 'lucide-react';
import ConfirmDeleteDialog from '@/components/confirm-delete-dialog';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { create, destroy, edit, index } from '@/routes/departments';
import { index as usersIndex } from '@/routes/users';
import type { Department } from '@/types';

type PaginatedDepartments = {
    data: (Department & { users_count?: number })[];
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
    departments: PaginatedDepartments;
    filters: Filters;
};

function stripHtml(value: string): string {
    return value.replace(/<[^>]*>/g, '');
}

export default function DepartmentsIndex({ departments, filters }: Props) {
    return (
        <>
            <Head title="Departments" />

            <div className="flex flex-1 flex-col gap-6 p-4">
                <Heading
                    title="Departments"
                    description="Manage organizational departments and their members."
                />

                <div className="flex flex-wrap items-center gap-2">
                    <Button asChild>
                        <Link href={create()} prefetch>
                            <Plus />
                            Create department
                        </Link>
                    </Button>

                    <Button variant="outline" asChild>
                        <Link href={usersIndex()} prefetch>
                            <Users />
                            Manage users
                        </Link>
                    </Button>
                </div>

                <Form
                    method="get"
                    action={index()}
                    className="flex flex-col gap-3 sm:flex-row sm:items-center"
                >
                    {() => (
                        <>
                            <div className="relative flex-1">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    name="search"
                                    defaultValue={filters.search ?? ''}
                                    placeholder="Search departments"
                                    className="h-10 rounded-md border-border/70 bg-background pl-10"
                                    aria-label="Search departments"
                                />
                            </div>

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
                                        Department
                                    </th>
                                    <th className="hidden px-4 py-3 font-medium md:table-cell">
                                        Code
                                    </th>
                                    <th className="hidden px-4 py-3 font-medium lg:table-cell">
                                        Description
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Members
                                    </th>
                                    <th className="px-4 py-3 text-right font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {departments.data.map((department) => (
                                    <tr
                                        key={department.id}
                                        className="transition-colors hover:bg-muted/30"
                                    >
                                        <td className="px-4 py-3 font-medium">
                                            {department.name}
                                        </td>
                                        <td className="hidden px-4 py-3 md:table-cell">
                                            {department.code || '—'}
                                        </td>
                                        <td className="hidden max-w-sm px-4 py-3 text-muted-foreground lg:table-cell">
                                            {department.description || '—'}
                                        </td>
                                        <td className="px-4 py-3">
                                            {department.users_count ?? 0}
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
                                                        href={edit(department)}
                                                        prefetch
                                                        aria-label={`Edit ${department.name}`}
                                                    >
                                                        <Pencil />
                                                    </Link>
                                                </Button>

                                                <ConfirmDeleteDialog
                                                    title={department.name}
                                                    description="This permanently deletes the department. Departments with members cannot be deleted."
                                                    url={destroy.url(
                                                        department,
                                                    )}
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {departments.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No departments found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {departments.last_page > 1 && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground">
                            {departments.from}–{departments.to} of{' '}
                            {departments.total} departments
                        </p>

                        <div className="flex items-center gap-1">
                            {departments.links.map((link, index) => {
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

DepartmentsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Departments',
            href: index(),
        },
    ],
};

import { Form, Head, Link, usePage } from '@inertiajs/react';
import {
    Building2,
    Pencil,
    Plus,
    Search,
    ShieldCheck,
    Users,
} from 'lucide-react';
import { useInitials } from '@/hooks/use-initials';
import ConfirmDeleteDialog from '@/components/confirm-delete-dialog';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { index as rolesIndex } from '@/routes/roles';
import { create, destroy, edit, index } from '@/routes/users';
import type { User } from '@/types';

type PaginatedUsers = {
    data: User[];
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

type RoleOption = {
    id: number;
    name: string;
};

type DepartmentOption = {
    id: number;
    name: string;
};

type Filters = {
    search?: string | null;
    role_id?: number | null;
    department_id?: number | null;
};

type Props = {
    users: PaginatedUsers;
    roles: RoleOption[];
    departments: DepartmentOption[];
    filters: Filters;
};

function stripHtml(value: string): string {
    return value.replace(/<[^>]*>/g, '');
}

export default function UsersIndex({
    users,
    roles,
    departments,
    filters,
}: Props) {
    const getInitials = useInitials();
    const { auth } = usePage().props;

    const nativeSelectClass =
        'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30';

    return (
        <>
            <Head title="Users" />

            <div className="flex flex-1 flex-col gap-6 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <Heading
                        title="People"
                        description="Manage users, roles, departments and account access."
                    />

                    <div className="flex flex-wrap items-center gap-2">
                        <Button asChild>
                            <Link href={create()} prefetch>
                                <Plus />
                                Create new user
                            </Link>
                        </Button>

                        <Button variant="outline" asChild>
                            <Link href={rolesIndex()} prefetch>
                                <ShieldCheck />
                                Manage roles
                            </Link>
                        </Button>
                    </div>
                </div>

                <Form
                    method="get"
                    action={index()}
                    className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]"
                >
                    {() => (
                        <>
                            <div className="relative">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    name="search"
                                    defaultValue={filters.search ?? ''}
                                    placeholder="Search by name or email"
                                    className="h-10 rounded-md border-border/70 bg-background pl-10"
                                    aria-label="Search users"
                                />
                            </div>

                            <select
                                name="role_id"
                                defaultValue={
                                    filters.role_id
                                        ? String(filters.role_id)
                                        : ''
                                }
                                className={nativeSelectClass}
                                onChange={(event) =>
                                    event.currentTarget.form?.requestSubmit()
                                }
                            >
                                <option value="">All roles</option>
                                {roles.map((role) => (
                                    <option key={role.id} value={role.id}>
                                        {role.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                name="department_id"
                                defaultValue={
                                    filters.department_id
                                        ? String(filters.department_id)
                                        : ''
                                }
                                className={nativeSelectClass}
                                onChange={(event) =>
                                    event.currentTarget.form?.requestSubmit()
                                }
                            >
                                <option value="">All departments</option>
                                {departments.map((department) => (
                                    <option
                                        key={department.id}
                                        value={department.id}
                                    >
                                        {department.name}
                                    </option>
                                ))}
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

                <div className="overflow-hidden rounded-3xl border border-sidebar-border/70 bg-card/40 dark:border-sidebar-border">
                    <div className="flex flex-col divide-y divide-border/70">
                        {users.data.map((user) => (
                            <div
                                key={user.id}
                                className="grid gap-4 p-5 transition-colors hover:bg-muted/30 md:grid-cols-[auto_1fr_auto]"
                            >
                                <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-muted text-sm font-semibold text-muted-foreground">
                                    {getInitials(user.name)}
                                </div>

                                <div className="min-w-0 space-y-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="truncate text-base font-semibold text-foreground">
                                            {user.name}
                                        </span>

                                        {user.role?.slug === 'admin' ? (
                                            <Badge className="rounded-full">
                                                <ShieldCheck className="mr-1 size-3" />
                                                Admin
                                            </Badge>
                                        ) : user.role ? (
                                            <Badge
                                                variant="secondary"
                                                className="rounded-full"
                                            >
                                                {user.role.name}
                                            </Badge>
                                        ) : (
                                            <Badge
                                                variant="outline"
                                                className="rounded-full"
                                            >
                                                No role
                                            </Badge>
                                        )}

                                        {user.department && (
                                            <Badge
                                                variant="outline"
                                                className="rounded-full"
                                            >
                                                <Building2 className="mr-1 size-3" />
                                                {user.department.name}
                                            </Badge>
                                        )}
                                    </div>

                                    <div className="truncate text-sm text-muted-foreground">
                                        {user.email}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                        <span>
                                            Created{' '}
                                            {new Date(
                                                user.created_at,
                                            ).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1 md:justify-end">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="rounded-full text-muted-foreground"
                                        asChild
                                    >
                                        <Link
                                            href={edit(user)}
                                            prefetch
                                            aria-label={`Edit ${user.name}`}
                                        >
                                            <Pencil />
                                        </Link>
                                    </Button>

                                    {user.id !== auth.user.id && (
                                        <ConfirmDeleteDialog
                                            title={user.name}
                                            description="This permanently deletes the user account. This action cannot be undone."
                                            url={destroy.url(user)}
                                        />
                                    )}
                                </div>
                            </div>
                        ))}

                        {users.data.length === 0 && (
                            <div className="flex flex-col items-center justify-center gap-3 px-5 py-16 text-center">
                                <div className="flex size-14 items-center justify-center rounded-full bg-muted">
                                    <Users className="size-6 text-muted-foreground" />
                                </div>
                                <div>
                                    <p className="font-medium text-foreground">
                                        No users found
                                    </p>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Try adjusting your search, role, or
                                        department filter.
                                    </p>
                                </div>
                                <Button asChild variant="outline">
                                    <Link href={create()}>
                                        <Plus />
                                        Add a user
                                    </Link>
                                </Button>
                            </div>
                        )}
                    </div>
                </div>

                {users.last_page > 1 && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground">
                            {users.from}–{users.to} of {users.total} people
                        </p>

                        <div className="flex items-center gap-1">
                            {users.links.map((link, index) => {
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

UsersIndex.layout = {
    breadcrumbs: [
        {
            title: 'People',
            href: index(),
        },
    ],
};

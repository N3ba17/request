import { Form, Head, Link } from '@inertiajs/react';
import { Pencil, Plus, Search, Users } from 'lucide-react';
import ConfirmDeleteDialog from '@/components/confirm-delete-dialog';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { create, destroy, edit, index } from '@/routes/projects';
import { index as usersIndex } from '@/routes/users';
import type { Project, ProjectStatusOption } from '@/types';

type PaginatedProjects = {
    data: Project[];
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
    status?: string | null;
};

type Props = {
    projects: PaginatedProjects;
    statuses: ProjectStatusOption[];
    filters: Filters;
};

function stripHtml(value: string): string {
    return value.replace(/<[^>]*>/g, '');
}

function statusVariant(
    status: string,
): 'default' | 'secondary' | 'destructive' | 'outline' {
    switch (status) {
        case 'in_progress':
            return 'default';
        case 'completed':
            return 'secondary';
        case 'cancelled':
            return 'destructive';
        default:
            return 'outline';
    }
}

function formatDate(value: string | null): string {
    return value ? new Date(value).toLocaleDateString() : '—';
}

export default function ProjectsIndex({ projects, statuses, filters }: Props) {
    return (
        <>
            <Head title="Projects" />

            <div className="flex flex-1 flex-col gap-6 p-4">
                <Heading
                    title="Projects"
                    description="Site management projects, their project managers and QS."
                />

                <div className="flex flex-wrap items-center gap-2">
                    <Button asChild>
                        <Link href={create()} prefetch>
                            <Plus />
                            Create project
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
                    className="grid gap-3 sm:grid-cols-[2fr_1fr_auto] sm:items-center"
                >
                    {() => (
                        <>
                            <div className="relative">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    name="search"
                                    defaultValue={filters.search ?? ''}
                                    placeholder="Search projects"
                                    className="h-10 rounded-md border-border/70 bg-background pl-10"
                                    aria-label="Search projects"
                                />
                            </div>

                            <select
                                name="status"
                                defaultValue={filters.status ?? ''}
                                onChange={(event) =>
                                    event.currentTarget.form?.requestSubmit()
                                }
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
                            >
                                <option value="">All statuses</option>
                                {statuses.map((status) => (
                                    <option
                                        key={status.value}
                                        value={status.value}
                                    >
                                        {status.label}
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

                <div className="overflow-hidden rounded-xl border border-sidebar-border/70 bg-card/40 dark:border-sidebar-border">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Project
                                    </th>
                                    <th className="hidden px-4 py-3 font-medium lg:table-cell">
                                        Client / Site
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Project manager
                                    </th>
                                    <th className="hidden px-4 py-3 font-medium md:table-cell">
                                        QS
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Status
                                    </th>
                                    <th className="hidden px-4 py-3 font-medium xl:table-cell">
                                        Timeline
                                    </th>
                                    <th className="px-4 py-3 text-right font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {projects.data.map((project) => (
                                    <tr
                                        key={project.id}
                                        className="transition-colors hover:bg-muted/30"
                                    >
                                        <td className="px-4 py-3">
                                            <div className="flex flex-col">
                                                <span className="font-medium">
                                                    {project.name}
                                                </span>
                                                <span className="text-muted-foreground">
                                                    {project.code || '—'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="hidden px-4 py-3 lg:table-cell">
                                            <div className="flex flex-col">
                                                <span>
                                                    {project.client || '—'}
                                                </span>
                                                <span className="text-muted-foreground">
                                                    {project.location || '—'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            {project.project_manager?.name ??
                                                'Unassigned'}
                                        </td>
                                        <td className="hidden px-4 py-3 md:table-cell">
                                            {project.quantity_surveyor?.name ??
                                                'Unassigned'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge
                                                variant={statusVariant(
                                                    project.status,
                                                )}
                                            >
                                                {project.status_label}
                                            </Badge>
                                        </td>
                                        <td className="hidden px-4 py-3 text-muted-foreground xl:table-cell">
                                            {formatDate(project.start_date)}
                                            {' → '}
                                            {formatDate(project.end_date)}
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
                                                        href={edit(project)}
                                                        prefetch
                                                        aria-label={`Edit ${project.name}`}
                                                    >
                                                        <Pencil />
                                                    </Link>
                                                </Button>

                                                <ConfirmDeleteDialog
                                                    title={project.name}
                                                    description="This permanently deletes the project. This action cannot be undone."
                                                    url={destroy.url(project)}
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {projects.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No projects found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {projects.last_page > 1 && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground">
                            {projects.from}–{projects.to} of {projects.total}{' '}
                            projects
                        </p>

                        <div className="flex items-center gap-1">
                            {projects.links.map((link, index) => {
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

ProjectsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Projects',
            href: index(),
        },
    ],
};

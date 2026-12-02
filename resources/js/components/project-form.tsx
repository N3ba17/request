import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import {
    store,
    update,
} from '@/actions/App/Http/Controllers/ProjectController';
import InputError from '@/components/input-error';
import UserSelect from '@/components/user-select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { index } from '@/routes/projects';
import type { Project, ProjectStatusOption, User } from '@/types';

type Props = {
    users: User[];
    statuses: ProjectStatusOption[];
    project?: Project;
};

function toDateInput(value: string | null | undefined): string {
    return value ? value.slice(0, 10) : '';
}

export default function ProjectForm({ users, statuses, project }: Props) {
    const { data, setData, post, put, processing, errors, transform } = useForm(
        {
            name: project?.name ?? '',
            code: project?.code ?? '',
            client: project?.client ?? '',
            location: project?.location ?? '',
            description: project?.description ?? '',
            status: project?.status ?? 'planning',
            start_date: toDateInput(project?.start_date),
            end_date: toDateInput(project?.end_date),
            budget: project?.budget ?? '',
            project_manager_id: project?.project_manager_id
                ? String(project.project_manager_id)
                : 'none',
            qs_id: project?.qs_id ? String(project.qs_id) : 'none',
        },
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();

        transform((data) => ({
            ...data,
            project_manager_id:
                data.project_manager_id === 'none'
                    ? null
                    : Number(data.project_manager_id),
            qs_id: data.qs_id === 'none' ? null : Number(data.qs_id),
            budget: data.budget === '' ? null : data.budget,
        }));

        if (project) {
            put(update.url(project));
        } else {
            post(store.url());
        }
    };

    return (
        <form onSubmit={submit} className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="name">Project name</Label>

                    <Input
                        id="name"
                        value={data.name}
                        onChange={(event) =>
                            setData('name', event.target.value)
                        }
                        required
                        placeholder="Project name"
                    />

                    <InputError message={errors.name} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="code">Project code</Label>

                    <Input
                        id="code"
                        value={data.code}
                        onChange={(event) =>
                            setData('code', event.target.value)
                        }
                        placeholder="e.g. PRJ-001"
                    />

                    <InputError message={errors.code} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="client">Client</Label>

                    <Input
                        id="client"
                        value={data.client}
                        onChange={(event) =>
                            setData('client', event.target.value)
                        }
                        placeholder="Client name"
                    />

                    <InputError message={errors.client} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="location">Site location</Label>

                    <Input
                        id="location"
                        value={data.location}
                        onChange={(event) =>
                            setData('location', event.target.value)
                        }
                        placeholder="Site address"
                    />

                    <InputError message={errors.location} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="status">Status</Label>

                    <Select
                        value={data.status}
                        onValueChange={(value) => setData('status', value)}
                    >
                        <SelectTrigger id="status" className="w-full">
                            <SelectValue placeholder="Select a status" />
                        </SelectTrigger>
                        <SelectContent>
                            {statuses.map((status) => (
                                <SelectItem
                                    key={status.value}
                                    value={status.value}
                                >
                                    {status.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <InputError message={errors.status} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="budget">Budget</Label>

                    <Input
                        id="budget"
                        type="number"
                        min="0"
                        step="0.01"
                        value={data.budget}
                        onChange={(event) =>
                            setData('budget', event.target.value)
                        }
                        placeholder="0.00"
                    />

                    <InputError message={errors.budget} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="start_date">Start date</Label>

                    <Input
                        id="start_date"
                        type="date"
                        value={data.start_date}
                        onChange={(event) =>
                            setData('start_date', event.target.value)
                        }
                    />

                    <InputError message={errors.start_date} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="end_date">End date</Label>

                    <Input
                        id="end_date"
                        type="date"
                        value={data.end_date}
                        onChange={(event) =>
                            setData('end_date', event.target.value)
                        }
                    />

                    <InputError message={errors.end_date} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="project_manager">Project manager</Label>

                    <UserSelect
                        id="project_manager"
                        value={data.project_manager_id}
                        users={users}
                        onChange={(value) =>
                            setData('project_manager_id', value)
                        }
                    />

                    <InputError message={errors.project_manager_id} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="qs">QS</Label>

                    <UserSelect
                        id="qs"
                        value={data.qs_id}
                        users={users}
                        onChange={(value) => setData('qs_id', value)}
                    />

                    <InputError message={errors.qs_id} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>

                <textarea
                    id="description"
                    value={data.description}
                    onChange={(event) =>
                        setData('description', event.target.value)
                    }
                    rows={4}
                    placeholder="Project scope and notes"
                    className="flex min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30"
                />

                <InputError message={errors.description} />
            </div>

            <div className="flex items-center gap-2">
                <Button type="submit" disabled={processing}>
                    {project ? 'Save changes' : 'Create project'}
                </Button>

                <Button variant="ghost" asChild>
                    <Link href={index()}>Cancel</Link>
                </Button>
            </div>
        </form>
    );
}

import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { store, update } from '@/actions/App/Http/Controllers/RoleController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index } from '@/routes/roles';
import type { Role } from '@/types';

type Props = {
    role?: Role;
};

export default function RoleForm({ role }: Props) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: role?.name ?? '',
        description: role?.description ?? '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (role) {
            put(update.url(role));
        } else {
            post(store.url());
        }
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>

                <Input
                    id="name"
                    value={data.name}
                    onChange={(event) => setData('name', event.target.value)}
                    required
                    placeholder="Role name"
                />

                <InputError message={errors.name} />
            </div>

            {role && (
                <div className="grid gap-2">
                    <Label>Slug</Label>
                    <p className="rounded-md border bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
                        {role.slug}
                    </p>
                </div>
            )}

            <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>

                <textarea
                    id="description"
                    value={data.description}
                    onChange={(event) =>
                        setData('description', event.target.value)
                    }
                    rows={4}
                    placeholder="What can users with this role do?"
                    className="flex min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30"
                />

                <InputError message={errors.description} />
            </div>

            <div className="flex items-center gap-2">
                <Button type="submit" disabled={processing}>
                    {role ? 'Save changes' : 'Create role'}
                </Button>

                <Button variant="ghost" asChild>
                    <Link href={index()}>Cancel</Link>
                </Button>
            </div>
        </form>
    );
}

import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { store, update } from '@/actions/App/Http/Controllers/DepartmentController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index } from '@/routes/departments';
import type { Department } from '@/types';

type Props = {
    department?: Department;
};

export default function DepartmentForm({ department }: Props) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: department?.name ?? '',
        code: department?.code ?? '',
        description: department?.description ?? '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (department) {
            put(update.url(department));
        } else {
            post(store.url());
        }
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="name">Name</Label>

                    <Input
                        id="name"
                        value={data.name}
                        onChange={(event) => setData('name', event.target.value)}
                        required
                        placeholder="Department name"
                    />

                    <InputError message={errors.name} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="code">Code</Label>

                    <Input
                        id="code"
                        value={data.code}
                        onChange={(event) => setData('code', event.target.value)}
                        placeholder="e.g. ENG"
                    />

                    <InputError message={errors.code} />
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
                    placeholder="Department purpose and responsibilities"
                    className="flex min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30"
                />

                <InputError message={errors.description} />
            </div>

            <div className="flex items-center gap-2">
                <Button type="submit" disabled={processing}>
                    {department ? 'Save changes' : 'Create department'}
                </Button>

                <Button variant="ghost" asChild>
                    <Link href={index()}>Cancel</Link>
                </Button>
            </div>
        </form>
    );
}

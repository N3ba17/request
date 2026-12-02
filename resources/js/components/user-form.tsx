import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import RoleSelect from '@/components/role-select';
import DepartmentSelect from '@/components/department-select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { store, update } from '@/actions/App/Http/Controllers/UserController';
import { index } from '@/routes/users';
import type { Department, Role, User } from '@/types';

type Props = {
    roles: Role[];
    departments: Department[];
    user?: User;
};

export default function UserForm({ roles, departments, user }: Props) {
    const { data, setData, post, put, processing, errors, transform } = useForm(
        {
            name: user?.name ?? '',
            email: user?.email ?? '',
            password: user ? '' : 'password',
            role_id: user?.role_id ? String(user.role_id) : 'none',
            department_id: user?.department_id
                ? String(user.department_id)
                : 'none',
        },
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();

        transform((data) => ({
            ...data,
            role_id: data.role_id === 'none' ? null : Number(data.role_id),
            department_id:
                data.department_id === 'none'
                    ? null
                    : Number(data.department_id),
        }));

        if (user) {
            put(update.url(user));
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
                    autoComplete="name"
                    placeholder="Full name"
                />

                <InputError message={errors.name} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="email">Email address</Label>

                <Input
                    id="email"
                    type="email"
                    value={data.email}
                    onChange={(event) => setData('email', event.target.value)}
                    required
                    autoComplete="email"
                    placeholder="Email address"
                />

                <InputError message={errors.email} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="role">Role</Label>

                <RoleSelect
                    id="role"
                    value={data.role_id}
                    roles={roles}
                    onChange={(value) => setData('role_id', value)}
                />

                <InputError message={errors.role_id} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="department">Department</Label>

                <DepartmentSelect
                    id="department"
                    value={data.department_id}
                    departments={departments}
                    onChange={(value) => setData('department_id', value)}
                />

                <InputError message={errors.department_id} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="password">
                    {user ? 'New password' : 'Password'}
                </Label>

                <PasswordInput
                    id="password"
                    value={data.password}
                    onChange={(event) =>
                        setData('password', event.target.value)
                    }
                    autoComplete="new-password"
                    placeholder={
                        user ? 'Leave blank to keep the current password' : ''
                    }
                />

                <p className="text-sm text-muted-foreground">
                    {user
                        ? 'Leave blank to keep the current password.'
                        : 'Defaults to "password" when left blank.'}
                </p>

                <InputError message={errors.password} />
            </div>

            <div className="flex items-center gap-2">
                <Button type="submit" disabled={processing}>
                    {user ? 'Save changes' : 'Create user'}
                </Button>

                <Button variant="ghost" asChild>
                    <Link href={index()}>Cancel</Link>
                </Button>
            </div>
        </form>
    );
}

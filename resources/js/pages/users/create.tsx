import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import UserForm from '@/components/user-form';
import { create, index } from '@/routes/users';
import type { Department, Role } from '@/types';

type Props = {
    roles: Role[];
    departments: Department[];
};

export default function UsersCreate({ roles, departments }: Props) {
    return (
        <>
            <Head title="Create user" />

            <div className="flex max-w-2xl flex-1 flex-col gap-6 p-4">
                <Heading
                    title="Create user"
                    description="Add a new user account and assign a role."
                />

                <UserForm roles={roles} departments={departments} />
            </div>
        </>
    );
}

UsersCreate.layout = {
    breadcrumbs: [
        {
            title: 'Users',
            href: index(),
        },
        {
            title: 'Create user',
            href: create(),
        },
    ],
};

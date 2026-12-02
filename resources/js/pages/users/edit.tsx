import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import UserForm from '@/components/user-form';
import { edit, index } from '@/routes/users';
import type { Department, Role, User } from '@/types';

type Props = {
    user: User;
    roles: Role[];
    departments: Department[];
};

export default function UsersEdit({ user, roles, departments }: Props) {
    return (
        <>
            <Head title={`Edit ${user.name}`} />

            <div className="flex max-w-2xl flex-1 flex-col gap-6 p-4">
                <Heading
                    title="Edit user"
                    description="Update the user's details and role."
                />

                <UserForm
                    user={user}
                    roles={roles}
                    departments={departments}
                />
            </div>
        </>
    );
}

UsersEdit.layout = (props: Props) => ({
    breadcrumbs: [
        {
            title: 'Users',
            href: index(),
        },
        {
            title: 'Edit user',
            href: edit(props.user),
        },
    ],
});

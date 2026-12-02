import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import RoleForm from '@/components/role-form';
import { edit, index } from '@/routes/roles';
import type { Role } from '@/types';

type Props = {
    role: Role;
};

export default function RolesEdit({ role }: Props) {
    return (
        <>
            <Head title={`Edit ${role.name}`} />

            <div className="flex max-w-2xl flex-1 flex-col gap-6 p-4">
                <Heading
                    title="Edit role"
                    description="Update the role name and description."
                />

                <RoleForm role={role} />
            </div>
        </>
    );
}

RolesEdit.layout = (props: Props) => ({
    breadcrumbs: [
        {
            title: 'Roles',
            href: index(),
        },
        {
            title: 'Edit role',
            href: edit(props.role),
        },
    ],
});

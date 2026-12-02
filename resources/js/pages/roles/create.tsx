import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import RoleForm from '@/components/role-form';
import { create, index } from '@/routes/roles';

export default function RolesCreate() {
    return (
        <>
            <Head title="Create role" />

            <div className="flex max-w-2xl flex-1 flex-col gap-6 p-4">
                <Heading
                    title="Create role"
                    description="Define a role that can be assigned to users."
                />

                <RoleForm />
            </div>
        </>
    );
}

RolesCreate.layout = {
    breadcrumbs: [
        {
            title: 'Roles',
            href: index(),
        },
        {
            title: 'Create role',
            href: create(),
        },
    ],
};

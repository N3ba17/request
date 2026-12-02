import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import DepartmentForm from '@/components/department-form';
import { create, index } from '@/routes/departments';

export default function DepartmentsCreate() {
    return (
        <>
            <Head title="Create department" />

            <div className="flex max-w-2xl flex-1 flex-col gap-6 p-4">
                <Heading
                    title="Create department"
                    description="Define a department that can be assigned to users."
                />

                <DepartmentForm />
            </div>
        </>
    );
}

DepartmentsCreate.layout = {
    breadcrumbs: [
        {
            title: 'Departments',
            href: index(),
        },
        {
            title: 'Create department',
            href: create(),
        },
    ],
};

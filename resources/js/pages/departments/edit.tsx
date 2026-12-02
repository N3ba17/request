import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import DepartmentForm from '@/components/department-form';
import { edit, index } from '@/routes/departments';
import type { Department } from '@/types';

type Props = {
    department: Department;
};

export default function DepartmentsEdit({ department }: Props) {
    return (
        <>
            <Head title={`Edit ${department.name}`} />

            <div className="flex max-w-2xl flex-1 flex-col gap-6 p-4">
                <Heading
                    title="Edit department"
                    description="Update the department name, code and description."
                />

                <DepartmentForm department={department} />
            </div>
        </>
    );
}

DepartmentsEdit.layout = (props: Props) => ({
    breadcrumbs: [
        {
            title: 'Departments',
            href: index(),
        },
        {
            title: 'Edit department',
            href: edit(props.department),
        },
    ],
});

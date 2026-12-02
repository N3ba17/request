import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import ProjectForm from '@/components/project-form';
import { create, index } from '@/routes/projects';
import type { ProjectStatusOption, User } from '@/types';

type Props = {
    users: User[];
    statuses: ProjectStatusOption[];
};

export default function ProjectsCreate({ users, statuses }: Props) {
    return (
        <>
            <Head title="Create project" />

            <div className="flex max-w-4xl flex-1 flex-col gap-6 p-4">
                <Heading
                    title="Create project"
                    description="Set up a site project and assign its project manager and QS."
                />

                <ProjectForm users={users} statuses={statuses} />
            </div>
        </>
    );
}

ProjectsCreate.layout = {
    breadcrumbs: [
        {
            title: 'Projects',
            href: index(),
        },
        {
            title: 'Create project',
            href: create(),
        },
    ],
};

import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import ProjectForm from '@/components/project-form';
import { edit, index } from '@/routes/projects';
import type { Project, ProjectStatusOption, User } from '@/types';

type Props = {
    project: Project;
    users: User[];
    statuses: ProjectStatusOption[];
};

export default function ProjectsEdit({ project, users, statuses }: Props) {
    return (
        <>
            <Head title={`Edit ${project.name}`} />

            <div className="flex max-w-4xl flex-1 flex-col gap-6 p-4">
                <Heading
                    title="Edit project"
                    description="Update the project details, status and assignments."
                />

                <ProjectForm
                    project={project}
                    users={users}
                    statuses={statuses}
                />
            </div>
        </>
    );
}

ProjectsEdit.layout = (props: Props) => ({
    breadcrumbs: [
        {
            title: 'Projects',
            href: index(),
        },
        {
            title: 'Edit project',
            href: edit(props.project),
        },
    ],
});

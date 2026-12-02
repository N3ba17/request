import type { User } from './auth';

export type Project = {
    id: number;
    name: string;
    code: string | null;
    client: string | null;
    location: string | null;
    description: string | null;
    status: string;
    status_label: string;
    start_date: string | null;
    end_date: string | null;
    budget: string | null;
    project_manager_id: number | null;
    qs_id: number | null;
    project_manager?: User | null;
    quantity_surveyor?: User | null;
    created_at: string;
    updated_at: string;
};

export type ProjectStatusOption = {
    value: string;
    label: string;
};

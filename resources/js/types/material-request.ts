export type MaterialRequestProject = {
    id: number;
    name: string;
};

export type RequestItem = {
    id: number;
    material_request_id?: number;
    project_id?: number;
    name: string;
    quantity: number;
    original_quantity?: number;
    boq_number?: string | null;
    project?: MaterialRequestProject | null;
};

export type MaterialRequest = {
    id: number;
    user_id?: number;
    status: string;
    notes?: string | null;
    created_at?: string | null;
    updated_at?: string | null;
    reviewed_at?: string | null;
    user?: {
        id?: number;
        name: string;
    } | null;
    items?: RequestItem[];
};

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type Paginated<T> = {
    data: T[];
    links?: PaginationLink[];
    current_page?: number;
    last_page?: number;
    from?: number | null;
    to?: number | null;
    total?: number;
};

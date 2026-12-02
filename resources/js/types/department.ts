export type Department = {
    id: number;
    name: string;
    code: string | null;
    description: string | null;
    users_count?: number;
    created_at: string;
    updated_at: string;
};

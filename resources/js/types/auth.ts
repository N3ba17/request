import type { Department } from './department';

export type Role = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    users_count?: number;
    created_at: string;
    updated_at: string;
};

export type User = {
    id: number;
    role_id: number | null;
    department_id?: number | null;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    role?: Role | null;
    department?: Department | null;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};

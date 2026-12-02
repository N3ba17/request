<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    /**
     * Seed the application roles.
     */
    public function run(): void
    {
        $roles = [
            [
                'name' => 'Admin',
                'slug' => Role::ADMIN_SLUG,
                'description' => 'Full access to users, roles and projects.',
            ],
            [
                'name' => 'Project Manager',
                'slug' => Role::PROJECT_MANAGER_SLUG,
                'description' => 'Runs site projects and manages their delivery.',
            ],
            [
                'name' => 'Quantity Surveyor',
                'slug' => Role::QUANTITY_SURVEYOR_SLUG,
                'description' => 'Manages project costs and quantities.',
            ],
        ];

        foreach ($roles as $role) {
            Role::updateOrCreate(['slug' => $role['slug']], $role);
        }
    }
}

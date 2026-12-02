<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    /**
     * Seed the administrator role and an administrator account.
     */
    public function run(): void
    {
        $adminRole = Role::firstOrCreate(
            ['slug' => Role::ADMIN_SLUG],
            [
                'name' => 'Admin',
                'description' => 'Full access to users and roles.',
            ],
        );

        $admin = User::updateOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin',
                'password' => 'password',
                'role_id' => $adminRole->id,
            ],
        );

        $admin->markEmailAsVerified();
    }
}

<?php

use App\Models\Role;
use Database\Seeders\RoleSeeder;

test('the role seeder creates the application roles', function () {
    $this->seed(RoleSeeder::class);

    expect(Role::where('slug', Role::ADMIN_SLUG)->exists())->toBeTrue()
        ->and(Role::where('slug', Role::PROJECT_MANAGER_SLUG)->exists())->toBeTrue()
        ->and(Role::where('slug', Role::QUANTITY_SURVEYOR_SLUG)->exists())->toBeTrue();
});

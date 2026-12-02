<?php

use App\Models\Role;
use App\Models\User;
use Database\Seeders\AdminUserSeeder;
use Illuminate\Support\Facades\Hash;

test('the admin user seeder creates an administrator account', function () {
    $this->seed(AdminUserSeeder::class);

    $user = User::firstWhere('email', 'admin@example.com');

    expect($user)->not->toBeNull()
        ->and($user->isAdmin())->toBeTrue()
        ->and($user->hasVerifiedEmail())->toBeTrue()
        ->and(Hash::check('password', $user->password))->toBeTrue();

    $this->assertDatabaseHas('roles', [
        'slug' => Role::ADMIN_SLUG,
        'name' => 'Admin',
    ]);
});

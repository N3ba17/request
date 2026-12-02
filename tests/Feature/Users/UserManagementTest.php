<?php

use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

test('guests are redirected to the login page', function () {
    $this->get(route('users.index'))->assertRedirect(route('login'));
});

test('users without the administrator role are forbidden', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('users.index'))
        ->assertForbidden();
});

test('administrators can view the users page', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->get(route('users.index'))
        ->assertOk();
});

test('administrators can create a user with the default password', function () {
    $admin = User::factory()->admin()->create();
    $role = Role::factory()->create();

    $response = $this->actingAs($admin)->post(route('users.store'), [
        'name' => 'New User',
        'email' => 'new-user@example.com',
        'password' => '',
        'role_id' => $role->id,
    ]);

    $response->assertRedirect(route('users.index'));

    $user = User::firstWhere('email', 'new-user@example.com');

    expect($user)->not->toBeNull()
        ->and($user->role_id)->toBe($role->id)
        ->and($user->hasVerifiedEmail())->toBeTrue()
        ->and(Hash::check('password', $user->password))->toBeTrue();
});

test('administrators can create a user with a provided password', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->post(route('users.store'), [
        'name' => 'New User',
        'email' => 'new-user@example.com',
        'password' => 'secret-password',
    ])->assertRedirect(route('users.index'));

    $user = User::firstWhere('email', 'new-user@example.com');

    expect($user)->not->toBeNull()
        ->and(Hash::check('secret-password', $user->password))->toBeTrue();
});

test('creating a user rejects invalid input', function () {
    $admin = User::factory()->admin()->create();
    User::factory()->create(['email' => 'taken@example.com']);

    $response = $this->actingAs($admin)->post(route('users.store'), [
        'name' => 'New User',
        'email' => 'taken@example.com',
        'password' => 'short',
        'role_id' => 99999,
    ]);

    $response->assertSessionHasErrors(['email', 'password', 'role_id']);
});

test('administrators can update a user and assign a role', function () {
    $admin = User::factory()->admin()->create();
    $user = User::factory()->create(['password' => 'old-password']);
    $role = Role::factory()->create();

    $response = $this->actingAs($admin)->patch(route('users.update', $user), [
        'name' => 'Updated Name',
        'email' => 'updated@example.com',
        'password' => '',
        'role_id' => $role->id,
    ]);

    $response->assertRedirect(route('users.index'));

    $user->refresh();

    expect($user->name)->toBe('Updated Name')
        ->and($user->email)->toBe('updated@example.com')
        ->and($user->role_id)->toBe($role->id)
        ->and(Hash::check('old-password', $user->password))->toBeTrue();
});

test('administrators can change a user password', function () {
    $admin = User::factory()->admin()->create();
    $user = User::factory()->create(['password' => 'old-password']);

    $this->actingAs($admin)->patch(route('users.update', $user), [
        'name' => $user->name,
        'email' => $user->email,
        'password' => 'new-password',
    ])->assertRedirect(route('users.index'));

    expect(Hash::check('new-password', $user->fresh()->password))->toBeTrue();
});

test('administrators cannot remove their own administrator role', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->patch(route('users.update', $admin), [
        'name' => $admin->name,
        'email' => $admin->email,
        'role_id' => null,
    ]);

    $response->assertSessionHasErrors('role_id');

    expect($admin->fresh()->isAdmin())->toBeTrue();
});

test('administrators can delete another user', function () {
    $admin = User::factory()->admin()->create();
    $user = User::factory()->create();

    $this->actingAs($admin)
        ->delete(route('users.destroy', $user))
        ->assertRedirect(route('users.index'));

    $this->assertModelMissing($user);
});

test('administrators cannot delete their own account', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->from(route('users.index'))
        ->delete(route('users.destroy', $admin))
        ->assertRedirect(route('users.index'));

    $this->assertModelExists($admin);
});

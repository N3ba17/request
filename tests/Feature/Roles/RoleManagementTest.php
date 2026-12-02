<?php

use App\Models\Role;
use App\Models\User;

test('guests are redirected to the login page', function () {
    $this->get(route('roles.index'))->assertRedirect(route('login'));
});

test('users without the administrator role are forbidden', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('roles.index'))
        ->assertForbidden();
});

test('administrators can view the roles page', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->get(route('roles.index'))
        ->assertOk();
});

test('administrators can create a role', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->post(route('roles.store'), [
        'name' => 'Content Manager',
        'description' => 'Manages content.',
    ]);

    $response->assertRedirect(route('roles.index'));

    $this->assertDatabaseHas('roles', [
        'name' => 'Content Manager',
        'slug' => 'content-manager',
        'description' => 'Manages content.',
    ]);
});

test('role slugs are unique', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->post(route('roles.store'), [
        'name' => 'Editor',
    ])->assertRedirect(route('roles.index'));

    $this->actingAs($admin)->post(route('roles.store'), [
        'name' => 'Editor!',
    ])->assertRedirect(route('roles.index'));

    $this->assertDatabaseHas('roles', ['slug' => 'editor']);
    $this->assertDatabaseHas('roles', ['slug' => 'editor-2']);
});

test('creating a role rejects a duplicate name', function () {
    $admin = User::factory()->admin()->create();
    Role::factory()->create(['name' => 'Editor']);

    $this->actingAs($admin)->post(route('roles.store'), [
        'name' => 'Editor',
    ])->assertSessionHasErrors('name');
});

test('administrators can update a role', function () {
    $admin = User::factory()->admin()->create();
    $role = Role::factory()->create();

    $response = $this->actingAs($admin)->patch(route('roles.update', $role), [
        'name' => 'Updated Role',
        'description' => 'Updated description.',
    ]);

    $response->assertRedirect(route('roles.index'));

    $role->refresh();

    expect($role->name)->toBe('Updated Role')
        ->and($role->description)->toBe('Updated description.');
});

test('administrators cannot delete the admin role', function () {
    $admin = User::factory()->admin()->create();
    $adminRole = $admin->role;

    $this->actingAs($admin)
        ->from(route('roles.index'))
        ->delete(route('roles.destroy', $adminRole))
        ->assertRedirect(route('roles.index'));

    $this->assertModelExists($adminRole);
});

test('administrators cannot delete a role assigned to users', function () {
    $admin = User::factory()->admin()->create();
    $role = Role::factory()->create();
    User::factory()->create(['role_id' => $role->id]);

    $this->actingAs($admin)
        ->from(route('roles.index'))
        ->delete(route('roles.destroy', $role))
        ->assertRedirect(route('roles.index'));

    $this->assertModelExists($role);
});

test('administrators can delete an unassigned role', function () {
    $admin = User::factory()->admin()->create();
    $role = Role::factory()->create();

    $this->actingAs($admin)
        ->delete(route('roles.destroy', $role))
        ->assertRedirect(route('roles.index'));

    $this->assertModelMissing($role);
});

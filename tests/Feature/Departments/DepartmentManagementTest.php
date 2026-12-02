<?php

use App\Models\Department;
use App\Models\User;

test('guests are redirected to the login page', function () {
    $this->get(route('departments.index'))->assertRedirect(route('login'));
});

test('users without the administrator role are forbidden', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('departments.index'))
        ->assertForbidden();
});

test('administrators can view the departments page', function () {
    $admin = User::factory()->admin()->create();
    Department::factory()->create();

    $this->actingAs($admin)
        ->get(route('departments.index'))
        ->assertOk();
});

test('administrators can create a department', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->post(route('departments.store'), [
        'name' => 'Engineering',
        'code' => 'ENG',
        'description' => 'Engineering department.',
    ]);

    $response->assertRedirect(route('departments.index'));

    $this->assertDatabaseHas('departments', [
        'name' => 'Engineering',
        'code' => 'ENG',
        'description' => 'Engineering department.',
    ]);
});

test('creating a department rejects invalid input', function () {
    $admin = User::factory()->admin()->create();
    Department::factory()->create(['name' => 'Engineering']);

    $response = $this->actingAs($admin)->post(route('departments.store'), [
        'name' => 'Engineering',
        'code' => str_repeat('E', 256),
    ]);

    $response->assertSessionHasErrors(['name', 'code']);
});

test('administrators can update a department', function () {
    $admin = User::factory()->admin()->create();
    $department = Department::factory()->create();

    $response = $this->actingAs($admin)->patch(route('departments.update', $department), [
        'name' => 'Updated Department',
        'code' => 'UPD',
        'description' => 'Updated description.',
    ]);

    $response->assertRedirect(route('departments.index'));

    $department->refresh();

    expect($department->name)->toBe('Updated Department')
        ->and($department->code)->toBe('UPD')
        ->and($department->description)->toBe('Updated description.');
});

test('administrators can delete an empty department', function () {
    $admin = User::factory()->admin()->create();
    $department = Department::factory()->create();

    $this->actingAs($admin)
        ->delete(route('departments.destroy', $department))
        ->assertRedirect(route('departments.index'));

    $this->assertModelMissing($department);
});

test('administrators cannot delete a department with members', function () {
    $admin = User::factory()->admin()->create();
    $department = Department::factory()->create();
    User::factory()->create(['department_id' => $department->id]);

    $this->actingAs($admin)
        ->from(route('departments.index'))
        ->delete(route('departments.destroy', $department))
        ->assertRedirect(route('departments.index'));

    $this->assertModelExists($department);
});

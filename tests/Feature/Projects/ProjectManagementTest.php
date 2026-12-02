<?php

use App\Models\Project;
use App\Models\User;

test('guests are redirected to the login page', function () {
    $this->get(route('projects.index'))->assertRedirect(route('login'));
});

test('users without the administrator role are forbidden', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('projects.index'))
        ->assertForbidden();
});

test('administrators can view the projects page', function () {
    $admin = User::factory()->admin()->create();
    Project::factory()->create();

    $this->actingAs($admin)
        ->get(route('projects.index'))
        ->assertOk();
});

test('administrators can create a project with a project manager and QS', function () {
    $admin = User::factory()->admin()->create();
    $projectManager = User::factory()->create();
    $quantitySurveyor = User::factory()->create();

    $response = $this->actingAs($admin)->post(route('projects.store'), [
        'name' => 'Riverside Apartments',
        'code' => 'PRJ-100',
        'client' => 'Acme Holdings',
        'location' => 'Lagos',
        'description' => 'Twelve-unit residential development.',
        'status' => 'in_progress',
        'start_date' => '2026-01-01',
        'end_date' => '2026-06-01',
        'budget' => '250000.50',
        'project_manager_id' => $projectManager->id,
        'qs_id' => $quantitySurveyor->id,
    ]);

    $response->assertRedirect(route('projects.index'));

    $this->assertDatabaseHas('projects', [
        'name' => 'Riverside Apartments',
        'code' => 'PRJ-100',
        'client' => 'Acme Holdings',
        'location' => 'Lagos',
        'status' => 'in_progress',
        'budget' => 250000.50,
        'project_manager_id' => $projectManager->id,
        'qs_id' => $quantitySurveyor->id,
    ]);
});

test('creating a project rejects invalid input', function () {
    $admin = User::factory()->admin()->create();
    Project::factory()->create(['code' => 'PRJ-100']);

    $response = $this->actingAs($admin)->post(route('projects.store'), [
        'name' => 'Invalid Project',
        'code' => 'PRJ-100',
        'status' => 'unknown',
        'start_date' => '2026-06-01',
        'end_date' => '2026-01-01',
        'project_manager_id' => 99999,
        'qs_id' => 99999,
    ]);

    $response->assertSessionHasErrors([
        'code',
        'status',
        'end_date',
        'project_manager_id',
        'qs_id',
    ]);
});

test('administrators can update a project', function () {
    $admin = User::factory()->admin()->create();
    $project = Project::factory()->create();
    $projectManager = User::factory()->create();
    $quantitySurveyor = User::factory()->create();

    $response = $this->actingAs($admin)->patch(
        route('projects.update', $project),
        [
            'name' => 'Updated Project',
            'code' => 'PRJ-200',
            'status' => 'completed',
            'project_manager_id' => $projectManager->id,
            'qs_id' => $quantitySurveyor->id,
        ],
    );

    $response->assertRedirect(route('projects.index'));

    $project->refresh();

    expect($project->name)->toBe('Updated Project')
        ->and($project->code)->toBe('PRJ-200')
        ->and($project->status)->toBe('completed')
        ->and($project->project_manager_id)->toBe($projectManager->id)
        ->and($project->qs_id)->toBe($quantitySurveyor->id);
});

test('administrators can delete a project', function () {
    $admin = User::factory()->admin()->create();
    $project = Project::factory()->create();

    $this->actingAs($admin)
        ->delete(route('projects.destroy', $project))
        ->assertRedirect(route('projects.index'));

    $this->assertModelMissing($project);
});

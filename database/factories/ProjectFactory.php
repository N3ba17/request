<?php

namespace Database\Factories;

use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->sentence(3),
            'code' => 'PRJ-'.fake()->unique()->numerify('#####'),
            'client' => fake()->company(),
            'location' => fake()->city(),
            'description' => fake()->paragraph(),
            'status' => fake()->randomElement(array_keys(Project::STATUSES)),
            'start_date' => fake()->dateTimeBetween('-3 months', '+1 month'),
            'end_date' => fake()->dateTimeBetween('+2 months', '+1 year'),
            'budget' => fake()->randomFloat(2, 1000, 1000000),
            'project_manager_id' => null,
            'qs_id' => null,
        ];
    }

    /**
     * Assign a project manager to the project.
     */
    public function forProjectManager(User $user): static
    {
        return $this->state(fn (array $attributes) => [
            'project_manager_id' => $user->id,
        ]);
    }

    /**
     * Assign a quantity surveyor to the project.
     */
    public function forQuantitySurveyor(User $user): static
    {
        return $this->state(fn (array $attributes) => [
            'qs_id' => $user->id,
        ]);
    }
}

<?php

namespace Database\Factories;

use App\Models\MasterItem;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<MasterItem>
 */
class MasterItemFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->words(3, true);

        return [
            'code' => 'MAT-'.fake()->unique()->bothify('####??'),
            'name' => Str::title($name),
            'category' => fake()->randomElement(array_keys(MasterItem::CATEGORIES)),
            'description' => fake()->sentence(),
            'base_uom' => fake()->randomElement(['Pcs', 'Meters', 'Box']),
            'is_active' => true,
            'default_specifications' => null,
        ];
    }

    public function active(): static
    {
        return $this->state(fn (): array => ['is_active' => true]);
    }

    public function inactive(): static
    {
        return $this->state(fn (): array => ['is_active' => false]);
    }

    public function category(string $category): static
    {
        return $this->state(fn (): array => ['category' => $category]);
    }
}

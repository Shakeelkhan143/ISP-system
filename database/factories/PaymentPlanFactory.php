<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class PaymentPlanFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => $this->faker->word() . ' Plan',
            'billing_cycle' => $this->faker->randomElement(['monthly', 'quarterly', 'yearly']),
            'discount_percentage' => $this->faker->randomFloat(2, 0, 20),
            'package_id' => \App\Models\Package::inRandomOrder()->first()->id ?? \App\Models\Package::factory()->create()->id,
        ];
    }
}

<?php

namespace Database\Factories;

use App\Models\Customer;
use Illuminate\Database\Eloquent\Factories\Factory;

class UsageLogFactory extends Factory
{
    public function definition(): array
    {
         return [
            'customer_id' => Customer::inRandomOrder()->first()->id ?? Customer::factory()->create()->id,
            'log_date' => $this->faker->date(),
            'data_used_gb' => $this->faker->randomFloat(2, 0.5, 500), // between 0.5 GB and 500 GB
        ];
    }
}

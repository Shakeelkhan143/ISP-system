<?php

namespace Database\Factories;

use App\Models\Customer;
use App\Models\Technician;
use Illuminate\Database\Eloquent\Factories\Factory;

class SupportTicketFactory extends Factory
{
    public function definition(): array
    {
        return [
            'customer_id' => Customer::factory(),
            'technician_id' => Technician::factory(),
            'subject' => $this->faker->sentence(3),
            'description' => $this->faker->paragraph(),
            'status' => $this->faker->randomElement(['open','pending','closed']),
        ];
    }
}

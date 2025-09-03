<?php

namespace Database\Factories;

use App\Models\Customer;
use Illuminate\Database\Eloquent\Factories\Factory;

class DeviceFactory extends Factory
{
    public function definition(): array
    {
         return [
            'customer_id' => Customer::inRandomOrder()->first()->id ?? Customer::factory()->create()->id,
            'mac_address' => $this->faker->unique()->macAddress(),
            'ip_address' => $this->faker->optional()->ipv4(),
            'device_type' => $this->faker->randomElement(['router', 'modem', 'ONU', 'switch']),
            'status' => $this->faker->randomElement(['active', 'inactive', 'replaced']),
        ];
    }
}

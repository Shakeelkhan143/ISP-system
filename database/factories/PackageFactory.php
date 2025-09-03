<?php

namespace Database\Factories;

use App\Models\Location;
use App\Models\Service;
use Illuminate\Database\Eloquent\Factories\Factory;

class PackageFactory extends Factory
{
    public function definition(): array
    {
        return [
    'name' => $this->faker->word() . ' Package',
    'speed' => $this->faker->randomElement(['10Mbps','20Mbps','50Mbps','100Mbps']),
    'price' => $this->faker->randomFloat(2, 500, 5000),
    'description' => $this->faker->sentence(),
    'service_id' => Service::inRandomOrder()->first()->id ?? Service::factory()->create()->id,
    'location_id' => Location::inRandomOrder()->first()->id ?? Location::factory()->create()->id,
];
    }
}

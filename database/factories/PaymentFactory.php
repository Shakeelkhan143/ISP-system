<?php

namespace Database\Factories;

use App\Models\Invoice;
use Illuminate\Database\Eloquent\Factories\Factory;

class PaymentFactory extends Factory
{
    public function definition(): array
    {
         return [
            'invoice_id' => Invoice::inRandomOrder()->first()->id ?? Invoice::factory()->create()->id,
            'payment_date' => $this->faker->date(),
            'amount' => $this->faker->randomFloat(2, 500, 10000), // random amount
            'method' => $this->faker->randomElement(['cash', 'bank', 'online']),
            'transaction_id' => $this->faker->optional()->uuid(), // sometimes null
        ];
    }
}

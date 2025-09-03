<?php

namespace Database\Factories;

use App\Models\Customer;
use Illuminate\Database\Eloquent\Factories\Factory;

class InvoiceFactory extends Factory
{
    public function definition(): array
    {
        return [
            'customer_id' => Customer::factory(),
            'package_id' => \App\Models\Package::inRandomOrder()->first()->id ?? \App\Models\Package::factory()->create()->id,
            'invoice_date' => $this->faker->dateTimeThisMonth(),
            'billing_month' => $this->faker->monthName(),         
            'amount' => $this->faker->randomFloat(2, 500, 5000),
            'due_date' => $this->faker->dateTimeBetween('now', '+1 month'),
            'status' => $this->faker->randomElement(['paid','unpaid','overdue']),
        ];
    }
}

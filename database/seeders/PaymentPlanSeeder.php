<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\PaymentPlan;

class PaymentPlanSeeder extends Seeder
{
    public function run(): void
    {
        PaymentPlan::factory(3)->create();
    }
}

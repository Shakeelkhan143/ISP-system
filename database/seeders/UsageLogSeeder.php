<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\UsageLog;
use App\Models\Customer;

class UsageLogSeeder extends Seeder
{
    public function run(): void
    {
        $customers = Customer::all();

        foreach ($customers as $customer) {
            UsageLog::factory(3)->create([
                'customer_id' => $customer->id,
            ]);
        }
    }
}

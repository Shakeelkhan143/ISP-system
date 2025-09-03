<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Device;
use App\Models\Customer;

class DeviceSeeder extends Seeder
{
    public function run(): void
    {
        $customers = Customer::all();

        foreach ($customers as $customer) {
            Device::factory(2)->create([
                'customer_id' => $customer->id,
            ]);
        }
    }
}

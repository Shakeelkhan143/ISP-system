<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Customer;
use App\Models\Package;

class CustomerSeeder extends Seeder
{
    public function run(): void
    {
        $packages = Package::all();

        Customer::factory(10)->create()->each(function ($customer) use ($packages) {
            $customer->package_id = $packages->random()->id;
            $customer->save();
        });
    }
}

<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Invoice;
use App\Models\Customer;

class InvoiceSeeder extends Seeder
{
    public function run(): void
    {
        $customers = Customer::all();

        foreach ($customers as $customer) {
            Invoice::factory(2)->create([
                'customer_id' => $customer->id,
            ]);
        }
    }
}

<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\SupportTicket;
use App\Models\Customer;
use App\Models\Technician;

class SupportTicketSeeder extends Seeder
{
    public function run(): void
    {
        $customers = Customer::all();
        $technicians = Technician::all();

        foreach ($customers as $customer) {
            SupportTicket::factory()->create([
                'customer_id' => $customer->id,
                'technician_id' => $technicians->random()->id,
            ]);
        }
    }
}

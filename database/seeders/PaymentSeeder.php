<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Payment;
use App\Models\Invoice;

class PaymentSeeder extends Seeder
{
    public function run(): void
    {
        $invoices = Invoice::all();

        foreach ($invoices as $invoice) {
            Payment::factory()->create([
                'invoice_id' => $invoice->id,
            ]);
        }
    }
}

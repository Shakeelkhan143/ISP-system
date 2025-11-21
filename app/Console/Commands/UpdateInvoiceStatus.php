<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Invoice;
use Carbon\Carbon;

class UpdateInvoiceStatus extends Command
{
    protected $signature = 'invoice:update-status';
    protected $description = 'Update invoice status to pending at the start of each month';

    public function handle()
    {
        // Update invoices for the current month
        $currentMonth = Carbon::now()->format('Y-m');

        Invoice::where('invoice_date', 'like', "$currentMonth%")
               ->update(['status' => 'pending']);

        $this->info('Invoices status updated to pending for current month.');
    }
}

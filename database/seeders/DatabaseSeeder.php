<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            TechnicianSeeder::class,
            PackageSeeder::class,
            ServiceSeeder::class,
            LocationSeeder::class,
            PaymentPlanSeeder::class,
            CustomerSeeder::class,
            InvoiceSeeder::class,
            PaymentSeeder::class,
            DeviceSeeder::class,
            UsageLogSeeder::class,
            SupportTicketSeeder::class,
        ]);
    }
}

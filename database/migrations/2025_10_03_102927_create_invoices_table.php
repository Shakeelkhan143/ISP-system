<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
{
    Schema::create('invoices', function (Blueprint $table) {
    $table->id();
    $table->foreignId('customer_id')->constrained('customers')->cascadeOnDelete();
    $table->foreignId('subscription_id')->nullable()->constrained('subscriptions')->nullOnDelete();
    $table->date('invoice_date');
    $table->string('billing_period')->nullable();
    $table->decimal('package_fee', 10, 2)->default(0);
    $table->decimal('additional_charges', 10, 2)->default(0);
    $table->decimal('total_amount', 10, 2);
    $table->date('due_date')->nullable();
    $table->string('status')->default('unpaid');
    $table->timestamps();
});

}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('invoices');
    }
};

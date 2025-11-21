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
    Schema::create('payments', function (Blueprint $table) {
    $table->id();
    $table->foreignId('customer_id')->constrained('customers')->cascadeOnDelete();
    $table->foreignId('invoice_id')->nullable()->constrained('invoices')->nullOnDelete();
    $table->date('payment_date');
    $table->string('txn_id')->nullable();
    $table->decimal('amount_paid', 10, 2);
    $table->string('payment_method')->nullable();
    $table->text('remarks')->nullable();
    $table->string('status')->default('pending');
    $table->timestamps();
});
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
        $table->dropColumn(['order_ref', 'paid_at']);
    });
    }
};

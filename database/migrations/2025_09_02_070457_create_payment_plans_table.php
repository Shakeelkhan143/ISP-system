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
    Schema::create('payment_plans', function (Blueprint $table) {
        $table->id();
        $table->string('name');
        $table->foreignId('package_id')->constrained('packages')->onDelete('cascade');
        $table->enum('billing_cycle', ['monthly', 'quarterly', 'yearly']);
        $table->decimal('discount_percentage', 5, 2)->default(0);
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payment_plans');
    }
};

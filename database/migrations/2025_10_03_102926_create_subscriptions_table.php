<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('subscriptions', function (Blueprint $table) {
    $table->id();
    $table->foreignId('customer_id')->constrained('customers')->cascadeOnDelete();
    $table->foreignId('package_id')->constrained('packages')->cascadeOnDelete();
    $table->foreignId('service_id')->nullable()->constrained('services')->nullOnDelete();
    $table->string('type')->nullable();
    $table->date('subscription_date')->nullable();
    $table->string('username')->nullable();
    $table->string('password')->nullable();
    $table->decimal('package_price', 10, 2)->nullable();
    $table->decimal('final_price', 10, 2)->nullable();
    $table->decimal('discount')->nullable();
    $table->text('discount_comments')->nullable();
    $table->string('status')->default('active');
    $table->string('connection_picture')->nullable();
    $table->timestamps();
});

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subscriptions');
    }
};

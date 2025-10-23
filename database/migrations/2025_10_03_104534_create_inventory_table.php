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
        Schema::create('inventory', function (Blueprint $table) {
    $table->id();
    $table->string('inventory_name');
    $table->string('model')->nullable();
    $table->string('serial_no')->nullable();
    $table->string('condition')->nullable();
    $table->string('asset_category')->nullable();
    $table->string('location')->nullable();
    $table->string('pin_location')->nullable();
    $table->boolean('for_office_use')->default(false);
    $table->foreignId('customer_id')->nullable()->constrained('customers')->nullOnDelete();
    $table->string('status')->default('available');
    $table->timestamps();
});

    }

    /**
     * Reverse the migrations.
     */
    
    public function down(): void
    {
        Schema::dropIfExists('inventory');
    }
};

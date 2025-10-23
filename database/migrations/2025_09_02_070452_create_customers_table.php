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
    Schema::create('customers', function (Blueprint $table) {
    $table->id();
    $table->string('customer_name');
    $table->string('cnic')->nullable();
    $table->string('owner_name')->nullable();
    $table->enum('client_status', ['active','inactive'])->default('active');
    $table->string('floor')->nullable();
    $table->string('service_address')->nullable();
    $table->string('area')->nullable();
    $table->string('pin_location')->nullable();
    $table->string('whatsapp_number')->nullable();
    $table->date('installation_date')->nullable();
    $table->string('current_status')->nullable();
    $table->timestamps();
});
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('customers');
    }
};
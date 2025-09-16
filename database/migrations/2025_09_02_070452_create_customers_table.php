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
        $table->foreignId('user_id')->constrained('users');
        $table->string('name');
        $table->string('email')->unique();
        $table->string('cnic')->unique();
        $table->string('phone');
        $table->string('address');
        // $table->foreignId('package_id')->nullable()->constrained('packages')->nullOnDelete();
         $table->string('pakagename');
        $table->string('status')->default('active'); // active, inactive, suspended
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
  
public function down(): void
{
    Schema::table('customers', function (Blueprint $table) {
        $table->dropForeign(['user_id']);
        $table->dropForeign(['package_id']);
    });
    Schema::dropIfExists('customers');
}};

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
    Schema::create('packages', function (Blueprint $table) {
    $table->id();
    $table->string('package_name');
    $table->text('description')->nullable();
    $table->string('category')->nullable();
    $table->string('area')->nullable();
    $table->string('speed')->nullable();
    $table->string('data_limit')->nullable();
    $table->decimal('monthly_fee', 10, 2);
    $table->timestamps();
});

}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('packages');
    }
};

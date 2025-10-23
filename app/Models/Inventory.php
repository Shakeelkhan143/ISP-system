<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Inventory extends Model
{
     protected $table = 'inventory';
    protected $fillable = [
        'inventory_name',
        'model',
        'serial_no',
        'condition',
        'asset_category',
        'location',
        'pin_location',
        'for_office_use',
        'customer_id',
        'status',
    ];

   public function customer()
{
    return $this->belongsTo(Customer::class);
}
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Device extends Model
{
    /** @use HasFactory<\Database\Factories\DeviceFactory> */
    use HasFactory;
    protected $fillable = [
        'customer_id',
        'device_type', // e.g., router, modem
        'brand',
        'model',
        'serial_number',
        'installation_date',
        'warranty_expiry',
        'status', // e.g., active, inactive, under_repair
    ];
      public function customer()
    {
        return $this->belongsTo(Customer::class);
    }
}

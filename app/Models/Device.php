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
        'mac_address',
        'ip_address',
        'device_type',
        'status',
        
    ];
      public function customer()
    {
        return $this->belongsTo(Customer::class);
    }
}

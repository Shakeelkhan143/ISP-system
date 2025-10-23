<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Customer extends Model
{
    /** @use HasFactory<\Database\Factories\CustomerFactory> */
    use HasFactory;

    protected $fillable = [
        'customer_name',
        'cnic',
        'owner_name',
        'client_status',
        'floor',
        'service_address',
        'area',
        'pin_location',
        'whatsapp_number',
        'installation_date',
        'current_status',
    ];

    public function subscriptions()
{
    return $this->hasMany(Subscription::class);
}

public function inventory()
{
    return $this->hasMany(Inventory::class, 'allocated_to');
}

}

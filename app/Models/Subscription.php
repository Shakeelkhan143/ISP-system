<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Subscription extends Model
{
    protected $fillable = [
        'customer_id',
        'service_id',
        'package_id',
        'type',
        'subscription_date',
        'username',
        'password',
        'package_price',
        'final_price',
        'discount',
        'discount_comments',
        'status',
        'connection_picture',
    ];

    public function customer()
    {
        return $this->belongsTo(Customer::class);
    }

    // 🔗 A subscription belongs to a package
    public function package()
    {
        return $this->belongsTo(Package::class);
    }

    // 🔗 A subscription belongs to a service
    public function service()
    {
        return $this->belongsTo(Service::class);
    }

    // 🔗 A subscription has many invoices
    public function invoices()
    {
        return $this->hasMany(Invoice::class);
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Package extends Model
{
    /** @use HasFactory<\Database\Factories\PackageFactory> */
    use HasFactory;
    protected $fillable = [
        'name',
        'description',
        'price',
        'speed', // e.g., "100 Mbps"
        'data_limit', // e.g., "500 GB"
        'validity_period', // e.g., "30 days"
    ];
 
    public function customers()
    {
        return $this->hasMany(Customer::class);
    }

    public function invoices()
    {
        return $this->hasMany(Invoice::class);
    }

    public function paymentPlans()
    {
        return $this->hasMany(PaymentPlan::class);
    }

    public function service()
    {
        return $this->belongsTo(Service::class);
    }
}



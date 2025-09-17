<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PaymentPlan extends Model
{
    /** @use HasFactory<\Database\Factories\PaymentPlanFactory> */
    use HasFactory;
    protected $fillable = [
        'name',
        'billing_cycle', // e.g., 'monthly', 'yearly'
        'discount_percentage',
        'package_id', // foreign key to packages table

    ];

    public function package()
    {
        return $this->belongsTo(Package::class);
    }
}



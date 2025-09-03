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
        'description',
        'price',
        'duration_days', // e.g., 30 for monthly, 365 for yearly
    ];

    public function package()
    {
        return $this->belongsTo(Package::class);
    }
}



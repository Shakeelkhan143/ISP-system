<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Package extends Model
{
    use HasFactory;

    protected $fillable = [
        'package_name',
        'description',
        'category',
        'area',
        'speed',
        'data_limit',
        'monthly_fee',
    ];

    /**
     * Package belongs to a Service
     */
    public function subscriptions()
    {
        return $this->hasMany(Subscription::class);
    }
}

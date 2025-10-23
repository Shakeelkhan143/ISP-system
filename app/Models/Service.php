<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    /** @use HasFactory<\Database\Factories\ServiceFactory> */
    use HasFactory;
    protected $fillable = [
        'service_name',
        'description',
        'category',
        'installation_charges',
    ];

    public function subscriptions()
    {
        return $this->hasMany(Subscription::class);
    }
}



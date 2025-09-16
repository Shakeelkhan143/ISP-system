<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Package extends Model
{
    use HasFactory;

    protected $fillable = [
        'servicename',
        'name',
        'location',
        'speed',
        'duration',
        'price',
        'description',
    ];

    /**
     * Package belongs to a Service
     */
    public function service()
    {
        return $this->belongsTo(Service::class);
    }

    /**
     * Package belongs to a Location
     */
    public function location()
    {
        return $this->belongsTo(Location::class);
    }
}

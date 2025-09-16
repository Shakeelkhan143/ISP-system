<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    /** @use HasFactory<\Database\Factories\ServiceFactory> */
    use HasFactory;
    protected $fillable = [
        'name',
        'price',
        'description',
        'monthly_cost',
        'bandwidth_limit', // e.g., in GB
        'support_level', // e.g., basic, premium
    ];
 
    public function packages()
    {
        return $this->hasMany(Package::class);
    }
}



<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Location extends Model
{
    /** @use HasFactory<\Database\Factories\LocationFactory> */
    use HasFactory;
    protected $fillable = [
        'name',
        'city',
        'area',
        'postal_code',
        'description',
    ];
 
    // If location is directly linked to customer
    public function customers()
    {
        return $this->hasMany(Customer::class);
    }
}



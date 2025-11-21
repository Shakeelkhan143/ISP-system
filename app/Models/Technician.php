<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Technician extends Model
{

    protected $fillable = [
        'first_name',
        'last_name',
        'email',
        'phone',
        'specialization',
        'status',
        'hire_date',
    ];
}

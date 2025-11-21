<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Area extends Model
{
      protected $fillable = [
        'area_name',
        'technician_id',
        'area_code',
        'status',
        'description',
    ]; 

    public function technician()
{
    return $this->belongsTo(User::class, 'technician_id');
}
}

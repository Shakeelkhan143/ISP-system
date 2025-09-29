<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UsageLog extends Model
{
    /** @use HasFactory<\Database\Factories\UsageLogFactory> */
    use HasFactory;
    protected $fillable = [
       'customer_id',
       'log_date',
       'data_used_gb'
    ];
 
    public function customer()
    {
        return $this->belongsTo(Customer::class);
    }
}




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
        'service_id',
        'usage_amount', // e.g., in GB
        'logged_at',
    ];
 
    public function customer()
    {
        return $this->belongsTo(Customer::class);
    }
}




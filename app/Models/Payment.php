<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'invoice_id',
        'payment_date',
        'amount',
        'method',
        'transaction_id',
        'status',      // pending / verified / failed
    ];

    public function invoice()
    {
        return $this->belongsTo(Invoice::class);
    }
}

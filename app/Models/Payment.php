<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    /** @use HasFactory<\Database\Factories\PaymentFactory> */
    use HasFactory;
    protected $fillable = [
        'invoice_id',
        'amount',
        'payment_method', // e.g., credit_card, bank_transfer, cash
        'payment_date',
        'status', // e.g., pending, completed, failed
        'transaction_id', // from payment gateway
    ];

    public function invoice()
    {
        return $this->belongsTo(Invoice::class);
    }
}



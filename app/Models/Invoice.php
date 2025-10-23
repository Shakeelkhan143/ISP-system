<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Invoice extends Model
{
    /** @use HasFactory<\Database\Factories\InvoiceFactory> */
    use HasFactory;
    protected $fillable = [
        'customer_id',
        'subscription_id',
        'invoice_date',
        'billing_period',
        'package_fee',
        'additional_charges',
        'total_amount',
        'due_date',
        'status',
    ];
 
     public function subscription()
    {
        return $this->belongsTo(Subscription::class);
    }

    public function customer() {
    return $this->belongsTo(Customer::class);
}

    // 🔗 An invoice has many payments
    public function payments()
    {
        return $this->hasMany(Payment::class);
    }
}



<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Contracts\View\View;
use Illuminate\Http\JsonResponse;

class PaymentController extends Controller
{
    /**
     * Show Payment Management view with summary cards.
     */
    public function PaymentManagement(): View
    {
        return view('content.payment-management.payment-management', [
            'totalPayment'     => Payment::count(),
            'verifiedPayments' => Payment::where('status', 'verified')->count(),
            'pendingPayments'  => Payment::where('status', 'pending')->count(),
            'failedPayments'   => Payment::where('status', 'failed')->count(),
        ]);
    }

    /**
     * Return JSON for DataTables with server-side processing.
     */
    public function index(Request $request): JsonResponse
    {
        $columns = ['id','invoice_id','payment_date','amount','method','transaction_id','status'];

        $length = $request->input('length', 10);
        $start  = $request->input('start', 0);
        $order  = $request->input('order', []);
        $search = $request->input('search.value');

        $query = Payment::query();

        // Search
        if($search){
            $query->where(function($q) use ($search) {
                $q->where('id','like',"%{$search}%")
                  ->orWhere('invoice_id','like',"%{$search}%")
                  ->orWhere('amount','like',"%{$search}%")
                  ->orWhere('method','like',"%{$search}%")
                  ->orWhere('transaction_id','like',"%{$search}%")
                  ->orWhere('status','like',"%{$search}%");
            });
        }

        $totalFiltered = $query->count();

        // Ordering
        if(!empty($order)){
            $colIndex = $order[0]['column'];
            $dir      = $order[0]['dir'];
            $column   = $columns[$colIndex] ?? 'id';
            $query->orderBy($column, $dir);
        }

        $payments = $query->offset($start)->limit($length)->get();

        $data = $payments->map(function ($p) {
            return [
                'id'            => $p->id,
                'invoice_id'    => $p->invoice_id,
                'payment_date'  => $p->payment_date,
                'amount'        => $p->amount,
                'method'        => $p->method,
                'transaction_id'=> $p->transaction_id,
                'status'        => $p->status,
                'action'        => '', // Add HTML for action buttons if needed
            ];
        })->values();

        return response()->json([
            'draw'            => intval($request->input('draw')),
            'recordsTotal'    => Payment::count(),
            'recordsFiltered' => $totalFiltered,
            'data'            => $data,
        ]);
    }

    /**
     * Store or update payment.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'invoice_id'    => 'required|exists:invoices,id',
            'amount'        => 'required|numeric',
            'status'        => 'required|in:pending,verified,failed',
            'method'        => 'required|in:cash,bank,online',
            'payment_date'  => 'required|date',
            'transaction_id'=> 'nullable|string|max:255',
        ]);

        $payment = Payment::updateOrCreate(
            ['id' => $request->id],
            [
                'invoice_id'    => $request->invoice_id,
                'amount'        => $request->amount,
                'status'        => $request->status,
                'method'        => $request->get('method'),
                'payment_date'  => $request->payment_date,
                'transaction_id'=> $request->transaction_id,
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Payment saved successfully.',
            'data'    => $payment
        ]);
    }

    /**
     * Show single payment (for edit).
     */
    public function edit($id): JsonResponse
    {
        $payment = Payment::findOrFail($id);
        return response()->json($payment);
    }

    /**
     * Delete payment.
     */
    public function destroy($id): JsonResponse
    {
        Payment::findOrFail($id)->delete();
        return response()->json([
            'success' => true,
            'message' => 'Payment deleted successfully.'
        ]);
    }
}
<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Contracts\View\View;
use App\Models\Payment;
use App\Models\Customer;
use App\Models\Invoice;

class PaymentController extends Controller
{
    /**
     * Redirect to payment-management view.
     */
    public function PaymentManagement(): View
    {
        $payments = Payment::all();
        $totalPayments = $payments->count();
        $completed = Payment::where('status', 'completed')->count();
        $pending = Payment::where('status', 'pending')->count();
        $failed = Payment::where('status', 'failed')->count();

        $customers = Customer::select('id', 'customer_name')->get();
        $invoices = Invoice::select('id')->get();

        return view('content.payment-management.payment-management', [
            'totalPayments' => $totalPayments,
            'completed' => $completed,
            'pending' => $pending,
            'failed' => $failed,
            'customers' => $customers,
            'invoices' => $invoices,
        ]);
    }

    /**
     * Display a listing of the resource (for DataTables).
     */
    public function index(Request $request): JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'customer_id',
            3 => 'invoice_id',
            4 => 'payment_date',
            5 => 'txn_id',
            6 => 'amount_paid',
            7 => 'payment_method',
            8 => 'status',
        ];

        $totalData = Payment::count();
        $totalFiltered = $totalData;

        $limit = $request->input('length');
        $start = $request->input('start');
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir = $request->input('order.0.dir') ?? 'desc';

        $query = Payment::with(['customer', 'invoice']);

        // 🔍 Search handling
        if (!empty($request->input('search.value'))) {
            $search = $request->input('search.value');

            $query->where(function ($q) use ($search) {
                $q->where('txn_id', 'LIKE', "%{$search}%")
                    ->orWhere('payment_method', 'LIKE', "%{$search}%")
                    ->orWhere('status', 'LIKE', "%{$search}%")
                    ->orWhereHas('customer', function ($c) use ($search) {
                        $c->where('name', 'LIKE', "%{$search}%");
                    })
                    ->orWhereHas('invoice', function ($i) use ($search) {
                        $i->where('id', 'LIKE', "%{$search}%");
                    });
            });

            $totalFiltered = $query->count();
        }

        $payments = $query
            ->orderBy($order, $dir)
            ->offset($start)
            ->limit($limit)
            ->get();

        $data = [];
        $ids = $start;

        foreach ($payments as $payment) {
            $data[] = [
                'id' => $payment->id,
                'fake_id' => ++$ids,
                'customer_name' => $payment->customer->customer_name ?? 'N/A',
                'invoice_number' => $payment->invoice ? 'INV-' . $payment->invoice->id : 'N/A',
                'payment_date' => $payment->payment_date ?? 'N/A',
                'txn_id' => $payment->txn_id ?? 'N/A',
                'amount_paid' => number_format($payment->amount_paid, 2),
                'payment_method' => $payment->payment_method ?? 'N/A',
                'status' => ucfirst($payment->status ?? 'N/A'),
            ];
        }

        return response()->json([
            'draw' => intval($request->input('draw')),
            'recordsTotal' => intval($totalData),
            'recordsFiltered' => intval($totalFiltered),
            'data' => $data,
        ]);
    }

    /**
     * Store or update a payment.
     */
    public function store(Request $request)
    {
        $paymentID = $request->id;

        $validated = $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'invoice_id' => 'nullable|exists:invoices,id',
            'payment_date' => 'required|date',
            'amount_paid' => 'required|numeric|min:0',
            'payment_method' => 'nullable|string|max:255',
            'txn_id' => 'nullable|string|max:255',
            'remarks' => 'nullable|string',
            'status' => 'required|string',
        ]);
        if ($paymentID) {
            Payment::where('id', $paymentID)->update($validated);
            return response()->json(['message' => 'Updated']);
        } else {
            Payment::create($validated);
            return response()->json(['message' => 'Created']);
        }
    }

    /**
     * Edit payment (for modal form).
     */
    public function edit($id): JsonResponse
    {
        $payment = Payment::findOrFail($id);
        return response()->json($payment);
    }

    /**
     * Delete payment.
     */
    public function destroy($id)
    {
        Payment::where('id', $id)->delete();
        return response()->json('Deleted');
    }
}

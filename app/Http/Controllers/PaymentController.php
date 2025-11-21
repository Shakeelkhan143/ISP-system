<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Contracts\View\View;
use App\Models\Payment;
use App\Models\Customer;
use App\Models\Invoice;
use Carbon\Carbon;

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
     * Display payments for DataTables
     */
    public function index(Request $request): JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'invoice_id',
            3 => 'customer_id',
            4 => 'txn_id',
            5 => 'amount_paid',
            6 => 'payment_method',
            7 => 'payment_date',
            8 => 'status',
        ];

        $totalData = Payment::count();
        $totalFiltered = $totalData;

        $limit = $request->input('length');
        $start = $request->input('start');
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir = $request->input('order.0.dir') ?? 'desc';

        $query = Payment::with(['customer', 'invoice']);

        if ($search = $request->input('search.value')) {
            $query->where(function ($q) use ($search) {
                $q->where('txn_id', 'LIKE', "%$search%")
                    ->orWhere('payment_method', 'LIKE', "%$search%")
                    ->orWhere('status', 'LIKE', "%$search%")
                    ->orWhereHas('customer', function ($c) use ($search) {
                        $c->where('customer_name', 'LIKE', "%$search%");
                    })
                    ->orWhereHas('invoice', function ($i) use ($search) {
                        $i->where('id', 'LIKE', "%$search%");
                    });
            });

            $totalFiltered = $query->count();
        }

        $payments = $query->orderBy($order, $dir)->offset($start)->limit($limit)->get();

        $data = [];
        $ids = $start;

        foreach ($payments as $payment) {

            $actionBtn = '
            <div class="d-flex align-items-center gap-2">
                <button class="btn btn-sm btn-icon edit-record" 
                data-id="'.$payment->id.'" data-bs-toggle="offcanvas" 
                data-bs-target="#offcanvasAddPayment">
                    <i class="ti tabler-edit icon-18px"></i>
                </button>

                <button class="btn btn-sm btn-icon delete-record" data-id="'.$payment->id.'">
                    <i class="ti tabler-trash icon-18px"></i>
                </button>
            </div>';

            $data[] = [
                'id' => $payment->id,
                'fake_id' => ++$ids,
                'invoice_number' => $payment->invoice ? 'INV-'.$payment->invoice->id : 'N/A',
                'customer_name' => $payment->customer->customer_name ?? 'N/A',
                'txn_id' => $payment->txn_id ?? 'N/A',
                'amount_paid' => number_format($payment->amount_paid, 2),
                'payment_method' => $payment->payment_method ?? 'N/A',
                'payment_date' => $payment->payment_date ?? 'N/A',
                'status' => ucfirst($payment->status),
                'action' => $actionBtn
            ];
        }

        return response()->json([
            'draw' => intval($request->input('draw')),
            'recordsTotal' => $totalData,
            'recordsFiltered' => $totalFiltered,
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
     * Edit payment record
     */
    public function edit($id): JsonResponse
    {
        $payment = Payment::findOrFail($id);
        return response()->json($payment);
    }

    /**
     * Delete payment
     */
    public function destroy($id)
    {
        Payment::where('id', $id)->delete();
        return response()->json('Deleted');
    }

    /* ------------------------------------------------------
    ✅ ✅ ONLINE EASYPAY PAYMENT + AUTO UPDATE
    ------------------------------------------------------ */

    public function initiatePayment(Request $request)
    {
        $payment = Payment::create([
            'customer_id' => $request->customer_id,
            'invoice_id' => $request->invoice_id,
            'payment_date' => now(),
            'amount_paid' => $request->amount,
            'status' => 'pending',
            'order_ref' => "ORD-" . time(),
        ]);

        $callbackUrl = route('payment.callback');

        $payload = [
            "storeId" => env('EASYPAY_STORE_ID'),
            "amount" => $payment->amount_paid,
            "paymentId" => $payment->id,
            "orderRefNum" => $payment->order_ref,
            "returnUrl" => $callbackUrl,
        ];

        return response()->json([
            'status' => 'success',
            'message' => 'Payment initiated',
            'payload' => $payload
        ]);
    }

    /**
     * ✅ Auto update when EasyPaisa sends callback
     */
    public function paymentCallback(Request $request)
    {
        $payment = Payment::find($request->paymentId);

        if (!$payment) {
            return response()->json(['error' => 'Payment not found'], 404);
        }

        if ($request->status === "PAID") {

            $payment->update([
                'status' => 'paid',
                'paid_at' => now(),
                'txn_id' => $request->transactionId ?? 'N/A'
            ]);

            // ✅ Auto mark invoice as paid
            if ($payment->invoice_id) {
                Invoice::where('id', $payment->invoice_id)
                    ->update(['payment_status' => 'paid']);
            }

        } else {
            $payment->update([
                'status' => 'failed'
            ]);
        }

        return response()->json(['message' => 'Payment status updated']);
    }

    public function redirectToEasyPaisa(Request $request)
{
    $customer_id = $request->customer;
    $invoice_id  = $request->invoice;
    $amount      = $request->amount;

    // ✅ Generate EasyPaisa required values
    $payload = [
        "storeId"     => "12345",
        "orderRefNum" => "INV-" . $invoice_id . "-" . time(),
        "paymentId"   => uniqid("EP_"),
        "amount"      => $amount,
        "returnUrl"   => route('payment.easypaisa.callback')
    ];

    // ✅ Redirect to Easypaisa Payment Page
    $url = "https://easypay.easypaisa.com.pk/easypay/Index.jsf?" .
        "storeId={$payload['storeId']}&" .
        "orderRefNum={$payload['orderRefNum']}&" .
        "paymentId={$payload['paymentId']}&" .
        "amount={$payload['amount']}&" .
        "returnUrl={$payload['returnUrl']}";

    return redirect()->away($url);
}


public function easyPaisaCallback(Request $request)
{
    // Easypaisa will send transaction result here
    // You need to verify its success or failure

    // Example:
    $response = $request->all();

    // Check if payment was successful
    if ($request->status == "success") {

        // Update your invoice/payment status
        // Invoice::where('id', $request->orderRefNum)->update(['status' => 'paid']);

        return "Payment Successful!";
    }

    return "Payment Failed!";
}

}

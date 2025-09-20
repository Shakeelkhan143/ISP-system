<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\Invoice;
use App\Models\Customer;
use App\Models\Package;
use Illuminate\Contracts\View\View;

class InvoiceController extends Controller
{
    /**
     * Redirect to invoice-management view.
     */
    public function InvoiceManagement(): View
    {
        $invoices = Invoice::all();
        $totalInvoices = $invoices->count();
        $paid = Invoice::where('status', 'paid')->count();
        $unpaid = Invoice::where('status', 'unpaid')->count();
        $partial = Invoice::where('status', 'partial')->count();

        return view('content.invoices-management.invoices-management', [
            'totalInvoices' => $totalInvoices,
            'paid' => $paid,
            'unpaid' => $unpaid,
            'partial' => $partial,
        ]);
    }

    /**
     * DataTable JSON listing.
     */
    public function index(Request $request): JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'customer_id',
            3 => 'package_id',
            4 => 'invoice_date',
            5 => 'due_date',
            6 => 'billing_month',
            7 => 'amount',
            8 => 'status'
        ];

        $totalData = Invoice::count();
        $totalFiltered = $totalData;

        $limit = $request->input('length');
        $start = $request->input('start');
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir = $request->input('order.0.dir') ?? 'desc';

        $query = Invoice::with(['customer','package']);

        if (!empty($request->input('search.value'))) {
            $search = $request->input('search.value');
            $query->where(function ($q) use ($search) {
                $q->where('id', 'LIKE', "%{$search}%")
                  ->orWhere('billing_month', 'LIKE', "%{$search}%")
                  ->orWhere('status', 'LIKE', "%{$search}%")
                  ->orWhereHas('customer', function ($q2) use ($search) {
                      $q2->where('name', 'LIKE', "%{$search}%");
                  })
                  ->orWhereHas('package', function ($q3) use ($search) {
                      $q3->where('name', 'LIKE', "%{$search}%");
                  });
            });

            $totalFiltered = $query->count();
        }

        $invoices = $query->orderBy($order, $dir)
            ->offset($start)
            ->limit($limit)
            ->get();

        $data = [];
        $ids = $start;

        foreach ($invoices as $invoice) {
            $data[] = [
                'id' => $invoice->id,
                'fake_id' => ++$ids,
                'customer_name' => $invoice->customer->name ?? '',
                'package_name' => $invoice->package->name ?? '',
                'invoice_date' => $invoice->invoice_date,
                'due_date' => $invoice->due_date,
                'billing_month' => $invoice->billing_month,
                'amount' => $invoice->amount,
                'status' => $invoice->status,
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
     * Store / Update invoice.
     */
    public function store(Request $request): JsonResponse
    {
        $invoiceId = $request->id;

        $validated = $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'package_id' => 'required|exists:packages,id',
            'invoice_date' => 'required|date',
            'due_date' => 'required|date',
            'billing_month' => 'required|string',
            'amount' => 'required|numeric',
            'status' => 'required|string|in:unpaid,paid,partial',
        ]);

        $invoice = Invoice::updateOrCreate(
            ['id' => $invoiceId],
            $validated
        );

        return response()->json($invoiceId ? 'Updated' : 'Created');
    }

    /**
     * Edit single invoice.
     */
    public function edit($id): JsonResponse
    {
        $invoice = Invoice::findOrFail($id);
        return response()->json($invoice);
    }

    /**
     * Delete invoice.
     */
    public function destroy($id): JsonResponse
    {
        Invoice::where('id', $id)->delete();
        return response()->json('Deleted');
    }
}

<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Contracts\View\View;
use Illuminate\Http\JsonResponse;
use App\Models\Invoice;
use App\Models\Customer;
use App\Models\Package;

class InvoiceController extends Controller
{
    public function InvoiceManagement(): View
    {
        $totalInvoices  = Invoice::count();
        $paidInvoices   = Invoice::where('status', 'paid')->count();
        $unpaidInvoices = Invoice::where('status', 'unpaid')->count();
        $partialInvoices= Invoice::where('status', 'partial')->count();

        $customers = Customer::all();
        $packages  = Package::all();

        return view('content.invoices-management.invoices-management', [
            'totalInvoices'   => $totalInvoices,
            'paidInvoices'    => $paidInvoices,
            'unpaidInvoices'  => $unpaidInvoices,
            'partialInvoices' => $partialInvoices,
            'customers'       => $customers,
            'packages'        => $packages,
        ]);
    }

    /**
     * DataTables JSON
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
            8 => 'status',
        ];

        $totalData = Invoice::count();
        $totalFiltered = $totalData;

        $limit = $request->input('length');
        $start = $request->input('start');
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir = $request->input('order.0.dir') ?? 'desc';

        $query = Invoice::with(['customer', 'package']); // eager load names

        if ($search = $request->input('search.value')) {
            $query->where(function ($q) use ($search) {
                $q->where('id', 'LIKE', "%{$search}%")
                    ->orWhere('billing_month', 'LIKE', "%{$search}%")
                    ->orWhere('status', 'LIKE', "%{$search}%");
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
                'id'            => $invoice->id,
                'fake_id'       => ++$ids,
                'customer_id'   => $invoice->customer_id,
                'package_id'    => $invoice->package_id,
                'customer_name' => optional($invoice->customer)->name,
                'package_name'  => optional($invoice->package)->name,
                'invoice_date'  => $invoice->invoice_date,
                'due_date'      => $invoice->due_date,
                'billing_month' => $invoice->billing_month,
                'amount'        => $invoice->amount,
                'status'        => $invoice->status,
                'action'        => '' // will be rendered in JS
            ];
        }

        return response()->json([
            'draw'            => intval($request->input('draw')),
            'recordsTotal'    => intval($totalData),
            'recordsFiltered' => intval($totalFiltered),
            'data'            => $data,
        ]);
    }

    /**
     * Store / update
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'customer_id' => 'required|integer',
            'package_id'  => 'required|integer',
            'invoice_date'=> 'required|date',
            'due_date'    => 'required|date',
            'billing_month'=>'required|string',
            'amount'      => 'required|numeric',
            'status'      => 'required|string',
        ]);

        $invoice = Invoice::updateOrCreate(
            ['id' => $request->input('id')],
            $validated
        );

        return response()->json([
            'success' => true,
            'message' => $request->input('id') ? 'Invoice updated successfully!' : 'Invoice created successfully!',
            'invoice' => $invoice
        ]);
    }

    public function edit($id): JsonResponse
    {
        $invoice = Invoice::findOrFail($id);
        return response()->json($invoice);
    }

    public function destroy($id): JsonResponse
    {
        Invoice::where('id', $id)->delete();
        return response()->json(['success' => true, 'message' => 'Invoice deleted']);
    }
}

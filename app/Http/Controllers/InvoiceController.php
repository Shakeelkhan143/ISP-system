<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Contracts\View\View;
use App\Models\Invoice;
use App\Models\Customer;
use App\Models\Subscription;
use Illuminate\Support\Str;

class InvoiceController extends Controller
{
  /**
   * Redirect to invoice-management view.
   *
   */
  public function InvoiceManagement(): View
  {
    $totalInvoices = Invoice::count();
    $paidInvoices = Invoice::where('status', 'paid')->count();
    $unpaidInvoices = Invoice::where('status', 'unpaid')->count();
    $overdueInvoices = Invoice::whereDate('due_date', '<', now())
                              ->where('status', 'unpaid')
                              ->count();

    // Fetch related data for dropdowns
    $customers = Customer::all();
    $subscriptions = Subscription::all();

    // Pass everything to view
    return view('content.invoices-management.invoices-management', [
        'totalInvoices' => $totalInvoices,
        'paidInvoices' => $paidInvoices,
        'unpaidInvoices' => $unpaidInvoices,
        'overdueInvoices' => $overdueInvoices,
        'customers' => $customers,
        'subscriptions' => $subscriptions,
    ]);
  }

  /**
   * Display a listing of the resource.
   *
   * @return \Illuminate\Http\JsonResponse
   */
  public function index(Request $request): JsonResponse
  {
    $columns = [
      1 => 'id',
      2 => 'customer_id',
      3 => 'subscription_id',
      4 => 'invoice_date',
      5 => 'billing_period',
      6 => 'package_fee',
      7 => 'additional_charges',
      8 => 'total_amount',
      9 => 'due_date',
      10 => 'status',
    ];

    $totalData = Invoice::count();
    $totalFiltered = $totalData;

    $limit = $request->input('length');
    $start = $request->input('start');
    $order = $columns[$request->input('order.0.column')] ?? 'id';
    $dir = $request->input('order.0.dir') ?? 'desc';

    $query = Invoice::with(['customer', 'subscription']);

    // Search handling
    if (!empty($request->input('search.value'))) {
      $search = $request->input('search.value');

      $query->where(function ($q) use ($search) {
        $q->where('id', 'LIKE', "%{$search}%")
          ->orWhere('invoice_date', 'LIKE', "%{$search}%")
          ->orWhere('billing_period', 'LIKE', "%{$search}%")
          ->orWhere('status', 'LIKE', "%{$search}%")
          ->orWhereHas('customer', function ($c) use ($search) {
            $c->where('name', 'LIKE', "%{$search}%");
          });
      });

      $totalFiltered = $query->count();
    }

    $invoices = $query
      ->orderBy($order, $dir)
      ->offset($start)
      ->limit($limit)
      ->get();

    $data = [];
    $ids = $start;

    foreach ($invoices as $invoice) {
      $data[] = [
        'id' => $invoice->id,
        'fake_id' => ++$ids,
        'customer_name' => $invoice->customer->customer_name ?? 'N/A',
        'subscription_id' => $invoice->subscription_id ?? 'N/A',
        'invoice_date' => $invoice->invoice_date,
        'billing_period' => $invoice->billing_period ?? 'N/A',
        'package_fee' => number_format($invoice->package_fee, 2),
        'additional_charges' => number_format($invoice->additional_charges, 2),
        'total_amount' => number_format($invoice->total_amount, 2),
        'due_date' => $invoice->due_date ?? 'N/A',
        'status' => ucfirst($invoice->status),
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
   * Show the form for creating a new resource.
   */
  public function create()
  {
    //
  }

  /**
   * Store a newly created or updated resource in storage.
   */
  public function store(Request $request)
  {
    $invoiceID = $request->id;

    $validated = $request->validate([
      'customer_id' => 'required|exists:customers,id',
      'subscription_id' => 'nullable|exists:subscriptions,id',
      'invoice_date' => 'required|date',
      'billing_period' => 'nullable|string',
      'package_fee' => 'required|numeric|min:0',
      'additional_charges' => 'nullable|numeric|min:0',
      'total_amount' => 'required|numeric|min:0',
      'due_date' => 'nullable|date',
      'status' => 'required|string|in:paid,unpaid,overdue',
    ]);

    Invoice::updateOrCreate(
      ['id' => $invoiceID],
      $validated
    );

    return response()->json($invoiceID ? 'Updated' : 'Created');
  }

  /**
   * Display the specified resource.
   */
  public function show($id)
  {
    //
  }

  /**
   * Show the form for editing the specified resource.
   */
  public function edit($id): JsonResponse
  {
    $invoice = Invoice::with(['customer', 'subscription'])->findOrFail($id);
    return response()->json($invoice);
  }

  /**
   * Update the specified resource in storage.
   */
  public function update(Request $request, $id)
  {
    //
  }

  /**
   * Remove the specified resource from storage.
   */
  public function destroy($id)
  {
    $invoice = Invoice::where('id', $id)->delete();
    return response()->json('Deleted');
  }
}

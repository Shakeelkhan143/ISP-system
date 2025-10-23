<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Contracts\View\View;
use App\Models\Customer;

class CustomerController extends Controller
{
    /**
     * Redirect to customer-management view.
     */
    public function CustomerManagement(): View
    {
        $customers = Customer::all();
        $totalCustomers = $customers->count();
        $activeCustomers = Customer::where('client_status', 'active')->count();
        $inactiveCustomers = Customer::where('client_status', 'inactive')->count();

        return view('content.customer-management.customer-management', [
            'totalCustomers' => $totalCustomers,
            'activeCustomers' => $activeCustomers,
            'inactiveCustomers' => $inactiveCustomers,
        ]);
    }

    /**
     * Display a listing of the customers (for DataTables).
     */
    public function index(Request $request): JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'customer_name',
            3 => 'cnic',
            4 => 'owner_name',
            5 => 'client_status',
            6 => 'whatsapp_number',
            7 => 'installation_date',
        ];

        $totalData = Customer::count();
        $totalFiltered = $totalData;

        $limit = $request->input('length');
        $start = $request->input('start');
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir = $request->input('order.0.dir') ?? 'desc';

        $query = Customer::query();

        // Search handling
        if (!empty($request->input('search.value'))) {
            $search = $request->input('search.value');
            $query->where(function ($q) use ($search) {
                $q->where('customer_name', 'LIKE', "%{$search}%")
                  ->orWhere('cnic', 'LIKE', "%{$search}%")
                  ->orWhere('owner_name', 'LIKE', "%{$search}%")
                  ->orWhere('whatsapp_number', 'LIKE', "%{$search}%");
            });

            $totalFiltered = $query->count();
        }

        $customers = $query
            ->orderBy($order, $dir)
            ->offset($start)
            ->limit($limit)
            ->get();

        $data = [];
        $ids = $start;

        foreach ($customers as $customer) {
            $data[] = [
                'id' => $customer->id,
                'fake_id' => ++$ids,
                'customer_name' => $customer->customer_name,
                'cnic' => $customer->cnic,
                'owner_name' => $customer->owner_name,
                'client_status' => $customer->client_status,
                'whatsapp_number' => $customer->whatsapp_number,
                'installation_date' => $customer->installation_date,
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
     * Store or update a customer.
     */
  public function store(Request $request): JsonResponse
{
    $customerID = $request->id;

    $validated = $request->validate([
        'customer_name'      => 'required|string|max:255',
        'cnic'               => 'nullable|string|max:25',
        'owner_name'         => 'nullable|string|max:255',
        'client_status'      => 'required|string|in:active,inactive',
        'floor'              => 'nullable|string|max:100',
        'service_address'    => 'nullable|string|max:255',
        'area'               => 'nullable|string|max:255',
        'pin_location'       => 'nullable|string|max:255',
        'whatsapp_number'    => 'required|string|max:20',
        'installation_date'  => 'nullable|date',
        'current_status'     => 'nullable|string|max:100',
    ]);

    if ($customerID) {
        Customer::updateOrCreate(['id' => $customerID], $validated);
        return response()->json('Updated');
    } else {
        $duplicate = Customer::where('customer_name', $request->customer_name)
            ->where('whatsapp_number', $request->whatsapp_number)
            ->first();

        if (!$duplicate) {
            Customer::create($validated);
            return response()->json('Created');
        } else {
            return response()->json(['message' => "already exists"], 422);
        }
    }
}

public function edit($id): JsonResponse
{
    $customer = Customer::findOrFail($id);
    return response()->json($customer);
}


    /**
     * Delete a customer.
     */
    public function destroy($id)
    {
        Customer::where('id', $id)->delete();
        return response()->json(['success' => true]);
    }
}

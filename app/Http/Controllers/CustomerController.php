<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\Customer;
use Illuminate\Support\Str;
use Illuminate\Contracts\View\View;

class CustomerController extends Controller
{
    /**
     * Redirect to customer-management view.
     */
    public function CustomerManagement(): View
    {
        $customers = Customer::all();
        $customerCount = $customers->count();
        $customersUnique = $customers->unique(['email']);
        $customerDuplicates = $customers->diff($customersUnique)->count();

        return view('customers.index', [
            'totalCustomer' => $customerCount,
            'customerDuplicates' => $customerDuplicates,
        ]);
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'name',
            3 => 'email',
            4 => 'cnic',
            5 => 'phone',
            6 => 'status',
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
                $q->where('id', 'LIKE', "%{$search}%")
                  ->orWhere('name', 'LIKE', "%{$search}%")
                  ->orWhere('email', 'LIKE', "%{$search}%")
                  ->orWhere('cnic', 'LIKE', "%{$search}%")
                  ->orWhere('phone', 'LIKE', "%{$search}%");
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
                'name' => $customer->name,
                'email' => $customer->email,
                'cnic' => $customer->cnic,
                'phone' => $customer->phone,
                'status' => $customer->status,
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
    public function create() {}

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
{
    $customerID = $request->id;
    $loginUserId = auth()->id(); // get currently logged-in user ID

    if ($customerID) {
        $customer = Customer::updateOrCreate(
            ['id' => $customerID],
            [
                'user_id' => $loginUserId, // store logged-in user ID
                'name' => $request->name,
                'email' => $request->email,
                'cnic' => $request->cnic,
                'phone' => $request->phone,
                'address' => $request->address,
                'pakagename' => $request->package_id,
                'status' => $request->status,
            ]
        );
        return response()->json('Updated');
    } else {
        $existingCustomer = Customer::where('email', $request->email)->first();

        if (empty($existingCustomer)) {
            $customer = Customer::create([
                'user_id' => $loginUserId, // store logged-in user ID
                'name' => $request->name,
                'email' => $request->email,
                'cnic' => $request->cnic,
                'phone' => $request->phone,
                'address' => $request->address,
                'pakagename' => $request->package_id,
                'status' => $request->status,
                // Remove password if customers don't need login
            ]);

            return response()->json('Created');
        } else {
            return response()->json(['message' => 'already exists'], 422);
        }
    }
}

    /**
     * Display the specified resource.
     */
    public function show($id) {}

    /**
     * Show the form for editing the specified resource.
     */
    public function edit($id): JsonResponse
    {
        $customer = Customer::findOrFail($id);
        return response()->json($customer);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id) {}

   
    public function destroy($id)
    {
        Customer::where('id', $id)->delete();
    }
}

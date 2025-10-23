<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\Inventory;
use App\Models\Customer;
use Illuminate\Contracts\View\View;
use function Laravel\Prompts\select;

class InventoryController extends Controller
{
    /**
     * Redirect to inventory-management view.
     */
    public function InventoryManagement(): View
    {
         $inventoryCount = Inventory::count();
    $available = Inventory::where('status', 'available')->count();
    $inUse = Inventory::where('status', 'in-use')->count();
    $damaged = Inventory::where('condition', 'damaged')->count();

    // 👇 Add this line to fix the error
    $customers = Customer::all();

    return view('content.inventory-management.inventory-management', [
        'totalInventory' => $inventoryCount,
        'available' => $available,
        'inUse' => $inUse,
        'damaged' => $damaged,
        'customers' => $customers, // 👈 Pass it to your Blade
    ]);
    }

    /**
     * Display a listing of inventory (DataTable AJAX).
     */
    public function index(Request $request): JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'inventory_name',
            3 => 'model',
            4 => 'serial_no',
            5 => 'condition',
            6 => 'asset_category',
            7 => 'location',
            8 => 'status',
        ];

        $totalData = Inventory::count();
        $totalFiltered = $totalData;

        $limit = $request->input('length');
        $start = $request->input('start');
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir = $request->input('order.0.dir') ?? 'desc';

        $query = Inventory::with('customer');

        // Search
        if (!empty($request->input('search.value'))) {
            $search = $request->input('search.value');
            $query->where(function ($q) use ($search) {
                $q->where('inventory_name', 'LIKE', "%{$search}%")
                    ->orWhere('model', 'LIKE', "%{$search}%")
                    ->orWhere('serial_no', 'LIKE', "%{$search}%")
                    ->orWhere('location', 'LIKE', "%{$search}%")
                    ->orWhere('asset_category', 'LIKE', "%{$search}%")
                    ->orWhere('status', 'LIKE', "%{$search}%");
            });

            $totalFiltered = $query->count();
        }

        $inventories = $query->orderBy($order, $dir)
            ->offset($start)
            ->limit($limit)
            ->get();

        $data = [];
        $ids = $start;

        foreach ($inventories as $inv) {
            $data[] = [
                'id' => $inv->id,
                'fake_id' => ++$ids,
                'inventory_name' => $inv->inventory_name,
                'model' => $inv->model,
                'serial_no' => $inv->serial_no,
                'condition' => $inv->condition,
                'asset_category' => $inv->asset_category,
                'location' => $inv->location,
                'status' => $inv->status,
                'customer' => $inv->customer?->customer_name ?? 'N/A',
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
     * Store or update inventory record.
     */
    public function store(Request $request)
{
    // Laravel validation
    $validated = $request->validate([
        'inventory_name' => 'required|string|max:255',
        'status' => 'required|string|max:100',
        'model' => 'nullable|string|max:255',
        'serial_no' => 'nullable|string|max:255',
        'condition' => 'nullable|string|max:255',
        'asset_category' => 'nullable|string|max:255',
        'location' => 'nullable|string|max:255',
        'pin_location' => 'nullable|string|max:255',
        'customer_id' => 'nullable|exists:customers,id',
        'for_office_use' => 'nullable|boolean',
    ]);

    $inventory = Inventory::updateOrCreate(
        ['id' => $request->id],
        [
            'inventory_name' => $validated['inventory_name'],
            'model' => $request->model,
            'serial_no' => $request->serial_no,
            'condition' => $request->condition,
            'asset_category' => $request->asset_category,
            'location' => $request->location,
            'pin_location' => $request->pin_location,
            'for_office_use' => $request->for_office_use ?? false,
            'customer_id' => $request->customer_id,
            'status' => $validated['status'] ?? 'available',
        ]
    );

    return response()->json([
        'status' => $request->id ? 'updated' : 'created'
    ]);
}


    /**
     * Edit inventory record (fetch for modal).
     */
    public function edit($id): JsonResponse
    {
        $inventory = Inventory::findOrFail($id);
        return response()->json($inventory);
    }

    /**
     * Delete inventory record.
     */
    public function destroy($id)
    {
        Inventory::where('id', $id)->delete();
        return response()->json('Deleted');
    }
}

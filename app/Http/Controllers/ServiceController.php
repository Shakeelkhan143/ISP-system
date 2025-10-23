<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\Service;
use Illuminate\Contracts\View\View;

class ServiceController extends Controller
{
    /**
     * Redirect to service-management view.
     */
    public function ServiceManagement(): View
    {
        $services = Service::all();
        $serviceCount = $services->count();
        $withCharges = Service::whereNotNull('installation_charges')->count();
        $withoutCharges = Service::whereNull('installation_charges')->count();
        $uniqueCategories = $services->unique('category')->count();

        return view('content.service-management.service-management', [
            'totalService' => $serviceCount,
            'withCharges' => $withCharges,
            'withoutCharges' => $withoutCharges,
            'uniqueCategories' => $uniqueCategories,
        ]);
    }

    /**
     * Display a listing of the resource (DataTables AJAX).
     */
    public function index(Request $request): JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'service_name',
            3 => 'description',
            4 => 'category',
            5 => 'installation_charges',
        ];

        $totalData = Service::count();
        $totalFiltered = $totalData;

        $limit = $request->input('length');
        $start = $request->input('start');
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir = $request->input('order.0.dir') ?? 'desc';

        $query = Service::query();

        // Search handling
        if (!empty($request->input('search.value'))) {
            $search = $request->input('search.value');
            $query->where(function ($q) use ($search) {
                $q->where('id', 'LIKE', "%{$search}%")
                  ->orWhere('service_name', 'LIKE', "%{$search}%")
                  ->orWhere('description', 'LIKE', "%{$search}%")
                  ->orWhere('category', 'LIKE', "%{$search}%")
                  ->orWhere('installation_charges', 'LIKE', "%{$search}%");
            });
            $totalFiltered = $query->count();
        }

        $services = $query->orderBy($order, $dir)
            ->offset($start)
            ->limit($limit)
            ->get();

        $data = [];
        $ids = $start;

        foreach ($services as $service) {
            $data[] = [
                'id' => $service->id,
                'fake_id' => ++$ids, // counter for JS
                'service_name' => $service->service_name,
                'description' => $service->description,
                'category' => $service->category,
                'installation_charges' => $service->installation_charges,
                'action' => null, // JS renders buttons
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
     * Store or update a service.
     */
    public function store(Request $request)
    {
        $serviceID = $request->id;

        if ($serviceID) {
            // Update existing
            $service = Service::updateOrCreate(
                ['id' => $serviceID],
                [
                    'service_name' => $request->service_name,
                    'description' => $request->description,
                    'category' => $request->category,
                    'installation_charges' => $request->installation_charges,
                ]
            );

            return response()->json('Updated');
        } else {
            // Create new
            $service = Service::create([
                'service_name' => $request->service_name,
                'description' => $request->description,
                'category' => $request->category,
                'installation_charges' => $request->installation_charges,
            ]);

            return response()->json('Created');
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
        $service = Service::findOrFail($id);
        return response()->json($service);
    }

    /**
     * Update the specified resource (not needed, handled by store).
     */
    public function update(Request $request, $id) {}

    /**
     * Remove the specified resource.
     */
    public function destroy($id): JsonResponse
    {
        $service = Service::findOrFail($id);
        $service->delete();

        return response()->json(['status' => 'Deleted']);
    }
}

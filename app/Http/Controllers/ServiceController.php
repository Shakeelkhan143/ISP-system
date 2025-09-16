<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\Service;
use Illuminate\Contracts\View\View;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class ServiceController extends Controller
{
    public function ServiceManagement(): View
    {
        $services = Service::all();

        $serviceCount      = $services->count();
        $servicesUnique    = $services->unique('name');
        $serviceDuplicates = $services->diff($servicesUnique)->count();

        // assuming you have a 'status' column with values 'verified' and 'pending'
        $verifiedCount = $services->where('status', 'verified')->count();
        $pendingCount  = $services->where('status', 'pending')->count();

        return view('content.service-management.service-management', [
            'totalService'      => $serviceCount,
            'serviceDuplicates' => $serviceDuplicates,
            'verifiedCount'     => $verifiedCount,
            'pendingCount'      => $pendingCount,
        ]);
    }

    public function index(Request $request): JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'name',
            3 => 'price',
            4 => 'description',
        ];

        $totalData = Service::count();
        $totalFiltered = $totalData;

        $limit = $request->input('length', 10);
        $start = $request->input('start', 0);
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir = $request->input('order.0.dir') ?? 'desc';

        $query = Service::query();

        if (!empty($request->input('search.value'))) {
            $search = $request->input('search.value');
            $query->where(function ($q) use ($search) {
                $q->where('id', 'LIKE', "%{$search}%")
                    ->orWhere('name', 'LIKE', "%{$search}%")
                    ->orWhere('price', 'LIKE', "%{$search}%")
                    ->orWhere('description', 'LIKE', "%{$search}%");
            });
            $totalFiltered = $query->count();
        }

        $services = $query
            ->orderBy($order, $dir)
            ->offset($start)
            ->limit($limit)
            ->get();

        $data = [];
        $ids = $start;

        foreach ($services as $service) {
            $data[] = [
                'id'          => $service->id,
                'fake_id'     => ++$ids,
                'name'        => $service->name,
                'price'       => $service->price,
                'description' => $service->description,
            ];
        }

        return response()->json([
            'draw'            => intval($request->input('draw')),
            'recordsTotal'    => intval($totalData),
            'recordsFiltered' => intval($totalFiltered),
            'data'            => $data,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'name'        => 'required|string|max:255',
                'price'       => 'required',
                'description' => 'nullable|string',
                'id'          => 'nullable|integer',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'message' => 'validation_failed',
                    'errors'  => $validator->errors()
                ], 422);
            }

            $serviceID = $request->input('id');

            // update
            if ($serviceID) {
                $exists = Service::where('name', $request->name)
                    ->where('id', '!=', $serviceID)
                    ->exists();

                if ($exists) {
                    return response()->json(['message' => 'already_exists'], 422);
                }

                $service = Service::updateOrCreate(
                    ['id' => $serviceID],
                    [
                        'name'        => $request->name,
                        'price'       => $request->price,
                        'description' => $request->description,
                    ]
                );

                return response()->json(['status' => 'Updated', 'service' => $service], 200);
            }

            // create new
            $exists = Service::where('name', $request->name)->exists();
            if ($exists) {
                return response()->json(['message' => 'already_exists'], 422);
            }

            $service = Service::create([
                'name'        => $request->name,
                'price'       => $request->price,
                'description' => $request->description,
            ]);

            return response()->json(['status' => 'Created', 'service' => $service], 201);
        } catch (\Exception $e) {
            Log::error('ServiceController@store error: '.$e->getMessage(), [
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'message' => 'server_error',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    public function edit($id): JsonResponse
    {
        $service = Service::findOrFail($id);
        return response()->json($service);
    }

    public function destroy($id): JsonResponse
    {
        try {
            Service::where('id', $id)->delete();
            return response()->json(['status' => 'deleted'], 200);
        } catch (\Exception $e) {
            Log::error('ServiceController@destroy error: '.$e->getMessage(), [
                'trace' => $e->getTraceAsString()
            ]);
            return response()->json(['message' => 'server_error', 'error' => $e->getMessage()], 500);
        }
    }
}

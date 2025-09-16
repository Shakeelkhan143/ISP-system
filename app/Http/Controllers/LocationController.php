<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\Location;
use Illuminate\Contracts\View\View;

class LocationController extends Controller
{
    /**
     * Redirect to location-management view.
     */
    public function LocationManagement(): View
    {
        $locations     = Location::all();
        $locationCount = $locations->count();

        // ✅ Count locations with and without postal code
        $withPostalCode    = Location::whereNotNull('postal_code')->count();
        $missingPostalCode = Location::whereNull('postal_code')->count();

        // Count duplicate locations by name+city+area
        $locationsUnique    = $locations->unique(fn ($loc) => $loc->name.$loc->city.$loc->area);
        $locationDuplicates = $locations->diff($locationsUnique)->count();

        return view('content.location-management.location-management', [
            'totalLocations'     => $locationCount,
            'withPostalCode'     => $withPostalCode,
            'missingPostalCode'  => $missingPostalCode,
            'locationDuplicates' => $locationDuplicates,
        ]);
    }

    /**
     * DataTables listing.
     */
    public function index(Request $request): JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'name',
            3 => 'city',
            4 => 'area',
            5 => 'postal_code',
            6 => 'description'
        ];

        $totalData     = Location::count();
        $totalFiltered = $totalData;

        $limit = $request->input('length');
        $start = $request->input('start');
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir   = $request->input('order.0.dir') ?? 'desc';

        $query = Location::query();

        // 🔹 Search
        if (!empty($request->input('search.value'))) {
            $search = $request->input('search.value');
            $query->where(function ($q) use ($search) {
                $q->where('id', 'LIKE', "%{$search}%")
                  ->orWhere('name', 'LIKE', "%{$search}%")
                  ->orWhere('city', 'LIKE', "%{$search}%")
                  ->orWhere('area', 'LIKE', "%{$search}%")
                  ->orWhere('postal_code', 'LIKE', "%{$search}%")
                  ->orWhere('description', 'LIKE', "%{$search}%");
            });

            $totalFiltered = $query->count();
        }

        $locations = $query
            ->orderBy($order, $dir)
            ->offset($start)
            ->limit($limit)
            ->get();

        $data = [];
        $ids  = $start;

        foreach ($locations as $location) {
            $data[] = [
                'id'          => $location->id,
                'fake_id'     => ++$ids,
                'name'        => $location->name,
                'city'        => $location->city,
                'area'        => $location->area,
                'postal_code' => $location->postal_code,
                'description' => $location->description,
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
     * Store (create or update) location.
     */
    public function store(Request $request): JsonResponse
    {
        $locationID = $request->id;

        // 🔹 Check duplicates only on create
        $duplicate = Location::where('name', $request->name)
            ->where('city', $request->city)
            ->where('area', $request->area)
            ->first();

        if ($locationID) {
            // 🔹 update existing location
            Location::updateOrCreate(
                ['id' => $locationID],
                [
                    'name'        => $request->name,
                    'city'        => $request->city,
                    'area'        => $request->area,
                    'postal_code' => $request->postal_code,
                    'description' => $request->description,
                ]
            );

            return response()->json([
                'status'  => 'success',
                'message' => 'Updated successfully'
            ]);
        } else {
            if ($duplicate) {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Location already exists'
                ], 422);
            }

            Location::create([
                'name'        => $request->name,
                'city'        => $request->city,
                'area'        => $request->area,
                'postal_code' => $request->postal_code,
                'description' => $request->description,
            ]);

            return response()->json([
                'status'  => 'success',
                'message' => 'Created successfully'
            ]);
        }
    }

    /**
     * Edit single location.
     */
    public function edit($id): JsonResponse
    {
        $location = Location::findOrFail($id);
        return response()->json($location);
    }

    /**
     * Delete location.
     */
    public function destroy($id): JsonResponse
    {
        Location::where('id', $id)->delete();
        return response()->json(['status' => 'success', 'message' => 'Deleted']);
    }
}

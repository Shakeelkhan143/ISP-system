<?php

namespace App\Http\Controllers;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Contracts\View\View;
use App\Models\Package;

class PackageController extends Controller
{
    /**
     * Redirect to package management view
     */
    public function PackageManagement(): View
    {
        $totalPackages = Package::count();
        return view('packages.index', [
            'totalPackages' => $totalPackages
        ]);
    }

    /**
     * DataTable: listing packages
     */
    public function index(Request $request): JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'name',
            3 => 'servicename',
            4 => 'location',
            5 => 'speed',
            6 => 'price',
        ];

        $totalData = Package::count();
        $totalFiltered = $totalData;

        $limit = $request->input('length');
        $start = $request->input('start');
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir = $request->input('order.0.dir') ?? 'asc';

        $query = Package::query();

        if (!empty($request->input('search.value'))) {
            $search = $request->input('search.value');
            $query->where(function ($q) use ($search) {
                $q->where('id', 'LIKE', "%{$search}%")
                  ->orWhere('name', 'LIKE', "%{$search}%")
                  ->orWhere('speed', 'LIKE', "%{$search}%")
                  ->orWhere('price', 'LIKE', "%{$search}%")
                  ->orWhere('location', 'LIKE', "%{$search}%")
                  ->orWhere('servicename', 'LIKE', "%{$search}%");
            });

            $totalFiltered = $query->count();
        }

        $packages = $query
            ->orderBy($order, $dir)
            ->offset($start)
            ->limit($limit)
            ->get();

        $data = [];
        $ids = $start;

        foreach ($packages as $package) {
            $data[] = [
                'id' => $package->id,
                'fake_id' => ++$ids,
                'name' => $package->name,
                'servicename' => $package->servicename,
                'location' => $package->location,
                'speed' => $package->speed,
                'duration' => $package->duration,
                'price' => $package->price,
                'description' => $package->description,
                'action' => '',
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
     * Store or update package
     */
   public function store(Request $request): JsonResponse
{
    $request->validate([
        'servicename' => 'required|string|max:255',
        'name' => 'required|string|max:255',
        'location' => 'required|string|max:255',
        'speed' => 'required|string|max:50',
        'duration' => 'nullable|string|max:50',
        'price' => 'required|numeric',
        'description' => 'nullable|string',
    ]);

    try {
        $packageID = $request->id;

        if ($packageID) {
            // Update existing package
            $existingPackage = Package::where('name', $request->name)
                ->where('location', $request->location)
                ->where('id', '!=', $packageID)
                ->first();

            if ($existingPackage) {
                return response()->json(['message' => 'Package already exists'], 422);
            }

            $package = Package::updateOrCreate(
                ['id' => $packageID],
                $request->only('servicename', 'name', 'location', 'speed', 'duration', 'price', 'description')
            );

            return response()->json(['message' => 'Updated']);
        } else {
            // Check duplicate for new package
            $existingPackage = Package::where('name', $request->name)
                ->where('location', $request->location)
                ->first();

            if ($existingPackage) {
                return response()->json(['message' => 'Package already exists'], 422);
            }

            $package = Package::create($request->only(
                'servicename', 'name', 'location', 'speed', 'duration', 'price', 'description'
            ));

            return response()->json(['message' => 'Created']);
        }
    } catch (\Exception $e) {
        return response()->json(['message' => 'Server Error: ' . $e->getMessage()], 500);
    }
}


    /**
     * Show the package for editing
     */
    
    public function edit($id): JsonResponse
    {
        $package = Package::findOrFail($id);
        return response()->json($package);
    }

    /**
     * Delete package
     */
    public function destroy($id)
    {
        Package::where('id', $id)->delete();
        return response()->json(['message' => 'Deleted']);
    }
}

<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\Package;
use Illuminate\Contracts\View\View;

class PackageController extends Controller
{
  /**
   * Redirect to package-management view.
   */
  public function PackageManagement(): View
  {
      $packages = Package::all();
    $totalPackages = $packages->count();

    // Packages having description
    $withDescription = Package::whereNotNull('description')->count();

    // Packages without description
    $withoutDescription = Package::whereNull('description')->count();

    // Unique & duplicate packages (based on name)
    $uniquePackages = $packages->unique(['package_name']);
    $duplicatePackages = $packages->diff($uniquePackages)->count();

    // All considered active (no status column in table)
    $activePackages = $totalPackages;

    return view('content.package-management.package-management', [
        'totalPackages' => $totalPackages,
        'withDescription' => $withDescription,
        'withoutDescription' => $withoutDescription,
        'duplicatePackages' => $duplicatePackages,
        'activePackages' => $activePackages,
    ]);
  }

  /**
   * Display a listing of the resource.
   */
  public function index(Request $request): JsonResponse
  {
    $columns = [
      1 => 'id',
      2 => 'package_name',
      3 => 'category',
      4 => 'area',
      5 => 'speed',
      6 => 'data_limit',
      7 => 'monthly_fee',
    ];

    $totalData = Package::count();
    $totalFiltered = $totalData;

    $limit = $request->input('length');
    $start = $request->input('start');
    $order = $columns[$request->input('order.0.column')] ?? 'id';
    $dir = $request->input('order.0.dir') ?? 'desc';

    $query = Package::query();

    if (!empty($request->input('search.value'))) {
      $search = $request->input('search.value');

      $query->where(function ($q) use ($search) {
        $q->where('id', 'LIKE', "%{$search}%")
          ->orWhere('package_name', 'LIKE', "%{$search}%")
          ->orWhere('category', 'LIKE', "%{$search}%")
          ->orWhere('area', 'LIKE', "%{$search}%")
          ->orWhere('speed', 'LIKE', "%{$search}%")
          ->orWhere('data_limit', 'LIKE', "%{$search}%")
          ->orWhere('monthly_fee', 'LIKE', "%{$search}%");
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
        'package_name' => $package->package_name,
        'description' => $package->description,
        'category' => $package->category,
        'area' => $package->area,
        'speed' => $package->speed,
        'data_limit' => $package->data_limit,
        'monthly_fee' => $package->monthly_fee,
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
   * Store or update a package.
   */
  public function store(Request $request)
  {
    $packageID = $request->id;

    if ($packageID) {
      // Update existing package
      Package::updateOrCreate(
        ['id' => $packageID],
        [
          'package_name' => $request->package_name,
          'description' => $request->description,
          'category' => $request->category,
          'area' => $request->area,
          'speed' => $request->speed,
          'data_limit' => $request->data_limit,
          'monthly_fee' => $request->monthly_fee,
        ]
      );

      return response()->json('Updated');
    } else {
      // Create new package (avoid duplicates)
      $existing = Package::where('package_name', $request->package_name)->first();

      if (empty($existing)) {
        Package::create([
          'package_name' => $request->package_name,
          'description' => $request->description,
          'category' => $request->category,
          'area' => $request->area,
          'speed' => $request->speed,
          'data_limit' => $request->data_limit,
          'monthly_fee' => $request->monthly_fee,
        ]);

        return response()->json('Created');
      } else {
        return response()->json(['message' => "already exists"], 422);
      }
    }
  }

  /**
   * Edit a specific package.
   */
  public function edit($id): JsonResponse
  {
    $package = Package::findOrFail($id);
    return response()->json($package);
  }

  /**
   * Remove a package from storage.
   */
  public function destroy($id)
  {
    Package::where('id', $id)->delete();
    return response()->json('Deleted');
  }
}

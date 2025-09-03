<?php

namespace App\Http\Controllers;

use App\Models\Package;
use Illuminate\Http\Request;

class PackageController extends Controller
{
    public function index()
    {
        return Package::with(['service','paymentPlans'])->get();
    }

    public function store(Request $request)
    {
        $package = Package::create($request->all());
        
        return response()->json($package, 201);
    }

    public function show(Package $package)
    {
        return $package->load(['service','paymentPlans']);
    }

    public function update(Request $request, Package $package)
    {
        $package->update($request->all());
        return response()->json($package, 200);
    }

    public function destroy(Package $package)
    {
        $package->delete();
        return response()->json(null, 204);
    }
}

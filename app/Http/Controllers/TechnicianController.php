<?php

namespace App\Http\Controllers;

use App\Models\Technician;
use Illuminate\Http\Request;

class TechnicianController extends Controller
{
    public function index()
    {
        return Technician::all();
    }

    public function store(Request $request)
    {
        $technician = Technician::create($request->all());
        return response()->json($technician, 201);
    }

    public function show(Technician $technician)
    {
        return $technician;
    }

    public function update(Request $request, Technician $technician)
    {
        $technician->update($request->all());
        return response()->json($technician, 200);
    }

    public function destroy(Technician $technician)
    {
        $technician->delete();
        return response()->json(null, 204);
    }
}

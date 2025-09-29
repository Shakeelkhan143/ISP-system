<?php

namespace App\Http\Controllers;

use App\Models\Technician;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Contracts\View\View;
use Illuminate\Support\Facades\Validator;

class TechnicianController extends Controller
{
    public function TechnicianManagement(): View
    {
        $technicians = Technician::all();
        $totalTechnician = $technicians->count();

        $verifiedTechnicians = 0; // if you have verified column, update accordingly
        $notVerifiedTechnicians = 0;

        $duplicateTechnicians = $technicians->count() - $technicians->unique('email')->count();

        return view('content.technician-management.technician-managemant', [
            'totalTechnician' => $totalTechnician,
            'verifiedTechnicians' => $verifiedTechnicians,
            'notVerifiedTechnicians' => $notVerifiedTechnicians,
            'duplicateTechnicians' => $duplicateTechnicians
        ]);
    }

    public function index(Request $request): JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'name',
            3 => 'email',
            4 => 'phone',
            5 => 'specialization',
        ];

        $totalData = Technician::count();
        $totalFiltered = $totalData;

        $limit = $request->input('length', 10);
        $start = $request->input('start', 0);
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir = $request->input('order.0.dir') ?? 'desc';

        $query = Technician::query();

        if (!empty($request->input('search.value'))) {
            $search = $request->input('search.value');
            $query->where(function($q) use ($search) {
                $q->where('id', 'LIKE', "%{$search}%")
                  ->orWhere('name', 'LIKE', "%{$search}%")
                  ->orWhere('email', 'LIKE', "%{$search}%")
                  ->orWhere('phone', 'LIKE', "%{$search}%")
                  ->orWhere('specialization', 'LIKE', "%{$search}%");
            });
            $totalFiltered = $query->count();
        }

        $technicians = $query->orderBy($order, $dir)->offset($start)->limit($limit)->get();

        $data = [];
        $ids = $start;
        foreach ($technicians as $tech) {
            $data[] = [
                'id' => $tech->id,
                'fake_id' => ++$ids,
                'name' => $tech->name,
                'email' => $tech->email,
                'phone' => $tech->phone,
                'specialization' => $tech->specialization,
            ];
        }

        return response()->json([
            'draw' => intval($request->input('draw')),
            'recordsTotal' => intval($totalData),
            'recordsFiltered' => intval($totalFiltered),
            'data' => $data,
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'required|string|max:20',
            'specialization' => 'required|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $techID = $request->id;

        if ($techID) {
            $existing = Technician::where('email', $request->email)->where('id', '!=', $techID)->first();
            if ($existing) {
                return response()->json(['errors' => ['email' => ['Email already exists!']]], 422);
            }

            Technician::updateOrCreate(
                ['id' => $techID],
                $request->only(['name', 'email', 'phone', 'specialization'])
            );
            return response()->json(['message' => 'Technician updated successfully!']);
        } else {
            if (Technician::where('email', $request->email)->exists()) {
                return response()->json(['errors' => ['email' => ['Email already exists!']]], 422);
            }
            Technician::create($request->only(['name', 'email', 'phone', 'specialization']));
            return response()->json(['message' => 'Technician created successfully!']);
        }
    }

    public function edit($id): JsonResponse
    {
        $tech = Technician::findOrFail($id);
        return response()->json($tech);
    }

    public function destroy($id)
    {
        Technician::destroy($id);
        return response()->json(['message' => 'Technician deleted successfully!']);
    }
}

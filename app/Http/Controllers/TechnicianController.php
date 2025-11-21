<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\Technician;
use Illuminate\Support\Str;
use Illuminate\Contracts\View\View;

class TechnicianController extends Controller
{
    /**
     * Redirect to technician-management view.
     */
    public function TechnicianManagement(): View
    {
        $technicians = Technician::all();
        $technicianCount = $technicians->count();

        $active = Technician::where('status', 'active')->count();
        $inactive = Technician::where('status', 'inactive')->count();

        $specializedCount = Technician::whereNotNull('specialization')
            ->where('specialization', '!=', '')
            ->count();

        $uniqueEmails = $technicians->unique(['email']);
        $duplicates = $technicians->diff($uniqueEmails)->count();

        return view('content.technician-management.technician-managemant', [
            'totalTechnicians' => $technicianCount,
            'active' => $active,
            'inactive' => $inactive,
            'duplicateEmails' => $duplicates,
            'specializedCount' => $specializedCount,
        ]);
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'first_name',
            3 => 'last_name',
            4 => 'email',
            5 => 'status',
        ];

        $totalData = Technician::count();
        $totalFiltered = $totalData;

        $limit = $request->input('length');
        $start = $request->input('start');
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir = $request->input('order.0.dir') ?? 'desc';

        $query = Technician::query();

        if (!empty($request->input('search.value'))) {
            $search = $request->input('search.value');

            $query->where(function ($q) use ($search) {
                $q->where('id', 'LIKE', "%{$search}%")
                    ->orWhere('first_name', 'LIKE', "%{$search}%")
                    ->orWhere('last_name', 'LIKE', "%{$search}%")
                    ->orWhere('email', 'LIKE', "%{$search}%")
                    ->orWhere('status', 'LIKE', "%{$search}%");
            });

            $totalFiltered = $query->count();
        }

        $technicians = $query
            ->orderBy($order, $dir)
            ->offset($start)
            ->limit($limit)
            ->get();

        $data = [];
        $ids = $start;

        foreach ($technicians as $tech) {
            $data[] = [
                'id' => $tech->id,
                'fake_id' => ++$ids,
                'first_name' => $tech->first_name,
                'last_name' => $tech->last_name,
                'email' => $tech->email,
                'phone' => $tech->phone,
                'specialization' => $tech->specialization,
                'status' => $tech->status,
                'hire_date' => $tech->hire_date,
            ];
        }

        return response()->json([
            'draw' => intval($request->input('draw')),
            'recordsTotal' => intval($totalData),
            'recordsFiltered' => intval($totalFiltered),
            'data' => $data,
        ]);
    }

    public function create() {}

    public function store(Request $request)
    {
        $techID = $request->id;

        if ($techID) {
            Technician::updateOrCreate(
                ['id' => $techID],
                [
                    'first_name' => $request->first_name,
                    'last_name' => $request->last_name,
                    'email' => $request->email,
                    'phone' => $request->phone,
                    'specialization' => $request->specialization,
                    'status' => $request->status,
                    'hire_date' => $request->hire_date,
                ]
            );

            return response()->json('Updated');
        } else {
            $existing = Technician::where('email', $request->email)
                ->orWhere('phone', $request->phone)
                ->first();

            if (empty($existing)) {
                Technician::create([
                    'first_name' => $request->first_name,
                    'last_name' => $request->last_name,
                    'email' => $request->email,
                    'phone' => $request->phone,
                    'specialization' => $request->specialization,
                    'status' => $request->status,
                    'hire_date' => $request->hire_date,
                ]);

                return response()->json('Created');
            } else {
                return response()->json(['message' => "Email or Phone already exists"], 422);
            }
        }
    }

    public function show($id) {}

    public function edit($id): JsonResponse
    {
        $tech = Technician::findOrFail($id);
        return response()->json($tech);
    }

    public function update(Request $request, $id) {}

    public function destroy($id)
    {
        Technician::findOrFail($id)->delete();
        return response()->json('Deleted');
    }

    /**
     * Check for duplicate technician by email or phone (AJAX)
     */
    public function checkDuplicate(Request $request)
    {
        $email = $request->input('email');
        $phone = $request->input('phone');
        $techId = $request->input('id'); // Optional for edit

        $query = Technician::where(function ($q) use ($email, $phone) {
            $q->where('email', $email)
              ->orWhere('phone', $phone);
        });

        if ($techId) {
            $query->where('id', '!=', $techId);
        }

        $exists = $query->exists();

        return response()->json(['exists' => $exists]);
    }
}

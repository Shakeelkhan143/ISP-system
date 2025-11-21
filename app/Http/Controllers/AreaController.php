<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Contracts\View\View;
use App\Models\Area;
use App\Models\User; // Assuming technicians are stored in the users table

class AreaController extends Controller
{
    /**
     * Redirect to area-management view.
     */
    public function AreaManagement(): View
    {
        $areaCount = Area::count();
        $active = Area::where('status', 'active')->count();
        $inactive = Area::where('status', 'inactive')->count();
        $technicians = User::where('is_technician', 1)->get(); // fetch all technicians for select dropdown

        return view('content.area-management.area-management', [
            'totalArea' => $areaCount,
            'active' => $active,
            'inactive' => $inactive,
            'technicians' => $technicians
        ]);
    }

    /**
     * Display a listing of areas for DataTables.
     */
    public function index(Request $request): JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'area_name',
            3 => 'area_code',
            4 => 'status',
        ];

        $totalData = Area::count();
        $totalFiltered = $totalData;

        $limit = (int) $request->input('length', 10);
        $start = (int) $request->input('start', 0);
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir = $request->input('order.0.dir') ?? 'desc';

        $query = Area::with('technician'); // eager load technician

        if (!empty($request->input('search.value'))) {
            $search = $request->input('search.value');
            $query->where(function ($q) use ($search) {
                $q->where('area_name', 'LIKE', "%{$search}%")
                  ->orWhere('area_code', 'LIKE', "%{$search}%")
                  ->orWhere('status', 'LIKE', "%{$search}%");
            });

            $totalFiltered = $query->count();
        }

        $areas = $query->orderBy($order, $dir)
            ->offset($start)
            ->limit($limit)
            ->get();

        $data = [];
        $ids = $start;
        foreach ($areas as $area) {
            $data[] = [
                'id' => $area->id,
                'fake_id' => ++$ids,
                'area_name' => $area->area_name,
                'area_code' => $area->area_code,
                'status' => $area->status,
                'technician_name' => $area->technician ? $area->technician->name : '-', // ✅ Full name
                'technician_id' => $area->technician_id, // for edit form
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
     * Store or update an area.
     */
    public function store(Request $request)
    {
        $areaID = $request->id;

        // prevent duplicate area_code on create
        if (empty($areaID) && Area::where('area_code', $request->area_code)->exists()) {
            return response()->json(['message' => 'Area code already exists'], 422);
        }

        $area = Area::updateOrCreate(
            ['id' => $areaID],
            [
                'area_name' => $request->area_name,
                'area_code' => $request->area_code,
                'status' => $request->status ?? 'active',
                'description' => $request->description ?? null,
                'technician_id' => $request->technician_id,
            ]
        );

        return response()->json($areaID ? 'Updated' : 'Created');
    }

    /**
     * Fetch area data for editing.
     */
    public function edit($id): JsonResponse
    {
        $area = Area::findOrFail($id);
        return response()->json($area);
    }

    /**
     * Remove the specified area.
     */
    public function destroy($id)
    {
        Area::where('id', $id)->delete();
        return response()->json('Deleted');
    }
}

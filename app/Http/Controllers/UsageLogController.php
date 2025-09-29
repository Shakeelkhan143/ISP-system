<?php

namespace App\Http\Controllers;

use App\Models\UsageLog;
use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Contracts\View\View;
use Illuminate\Validation\Rule;

class UsageLogController extends Controller
{
    public function UsageLogManagement(): View
    {
        $logs        = UsageLog::all();
        $totalLogs   = $logs->count();
        $todayLogs   = UsageLog::whereDate('log_date', now()->toDateString())->count();
        $uniqueUsers = UsageLog::distinct('customer_id')->count('customer_id');
        $errorLogs   = UsageLog::where('data_used_gb', 0)->count();
        $customers   = Customer::all();

        return view('content.usagelogs-management.usagelogs-management', [
            'totalLogs'   => $totalLogs,
            'todayLogs'   => $todayLogs,
            'uniqueUsers' => $uniqueUsers,
            'errorLogs'   => $errorLogs,
            'customers'   => $customers,
        ]);
    }

    public function index(Request $request): JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'customer_id',
            3 => 'log_date',
            4 => 'data_used_gb',
        ];

        $totalData = UsageLog::count();
        $totalFiltered = $totalData;

        $limit = $request->input('length');
        $start = $request->input('start');
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir   = $request->input('order.0.dir') ?? 'desc';

        $query = UsageLog::with('customer');

        if (!empty($request->input('search.value'))) {
            $search = $request->input('search.value');
            $query->where(function ($q) use ($search) {
                $q->where('id', 'LIKE', "%{$search}%")
                  ->orWhere('customer_id', 'LIKE', "%{$search}%")
                  ->orWhere('log_date', 'LIKE', "%{$search}%")
                  ->orWhere('data_used_gb', 'LIKE', "%{$search}%");
            });
            $totalFiltered = $query->count();
        }

        $logs = $query->orderBy($order, $dir)->offset($start)->limit($limit)->get();

        $data = [];
        $ids = $start;
        foreach ($logs as $log) {
            $data[] = [
                'id'           => $log->id,
                'fake_id'      => ++$ids,
                'customer_name'=> optional($log->customer)->name ?? $log->customer_id,
                'customer_id'  => $log->customer_id,
                'log_date'     => $log->log_date,
                'data_used_gb' => $log->data_used_gb,
            ];
        }

        return response()->json([
            'draw'            => intval($request->input('draw')),
            'recordsTotal'    => intval($totalData),
            'recordsFiltered' => intval($totalFiltered),
            'data'            => $data,
        ]);
    }

    public function store(Request $request)
    {
        $logID = $request->input('usage_log_id');

        $request->validate([
            'customer_id'  => 'required|exists:customers,id',
            'log_date'     => [
                'required',
                'date',
                Rule::unique('usage_logs')->where(fn($q) =>
                    $q->where('customer_id', $request->customer_id)
                )->ignore($logID)
            ],
            'data_used_gb' => 'required|numeric',
        ]);

        try {
            if ($logID) {
                $log = UsageLog::findOrFail($logID);
                $log->update([
                    'customer_id'  => $request->customer_id,
                    'log_date'     => $request->log_date,
                    'data_used_gb' => $request->data_used_gb,
                ]);
                $status = 'Updated';
            } else {
                UsageLog::create([
                    'customer_id'  => $request->customer_id,
                    'log_date'     => $request->log_date,
                    'data_used_gb' => $request->data_used_gb,
                ]);
                $status = 'Created';
            }

            return response()->json(['status' => $status]);
        } catch (\Illuminate\Database\QueryException $e) {
            return response()->json(['error' => 'duplicate'], 409);
        }
    }

    // 🔹 Added for PUT requests
    public function update(Request $request, $id)
    {
        $request->merge(['usage_log_id' => $id]);
        return $this->store($request);
    }

    public function edit($id): JsonResponse
    {
        $log = UsageLog::findOrFail($id);
        return response()->json([
            'id'           => $log->id,
            'customer_id'  => $log->customer_id,
            'log_date'     => $log->log_date,
            'data_used_gb' => $log->data_used_gb,
        ]);
    }

    public function destroy($id)
    {
        UsageLog::where('id', $id)->delete();
        return response()->json('Deleted');
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Device;
use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Contracts\View\View;

class DeviceController extends Controller
{
    /**
     * Show Device Management Dashboard.
     */
    public function DeviceManagement(): View
    {
        $totalDevice    = Device::count();
        $activeDevice   = Device::where('status','active')->count();
        $inactiveDevice = Device::where('status','inactive')->count();
        $replacedDevice = Device::where('status','replaced')->count();

        $customers = Customer::select('id','name')->get();

        return view('content.device-management.device-management', [
            'totalDevice'    => $totalDevice,
            'activeDevice'   => $activeDevice,
            'inactiveDevice' => $inactiveDevice,
            'replacedDevice' => $replacedDevice,
            'customers'      => $customers,
        ]);
    }

    /**
     * DataTables listing of Devices (index).
     */
    public function index(Request $request): JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'mac_address',
            3 => 'ip_address',
            4 => 'device_type',
            5 => 'status',
        ];

        $totalData = Device::count();
        $totalFiltered = $totalData;

        $limit = $request->input('length');
        $start = $request->input('start');
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir   = $request->input('order.0.dir') ?? 'desc';

        $query = Device::with('customer');

        if (!empty($request->input('search.value'))) {
            $search = $request->input('search.value');
            $query->where(function ($q) use ($search) {
                $q->where('mac_address','LIKE',"%{$search}%")
                  ->orWhere('ip_address','LIKE',"%{$search}%")
                  ->orWhere('device_type','LIKE',"%{$search}%")
                  ->orWhere('status','LIKE',"%{$search}%");
            });
            $totalFiltered = $query->count();
        }

        $devices = $query->orderBy($order, $dir)
                         ->offset($start)
                         ->limit($limit)
                         ->get();

        $data = [];
        $ids  = $start;

        foreach ($devices as $device) {
            $data[] = [
                'id'            => $device->id,
                'fake_id'       => ++$ids,
                'customer_name' => $device->customer?->name ?? '-',
                'mac_address'   => $device->mac_address,
                'ip_address'    => $device->ip_address,
                'device_type'   => $device->device_type,
                'status'        => $device->status,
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
     * Store or Update Device.
     */
    public function store(Request $request): JsonResponse
    {
        $deviceID = $request->input('id');

        $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'mac_address' => 'required|unique:devices,mac_address,' . $deviceID,
            'device_type' => 'required',
            'status'      => 'required|in:active,inactive,replaced',
        ]);

        Device::updateOrCreate(
            ['id' => $deviceID],
            [
                'customer_id' => $request->customer_id,
                'mac_address' => $request->mac_address,
                'ip_address'  => $request->ip_address,
                'device_type' => $request->device_type,
                'status'      => $request->status,
            ]
        );

        return response()->json([
            'status' => $deviceID ? 'updated' : 'saved'
        ]);
    }

    /**
     * Edit Device - returns JSON.
     */
    public function edit($id): JsonResponse
    {
        $device = Device::findOrFail($id);
        return response()->json($device);
    }

    /**
     * Delete Device.
     */
    public function destroy($id): JsonResponse
    {
        Device::where('id', $id)->delete();
        return response()->json(['message' => 'deleted']);
    }
}

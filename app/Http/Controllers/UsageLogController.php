<?php

namespace App\Http\Controllers;

use App\Models\UsageLog;
use Illuminate\Http\Request;

class UsageLogController extends Controller
{
    public function index()
    {
        return UsageLog::with('customer')->get();
    }

    public function store(Request $request)
    {
        $usage = UsageLog::create($request->all());
        return response()->json($usage, 201);
    }

    public function show(UsageLog $usageLog)
    {
        return $usageLog->load('customer');
    }

    public function update(Request $request, UsageLog $usageLog)
    {
        $usageLog->update($request->all());
        return response()->json($usageLog, 200);
    }

    public function destroy(UsageLog $usageLog)
    {
        $usageLog->delete();
        return response()->json(null, 204);
    }
}

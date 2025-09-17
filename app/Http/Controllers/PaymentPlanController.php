<?php

namespace App\Http\Controllers;

use App\Models\PaymentPlan;
use App\Models\Package;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Contracts\View\View;

class PaymentPlanController extends Controller
{
    /**
     * Redirect to payment-plan-management view.
     */
    public function PaymentPlanManagement(): View
    {
        $plans = PaymentPlan::all();
        $totalPlans = $plans->count();

        return view('content.payment-plan.payment-plan-management', [
            'totalPlans' => $totalPlans,
            'packages' => Package::all(),
        ]);
    }

    /**
     * Display a listing of the resource for DataTables.
     */
    public function index(Request $request): JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'name',
            3 => 'package_id',
            4 => 'billing_cycle',
            5 => 'discount_percentage',
        ];

        $totalData = PaymentPlan::count();
        $totalFiltered = $totalData;

        $limit = $request->input('length');
        $start = $request->input('start');
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir = $request->input('order.0.dir') ?? 'desc';

        $query = PaymentPlan::with('package');

        // Search handling
        if (!empty($request->input('search.value'))) {
            $search = $request->input('search.value');
            $query->where('name', 'LIKE', "%{$search}%");
            $totalFiltered = $query->count();
        }

        $plans = $query->orderBy($order, $dir)
            ->offset($start)
            ->limit($limit)
            ->get();

        $data = [];
        $ids = $start;
        foreach ($plans as $plan) {
            $data[] = [
                'id' => $plan->id,
                'fake_id' => ++$ids,
                'name' => $plan->name,
                'package_name' => $plan->package->name ?? '',
                'package_id' => $plan->package_id,
                'billing_cycle' => $plan->billing_cycle,
                'discount_percentage' => $plan->discount_percentage,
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
     * Store or update a payment plan.
     */
    public function store(Request $request): JsonResponse
    {
        $planID = $request->id;

        if ($planID) {
            // Update existing plan
            PaymentPlan::updateOrCreate(
                ['id' => $planID],
                [
                    'name' => $request->name,
                    'package_id' => $request->package_id,
                    'billing_cycle' => $request->billing_cycle,
                    'discount_percentage' => $request->discount_percentage ?? 0
                ]
            );
            return response()->json('Updated');
        } else {
            // Create new plan if name is unique
            $exists = PaymentPlan::where('name', $request->name)->first();
            if ($exists) return response()->json(['message' => 'already exists'], 422);

            PaymentPlan::create([
                'name' => $request->name,
                'package_id' => $request->package_id,
                'billing_cycle' => $request->billing_cycle,
                'discount_percentage' => $request->discount_percentage ?? 0
            ]);

            return response()->json('Created');
        }
    }

    /**
     * Show form for editing.
     */
    public function edit($id): JsonResponse
    {
        $plan = PaymentPlan::findOrFail($id);
        return response()->json($plan);
    }

    /**
     * Delete a payment plan.
     */
    public function destroy($id): JsonResponse
    {
        PaymentPlan::where('id', $id)->delete();
        return response()->json(['message' => 'Deleted']);
    }
}

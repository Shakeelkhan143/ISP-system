<?php

namespace App\Http\Controllers;

use App\Models\PaymentPlan;
use Illuminate\Http\Request;

class PaymentPlanController extends Controller
{
    public function index()
    {
        return PaymentPlan::with('package')->get();
    }

    public function store(Request $request)
    {
        $plan = PaymentPlan::create($request->all());
        return response()->json($plan, 201);
    }

    public function show(PaymentPlan $paymentPlan)
    {
        return $paymentPlan->load('package');
    }

    public function update(Request $request, PaymentPlan $paymentPlan)
    {
        $paymentPlan->update($request->all());
        return response()->json($paymentPlan, 200);
    }

    public function destroy(PaymentPlan $paymentPlan)
    {
        $paymentPlan->delete();
        return response()->json(null, 204);
    }
}

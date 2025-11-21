<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Contracts\View\View;
use Illuminate\Support\Facades\DB;
use App\Models\Subscription;
use App\Models\Customer;
use App\Models\Package;
use App\Models\Service;

class SubscriptionController extends Controller
{
    /**
     * Redirect to subscription-management view.
     */
    public function SubscriptionManagement(): View
    {
        $totalSubscriptions = Subscription::count();
        $activeSubscriptions = Subscription::where('status', 'active')->count();
        $expiredSubscriptions = Subscription::where('status', 'expired')->count();
        $pendingRenewals = Subscription::where('status', 'pending')->count();

        $customers = Customer::select('id', 'customer_name')->get();
        $packages = Package::select('id', 'package_name')->get();
        $services = Service::select('id', 'service_name')->get();

        return view('content.subscription-management.subscription-management', [
            'totalSubscriptions' => $totalSubscriptions,
            'activeSubscriptions' => $activeSubscriptions,
            'expiredSubscriptions' => $expiredSubscriptions,
            'pendingRenewals' => $pendingRenewals,
            'customers' => $customers,
            'packages' => $packages,
            'services' => $services,
        ]);
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): \Illuminate\Http\JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'customer_id',
            3 => 'package_id',
            4 => 'service_id',
            5 => 'type',
            6 => 'subscription_date',
            7 => 'status',
        ];

        $totalData = Subscription::count();
        $totalFiltered = $totalData;

        $limit = $request->input('length', 10);
        $start = $request->input('start', 0);
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir = $request->input('order.0.dir') ?? 'desc';

        $query = Subscription::with(['customer', 'package', 'service']);

        if ($search = $request->input('search.value')) {
            $query->where(function ($q) use ($search) {
                $q->where('type', 'LIKE', "%{$search}%")
                    ->orWhere('status', 'LIKE', "%{$search}%")
                    ->orWhereHas('customer', function ($q2) use ($search) {
                        $q2->where('customer_name', 'LIKE', "%{$search}%");
                    })
                    ->orWhereHas('package', function ($q3) use ($search) {
                        $q3->where('package_name', 'LIKE', "%{$search}%");
                    })
                    ->orWhereHas('service', function ($q4) use ($search) {
                        $q4->where('service_name', 'LIKE', "%{$search}%");
                    });
            });

            $totalFiltered = $query->count();
        }

        $subscriptions = $query
            ->offset($start)
            ->limit($limit)
            ->orderBy($order, $dir)
            ->get();

        $data = [];
        $ids = $start;

        foreach ($subscriptions as $subscription) {
            $data[] = [
                'id' => $subscription->id,
                'fake_id' => ++$ids,
                'customer_name' => $subscription->customer?->customer_name,
                'package_name' => $subscription->package?->package_name,
                'service_name' => $subscription->service?->service_name,
                'type' => $subscription->type ?? 'N/A',
                'subscription_date' => $subscription->subscription_date,
                'status' => $subscription->status ?? 'N/A',
                'final_price' => $subscription->final_price ?? 0,
                'action' => '',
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
     * Store or update a subscription.
     */
    public function store(Request $request)
    {
        $subscriptionID = $request->id;

        $validated = $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'package_id' => 'required|exists:packages,id',
            'service_id' => 'nullable|exists:services,id',
            'type' => 'nullable|string|max:255',
            'subscription_date' => 'nullable|date',
            'username' => 'nullable|string|max:255',
            'password' => 'nullable|string|max:255',
            'package_price' => 'nullable|numeric',
            'final_price' => 'nullable|numeric',
            'discount' => 'nullable|numeric',
            'discount_comments' => 'nullable|string',
            'status' => 'nullable|string',
            'connection_picture' => 'nullable|string',
        ]);

        $subscription = Subscription::updateOrCreate(
            ['id' => $subscriptionID],
            $validated
        );

        return response()->json($subscriptionID ? 'Updated' : 'Created');
    }

    /**
     * Edit subscription.
     */
    public function edit($id): JsonResponse
    {
        $subscription = Subscription::findOrFail($id);
        return response()->json($subscription);
    }

    /**
     * Delete subscription.
     */
    public function destroy($id)
    {
        Subscription::where('id', $id)->delete();
        return response()->json('Deleted');
    }

    /**
     * ✅ NEW METHOD ADDED BELOW
     * Get package price by package ID (used for auto-fill in form)
     */
public function getPrice($id)
{
    $package = \App\Models\Package::find($id);

    if (!$package) {
        return response()->json(['error' => 'Package not found'], 404);
    }

    // Use the correct column name
    return response()->json(['price' => $package->monthly_fee]);
}


}


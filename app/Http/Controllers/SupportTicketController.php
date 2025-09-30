<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\SupportTicket;
use App\Models\Customer;
use App\Models\Technician;

class SupportTicketController extends Controller
{
    /**
     * Redirect to support ticket management view.
     */
    public function SupportTicketManagement()
    {
        $tickets = SupportTicket::all();
        $ticketCount = $tickets->count();
        $openTickets = SupportTicket::where('status', 'open')->count();
        $pendingTickets = SupportTicket::where('status', 'pending')->count();
        $closedTickets = SupportTicket::where('status', 'closed')->count();
        $resolved = SupportTicket::where('status', 'resolved')->count(); // Added variable

        return view('content.supporttickets-management.supportticket-management', [
            'totalTickets' => $ticketCount,
            'openTickets' => $openTickets,
            'pendingTickets' => $pendingTickets,
            'closedTickets' => $closedTickets,
            'resolved' => $resolved, // Pass it to Blade
            'inProgress' => $tickets->where('status', 'in progress')->count(), // Example additional status
            'customers' => Customer::all(),
            'technicians' => Technician::all(),
            
        ]);
    }

    /**
     * Display a listing of the resource (DataTables).
     */
    public function index(Request $request): JsonResponse
    {
        $columns = [
            1 => 'id',
            2 => 'customer_id',
            3 => 'technician_id',
            4 => 'subject',
            5 => 'status',
        ];

        $totalData = SupportTicket::count();
        $totalFiltered = $totalData;

        $limit = $request->input('length');
        $start = $request->input('start');
        $order = $columns[$request->input('order.0.column')] ?? 'id';
        $dir = $request->input('order.0.dir') ?? 'desc';

        $query = SupportTicket::with(['customer', 'technician']);

        // Search handling
        if (!empty($request->input('search.value'))) {
            $search = $request->input('search.value');

            $query->where(function ($q) use ($search) {
                $q->where('id', 'LIKE', "%{$search}%")
                  ->orWhere('subject', 'LIKE', "%{$search}%")
                  ->orWhere('status', 'LIKE', "%{$search}%")
                  ->orWhereHas('customer', function ($q2) use ($search) {
                      $q2->where('name', 'LIKE', "%{$search}%");
                  })
                  ->orWhereHas('technician', function ($q2) use ($search) {
                      $q2->where('name', 'LIKE', "%{$search}%");
                  });
            });

            $totalFiltered = $query->count();
        }

        $tickets = $query
            ->orderBy($order, $dir)
            ->offset($start)
            ->limit($limit)
            ->get();

        $data = [];
        $ids = $start;

        foreach ($tickets as $ticket) {
            $data[] = [
                'id' => $ticket->id,
                'fake_id' => ++$ids,
                'customer' => $ticket->customer ? $ticket->customer->name : 'N/A',
                'technician' => $ticket->technician ? $ticket->technician->name : 'N/A',
                'subject' => $ticket->subject,
                'status' => ucfirst($ticket->status),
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
     * Store or update a support ticket.
     */
    public function store(Request $request)
    {
        $ticketID = $request->id;

        if ($ticketID) {
            $ticket = SupportTicket::updateOrCreate(
                ['id' => $ticketID],
                [
                    'customer_id' => $request->customer_id,
                    'technician_id' => $request->technician_id,
                    'subject' => $request->subject,
                    'description' => $request->description,
                    'status' => $request->status,
                ]
            );

            return response()->json('Updated');
        } else {
            $ticket = SupportTicket::create([
                'customer_id' => $request->customer_id,
                'technician_id' => $request->technician_id,
                'subject' => $request->subject,
                'description' => $request->description,
                'status' => $request->status ?? 'open',
            ]);

            return response()->json('Created');
        }
    }

    /**
     * Show a support ticket.
     */
    public function show($id): JsonResponse
    {
        $ticket = SupportTicket::with(['customer', 'technician'])->findOrFail($id);
        return response()->json($ticket);
    }

    /**
     * Edit a support ticket.
     */
    public function edit($id): JsonResponse
    {
        $ticket = SupportTicket::findOrFail($id);
        return response()->json($ticket);
    }

    /**
     * Update is handled in store() method.
     */
    public function update(Request $request, $id) {}

    /**
     * Delete a support ticket.
     */
    public function destroy($id)
    {
        SupportTicket::where('id', $id)->delete();
        return response()->json('Deleted');
    }
}

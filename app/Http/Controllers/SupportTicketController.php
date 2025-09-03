<?php

namespace App\Http\Controllers;

use App\Models\SupportTicket;
use Illuminate\Http\Request;

class SupportTicketController extends Controller
{
    public function index()
    {
        return SupportTicket::with(['customer','technician'])->get();
    }

    public function store(Request $request)
    {
        $ticket = SupportTicket::create($request->all());
        return response()->json($ticket, 201);
    }

    public function show(SupportTicket $supportTicket)
    {
        return $supportTicket->load(['customer','technician']);
    }

    public function update(Request $request, SupportTicket $supportTicket)
    {
        $supportTicket->update($request->all());
        return response()->json($supportTicket, 200);
    }

    public function destroy(SupportTicket $supportTicket)
    {
        $supportTicket->delete();
        return response()->json(null, 204);
    }
}

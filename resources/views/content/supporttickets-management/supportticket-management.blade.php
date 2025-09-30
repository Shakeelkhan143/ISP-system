@extends('layouts/layoutMaster')

@section('title', 'Support Ticket Management - Crud App')

{{-- Vendor Styles --}}
@section('vendor-style')
@vite([
    'resources/assets/vendor/libs/datatables-bs5/datatables.bootstrap5.scss',
    'resources/assets/vendor/libs/datatables-responsive-bs5/responsive.bootstrap5.scss',
    'resources/assets/vendor/libs/datatables-buttons-bs5/buttons.bootstrap5.scss',
    'resources/assets/vendor/libs/select2/select2.scss',
    'resources/assets/vendor/libs/@form-validation/form-validation.scss',
    'resources/assets/vendor/libs/animate-css/animate.scss',
    'resources/assets/vendor/libs/sweetalert2/sweetalert2.scss'
])
@endsection

{{-- Vendor Scripts --}}
@section('vendor-script')
@vite([
    'resources/assets/vendor/libs/moment/moment.js',
    'resources/assets/vendor/libs/datatables-bs5/datatables-bootstrap5.js',
    'resources/assets/vendor/libs/select2/select2.js',
    'resources/assets/vendor/libs/@form-validation/popular.js',
    'resources/assets/vendor/libs/@form-validation/bootstrap5.js',
    'resources/assets/vendor/libs/@form-validation/auto-focus.js',
    'resources/assets/vendor/libs/cleave-zen/cleave-zen.js',
    'resources/assets/vendor/libs/sweetalert2/sweetalert2.js'
])
@endsection

{{-- Page Scripts --}}
@section('page-script')
@vite(['resources/js/supportticket-management.js'])
@endsection

@section('content')

{{-- Dashboard Cards --}}
<div class="row g-6 mb-6">
    {{-- Total Tickets --}}
    <div class="col-sm-6 col-xl-3">
        <div class="card">
            <div class="card-body">
                <div class="d-flex align-items-start justify-content-between">
                    <div class="content-left">
                        <span class="text-heading">Total Tickets</span>
                        <div class="d-flex align-items-center my-1">
                            <h4 class="mb-0 me-2">{{ $totalTickets }}</h4>
                            <p class="text-success mb-0">(100%)</p>
                        </div>
                        <small class="mb-0">All support tickets</small>
                    </div>
                    <div class="avatar">
                        <span class="avatar-initial rounded bg-label-primary">
                            <i class="icon-base ti tabler-ticket icon-26px"></i>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </div>

    {{-- Resolved Tickets --}}
    <div class="col-sm-6 col-xl-3">
        <div class="card">
            <div class="card-body">
                <div class="d-flex align-items-start justify-content-between">
                    <div class="content-left">
                        <span class="text-heading">Resolved</span>
                        <div class="d-flex align-items-center my-1">
                            <h4 class="mb-0 me-2">{{ $resolved }}</h4>
                            <p class="text-success mb-0">(+95%)</p>
                        </div>
                        <small class="mb-0">Recently resolved</small>
                    </div>
                    <div class="avatar">
                        <span class="avatar-initial rounded bg-label-success">
                            <i class="icon-base ti tabler-check icon-26px"></i>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </div>

    {{-- Pending Tickets --}}
    <div class="col-sm-6 col-xl-3">
        <div class="card">
            <div class="card-body">
                <div class="d-flex align-items-start justify-content-between">
                    <div class="content-left">
                        <span class="text-heading">Pending</span>
                        <div class="d-flex align-items-center my-1">
                            <h4 class="mb-0 me-2">{{ $pendingTickets }}</h4>
                            <p class="text-danger mb-0">(5%)</p>
                        </div>
                        <small class="mb-0">Pending tickets</small>
                    </div>
                    <div class="avatar">
                        <span class="avatar-initial rounded bg-label-warning">
                            <i class="icon-base ti tabler-clock icon-26px"></i>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </div>

    {{-- In Progress Tickets --}}
    <div class="col-sm-6 col-xl-3">
        <div class="card">
            <div class="card-body">
                <div class="d-flex align-items-start justify-content-between">
                    <div class="content-left">
                        <span class="text-heading">In Progress</span>
                        <div class="d-flex align-items-center my-1">
                            <h4 class="mb-0 me-2">{{ $inProgress }}</h4>
                            <p class="text-info mb-0">(+10%)</p>
                        </div>
                        <small class="mb-0">Tickets in progress</small>
                    </div>
                    <div class="avatar">
                        <span class="avatar-initial rounded bg-label-info">
                            <i class="icon-base ti tabler-rotate icon-26px"></i>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

{{-- Tickets Table --}}
<div class="card">
    <div class="card-datatable table-responsive">
        <table class="datatables-tickets table border-top">
            <thead>
                <tr>
                    <th></th>
                    <th>Ticket ID</th>
                    <th>Customer</th>
                    <th>Technician</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
        </table>
    </div>
</div>

{{-- Offcanvas: Add/Edit Ticket --}}
<div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasAddTicket" aria-labelledby="offcanvasAddTicketLabel">
    <div class="offcanvas-header border-bottom">
        <h5 id="offcanvasAddTicketLabel" class="offcanvas-title">Add Ticket</h5>
        <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>
    <div class="offcanvas-body mx-0 flex-grow-0 p-6 h-100">
        <form class="add-new-ticket pt-0" id="addNewTicketForm">
            @csrf
            <input type="hidden" name="id" id="ticket_id">

            {{-- Ticket Subject --}}
            <div class="mb-6 form-control-validation">
                <label class="form-label" for="ticket_subject">Ticket Subject</label>
                <input type="text" class="form-control" id="ticket_subject" name="subject" 
                       value="{{ old('subject', isset($ticket) ? $ticket->subject : '') }}" 
                       placeholder="Enter ticket subject" required />
            </div>

            {{-- Customer --}}
            <div class="mb-6 form-control-validation">
                <label class="form-label" for="customer_id">Customer</label>
                <select class="form-select" id="customer_id" name="customer_id" required>
                    <option value="">Select Customer</option>
                    @foreach($customers as $customer)
                        <option value="{{ $customer->id }}" 
                            {{ (isset($ticket) && $ticket->customer_id == $customer->id) ? 'selected' : '' }}>
                            {{ $customer->name }}
                        </option>
                    @endforeach
                </select>
            </div>

            {{-- Technician --}}
            <div class="mb-6 form-control-validation">
                <label class="form-label" for="technician_id">Technician</label>
                <select class="form-select" id="technician_id" name="technician_id" required>
                    <option value="">Select Technician</option>
                    @foreach($technicians as $technician)
                        <option value="{{ $technician->id }}" 
                            {{ (isset($ticket) && $ticket->technician_id == $technician->id) ? 'selected' : '' }}>
                            {{ $technician->name }}
                        </option>
                    @endforeach
                </select>
            </div>

            {{-- Status --}}
            <div class="mb-6 form-control-validation">
                <label class="form-label" for="ticket_status">Status</label>
                <select id="ticket_status" class="form-select" name="status" required>
                    <option value="pending" {{ isset($ticket) && $ticket->status=='pending' ? 'selected' : '' }}>Pending</option>
                    <option value="in_progress" {{ isset($ticket) && $ticket->status=='in_progress' ? 'selected' : '' }}>In Progress</option>
                    <option value="resolved" {{ isset($ticket) && $ticket->status=='resolved' ? 'selected' : '' }}>Resolved</option>
                    <option value="closed" {{ isset($ticket) && $ticket->status=='closed' ? 'selected' : '' }}>Closed</option>
                </select>
            </div>

            {{-- Priority --}}
            <div class="mb-6 form-control-validation">
                <label class="form-label" for="ticket_priority">Priority</label>
                <select id="ticket_priority" class="form-select" name="priority" required>
                    <option value="low" {{ isset($ticket) && $ticket->priority=='low' ? 'selected' : '' }}>Low</option>
                    <option value="medium" {{ isset($ticket) && $ticket->priority=='medium' ? 'selected' : '' }}>Medium</option>
                    <option value="high" {{ isset($ticket) && $ticket->priority=='high' ? 'selected' : '' }}>High</option>
                    <option value="urgent" {{ isset($ticket) && $ticket->priority=='urgent' ? 'selected' : '' }}>Urgent</option>
                </select>
            </div>

            {{-- Description --}}
            <div class="mb-6 form-control-validation">
                <label class="form-label" for="ticket_description">Description</label>
                <textarea id="ticket_description" class="form-control" name="description" rows="3" 
                          placeholder="Enter ticket description">{{ old('description', isset($ticket) ? $ticket->description : '') }}</textarea>
            </div>

            <button type="submit" class="btn btn-primary me-3 data-submit">Submit</button>
            <button type="reset" class="btn btn-label-danger" data-bs-dismiss="offcanvas">Cancel</button>
        </form>
    </div>
</div>

@endsection

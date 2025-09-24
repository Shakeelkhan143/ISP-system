@extends('layouts/layoutMaster')

@section('title', 'Payment Management - Crud App')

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
<meta name="csrf-token" content="{{ csrf_token() }}">
<script>
  const baseUrl = "{{ url('/') }}/";
</script>
@vite(['resources/js/payment-management.js'])
@endsection

@section('content')

{{-- Top Cards --}}
<div class="row g-6 mb-6">
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body d-flex align-items-start justify-content-between">
        <div class="content-left">
          <span class="text-heading">Payments</span>
          <div class="d-flex align-items-center my-1">
            <h4 class="mb-0 me-2">{{ $totalPayment }}</h4>
          </div>
          <small class="mb-0">Total Payments</small>
        </div>
        <div class="avatar">
          <span class="avatar-initial rounded bg-label-primary">
            <i class="ti ti-cash icon-26px"></i>
          </span>
        </div>
      </div>
    </div>
  </div>
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body d-flex align-items-start justify-content-between">
        <div class="content-left">
          <span class="text-heading">Verified Payments</span>
          <div class="d-flex align-items-center my-1">
            <h4 class="mb-0 me-2">{{ $verifiedPayments }}</h4>
          </div>
          <small class="mb-0">Recent analytics</small>
        </div>
        <div class="avatar">
          <span class="avatar-initial rounded bg-label-success">
            <i class="ti ti-check icon-26px"></i>
          </span>
        </div>
      </div>
    </div>
  </div>
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body d-flex align-items-start justify-content-between">
        <div class="content-left">
          <span class="text-heading">Pending Payments</span>
          <div class="d-flex align-items-center my-1">
            <h4 class="mb-0 me-2">{{ $pendingPayments }}</h4>
          </div>
          <small class="mb-0">Recent analytics</small>
        </div>
        <div class="avatar">
          <span class="avatar-initial rounded bg-label-warning">
            <i class="ti ti-clock icon-26px"></i>
          </span>
        </div>
      </div>
    </div>
  </div>
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body d-flex align-items-start justify-content-between">
        <div class="content-left">
          <span class="text-heading">Failed Payments</span>
          <div class="d-flex align-items-center my-1">
            <h4 class="mb-0 me-2">{{ $failedPayments }}</h4>
          </div>
          <small class="mb-0">Recent analytics</small>
        </div>
        <div class="avatar">
          <span class="avatar-initial rounded bg-label-danger">
            <i class="ti ti-alert-triangle icon-26px"></i>
          </span>
        </div>
      </div>
    </div>
  </div>
</div>

{{-- Payments Table --}}
<div class="card">
  <div class="card-header d-flex justify-content-between align-items-center">
    <h5 class="card-title mb-0">Payments List</h5>
    <button class="btn btn-primary add-new btn-primary" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddPayment">
      <i class="ti ti-plus me-1"></i> Add Payment
    </button>
  </div>

  <div class="card-datatable">
    <table class="datatables-payments table border-top">
      <thead>
        <tr>
          <th>ID</th>
          <th>Invoice ID</th>
          <th>Payment Date</th>
          <th>Amount</th>
          <th>Method</th>
          <th>Transaction ID</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
    </table>
  </div>

  {{-- Offcanvas Add/Edit Payment --}}
  <div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasAddPayment" aria-labelledby="offcanvasAddPaymentLabel">
    <div class="offcanvas-header border-bottom">
      <h5 id="offcanvasAddPaymentLabel" class="offcanvas-title">Add Payment</h5>
      <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>
    <div class="offcanvas-body mx-0 flex-grow-0 p-6 h-100">
      <form class="add-new-payment pt-0" id="addNewPaymentForm">
        @csrf
        <input type="hidden" name="id" id="payment_id">

        <div class="mb-6">
          <label class="form-label" for="invoice_id">Invoice</label>
          <select class="form-select" id="invoice_id" name="invoice_id">
            <option value="">Select Invoice</option>
            @foreach(\App\Models\Invoice::all() as $invoice)
              <option value="{{ $invoice->id }}">{{ $invoice->id }}</option>
            @endforeach
          </select>
        </div>

        <div class="mb-6">
          <label class="form-label" for="amount">Amount</label>
          <input type="number" step="0.01" id="amount" class="form-control" name="amount" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="status">Status</label>
          <select id="status" name="status" class="form-select">
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div class="mb-6">
          <label class="form-label" for="method">Method</label>
          <select id="method" class="form-select" name="method">
            <option value="cash">Cash</option>
            <option value="bank">Bank</option>
            <option value="online">Online</option>
          </select>
        </div>

        <div class="mb-6">
          <label class="form-label" for="payment_date">Payment Date</label>
          <input type="date" id="payment_date" class="form-control" name="payment_date" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="transaction_id">Transaction ID</label>
          <input type="text" id="transaction_id" class="form-control" name="transaction_id" />
        </div>

        <button type="submit" class="btn btn-primary me-3 data-submit">Submit</button>
        <button type="reset" class="btn btn-label-danger" data-bs-dismiss="offcanvas">Cancel</button>
      </form>
    </div>
  </div>
</div>

@endsection

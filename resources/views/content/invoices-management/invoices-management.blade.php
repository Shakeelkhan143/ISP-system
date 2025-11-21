@extends('layouts/layoutMaster')

@section('title', 'Invoice Management - Crud App')

<!-- Vendor Styles -->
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

<!-- Vendor Scripts -->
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

<!-- Page Scripts -->
@section('page-script')
@vite(['resources/js/invoices-management.js'])
@endsection

@section('content')
<div class="row g-6 mb-6">
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Invoices</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $totalInvoices }}</h4>
              <p class="text-success mb-0">(100%)</p>
            </div>
            <small class="mb-0">Total Invoices</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-primary">
              <i class="icon-base ti tabler-file-invoice icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Paid Invoices</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $paidInvoices }}</h4>
              <p class="text-success mb-0">(+95%)</p>
            </div>
            <small class="mb-0">Recent analytics</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-success">
              <i class="icon-base ti tabler-cash icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Unpaid Invoices</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $unpaidInvoices }}</h4>
              <p class="text-danger mb-0">(-5%)</p>
            </div>
            <small class="mb-0">Recent analytics</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-danger">
              <i class="icon-base ti tabler-alert-circle icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Overdue Invoices</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $overdueInvoices }}</h4>
              <p class="text-warning mb-0">(+2%)</p>
            </div>
            <small class="mb-0">Recent analytics</small>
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
</div>

<!-- Invoice List Table -->
<div class="card">
  <div class="card-header border-bottom">
    <h5 class="card-title mb-0">Invoice Management</h5>
  </div>

  <div class="card-datatable">
    <table class="datatables-invoices table border-top">
      <thead>
        <tr>
          <th></th>
          <th>Id</th>
          <th>Customer</th>
          <th>Subscription</th>
          <th>Invoice Date</th>
          <th>Billing Period</th>
          <th>Package Fee</th>
          <th>Additional Charges</th>
          <th>Total Amount</th>
          <th>Due Date</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
    </table>
  </div>

  <!-- Offcanvas to add new invoice -->
  <div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasAddInvoice" aria-labelledby="offcanvasAddInvoiceLabel">
    <div class="offcanvas-header border-bottom">
      <h5 id="offcanvasAddInvoiceLabel" class="offcanvas-title">Add Invoice</h5>
      <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>
    <div class="offcanvas-body mx-0 flex-grow-0 p-6 h-100">
      <form class="add-new-invoice pt-0" id="addNewInvoiceForm">
        <input type="hidden" name="id" id="invoice_id">

        <div class="mb-6 form-control-validation">
          <label class="form-label" for="customer_id">Customer</label>
          <select id="invoice_customer_id" name="customer_id" class="form-select">
            <option value="">Select Customer</option>
            @foreach($customers as $customer)
            <option value="{{ $customer->id }}">{{ $customer->customer_name }}</option>
            @endforeach
          </select>
        </div>

        <div class="mb-6 form-control-validation">
          <label class="form-label" for="subscription_id">Subscription</label>
          <select id="subscription_id" name="subscription_id" class="form-select">
            <option value="">Select Subscription</option>
            @foreach($subscriptions as $subscription)
            <option value="{{ $subscription->id }}">#{{ $subscription->id }} - {{ $subscription->type }}</option>
            @endforeach
          </select>
        </div>

        <div class="mb-6">
          <label class="form-label" for="invoice_date">Invoice Date</label>
          <input type="date" id="invoice_date" name="invoice_date" class="form-control" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="billing_period">Billing Period</label>
          <input type="text" id="billing_period" name="billing_period" class="form-control" placeholder="Jan 2025" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="package_fee">Package Fee</label>
          <input type="number" id="package_fee" name="package_fee" class="form-control" step="0.01" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="additional_charges">Additional Charges</label>
          <input type="number" id="additional_charges" name="additional_charges" class="form-control" step="0.01" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="total_amount">Total Amount</label>
          <input type="number" id="total_amount" name="total_amount" class="form-control" step="0.01" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="due_date">Due Date</label>
          <input type="date" id="due_date" name="due_date" class="form-control" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="status">Status</label>
          <select id="status" name="status" class="form-select">
            <option value="unpaid">Unpaid</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>

        <button type="submit" class="btn btn-primary me-3 data-submit">Submit</button>
        <button type="reset" class="btn btn-label-danger" data-bs-dismiss="offcanvas">Cancel</button>
      </form>
    </div>
  </div>
</div>

@endsection



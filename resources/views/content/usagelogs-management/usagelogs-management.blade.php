@extends('layouts/layoutMaster')

@section('title', 'Usage Logs Management')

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
@vite(['resources/js/usagelog-management.js'])
@endsection

@section('content')
<div class="row g-6 mb-6">
  {{-- Total Logs --}}
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Total Logs</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $totalLogs }}</h4>
              <p class="text-success mb-0">(100%)</p>
            </div>
            <small class="mb-0">All usage logs</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-primary">
              <i class="icon-base ti tabler-database icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>

  {{-- Today Logs --}}
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Today Logs</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $todayLogs }}</h4>
              <p class="text-success mb-0">(+today)</p>
            </div>
            <small class="mb-0">Logs of today</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-danger">
              <i class="icon-base ti tabler-calendar icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>

  {{-- Unique Customers --}}
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Unique Customers</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $uniqueUsers }}</h4>
              <p class="text-success mb-0">(unique)</p>
            </div>
            <small class="mb-0">Distinct customers</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-success">
              <i class="icon-base ti tabler-user-check icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>

  {{-- Error Logs --}}
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Error Logs</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $errorLogs }}</h4>
              <p class="text-danger mb-0">(errors)</p>
            </div>
            <small class="mb-0">Logs flagged as error</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-warning">
              <i class="icon-base ti tabler-alert-triangle icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

{{-- Usage Logs Table --}}
<div class="card">
  <div class="card-datatable table-responsive">
    <table class="datatables-usagelogs table border-top">
      <thead>
        <tr>
          <th></th>
          <th>ID</th>
          <th>Customer</th>
          <th>Log Date</th>
          <th>Data Used (GB)</th>
          <th>Actions</th>
        </tr>
      </thead>
    </table>
  </div>
</div>

{{-- Offcanvas: Add Usage Log --}}
<div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasAddUsageLog" aria-labelledby="offcanvasAddUsageLogLabel">
  <div class="offcanvas-header border-bottom">
    <h5 id="offcanvasAddUsageLogLabel" class="offcanvas-title">Add Usage Log</h5>
    <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
  </div>
  <div class="offcanvas-body mx-0 flex-grow-0 p-6 h-100">
    <form class="add-new-usage-log pt-0" id="addNewUsageLogForm">
      @csrf
      <input type="hidden" name="id" id="usage_log_id">

      <div class="mb-6 form-control-validation">
        <label class="form-label" for="customer_id">Customer</label>
        <select class="form-select select2" id="customer_id" name="customer_id" data-allow-clear="true">
          <option value="">Select Customer</option>
          @foreach($customers as $customer)
            <option value="{{ $customer->id }}">{{ $customer->name }}</option>
          @endforeach
        </select>
      </div>

      <div class="mb-6 form-control-validation">
        <label class="form-label" for="log_date">Log Date</label>
        <input type="date" class="form-control" id="log_date" name="log_date" />
      </div>

      <div class="mb-6 form-control-validation">
        <label class="form-label" for="data_used_gb">Data Used (GB)</label>
        <input type="number" class="form-control" step="0.01" id="data_used_gb" name="data_used_gb" />
      </div>

      <button type="submit" class="btn btn-primary me-3 data-submit">Submit</button>
      <button type="reset" class="btn btn-label-danger" data-bs-dismiss="offcanvas">Cancel</button>
    </form>
  </div>
</div>
@endsection

@extends('layouts/layoutMaster')

@section('title', 'Customer Management - Crud App')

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
@vite(['resources/js/customer-management.js'])
@endsection

@section('content')

<!-- Stats Section -->
<div class="row g-6 mb-6">
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body d-flex justify-content-between align-items-start">
        <div>
          <span class="text-heading">Customers</span>
          <h4 class="mb-0 mt-1">120</h4>
          <small>Total Customers</small>
        </div>
        <div class="avatar">
          <span class="avatar-initial rounded bg-label-primary">
            <i class="icon-base ti tabler-users icon-26px"></i>
          </span>
        </div>
      </div>
    </div>
  </div>

  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body d-flex justify-content-between align-items-start">
        <div>
          <span class="text-heading">Verified</span>
          <h4 class="mb-0 mt-1">95%</h4>
          <small>Recent Analytics</small>
        </div>
        <div class="avatar">
          <span class="avatar-initial rounded bg-label-danger">
            <i class="icon-base ti tabler-user-check icon-26px"></i>
          </span>
        </div>
      </div>
    </div>
  </div>

  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body d-flex justify-content-between align-items-start">
        <div>
          <span class="text-heading">Duplicates</span>
          <h4 class="mb-0 mt-1">0%</h4>
          <small>Recent Analytics</small>
        </div>
        <div class="avatar">
          <span class="avatar-initial rounded bg-label-success">
            <i class="icon-base ti tabler-user-x icon-26px"></i>
          </span>
        </div>
      </div>
    </div>
  </div>

  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body d-flex justify-content-between align-items-start">
        <div>
          <span class="text-heading">Pending</span>
          <h4 class="mb-0 mt-1">6%</h4>
          <small>Recent Analytics</small>
        </div>
        <div class="avatar">
          <span class="avatar-initial rounded bg-label-warning">
            <i class="icon-base ti tabler-user-search icon-26px"></i>
          </span>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Table Section -->
<div class="card">
  <div class="card-header border-bottom d-flex justify-content-between align-items-center">
    <h5 class="card-title mb-0">Customer List</h5>
    <button class="btn btn-primary add-new" type="button" data-bs-toggle="offcanvas"
      data-bs-target="#offcanvasAddCustomer">
      <i class="icon-base ti tabler-plus me-1"></i>
      Add New Customer
    </button>
  </div>

  <div class="card-datatable table-responsive">
    <table class="datatables-customers table border-top">
      
    </table>
  </div>

  @include('customers.add-customer')
</div>

@endsection

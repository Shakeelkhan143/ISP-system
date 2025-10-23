@extends('layouts/layoutMaster')

@section('title', 'Service Management - Crud App')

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

<!-- Page Script -->
@section('page-script')
@vite(['resources/js/service-management.js'])
@endsection

@section('content')
<div class="row g-6 mb-6">
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Total Services</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $totalServices ?? 0 }}</h4>
              <p class="text-success mb-0">(100%)</p>
            </div>
            <small class="mb-0">Total number of services</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-primary">
              <i class="icon-base ti tabler-package icon-26px"></i>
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
            <span class="text-heading">With Installation Charges</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $withCharges ?? 0 }}</h4>
              <p class="text-success mb-0">(+90%)</p>
            </div>
            <small class="mb-0">Paid installation services</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-success">
              <i class="icon-base ti tabler-currency-dollar icon-26px"></i>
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
            <span class="text-heading">Free Installation</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $freeCharges ?? 0 }}</h4>
              <p class="text-warning mb-0">(10%)</p>
            </div>
            <small class="mb-0">Free installation services</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-warning">
              <i class="icon-base ti tabler-gift icon-26px"></i>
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
            <span class="text-heading">Categories</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $totalCategories ?? 0 }}</h4>
              <p class="text-info mb-0">(+5%)</p>
            </div>
            <small class="mb-0">Total categories</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-info">
              <i class="icon-base ti tabler-category icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Service List Table -->
<div class="card">
  <div class="card-header border-bottom">
    <h5 class="card-title mb-0">Search Filter</h5>
  </div>
  <div class="card-datatable">
    <table class="datatables-services table border-top">
      <thead>
        <tr>
          <th></th>
          <th>ID</th>
          <th>Service Name</th>
          <th>Description</th>
          <th>Category</th>
          <th>Installation Charges</th>
          <th>Actions</th>
        </tr>
      </thead>
    </table>
  </div>

  <!-- Offcanvas Add/Edit Service -->
  <div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasAddService" aria-labelledby="offcanvasAddServiceLabel">
    <div class="offcanvas-header border-bottom">
      <h5 id="offcanvasAddServiceLabel" class="offcanvas-title">Add Service</h5>
      <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>
    <div class="offcanvas-body mx-0 flex-grow-0 p-6 h-100">
      <form class="add-new-service pt-0" id="addNewServiceForm">
        <input type="hidden" name="id" id="service_id">

        <div class="mb-6 form-control-validation">
          <label class="form-label" for="service_name">Service Name</label>
          <input type="text" class="form-control" id="service_name" name="service_name" placeholder="Enter service name" />
        </div>

        <div class="mb-6 form-control-validation">
          <label class="form-label" for="description">Description</label>
          <textarea class="form-control" id="description" name="description" placeholder="Write description..."></textarea>
        </div>

        <div class="mb-6 form-control-validation">
          <label class="form-label" for="category">Category</label>
          <input type="text" class="form-control" id="category" name="category" placeholder="Enter category" />
        </div>

        <div class="mb-6 form-control-validation">
          <label class="form-label" for="installation_charges">Installation Charges</label>
          <input type="text" class="form-control" id="installation_charges" name="installation_charges" placeholder="e.g. 1500 or Unlimited" />
        </div>

        <button type="submit" class="btn btn-primary me-3 data-submit">Submit</button>
        <button type="reset" class="btn btn-label-danger" data-bs-dismiss="offcanvas">Cancel</button>
      </form>
    </div>
  </div>
</div>
@endsection

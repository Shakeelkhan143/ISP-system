@extends('layouts/layoutMaster')

@section('title', 'Inventory Management - Crud App')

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
@vite(['resources/js/inventory-management.js'])
@endsection

@section('content')
<div class="row g-6 mb-6">
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Total Inventory</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $totalInventory ?? 0 }}</h4>
              <p class="text-success mb-0">(100%)</p>
            </div>
            <small class="mb-0">Total items in system</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-primary">
              <i class="icon-base ti tabler-archive icon-26px"></i>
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
            <span class="text-heading">Available</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $available ?? 0 }}</h4>
              <p class="text-success mb-0">(+90%)</p>
            </div>
            <small class="mb-0">Available for use</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-success">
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
            <span class="text-heading">In Use</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $inUse ?? 0 }}</h4>
              <p class="text-warning mb-0">(+7%)</p>
            </div>
            <small class="mb-0">Currently assigned</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-warning">
              <i class="icon-base ti tabler-tools icon-26px"></i>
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
            <span class="text-heading">Damaged</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $damaged ?? 0 }}</h4>
              <p class="text-danger mb-0">(-3%)</p>
            </div>
            <small class="mb-0">Needs attention</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-danger">
              <i class="icon-base ti tabler-alert-triangle icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Inventory List Table -->
<div class="card">
  <div class="card-header border-bottom d-flex justify-content-between align-items-center">
    <h5 class="card-title mb-0">Inventory List</h5>
  </div>

  <div class="card-datatable table-responsive">
    <table class="datatables-inventory table border-top">
      <thead>
        <tr>
          <th></th>
          <th>ID</th>
          <th>Name</th>
          <th>Model</th>
          <th>Serial No</th>
          <th>Condition</th>
          <th>Category</th>
          <th>Location</th>
          <th>Status</th>
          <th>Customer</th>
          <th>Actions</th>
        </tr>
      </thead>
    </table>
  </div>

  <!-- Offcanvas: Add/Edit Inventory -->
  <div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasAddInventory" aria-labelledby="offcanvasAddInventoryLabel">
    <div class="offcanvas-header border-bottom">
      <h5 id="offcanvasAddInventoryLabel" class="offcanvas-title">Add Inventory</h5>
      <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>
    <div class="offcanvas-body mx-0 flex-grow-0 p-6 h-100">
      <form id="addNewInventoryForm" class="add-new-inventory pt-0">
        @csrf
        <input type="hidden" name="id" id="inventory_id">

        <div class="mb-6">
          <label class="form-label">Inventory Name</label>
          <input type="text" class="form-control" id="add-inventory-name"  name="inventory_name" placeholder="Enter name" required />
        </div>

        <div class="mb-6">
          <label class="form-label">Model</label>
          <input type="text" class="form-control" id="add-inventory-model" name="model" placeholder="Model" />
        </div>

        <div class="mb-6">
          <label class="form-label">Serial No</label>
          <input type="text" class="form-control" id="add-inventory-serial" name="serial_no" placeholder="Serial number" />
        </div>

        <div class="mb-6">
          <label class="form-label">Condition</label>
          <input type="text" class="form-control" id="add-inventory-condition" name="condition" placeholder="Good / Bad" />
        </div>

        <div class="mb-6">
          <label class="form-label">Asset Category</label>
          <input type="text" class="form-control" id="add-inventory-category" name="asset_category" placeholder="Category" />
        </div>

        <div class="mb-6">
          <label class="form-label">Location</label>
          <input type="text" class="form-control" id="add-inventory-location" name="location" placeholder="Location" />
        </div>

        <div class="mb-6">
          <label class="form-label">Pin Location</label>
          <input type="text" class="form-control" id="add-inventory-pin" name="pin_location" placeholder="Pin Location" />
        </div>

        <div class="mb-6">
          <label class="form-label">Status</label>
          <select class="form-select" id="add-inventory-status" name="status">
            <option value="available">Available</option>
            <option value="in-use">In Use</option>
            <option value="damaged">Damaged</option>
          </select>
        </div>

       <div class="mb-4">
          <label class="form-label" for="customer_id">Customer</label>
          <select id="add-inventory-customer" name="customer_id" class="form-select">
            <option value="">Select Customer</option>
            @foreach($customers as $customer)
              <option value="{{ $customer->id }}">{{ $customer->customer_name }}</option>
            @endforeach
          </select>
        </div>

        <button type="submit" class="btn btn-primary me-3 data-submit">Save</button>
        <button type="reset" class="btn btn-label-danger" data-bs-dismiss="offcanvas">Cancel</button>
      </form>
    </div>
  </div>
</div>
@endsection

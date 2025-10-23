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

<div class="row g-6 mb-6">
  <div class="col-sm-6 col-xl-4">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Total Customers</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $totalCustomers }}</h4>
              <p class="text-success mb-0">(100%)</p>
            </div>
            <small class="mb-0">All Registered Customers</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-primary">
              <i class="icon-base ti tabler-users icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="col-sm-6 col-xl-4">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Active Customers</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $activeCustomers }}</h4>
              <p class="text-success mb-0">(+Active)</p>
            </div>
            <small class="mb-0">Currently Active</small>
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

  <div class="col-sm-6 col-xl-4">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Inactive Customers</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $inactiveCustomers }}</h4>
              <p class="text-danger mb-0">(-Inactive)</p>
            </div>
            <small class="mb-0">Need Attention</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-warning">
              <i class="icon-base ti tabler-user-exclamation icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Customer List Table -->
<div class="card">
  <div class="card-header border-bottom">
    <h5 class="card-title mb-0">Search Filter</h5>
  </div>

  <div class="card-datatable">
    <table class="datatables-customers table border-top">
      <thead>
        <tr>
          <th></th>
          <th>ID</th>
          <th>Customer Name</th>
          <th>CNIC</th>
          <th>Owner Name</th>
          <th>Client Status</th>
          <th>WhatsApp Number</th>
          <th>Installation Date</th>
          <th>Actions</th>
        </tr>
      </thead>
    </table>
  </div>

  <!-- Offcanvas to Add/Edit Customer -->
  <div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasAddCustomer" aria-labelledby="offcanvasAddCustomerLabel">
    <div class="offcanvas-header border-bottom">
      <h5 id="offcanvasAddCustomerLabel" class="offcanvas-title">Add Customer</h5>
      <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>

    <div class="offcanvas-body mx-0 flex-grow-0 p-6 h-100">
      <form class="add-new-customer pt-0" id="addNewCustomerForm">
        <input type="hidden" name="id" id="customer_id">

        <div class="mb-6 form-control-validation">
          <label class="form-label" for="customer_name">Customer Name</label>
          <input type="text" class="form-control" id="customer_name" name="customer_name" placeholder="Enter name" required />
        </div>

        <div class="mb-6 form-control-validation">
          <label class="form-label" for="cnic">CNIC</label>
          <input type="text" id="cnic" class="form-control" name="cnic" placeholder="35201-xxxxxxx-x" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="owner_name">Owner Name</label>
          <input type="text" id="owner_name" class="form-control" name="owner_name" placeholder="Enter owner name" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="client_status">Client Status</label>
          <select id="client_status" name="client_status" class="form-select">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div class="mb-6">
          <label class="form-label" for="floor">Floor</label>
          <input type="text" id="floor" class="form-control" name="floor" placeholder="Enter floor" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="service_address">Service Address</label>
          <input type="text" id="service_address" class="form-control" name="service_address" placeholder="Enter service address" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="area">Area</label>
          <input type="text" id="area" class="form-control" name="area" placeholder="Enter area" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="pin_location">Pin Location</label>
          <input type="text" id="pin_location" class="form-control" name="pin_location" placeholder="Enter pin location (map link or coords)" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="whatsapp_number">WhatsApp Number</label>
          <input type="text" id="whatsapp_number" class="form-control" name="whatsapp_number" placeholder="+92xxxxxxxxxx" required />
        </div>

        <div class="mb-6">
          <label class="form-label" for="installation_date">Installation Date</label>
          <input type="date" id="installation_date" class="form-control" name="installation_date" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="current_status">Current Status</label>
          <input type="text" id="current_status" class="form-control" name="current_status" placeholder="Enter current status" />
        </div>

        <button type="submit" class="btn btn-primary me-3 data-submit">Submit</button>
        <button type="reset" class="btn btn-label-danger" data-bs-dismiss="offcanvas">Cancel</button>
      </form>
    </div>
  </div>
</div>

@endsection

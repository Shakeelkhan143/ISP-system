@extends('layouts/layoutMaster')

@section('title', 'Technician Management - Crud App')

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
@vite(['resources/js/technician-management.js'])
@endsection

@section('content')

<div class="row g-6 mb-6">

  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Technicians</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $totalTechnicians }}</h4>
              <p class="text-success mb-0">(100%)</p>
            </div>
            <small class="mb-0">Total Technicians</small>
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

  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Active Technicians</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $active }}</h4>
              <p class="text-success mb-0">(+95%)</p>
            </div>
            <small class="mb-0">Recent analytics</small>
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

  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Inactive Technicians</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $inactive }}</h4>
              <p class="text-danger mb-0">(-10%)</p>
            </div>
            <small class="mb-0">Recent analytics</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-danger">
              <i class="icon-base ti tabler-user-x icon-26px"></i>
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
            <span class="text-heading">Specialized</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $specializedCount }}</h4>
              <p class="text-success mb-0">(+12%)</p>
            </div>
            <small class="mb-0">Recent analytics</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-warning">
              <i class="icon-base ti tabler-tool icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>

</div>

<!-- Technician List Table -->
<div class="card">
  <div class="card-header border-bottom">
    <h5 class="card-title mb-0">Search Filter</h5>
  </div>
  <div class="card-datatable">
    <table class="datatables-technicians table border-top">
      <thead>
        <tr>
          <th></th>
          <th>ID</th>
          <th>Technician</th>
          <th>Email</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
    </table>
  </div>

  <!-- Offcanvas Add Technician -->
  <div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasAddTechnician" aria-labelledby="offcanvasAddTechnicianLabel">
    <div class="offcanvas-header border-bottom">
      <h5 id="offcanvasAddTechnicianLabel" class="offcanvas-title">Add Technician</h5>
      <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>

    <div class="offcanvas-body mx-0 flex-grow-0 p-6 h-100">
      <form class="add-new-technician pt-0" id="addNewTechnicianForm">

        <input type="hidden" name="id" id="tech_id">

        <div class="mb-6">
          <label class="form-label" for="first_name">First Name</label>
          <input type="text" class="form-control" id="first_name" name="first_name">
        </div>

        <div class="mb-6">
          <label class="form-label" for="last_name">Last Name</label>
          <input type="text" class="form-control" id="last_name" name="last_name">
        </div>

        <div class="mb-6">
          <label class="form-label" for="email">Email</label>
          <input type="email" class="form-control" id="email" name="email">
        </div>

        <div class="mb-6">
          <label class="form-label" for="phone">Phone</label>
          <input type="text" class="form-control" id="phone" name="phone">
        </div>

        <div class="mb-6">
          <label class="form-label" for="specialization">Specialization</label>
          <input type="text" class="form-control" id="specialization" name="specialization">
        </div>

        <div class="mb-6">
          <label class="form-label" for="status">Status</label>
          <select id="status" name="status" class="form-select">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div class="mb-6">
          <label class="form-label" for="hire_date">Hire Date</label>
          <input type="date" class="form-control" id="hire_date" name="hire_date">
        </div>

        <button type="submit" class="btn btn-primary me-4">Submit</button>
        <button type="reset" class="btn btn-label-danger" data-bs-dismiss="offcanvas">Cancel</button>

      </form>
    </div>
  </div>
</div>

@endsection

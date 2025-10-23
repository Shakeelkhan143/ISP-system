@extends('layouts/layoutMaster')

@section('title', 'Package Management - Crud App')

<!-- Vendor Styles -->
@section('vendor-style')
@vite(['resources/assets/vendor/libs/datatables-bs5/datatables.bootstrap5.scss',
'resources/assets/vendor/libs/datatables-responsive-bs5/responsive.bootstrap5.scss',
'resources/assets/vendor/libs/datatables-buttons-bs5/buttons.bootstrap5.scss',
'resources/assets/vendor/libs/select2/select2.scss',
'resources/assets/vendor/libs/@form-validation/form-validation.scss',
'resources/assets/vendor/libs/animate-css/animate.scss', 
'resources/assets/vendor/libs/sweetalert2/sweetalert2.scss'])
@endsection

<!-- Vendor Scripts -->
@section('vendor-script')
@vite(['resources/assets/vendor/libs/moment/moment.js',
'resources/assets/vendor/libs/datatables-bs5/datatables-bootstrap5.js',
'resources/assets/vendor/libs/select2/select2.js', 
'resources/assets/vendor/libs/@form-validation/popular.js',
'resources/assets/vendor/libs/@form-validation/bootstrap5.js',
'resources/assets/vendor/libs/@form-validation/auto-focus.js', 
'resources/assets/vendor/libs/cleave-zen/cleave-zen.js',
'resources/assets/vendor/libs/sweetalert2/sweetalert2.js'])
@endsection

<!-- Page Scripts -->
@section('page-script')
@vite(['resources/js/package-management.js'])
@endsection

@section('content')
<div class="row g-6 mb-6">
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Packages</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $totalPackages }}</h4>
              <p class="text-success mb-0">(100%)</p>
            </div>
            <small class="mb-0">Total Packages</small>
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
            <span class="text-heading">Active Packages</span>
            <div class="d-flex align-items-center my-1">
              
              <p class="text-success mb-0">(+95%)</p>
            </div>
            <small class="mb-0">Recent analytics</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-danger">
              <i class="icon-base ti tabler-check icon-26px"></i>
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
            <span class="text-heading">Duplicate Packages</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $duplicatePackages }}</h4>
              <p class="text-success mb-0">(0%)</p>
            </div>
            <small class="mb-0">Recent analytics</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-success">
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
            <span class="text-heading">Inactive Packages</span>
            <div class="d-flex align-items-center my-1">
            
              <p class="text-danger mb-0">(+6%)</p>
            </div>
            <small class="mb-0">Recent analytics</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-warning">
              <i class="icon-base ti tabler-package-off icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Packages List Table -->
<div class="card">
  <div class="card-header border-bottom">
    <h5 class="card-title mb-0">Search Filter</h5>
  </div>
  <div class="card-datatable">
    <table class="datatables-packages table border-top">
      <thead>
        <tr>
          <th></th>
          <th>Id</th>
          <th>Package Name</th>
          <th>Description</th>
          <th>Category</th>
          <th>Area</th>
          <th>Speed</th>
          <th>Data Limit</th>
          <th>Monthly Fee</th>
          <th>Actions</th>
        </tr>
      </thead>
    </table>
  </div>

  <!-- Offcanvas to add new package -->
  <div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasAddPackage" aria-labelledby="offcanvasAddPackageLabel">
    <div class="offcanvas-header border-bottom">
      <h5 id="offcanvasAddPackageLabel" class="offcanvas-title">Add Package</h5>
      <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>
    <div class="offcanvas-body mx-0 flex-grow-0 p-6 h-100">
      <form class="add-new-package pt-0" id="addNewPackageForm">
        <input type="hidden" name="id" id="package_id">

        <div class="mb-6 form-control-validation">
          <label class="form-label" for="package_name">Package Name</label>
          <input type="text" class="form-control" id="package_name" placeholder="Enter Package Name" name="package_name" />
        </div>

        <div class="mb-6 form-control-validation">
          <label class="form-label" for="description">Description</label>
          <textarea class="form-control" id="description" name="description" placeholder="Enter Package Description"></textarea>
        </div>

        <div class="mb-6 form-control-validation">
          <label class="form-label" for="category">Category</label>
          <input type="text" class="form-control" id="category" placeholder="e.g. Home, Office, Student" name="category" />
        </div>

        <div class="mb-6 form-control-validation">
          <label class="form-label" for="area">Area</label>
          <input type="text" class="form-control" id="area" placeholder="Enter Service Area" name="area" />
        </div>

        <div class="mb-6 form-control-validation">
          <label class="form-label" for="speed">Speed</label>
          <input type="text" class="form-control" id="speed" placeholder="e.g. 50 Mbps" name="speed" />
        </div>

        <div class="mb-6 form-control-validation">
          <label class="form-label" for="data_limit">Data Limit</label>
          <input type="text" class="form-control" id="data_limit" placeholder="e.g. Unlimited / 100GB" name="data_limit" />
        </div>

        <div class="mb-6 form-control-validation">
          <label class="form-label" for="monthly_fee">Monthly Fee</label>
          <input type="number" class="form-control" id="monthly_fee" placeholder="Enter Monthly Fee" name="monthly_fee" />
        </div>

        <button type="submit" class="btn btn-primary me-3 data-submit" id="btn-submit">Submit</button>
        <button type="reset" class="btn btn-label-danger" data-bs-dismiss="offcanvas">Cancel</button>
      </form>
    </div>
  </div>
</div>

@endsection

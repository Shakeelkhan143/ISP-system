@extends('layouts/layoutMaster')

@section('title', 'Location Management - Crud App')

{{-- Vendor Styles --}}
@section('vendor-style')
@vite([
'resources/assets/vendor/libs/datatables-bs5/datatables.bootstrap5.scss',
'resources/assets/vendor/libs/datatables-responsive-bs5/responsive.bootstrap5.scss',
'resources/assets/vendor/libs/datatables-buttons-bs5/buttons.bootstrap5.scss',
'resources/assets/vendor/libs/select2/select2.scss',
'resources/assets/vendor/libs/@form-validation/form-validation.scss',
'resources/assets/vendor/libs/animate-css/animate.scss',
'resources/assets/vendor/libs/sweetalert2/sweetalert2.scss'])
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
'resources/assets/vendor/libs/sweetalert2/sweetalert2.js'])
@endsection

{{-- Page Scripts --}}
@section('page-script')
@vite(['resources/js/location-management.js'])
@endsection

@section('content')
<div class="row g-6 mb-6">
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Locations</span>
            <div class="d-flex align-items-center my-1">
              <p class="text-success mb-0">({{ $totalLocations }})</p>
            </div>
            <small class="mb-0">Total Locations</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-primary">
              <i class="icon-base ti tabler-map-pin icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Postal Code Card -->
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Postal Code</span>
            <div class="d-flex align-items-center my-1">
              <p class="text-success mb-0">({{ $withPostalCode }})</p>
            </div>
            <small class="mb-0">Has Postal Code</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-danger">
              <i class="icon-base ti tabler-map icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Missing Postal Code Card -->
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Missing Postal Code</span>
            <div class="d-flex align-items-center my-1">
              <p class="text-danger mb-0">({{ $missingPostalCode }})</p>
            </div>
            <small class="mb-0">No Postal Code</small>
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

  <!-- Duplicate Locations Card -->
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Duplicate Locations</span>
            <div class="d-flex align-items-center my-1">
              <p class="text-success mb-0">({{ $locationDuplicates }})</p>
            </div>
            <small class="mb-0">Same name+city+area</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-success">
              <i class="icon-base ti tabler-map icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Locations List Table -->
<div class="card">
  <div class="card-header border-bottom d-flex justify-content-between align-items-center">
    <h5 class="card-title mb-0">Search Filter</h5>
  </div>

  <div class="card-datatable">
    <table class="locationtable table border-top datatables-locations">
      <thead>
        <tr>
          <th></th>
          <th>Id</th>
          <th>Name</th>
          <th>City</th>
          <th>Area</th>
          <th>Postal Code</th>
          <th>Description</th>
          <th>Actions</th>
        </tr>
      </thead>
    </table>
  </div>

  <!-- Offcanvas to add/edit location (unchanged) -->
  <div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasAddLocation" aria-labelledby="offcanvasAddLocationLabel">
    <div class="offcanvas-header border-bottom">
      <h5 id="offcanvasAddLocationLabel" class="offcanvas-title">Add Location</h5>
      <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>
    <div class="offcanvas-body mx-0 flex-grow-0 p-6 h-100">
      <form class="add-new-location pt-0" id="addNewLocationForm">
        <input type="hidden" name="id" id="location_id">
        <div class="mb-6 form-control-validation">
          <label class="form-label" for="add-location-name">Location Name</label>
          <input type="text" class="form-control" id="add-location-name" name="name" placeholder="Location Name"/>
        </div>
        <div class="mb-6 form-control-validation">
          <label class="form-label" for="add-location-city">City</label>
          <input type="text" id="add-location-city" class="form-control" name="city" placeholder="City"/>
        </div>
        <div class="mb-6 form-control-validation">
          <label class="form-label" for="add-location-area">Area</label>
          <input type="text" id="add-location-area" class="form-control" name="area" placeholder="Area"/>
        </div>
        <div class="mb-6 form-control-validation">
          <label class="form-label" for="add-location-postal_code">Postal</label>
          <input type="text" id="add-location-postal_code" class="form-control" name="postal_code" placeholder="Postal Code"/>
        </div>
        <div class="mb-6">
          <label class="form-label" for="add-location-description">Description</label>
          <textarea class="form-control" id="add-location-description" name="description" placeholder="Description"></textarea>
        </div>
        <button type="submit" class="btn btn-primary me-3 data-submit">Submit</button>
        <button type="reset" class="btn btn-label-danger" data-bs-dismiss="offcanvas">Cancel</button>
      </form>
    </div>
  </div>
</div>
@endsection

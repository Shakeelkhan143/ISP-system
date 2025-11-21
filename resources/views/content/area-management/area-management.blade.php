@extends('layouts/layoutMaster')

@section('title', 'Area Management - Crud App')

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
@vite(['resources/js/area-management.js'])
@endsection

@section('content')
<div class="row g-6 mb-6">
  <div class="col-sm-6 col-xl-4">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Total Areas</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $totalArea ?? 0 }}</h4>
              <p class="text-success mb-0">(100%)</p>
            </div>
            <small class="mb-0">Total areas in system</small>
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

  <div class="col-sm-6 col-xl-4">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Active</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $active ?? 0 }}</h4>
              <p class="text-success mb-0">(+90%)</p>
            </div>
            <small class="mb-0">Currently active</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-success">
              <i class="icon-base ti tabler-check icon-26px"></i>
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
            <span class="text-heading">Inactive</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $inactive ?? 0 }}</h4>
              <p class="text-danger mb-0">(-10%)</p>
            </div>
            <small class="mb-0">Requires review</small>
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

<!-- Areas List Table -->
<div class="card">
  <div class="card-header border-bottom d-flex justify-content-between align-items-center">
    <h5 class="card-title mb-0">Area List</h5>
  </div>

  <div class="card-datatable table-responsive">
    <table class="datatables-areas table border-top">
      <thead>
        <tr>
          <th></th>
          <th>ID</th>
          <th>Area</th>
          <th>Code</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
    </table>
  </div>

  <!-- Offcanvas: Add/Edit Area -->
  <div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasAddArea" aria-labelledby="offcanvasAddAreaLabel">
    <div class="offcanvas-header border-bottom">
      <h5 id="offcanvasAddAreaLabel" class="offcanvas-title">Add Area</h5>
      <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>
    <div class="offcanvas-body mx-0 flex-grow-0 p-6 h-100">
      <form id="addNewAreaForm" class="add-new-area pt-0">
        @csrf
        <input type="hidden" name="id" id="area_id">

        <div class="mb-6">
          <label class="form-label" for="add-area-name">Area Name</label>
          <input id="add-area-name" name="area_name" type="text" class="form-control" placeholder="Enter area name" required />
        </div>

        <div class="mb-6">
          <label class="form-label" for="add-area-code">Area Code</label>
          <input id="add-area-code" name="area_code" type="text" class="form-control" placeholder="Area code" required />
        </div>

        <div class="mb-6">
          <label class="form-label" for="add-area-parent">Parent Area</label>
          <select id="add-area-parent" name="parent_id" class="select2 form-select">
            <option value="">None</option>
            @if(!empty($areas) && $areas->count())
              @foreach($areas as $a)
                <option value="{{ $a->id }}">{{ $a->area_name }}</option>
              @endforeach
            @endif
          </select>
        </div>

        <div class="mb-6">
          <label class="form-label" for="add-area-status">Status</label>
          <select id="add-area-status" name="status" class="form-select">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div class="mb-6">
          <label class="form-label" for="add-area-description">Description</label>
          <textarea id="add-area-description" name="description" class="form-control" rows="3" placeholder="Optional description"></textarea>
        </div>

        <button type="submit" class="btn btn-primary me-3 data-submit">Save</button>
        <button type="reset" class="btn btn-label-danger" data-bs-dismiss="offcanvas">Cancel</button>
      </form>
    </div>
  </div>
</div>
@endsection

@extends('layouts/layoutMaster')
@section('title','Device Management')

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
  'resources/assets/vendor/libs/sweetalert2/sweetalert2.js'
])
@endsection

{{-- Page Script --}}
@section('page-script')
@vite(['resources/js/device-management.js'])
@endsection

@section('content')
{{-- Summary Cards --}}
<div class="row g-6 mb-6">
  {{-- Total Devices --}}
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Devices</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $totalDevice ?? 0 }}</h4>
              <p class="text-success mb-0">(100%)</p>
            </div>
            <small class="mb-0">Total Devices</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-primary">
              <i class="icon-base ti tabler-devices icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>

  {{-- Active Devices --}}
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Active</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $activeDevice ?? 0 }}</h4>
              <p class="text-success mb-0">(+95%)</p>
            </div>
            <small class="mb-0">Active Devices</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-success">
              <i class="icon-base ti tabler-device-mobile-check icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>

  {{-- Inactive Devices --}}
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Inactive</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $inactiveDevice ?? 0 }}</h4>
              <p class="text-danger mb-0">(0%)</p>
            </div>
            <small class="mb-0">Inactive Devices</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-danger">
              <i class="icon-base ti tabler-device-mobile-x icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>

  {{-- Replaced Devices --}}
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Replaced</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $replacedDevice ?? 0 }}</h4>
              <p class="text-warning mb-0">(+6%)</p>
            </div>
            <small class="mb-0">Replaced Devices</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-warning">
              <i class="icon-base ti tabler-device-mobile-down icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

{{-- Devices List Table --}}
<div class="card">
  <div class="card-header border-bottom d-flex flex-wrap justify-content-between align-items-center">
    <h5 class="card-title mb-0">Devices</h5>
  </div>

  <div class="card-datatable">
    <table class="datatables-devices table border-top">
      <thead>
        <tr>
          <th></th>
          <th>ID</th>
          <th>Customer</th>
          <th>MAC</th>
          <th>IP</th>
          <th>Type</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
    </table>
  </div>

  {{-- Offcanvas to add new device --}}
  <div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasAddDevice" aria-labelledby="offcanvasAddDeviceLabel">
    <div class="offcanvas-header border-bottom">
      <h5 id="offcanvasAddDeviceLabel" class="offcanvas-title">Add Device</h5>
      <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>
    <div class="offcanvas-body mx-0 flex-grow-0 p-6 h-100">
      <form id="addNewDeviceForm" class="add-new-device pt-0">
        <input type="hidden" name="id" id="device_id">

        <div class="mb-6">
          <label class="form-label">Customer</label>
          <select class="form-select" name="customer_id" id="device_customer">
            @foreach($customers as $customer)
              <option value="{{ $customer->id }}">{{ $customer->name }}</option>
            @endforeach
          </select>
        </div>

        <div class="mb-6">
          <label class="form-label">MAC Address</label>
          <input type="text" class="form-control" name="mac_address" id="device_mac">
        </div>

        <div class="mb-6">
          <label class="form-label">IP Address</label>
          <input type="text" class="form-control" name="ip_address" id="device_ip">
        </div>

        <div class="mb-6">
          <label class="form-label">Device Type</label>
          <input type="text" class="form-control" name="device_type" id="device_type">
        </div>

        <div class="mb-6">
          <label class="form-label">Status</label>
          <select class="form-select" name="status" id="device_status">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="replaced">Replaced</option>
          </select>
        </div>

        <button type="submit" class="btn btn-primary me-3 data-submit">Submit</button>
        <button type="reset" class="btn btn-label-danger" data-bs-dismiss="offcanvas">Cancel</button>
      </form>
    </div>
  </div>
</div>
@endsection

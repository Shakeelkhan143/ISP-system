@extends('layouts/layoutMaster')

@section('title', 'Subscription Management')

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
@vite(['resources/js/subscription-management.js'])
@endsection

@section('content')

<div class="row g-6 mb-6">
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Total Subscriptions</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $totalSubscriptions ?? 0 }}</h4>
              <p class="text-success mb-0">(100%)</p>
            </div>
            <small class="mb-0">All active & inactive plans</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-primary">
              <i class="ti ti-receipt icon-26px"></i>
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
            <span class="text-heading">Active Subscriptions</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $activeSubscriptions ?? 0 }}</h4>
              <p class="text-success mb-0">(+80%)</p>
            </div>
            <small class="mb-0">Currently running plans</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-success">
              <i class="ti ti-checks icon-26px"></i>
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
            <span class="text-heading">Expired Subscriptions</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $expiredSubscriptions ?? 0 }}</h4>
              <p class="text-danger mb-0">(-10%)</p>
            </div>
            <small class="mb-0">Ended or cancelled plans</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-danger">
              <i class="ti ti-clock-exclamation icon-26px"></i>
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
            <span class="text-heading">Pending Renewals</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $pendingRenewals ?? 0 }}</h4>
              <p class="text-warning mb-0">(5%)</p>
            </div>
            <small class="mb-0">Awaiting confirmation</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-warning">
              <i class="ti ti-refresh icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Subscriptions List Table -->
<div class="card">
  <div class="card-header border-bottom d-flex align-items-center justify-content-between">
    <h5 class="card-title mb-0">Subscription List</h5>
    <div>
    
    </div>
  </div>

  <div class="card-datatable">
    <table class="datatables-subscriptions table border-top">
      <thead>
        <tr>
          <th></th>
          <th>ID</th>
          <th>Customer</th>
          <th>Package</th>
          <th>Service</th>
          <th>Type</th>
          <th>Subscription Date</th>
          <th>Final Price</th>
          <th>Status</th>
          <th>Action</th>
        </tr>
      </thead>
    </table>
  </div>

  <!-- Offcanvas to add/edit subscription -->
  <div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasAddSubscription" aria-labelledby="offcanvasAddSubscriptionLabel">
    <div class="offcanvas-header border-bottom">
      <h5 id="offcanvasAddSubscriptionLabel" class="offcanvas-title">Add Subscription</h5>
      <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>

    <div class="offcanvas-body mx-0 flex-grow-0 p-6 h-100">
      <form id="addNewSubscriptionForm" class="add-new-subscription pt-0" enctype="multipart/form-data">
        @csrf
        <input type="hidden" name="id" id="subscription_id">

        <div class="mb-6">
          <label class="form-label" for="add-customer">Customer</label>
          <select id="add-customer" name="customer_id" class="form-select">
            <option value="">Select Customer</option>
            @if(isset($customers) && $customers->count())
              @foreach($customers as $customer)
                {{-- If your customers table doesn't have 'name', controller must provide name (see earlier advice) --}}
                <option value="{{ $customer->id }}">{{ $customer->customer_name}}</option>
              @endforeach
            @endif
          </select>
        </div>

        <div class="mb-6">
          <label class="form-label" for="add-package">Package</label>
          <select id="add-package" name="package_id" class="form-select ">
            <option value="">Select Package</option>
            @if(isset($packages) && $packages->count())
              @foreach($packages as $package)
                <option value="{{ $package->id }}">{{ $package->package_name }}</option>
              @endforeach
            @endif
          </select>
        </div>

        <div class="mb-6">
          <label class="form-label" for="add-service">Service (optional)</label>
          <select id="add-service" name="service_id" class="form-select ">
            <option value="">Select Service (optional)</option>
            @if(isset($services) && $services->count())
              @foreach($services as $service)
                <option value="{{ $service->id }}">{{ $service->service_name }}</option>
              @endforeach
            @endif
          </select>
        </div>

        <div class="mb-6">
          <label class="form-label" for="add-type">Type</label>
          <input type="text" id="add-type" name="type" class="form-control" placeholder="e.g. monthly, yearly" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="add-subscription-date">Subscription Date</label>
          <input type="date" id="add-subscription-date" name="subscription_date" class="form-control" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="add-username">Username (if any)</label>
          <input type="text" id="add-username" name="username" class="form-control" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="add-password">Password (if any)</label>
          <input type="text" id="add-password" name="password" class="form-control" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="add-package-price">Package Price</label>
          <input type="number" step="0.01" id="add-package-price" name="package_price" class="form-control" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="add-final-price">Final Price</label>
          <input type="number" step="0.01" id="add-final-price" name="final_price" class="form-control" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="add-discount">Discount</label>
          <input type="number" step="0.01" id="add-discount" name="discount" class="form-control" />
        </div>

        <div class="mb-6">
          <label class="form-label" for="add-discount-comments">Discount Comments</label>
          <textarea id="add-discount-comments" name="discount_comments" class="form-control" rows="3"></textarea>
        </div>

        <div class="mb-6">
          <label class="form-label" for="add-status">Status</label>
          <select id="add-status" name="status" class="form-select">
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="pending">Pending</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div class="mb-6">
          <label class="form-label" for="add-connection-picture">Connection Picture (optional)</label>
          <input type="file" id="add-connection-picture" name="connection_picture" class="form-control" accept="image/*" />
        </div>

        <div class="d-flex gap-2">
          <button type="submit" class="btn btn-primary me-3 data-submit">Submit</button>
          <button type="reset" class="btn btn-label-danger" data-bs-dismiss="offcanvas">Cancel</button>
        </div>
      </form>
    </div>
  </div>
</div>

@endsection

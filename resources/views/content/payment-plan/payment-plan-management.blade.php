@extends('layouts/layoutMaster')

@section('title', 'Payment Plan Management - Crud App')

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
    'resources/assets/vendor/libs/cleave-zen/cleave-zen.js',
    'resources/assets/vendor/libs/sweetalert2/sweetalert2.js'
  ])
@endsection

{{-- Page Scripts --}}
@section('page-script')
  @vite(['resources/js/payment-plan-management.js'])
@endsection

@section('content')
<div class="row g-6 mb-6">
  {{-- Total Plans Card --}}
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Payment Plans</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $totalPlans ?? 0 }}</h4>
              <p class="text-success mb-0">(100%)</p>
            </div>
            <small class="mb-0">Total Plans</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-primary">
              <i class="icon-base ti tabler-credit-card icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>

  {{-- Verified Users Card --}}
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Active Plans</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $activePlans ?? 0 }}</h4>
              <p class="text-success mb-0">(Active)</p>
            </div>
            <small class="mb-0">Plans currently active</small>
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

  {{-- Inactive Plans Card --}}
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Inactive Plans</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $inactivePlans ?? 0 }}</h4>
              <p class="text-danger mb-0">(Inactive)</p>
            </div>
            <small class="mb-0">Plans not active</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-danger">
              <i class="icon-base ti tabler-x icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>

  {{-- Discounted Plans Card --}}
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Discounted Plans</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $discountedPlans ?? 0 }}</h4>
              <p class="text-warning mb-0">%</p>
            </div>
            <small class="mb-0">Plans with discount</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-warning">
              <i class="icon-base ti tabler-percent icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<div class="card">
  <div class="card-header border-bottom d-flex justify-content-between align-items-center">
    <h5 class="card-title mb-0">Payment Plans</h5>
    <button class="btn btn-primary add-new" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddPaymentPlan">Add New Plan</button>
  </div>

  <div class="card-datatable">
    <table class="table border-top datatables-paymentplans">
      <thead>
        <tr>
          <th></th>
          <th>ID</th>
          <th>Name</th>
          <th>Package</th>
          <th>Billing Cycle</th>
          <th>Discount (%)</th>
          <th>Actions</th>
        </tr>
      </thead>
    </table>
  </div>

  {{-- Offcanvas Add/Edit Form --}}
  <div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasAddPaymentPlan" aria-labelledby="offcanvasAddPaymentPlanLabel">
    <div class="offcanvas-header border-bottom">
      <h5 id="offcanvasAddPaymentPlanLabel" class="offcanvas-title">Add Payment Plan</h5>
      <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>
    <div class="offcanvas-body mx-0 flex-grow-0 p-6 h-100">
      <form class="add-new-plan pt-0" id="addNewPaymentPlanForm">
        <input type="hidden" name="id" id="paymentplan_id">
        <div class="mb-6 form-control-validation">
          <label class="form-label" for="paymentplan_name">Plan Name</label>
          <input type="text" class="form-control" id="paymentplan_name" placeholder="Starter Plan" name="name" />
        </div>
        <div class="mb-6">
          <label class="form-label" for="paymentplan_package_id">Package</label>
          <select id="paymentplan_package_id" name="package_id" class="form-select select2">
            @foreach($packages as $pkg)
              <option value="{{ $pkg->id }}">{{ $pkg->name }}</option>
            @endforeach
          </select>
        </div>
        <div class="mb-6">
          <label class="form-label" for="paymentplan_billing_cycle">Billing Cycle</label>
          <select id="paymentplan_billing_cycle" name="billing_cycle" class="form-select">
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>
        <div class="mb-6">
          <label class="form-label" for="paymentplan_discount_percentage">Discount (%)</label>
          <input type="number" id="paymentplan_discount_percentage" name="discount_percentage" class="form-control" min="0" max="100" step="0.01" />
        </div>
        <button type="submit" class="btn btn-primary me-3 data-submit">Submit</button>
        <button type="reset" class="btn btn-label-danger" data-bs-dismiss="offcanvas">Cancel</button>
      </form>
    </div>
  </div>
</div>
@endsection

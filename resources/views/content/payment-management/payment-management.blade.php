@extends('layouts/layoutMaster')

@section('title', 'Payment Management - Crud App')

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
  'resources/assets/vendor/libs/sweetalert2/sweetalert2.js'
])
@endsection

<!-- Page Script -->
@section('page-script')
@vite(['resources/js/payment-management.js'])
@endsection

@section('content')

<div class="row g-6 mb-6">
  <div class="col-sm-6 col-xl-3">
    <div class="card">
      <div class="card-body">
        <div class="d-flex align-items-start justify-content-between">
          <div class="content-left">
            <span class="text-heading">Total Payments</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $totalPayments }}</h4>
              <p class="text-success mb-0">(100%)</p>
            </div>
            <small class="mb-0">All recorded payments</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-primary">
              <i class="ti ti-cash icon-26px"></i>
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
            <span class="text-heading">Completed</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $completed }}</h4>
              <p class="text-success mb-0">(+95%)</p>
            </div>
            <small class="mb-0">Successfully processed</small>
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
            <span class="text-heading">Pending</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $pending }}</h4>
              <p class="text-warning mb-0">(In Queue)</p>
            </div>
            <small class="mb-0">Awaiting confirmation</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-warning">
              <i class="ti ti-clock-hour-4 icon-26px"></i>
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
            <span class="text-heading">Failed</span>
            <div class="d-flex align-items-center my-1">
              <h4 class="mb-0 me-2">{{ $failed }}</h4>
              <p class="text-danger mb-0">(+5%)</p>
            </div>
            <small class="mb-0">Transaction errors</small>
          </div>
          <div class="avatar">
            <span class="avatar-initial rounded bg-label-danger">
              <i class="ti ti-alert-octagon icon-26px"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Payments Table -->
<div class="card">
  <div class="card-header border-bottom">
    <h5 class="card-title mb-0">Search Filter</h5>
  </div>
  <div class="card-datatable">
    <table class="datatables-payments table">
      <thead>
        <tr>
          <th></th>
          <th>ID</th>
          <th>Invoice</th>
          <th>Customer</th>
          <th>Transaction ID</th>
          <th>Amount</th>
          <th>Method</th>
          <th>Payment Date</th>
          <th>Status</th>

          <!-- ✅ NEW COLUMN -->
          <th>Online Pay</th>

          <th>Actions</th>
        </tr>
      </thead>
    </table>
  </div>

  <!-- Offcanvas to add/edit payment -->
  <div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasAddPayment" aria-labelledby="offcanvasAddPaymentLabel">
    <div class="offcanvas-header border-bottom">
      <h5 id="offcanvasAddPaymentLabel" class="offcanvas-title">Add Payment</h5>
      <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>

    <div class="offcanvas-body mx-0 flex-grow-0 p-6 h-100">

      <form id="addPaymentForm" class="add-new-payment pt-0">

        <input type="hidden" name="payment_id" id="payment_id">

        <div class="mb-4">
          <label class="form-label" for="customer_id">Customer</label>
          <select id="customer_id" name="customer_id" class="form-select">
            <option value="">Select Customer</option>
            @foreach($customers as $customer)
              <option value="{{ $customer->id }}">{{ $customer->customer_name }}</option>
            @endforeach
          </select>
        </div>

        <div class="mb-4">
          <label class="form-label" for="invoice_id">Invoice</label>
          <select id="invoice_id" name="invoice_id" class="form-select">
            <option value="">Select Invoice</option>
            @foreach($invoices as $invoice)
              <option value="{{ $invoice->id }}">#{{ $invoice->id }}</option>
            @endforeach
          </select>
        </div>

        <div class="mb-4">
          <label class="form-label" for="txn_id">Transaction ID</label>
          <input type="text" id="txn_id" name="txn_id" class="form-control" placeholder="Enter Transaction ID" />
        </div>

        <div class="mb-4">
          <label class="form-label" for="amount_paid">Amount</label>
          <input type="number" id="amount_paid" name="amount_paid" class="form-control" step="0.01" placeholder="Enter amount" />
        </div>

        <div class="mb-4">
          <label class="form-label" for="payment_method">Payment Method</label>
          <input type="text" id="payment_method" name="payment_method" class="form-control" placeholder="e.g. Bank Transfer, Cash, etc." />
        </div>

        <div class="mb-4">
          <label class="form-label" for="payment_date">Payment Date</label>
          <input type="date" id="payment_date" name="payment_date" class="form-control" />
        </div>

        <div class="mb-4">
          <label class="form-label" for="status">Status</label>
          <select id="status" name="status" class="form-select">
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div class="mb-4">
          <label class="form-label" for="remarks">Remarks</label>
          <textarea id="remarks" name="remarks" class="form-control" rows="3" placeholder="Optional notes..."></textarea>
        </div>

        <button type="submit" class="btn btn-primary me-3 data-submit">Submit</button>
        <button type="reset" class="btn btn-label-danger" data-bs-dismiss="offcanvas">Cancel</button>

      </form>
    </div>
  </div>
</div>
@endsection

{{-- ✅ ADD ONLINE PAY SCRIPT --}}
@section('scripts')
<script>
document.addEventListener("click", function(e) {

    if (e.target.classList.contains("payOnlineBtn")) {

        let btn = e.target;

        let customer_id = btn.dataset.customer;
        let invoice_id  = btn.dataset.invoice;
        let amount      = btn.dataset.amount;

        fetch("{{ route('payment.initiate') }}", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-CSRF-TOKEN": "{{ csrf_token() }}"
            },
            body: JSON.stringify({
                customer_id: customer_id,
                invoice_id: invoice_id,
                amount: amount
            })
        })
        .then(res => res.json())
        .then(data => {

            if (data.status === "success") {

                const payload = data.payload;

                window.location.href =
                    `https://easypay.easypaisa.com.pk/easypay/Index.jsf?` +
                    `storeId=${payload.storeId}&` +
                    `orderRefNum=${payload.orderRefNum}&` +
                    `paymentId=${payload.paymentId}&` +
                    `amount=${payload.amount}&` +
                    `returnUrl=${payload.returnUrl}`;
            }
        });
    }
});
</script>
@endsection

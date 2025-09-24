/**
 * Page: Payment Management
 */
'use strict';

document.addEventListener('DOMContentLoaded', function () {
  const dt_payment_table = document.querySelector('.datatables-payments'),
        offCanvasForm     = document.getElementById('offcanvasAddPayment');

  // include CSRF
  const csrf = document.querySelector('meta[name="csrf-token"]').getAttribute('content');

  // init DataTable
  if (dt_payment_table) {
    const dt_payment = new DataTable(dt_payment_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'payment-list',
        dataSrc: json => {
          if (typeof json.recordsTotal !== 'number') json.recordsTotal = 0;
          if (typeof json.recordsFiltered !== 'number') json.recordsFiltered = 0;
          json.data = Array.isArray(json.data) ? json.data : [];
          return json.data;
        },
        error: function(xhr, error, thrown) {
          Swal.fire({
            icon: 'error',
            title: 'Ajax Error',
            text: 'Could not load payments. Please try again.',
            confirmButtonText: 'Okay',
            customClass: { confirmButton: 'btn btn-danger' }
          });
        }
      },
      columns: [
        { data: 'id' },
        { data: 'invoice_id' },
        { data: 'payment_date' },
        { data: 'amount' },
        { data: 'method' },
        { data: 'transaction_id' },
        { data: 'status' },
        { data: 'action' }
      ],
      columnDefs: [
        {
          targets: -1,
          title: 'Actions',
          searchable: false,
          orderable: false,
          render: (data, type, full) => `
              <div class="d-flex align-items-center gap-4">
                <button class="btn btn-sm btn-icon edit-record" data-id="${full.id}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddPayment">
                  <i class="icon-base ti tabler-edit icon-22px"></i>
                </button>
                <button class="btn btn-sm btn-icon delete-record" data-id="${full.id}">
                  <i class="icon-base ti tabler-trash icon-22px"></i>
                </button>
              </div>`
        }
      ],
      order: [[0, 'desc']],
      displayLength: 10,
      responsive: true
    });

    // delete
    document.addEventListener('click', e => {
      if (e.target.closest('.delete-record')) {
        const id = e.target.closest('.delete-record').dataset.id;
        Swal.fire({
          title: 'Are you sure?',
          text: "You won't be able to revert this!",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes, delete it!',
          customClass: {
            confirmButton: 'btn btn-primary me-3',
            cancelButton: 'btn btn-label-secondary'
          },
          buttonsStyling: false
        }).then(result => {
          if (result.value) {
            fetch(`${baseUrl}payment-list/${id}`, {
              method: 'DELETE',
              headers: { 'X-CSRF-TOKEN': csrf }
            })
              .then(r => {
                if (!r.ok) throw new Error();
                dt_payment.draw();
                Swal.fire({
                  icon: 'success',
                  title: 'Deleted!',
                  text: 'Payment deleted successfully',
                  customClass: { confirmButton: 'btn btn-success' }
                });
              })
              .catch(() => {
                Swal.fire({
                  icon: 'error',
                  title: 'Error!',
                  text: 'Could not delete payment.',
                  customClass: { confirmButton: 'btn btn-danger' }
                });
              });
          }
        });
      }
    });

    // edit
    document.addEventListener('click', e => {
      if (e.target.closest('.edit-record')) {
        const id = e.target.closest('.edit-record').dataset.id;
        document.getElementById('offcanvasAddPaymentLabel').textContent = 'Edit Payment';
        fetch(`${baseUrl}payment-list/${id}/edit`)
          .then(r => r.json())
          .then(data => {
            // fill form fields
            document.getElementById('payment_id').value      = data.id;
            document.getElementById('invoice_id').value      = data.invoice_id;
            document.getElementById('payment_date').value    = data.payment_date;
            document.getElementById('amount').value          = data.amount;
            document.getElementById('method').value          = data.method;
            document.getElementById('transaction_id').value  = data.transaction_id;
            document.getElementById('status').value          = data.status;
          });
      }
    });

    // add new button
    const addNewBtn = document.querySelector('.add-new');
    if (addNewBtn) {
      addNewBtn.addEventListener('click', () => {
        document.getElementById('addNewPaymentForm').reset();
        document.getElementById('payment_id').value = '';
        document.getElementById('offcanvasAddPaymentLabel').textContent = 'Add Payment';
      });
    }

    // submit form
    const addNewPaymentForm = document.getElementById('addNewPaymentForm');
    if (addNewPaymentForm) {
      addNewPaymentForm.addEventListener('submit', e => {
        e.preventDefault();
        const formData = new FormData(addNewPaymentForm);

        fetch(`${baseUrl}payment-list`, {
          method: 'POST',
          headers: { 'X-CSRF-TOKEN': csrf },
          body: formData
        })
          .then(async r => {
            if (!r.ok) {
              // show Laravel validation errors in console/alert
              const err = await r.json().catch(() => ({}));
              throw new Error(err?.message || 'Validation failed');
            }
            return r.json();
          })
          .then(result => {
            dt_payment.draw();
            bootstrap.Offcanvas.getInstance(offCanvasForm).hide();
            Swal.fire({
              icon: 'success',
              title: 'Success!',
              text: 'Payment saved successfully.',
              confirmButtonText: 'Okay',
              customClass: { confirmButton: 'btn btn-success' }
            });
          })
          .catch(err => {
            bootstrap.Offcanvas.getInstance(offCanvasForm).hide();
            Swal.fire({
              title: 'Error!',
              text: err.message || 'Something went wrong.',
              icon: 'error',
              confirmButtonText: 'Okay',
              customClass: { confirmButton: 'btn btn-danger' }
            });
          });
      });

      offCanvasForm.addEventListener('hidden.bs.offcanvas', () => addNewPaymentForm.reset());
    }
  }
});
/**
 * Page: Invoice Management
 */
'use strict';

document.addEventListener('DOMContentLoaded', function () {
  const dt_invoice_table = document.querySelector('.datatables-invoices'),
        offCanvasEl = document.getElementById('offcanvasAddInvoice'),
        formEl = document.getElementById('addNewInvoiceForm');

  // CSRF token setup for AJAX
  $.ajaxSetup({
    headers: {
      'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')
    }
  });

  if (dt_invoice_table) {
    const dt_invoice = new DataTable(dt_invoice_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'invoice-list',
        dataSrc: json => {
          json.recordsTotal = json.recordsTotal ?? 0;
          json.recordsFiltered = json.recordsFiltered ?? 0;
          json.data = Array.isArray(json.data) ? json.data : [];
          return json.data;
        }
      },
      columns: [
        { data: 'id' },
        { data: 'id' }, // fake_id
        { data: 'customer_name' },
        { data: 'package_name' },
        { data: 'invoice_date' },
        { data: 'due_date' },
        { data: 'billing_month' },
        { data: 'amount' },
        { data: 'status' },
        { data: null }
      ],
      columnDefs: [
        {
          className: 'control',
          searchable: false,
          orderable: false,
          responsivePriority: 2,
          targets: 0,
          render: () => ''
        },
        {
          targets: 1,
          render: (data, type, full) => `<span>${full.fake_id}</span>`
        },
        { targets: 2, render: (data, type, full) => `<span>${full.customer_name ?? ''}</span>` },
        { targets: 3, render: (data, type, full) => `<span>${full.package_name ?? ''}</span>` },
        { targets: 4, render: (data, type, full) => `<span>${full.invoice_date}</span>` },
        { targets: 5, render: (data, type, full) => `<span>${full.due_date}</span>` },
        { targets: 6, render: (data, type, full) => `<span>${full.billing_month}</span>` },
        { targets: 7, render: (data, type, full) => `<span>${full.amount}</span>` },
        {
          targets: 8,
          render: (data, type, full) =>
            full.status === 'paid'
              ? '<span class="badge bg-success">Paid</span>'
              : full.status === 'partial'
              ? '<span class="badge bg-warning">Partial</span>'
              : '<span class="badge bg-danger">Unpaid</span>'
        },
        {
          targets: -1,
          title: 'Actions',
          searchable: false,
          orderable: false,
          render: (data, type, full) => `
            <div class="d-flex align-items-center gap-2">
              <button class="btn btn-sm btn-icon edit-record" data-id="${full.id}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddInvoice">
                <i class="ti ti-edit"></i>
              </button>
              <button class="btn btn-sm btn-icon delete-record" data-id="${full.id}">
                <i class="ti ti-trash"></i>
              </button>
            </div>
          `
        }
      ],
      order: [[2, 'desc']],
      responsive: true
    });

    // delete
    document.addEventListener('click', e => {
      if (e.target.closest('.delete-record')) {
        const id = e.target.closest('.delete-record').dataset.id;
        Swal.fire({
          title: 'Are you sure?',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes, delete it!'
        }).then(result => {
          if (result.value) {
            fetch(`${baseUrl}invoice-list/${id}`, {
              method: 'DELETE',
              headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content
              }
            }).then(() => {
              dt_invoice.draw();
              Swal.fire('Deleted!', 'Invoice deleted successfully', 'success');
            });
          }
        });
      }
    });

    // edit
    document.addEventListener('click', e => {
      if (e.target.closest('.edit-record')) {
        const id = e.target.closest('.edit-record').dataset.id;
        document.getElementById('offcanvasAddInvoiceLabel').innerHTML = 'Edit Invoice';
        fetch(`${baseUrl}invoice-list/${id}/edit`)
          .then(res => res.json())
          .then(data => {
            document.getElementById('invoice_id').value = data.id;
            document.getElementById('customer_id').value = data.customer_id;
            document.getElementById('package_id').value = data.package_id;
            document.getElementById('invoice_date').value = data.invoice_date;
            document.getElementById('due_date').value = data.due_date;
            document.getElementById('billing_month').value = data.billing_month;
            document.getElementById('amount').value = data.amount;
            document.getElementById('status').value = data.status;
          });
      }
    });

    // reset on offcanvas hide
    offCanvasEl.addEventListener('hidden.bs.offcanvas', function () {
      fv.resetForm(true);
      formEl.reset();
      document.getElementById('invoice_id').value = '';
      document.getElementById('offcanvasAddInvoiceLabel').innerHTML = 'Add Invoice';
    });

    // === Validation ===
    const fv = FormValidation.formValidation(formEl, {
      fields: {
        customer_id: {
          validators: { notEmpty: { message: 'Please select a customer' } }
        },
        package_id: {
          validators: { notEmpty: { message: 'Please select a package' } }
        },
        invoice_date: {
          validators: {
            notEmpty: { message: 'Please enter invoice date' },
            date: { format: 'YYYY-MM-DD', message: 'The date is not valid' }
          }
        },
        due_date: {
          validators: {
            notEmpty: { message: 'Please enter due date' },
            date: { format: 'YYYY-MM-DD', message: 'The date is not valid' }
          }
        },
        billing_month: {
          validators: { notEmpty: { message: 'Please enter billing month' } }
        },
        amount: {
          validators: {
            notEmpty: { message: 'Please enter amount' },
            numeric: { message: 'Amount must be a number' }
          }
        },
        status: {
          validators: { notEmpty: { message: 'Please select status' } }
        }
      },
      plugins: {
        trigger: new FormValidation.plugins.Trigger(),
        bootstrap5: new FormValidation.plugins.Bootstrap5({
          eleValidClass: '',
          rowSelector: '.mb-3' // grid کے مطابق
        }),
        submitButton: new FormValidation.plugins.SubmitButton(),
        autoFocus: new FormValidation.plugins.AutoFocus()
      }
    }).on('core.form.valid', function () {
      // If valid then submit
      const formData = new FormData(formEl);

      fetch(`${baseUrl}invoice-list`, {
        method: 'POST',
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content
        },
        body: formData
      })
        .then(res => {
          if (!res.ok) return res.json().then(err => Promise.reject(err));
          return res.json();
        })
        .then(resp => {
          Swal.fire('Success', resp, 'success');
          dt_invoice.draw();
          bootstrap.Offcanvas.getInstance(offCanvasEl).hide();
        })
        .catch(err => {
          Swal.fire('Error', err.message || 'Validation error', 'error');
        });
    });
  }
});

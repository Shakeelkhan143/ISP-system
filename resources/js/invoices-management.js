/**
 * Page: Invoice Management
 */
'use strict';

document.addEventListener('DOMContentLoaded', function () {
  const dt_invoice_table = document.querySelector('.datatables-invoices'),
    offCanvasForm = document.getElementById('offcanvasAddInvoice');

  let dt_invoice;
  if (dt_invoice_table) {
    dt_invoice = new DataTable(dt_invoice_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'invoice-list',
        dataSrc: json => Array.isArray(json.data) ? json.data : []
      },
      columns: [
        { data: 'id' },
        { data: 'fake_id' },
        { data: 'customer_name' },
        { data: 'package_name' },
        { data: 'invoice_date' },
        { data: 'due_date' },
        { data: 'billing_month' },
        { data: 'amount' },
        { data: 'status' },
        { data: 'action' }
      ],
      columnDefs: [
        {
          className: 'control',
          orderable: false,
          targets: 0,
          render: () => ''
        },
        {
          targets: 1,
          render: (data, type, full) => full.fake_id
        },
        {
          targets: 2,
          render: (data, type, full) => `<span>${full.customer_name ?? ''}</span>`
        },
        {
          targets: 3,
          render: (data, type, full) => `<span>${full.package_name ?? ''}</span>`
        },
        {
          targets: 8,
          className: 'text-center',
          render: (data, type, full) => {
            if (full.status === 'paid') return '<span class="badge bg-success">Paid</span>';
            if (full.status === 'partial') return '<span class="badge bg-warning">Partial</span>';
            return '<span class="badge bg-danger">Unpaid</span>';
          }
        },
        {
          targets: -1,
          title: 'Actions',
          searchable: false,
          orderable: false,
          render: (data, type, full) => `
            <div class="d-flex align-items-center gap-4">
              <button class="btn btn-sm btn-icon edit-record" data-id="${full.id}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddInvoice">
                <i class="icon-base ti tabler-edit icon-22px"></i>
              </button>
              <button class="btn btn-sm btn-icon delete-record" data-id="${full.id}">
                <i class="icon-base ti tabler-trash icon-22px"></i>
              </button>
            </div>`
        }
      ],
      order: [[1, 'desc']],
      dom:
        '<"row mx-2"<"col-md-2"l><"col-md-10 dt-action-buttons d-flex align-items-center justify-content-end flex-md-row flex-column mb-3 mb-md-0"Bf>>t' +
        '<"row mx-2"<"col-sm-12 col-md-6"i><"col-sm-12 col-md-6"p>>',
      language: {
        sLengthMenu: '_MENU_',
        search: '',
        searchPlaceholder: 'Search Invoice'
      },
      buttons: [
        {
          text: '<i class="ti ti-plus me-0 me-sm-1 ti-xs"></i><span class="d-none d-sm-inline-block">Add Invoice</span>',
          className: 'add-new btn btn-primary waves-effect waves-light',
          attr: {
            'data-bs-toggle': 'offcanvas',
            'data-bs-target': '#offcanvasAddInvoice'
          }
        }
      ]
    });

    // delete
    dt_invoice_table.addEventListener('click', e => {
      if (e.target.closest('.delete-record')) {
        const id = e.target.closest('.delete-record').dataset.id;
        Swal.fire({
          title: 'Are you sure?',
          text: 'This record will be deleted!',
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
            fetch(`${baseUrl}invoice-list/${id}`, {
              method: 'DELETE',
              headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content
              }
            }).then(() => dt_invoice.ajax.reload());
          }
        });
      }
    });

    // edit (fill offcanvas form)
    dt_invoice_table.addEventListener('click', e => {
      if (e.target.closest('.edit-record')) {
        const id = e.target.closest('.edit-record').dataset.id;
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
  }

  // submit add/edit — always POST to invoice-list (updateOrCreate handles it)
  const invoiceForm = document.getElementById('addNewInvoiceForm');
  if (invoiceForm) {
    invoiceForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const formData = new FormData(invoiceForm);
      // id is sent automatically because hidden input exists
      fetch(`${baseUrl}invoice-list`, {
        method: 'POST',
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content
        },
        body: formData
      })
        .then(res => res.json())
        .then(msg => {
          Swal.fire({
            icon: 'success',
            title: msg,
            timer: 1200,
            showConfirmButton: false
          });
          bootstrap.Offcanvas.getInstance(offCanvasForm).hide();
          if (dt_invoice) dt_invoice.ajax.reload();
          invoiceForm.reset();
          document.getElementById('invoice_id').value = '';
        })
        .catch(err => console.error(err));
    });
  }

  // reset offcanvas on hide
  if (offCanvasForm) {
    offCanvasForm.addEventListener('hidden.bs.offcanvas', function () {
      if (invoiceForm) invoiceForm.reset();
      document.getElementById('invoice_id').value = '';
    });
  }
});

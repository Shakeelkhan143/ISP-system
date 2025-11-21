/**
 * Page Payment management (A to Z) - mirrors User management style exactly:
 * - DataTable server-side (payment-list)
 * - Export (print/csv/excel/pdf/copy) with HTML->text formatting where needed
 * - Add / Edit (offcanvas) + FormValidation
 * - Delete with SweetAlert confirmation
 *
 * Follows PaymentController response shape (id, fake_id, customer_name, invoice_number, payment_date,
 * txn_id, amount_paid, payment_method, status)
 */

'use strict';

document.addEventListener('DOMContentLoaded', function () {
  let borderColor, bodyBg, headingColor;

  borderColor = (window.config && config.colors && config.colors.borderColor) ? config.colors.borderColor : '#e9ecef';
  bodyBg = (window.config && config.colors && config.colors.bodyBg) ? config.colors.bodyBg : '#fff';
  headingColor = (window.config && config.colors && config.colors.headingColor) ? config.colors.headingColor : '#000';

  // DOM / globals
  const dt_payment_table = document.querySelector('.datatables-payments'),
    paymentView = ((typeof baseUrl !== 'undefined' ? baseUrl : ((window.config && config.url) ? config.url : '/'))).replace(/\/$/, '') + '/app/payment/view',
    offCanvasForm = document.getElementById('offcanvasAddPayment'),
    addPaymentForm = document.getElementById('addPaymentForm') || document.getElementById('addNewPaymentForm'),
    csrf = document.querySelector('meta[name="csrf-token"]') ? document.querySelector('meta[name="csrf-token"]').getAttribute('content') : '';

  // Select2 init (same behavior as users)
  if (typeof $ !== 'undefined') {
    const select2 = $('.select2');
    if (select2.length) {
      const $this = select2;
      $this.wrap('<div class="position-relative"></div>').select2({
        placeholder: 'Select',
        dropdownParent: $this.parent()
      });
    }

    // global ajax CSRF
    $.ajaxSetup({ headers: { 'X-CSRF-TOKEN': csrf } });
  }

  // Helper: safely parse JSON from responses that may include HTML prefixes (common when auth redirects)
  const safeParseJson = (raw) => {
    if (!raw) return null;
    if (typeof raw === 'object') return raw;
    if (typeof raw !== 'string') return null;
    const first = raw.indexOf('{'), last = raw.lastIndexOf('}');
    if (first !== -1 && last !== -1 && last > first) {
      try { return JSON.parse(raw.substring(first, last + 1)); } catch (e) { console.warn('safeParseJson failed', e); return null; }
    }
    try { return JSON.parse(raw); } catch (e) { return null; }
  };

  // DataTable
  if (dt_payment_table) {
    const dt_payment = new DataTable(dt_payment_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: ((typeof baseUrl !== 'undefined' ? baseUrl : (window.config && config.url ? config.url : '/'))).replace(/\/$/, '') + '/payment-list',
        type: 'GET',
        dataSrc: function (raw) {
          const json = safeParseJson(raw) || raw;
          if (!json) return [];
          if (Array.isArray(json)) return json;
          const data = Array.isArray(json.data) ? json.data : [];
          if (typeof json.recordsTotal !== 'number') json.recordsTotal = Array.isArray(json.data) ? json.data.length : 0;
          if (typeof json.recordsFiltered !== 'number') json.recordsFiltered = Array.isArray(json.data) ? json.data.length : 0;
          return data;
        },
        error: function (xhr) {
          let msg = 'Failed to load payments.';
          try { const j = xhr.responseJSON || safeParseJson(xhr.responseText); if (j && j.message) msg = j.message; } catch (e) {}
          if (typeof Swal !== 'undefined') {
            Swal.fire({ icon: 'error', title: 'Ajax Error', text: msg, confirmButtonText: 'Okay' });
          } else {
            console.error(msg);
          }
        }
      },

      // Column mapping adjusted to correct labels/sequence:
      // 0: control, 1: ID (fake_id), 2: Invoice, 3: Customer, 4: Transaction ID, 5: Amount,
      // 6: Method, 7: Payment Date, 8: Status, 9: Actions
      columns: [
  { data: 'id' },            
  { data: 'fake_id' },       
  { data: 'invoice_number' },
  { data: 'customer_name' }, 
  { data: 'txn_id' },        
  { data: 'amount_paid' },   
  { data: 'payment_method' },
  { data: 'payment_date' },  
  { data: 'status' },

  // ✅ NEW COLUMN ADDED HERE
  { data: 'online_payment', orderable: false, searchable: false },

  { data: 'action', orderable: false, searchable: false }
],
      columnDefs: [
        {
          className: 'control',
          searchable: false,
          orderable: false,
          responsivePriority: 1,
          targets: 0,
          render: function () { return ''; }
        },
       {
          // ID column (fake index)
          targets: 1,
          searchable: false,
          orderable: true,
          title: 'ID',
          render: function (data) { return `<span class="fw-medium">${data}</span>`; }
        },
        {
          // Invoice column
          targets: 2,
          searchable: true,
          orderable: true,
          title: 'Invoice',
          render: function (data, type, full) {
            return data ? `<a href="${paymentView}/${full.id}" class="text-truncate text-heading">${data}</a>` : 'N/A';
          }
        },
        {
          // Customer column
          targets: 3,
          searchable: true,
          orderable: true,
          title: 'Customer',
          render: function (data, type, full) {
            const name = data || full.customer_name || 'N/A';
            return `<div class="d-flex align-items-center user-name"><div class="d-flex flex-column"><a href="${paymentView}/${full.id}" class="text-truncate text-heading"><span class="fw-medium">${name}</span></a></div></div>`;
          }
        },
        {
          // Transaction ID
          targets: 4,
          searchable: true,
          orderable: true,
          title: 'Transaction ID',
          render: function (data, type, full) {
            // Prefer the explicit server field (full) to avoid column-order mismatches.
            // Also accept alternate names if present (transaction_id).
            const val = (full && (full.txn_id ?? full.transaction_id)) ?? data ?? '';

            // quick one-time debug log to inspect payload if txn still missing
            if (!window.__payments_txn_logged) {
              window.__payments_txn_logged = true;
             console.log('payment row sample (txn check):', full);
           }

            return val === null || val === undefined || val === '' ? 'N/A' : val;
         }
        },
        {
          // Amount
          targets: 5,
          className: 'text-end',
          searchable: false,
          orderable: true,
          title: 'Amount',
          render: function (data) { return data ?? ''; }
        },
        {
          // Payment method
          targets: 6,
          searchable: true,
          orderable: true,
          title: 'Method',
          render: function (data) { return data || ''; }
        },
        {
          // Payment date
          targets: 7,
          searchable: true,
          orderable: true,
          title: 'Payment Date',
          render: function (data) { return data || ''; }
        },
        {
          // Status badge
          targets: 8,
          className: 'text-center',
          searchable: true,
          orderable: true,
          title: 'Status',
          render: function (data) {
            const s = (data || '').toString();
            if (!s) return '';
            const lower = s.toLowerCase();
            if (lower === 'completed' || lower === 'paid') return `<span class="badge bg-success">${s}</span>`;
            if (lower === 'pending') return `<span class="badge bg-warning">${s}</span>`;
            if (lower === 'failed') return `<span class="badge bg-danger">${s}</span>`;
            return `<span class="badge bg-secondary">${s}</span>`;
          }
        },
        {
          targets: 9, // ✅ index of new column
          title: "Online Payment",
          orderable: false,
          searchable: false,
          className: "text-center",
          render: function (data, type, full) {
            return `
              <button class="btn btn-sm btn-success pay-online-btn"
                      data-customer="${full.customer_id}"
                      data-invoice="${full.invoice_id}"
                      data-amount="${full.amount_paid}">
                Pay Online
              </button>
            `;
          }
        },
        {
          // Actions (last column)
          targets: -1,
          title: 'Actions',
          searchable: false,
          orderable: false,
          render: function (data, type, full) {
            if (data && data.length) return data;
            return '<div class="d-flex align-items-center gap-2">' +
              `<button class="btn btn-sm btn-icon edit-record" data-id="${full.id}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddPayment"><i class="icon-base ti tabler-edit icon-18px"></i></button>` +
              `<button class="btn btn-sm btn-icon delete-record" data-id="${full.id}"><i class="icon-base ti tabler-trash icon-18px"></i></button>` +
              '<button class="btn btn-sm btn-icon dropdown-toggle hide-arrow" data-bs-toggle="dropdown"><i class="icon-base ti tabler-dots-vertical icon-18px"></i></button>' +
              '<div class="dropdown-menu dropdown-menu-end m-0">' +
              `<a href="${paymentView}/${full.id}" class="dropdown-item">View</a>` +
              `<a href="javascript:;" class="dropdown-item">Download</a>` +
              '</div>' +
              '</div>';
          }
        }
      ],

      // default order by ID (fake_id) descending
      order: [[1, 'desc']],

      layout: {
        topStart: {
          rowClass: 'row m-3 my-0 justify-content-between',
          features: [{ pageLength: { menu: [7, 10, 20, 50, 70, 100], text: '_MENU_' } }]
        },
        topEnd: {
          features: [
            { search: { placeholder: 'Search Payment', text: '_INPUT_' } },
            {
              buttons: [
                {
                  extend: 'collection',
                  className: 'btn btn-label-secondary dropdown-toggle',
                  text: '<i class="icon-base ti tabler-upload me-2 icon-sm"></i>Export',
                  buttons: [
                    {
                      extend: 'print',
                      title: 'Payments',
                      text: '<i class="icon-base ti tabler-printer me-2"></i>Print',
                      className: 'dropdown-item',
                      exportOptions: { columns: [1,2,3,4,5,6,7,8] },
                      customize: function (win) {
                        win.document.body.style.color = headingColor;
                        win.document.body.style.borderColor = borderColor;
                        win.document.body.style.backgroundColor = bodyBg;
                      }
                    },
                    { extend: 'csv', title: 'Payments', className: 'dropdown-item', exportOptions: { columns: [1,2,3,4,5,6,7,8] } },
                    { extend: 'excel', className: 'dropdown-item', exportOptions: { columns: [1,2,3,4,5,6,7,8] } },
                    { extend: 'pdf', title: 'Payments', className: 'dropdown-item', exportOptions: { columns: [1,2,3,4,5,6,7,8] } },
                    { extend: 'copy', title: 'Payments', className: 'dropdown-item', exportOptions: { columns: [1,2,3,4,5,6,7,8] } }
                  ]
                },
                {
                  text: '<i class="icon-base ti tabler-plus icon-sm me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">Add Payment</span>',
                  className: 'add-new btn btn-primary',
                  attr: { 'data-bs-toggle': 'offcanvas', 'data-bs-target': '#offcanvasAddPayment' }
                }
              ]
            }
          ]
        },
        bottomStart: { rowClass: 'row mx-3 justify-content-between', features: [{ info: { text: 'Showing _START_ to _END_ of _TOTAL_ entries' } }] },
        bottomEnd: 'paging'
      },
      displayLength: 7,
      language: {
        paginate: {
          first: '<i class="icon-base ti tabler-chevrons-left scaleX-n1-rtl icon-18px"></i>',
          last: '<i class="icon-base ti tabler-chevrons-right scaleX-n1-rtl icon-18px"></i>',
          next: '<i class="icon-base ti tabler-chevron-right scaleX-n1-rtl icon-18px"></i>',
          previous: '<i class="icon-base ti tabler-chevron-left scaleX-n1-rtl icon-18px"></i>'
        }
      },
      responsive: {
        details: {
          display: DataTable.Responsive.display.modal({
            header: function (row) {
              const d = row.data();
              return 'Details of ' + (d.invoice_number || d.customer_name || 'Payment');
            }
          }),
          type: 'column',
          renderer: function (api, rowIdx, columns) {
            const data = columns.map(col =>
              col.title !== '' ? `<tr data-dt-row="${col.rowIndex}" data-dt-column="${col.columnIndex}"><td>${col.title}:</td><td>${col.data}</td></tr>` : ''
            ).join('');
            if (data) {
              const div = document.createElement('div');
              div.classList.add('table-responsive');
              const table = document.createElement('table'); table.classList.add('table');
              const tbody = document.createElement('tbody'); tbody.innerHTML = data;
              table.appendChild(tbody); div.appendChild(table);
              return div;
            }
            return false;
          }
        }
      },
      initComplete: function () {
        document.querySelectorAll('.dt-buttons .btn').forEach(btn => btn.classList.remove('btn-secondary'));
      }
    });

    // Delete (same UX as user.js)
    document.addEventListener('click', function (e) {
      if (e.target.closest('.delete-record')) {
        const btn = e.target.closest('.delete-record');
        const id = btn.dataset.id;
        const dtrModal = document.querySelector('.dtr-bs-modal.show');
        if (dtrModal) { const bsModal = bootstrap.Modal.getInstance(dtrModal); bsModal.hide(); }

        Swal.fire({
          title: 'Are you sure?',
          text: "You won't be able to revert this!",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes, delete it!',
          customClass: { confirmButton: 'btn btn-primary me-3', cancelButton: 'btn btn-label-secondary' },
          buttonsStyling: false
        }).then(function (result) {
          if (result.isConfirmed) {
            fetch(((typeof baseUrl !== 'undefined' ? baseUrl : (window.config && config.url ? config.url : '/'))).replace(/\/$/, '') + `/payment-list/${id}`, {
              method: 'DELETE',
              headers: { 'X-CSRF-TOKEN': csrf }
            })
              .then(resp => {
                if (!resp.ok) throw new Error('Delete failed');
                dt_payment.draw();
                Swal.fire({ icon: 'success', title: 'Deleted!', text: 'Payment deleted successfully.', customClass: { confirmButton: 'btn btn-success' } });
              })
              .catch(() => Swal.fire({ icon: 'error', title: 'Error', text: 'Could not delete payment.' }));
          } else if (result.dismiss === Swal.DismissReason.cancel) {
            Swal.fire({ title: 'Cancelled', text: 'Payment is not deleted!', icon: 'error', customClass: { confirmButton: 'btn btn-success' } });
          }
        });
      }
    });

    // Edit - load into offcanvas
    document.addEventListener('click', function (e) {
      if (e.target.closest('.edit-record')) {
        const id = e.target.closest('.edit-record').dataset.id;
        const dtrModal = document.querySelector('.dtr-bs-modal.show');
        if (dtrModal) { const bsModal = bootstrap.Modal.getInstance(dtrModal); bsModal.hide(); }

        document.getElementById('offcanvasAddPaymentLabel') && (document.getElementById('offcanvasAddPaymentLabel').textContent = 'Edit Payment');

        fetch(((typeof baseUrl !== 'undefined' ? baseUrl : (window.config && config.url ? config.url : '/'))).replace(/\/$/, '') + `/payment-list/${id}/edit`)
          .then(r => r.text())
          .then(txt => {
            const parsed = safeParseJson(txt);
            if (!parsed) throw new Error('Invalid response');
            const data = parsed;
            if (!addPaymentForm) return;
            const f = addPaymentForm;
            (f.querySelector('[name="payment_id"]') || f.querySelector('[name="id"]') || { }).value = data.id ?? '';
            (f.querySelector('[name="customer_id"]') || { }).value = data.customer_id ?? (data.customer && data.customer.id) ?? '';
            (f.querySelector('[name="invoice_id"]') || { }).value = data.invoice_id ?? '';
            (f.querySelector('[name="txn_id"]')|| { }).value = data.txn_id ?? data.transaction_id ?? '';
            (f.querySelector('[name="amount_paid"]') || f.querySelector('[name="amount"]') || { }).value = data.amount_paid ?? data.amount ?? '';
            (f.querySelector('[name="payment_method"]') || f.querySelector('[name="method"]') || { }).value = data.payment_method ?? data.method ?? '';
            (f.querySelector('[name="payment_date"]') || { }).value = data.payment_date ?? data.date ?? '';
            (f.querySelector('[name="status"]') || { }).value = data.status ?? '';
            (f.querySelector('[name="remarks"]') || { }).value = data.remarks ?? '';
            if (typeof $ !== 'undefined' && $.fn && $.fn.select2) $(f).find('select').trigger('change');
            const oc = new bootstrap.Offcanvas(offCanvasForm); oc.show();
          })
          .catch(() => Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to load payment.' }));
      }
    });

    // ✅ Pay Online Handler
document.addEventListener("click", function (e) {
  if (e.target.closest(".pay-online-btn")) {
    const btn = e.target.closest(".pay-online-btn");

    const customer = btn.dataset.customer;
    const invoice  = btn.dataset.invoice;
    const amount   = btn.dataset.amount;

    const url = `/pay/easypaisa?customer=${customer}&invoice=${invoice}&amount=${amount}`;

    window.location.href = url;
  }
});


    // Add new - reset
    const addNewBtn = document.querySelector('.add-new');
    if (addNewBtn) {
      addNewBtn.addEventListener('click', function () {
        if (!addPaymentForm) return;
        addPaymentForm.reset();
        (addPaymentForm.querySelector('[name="payment_id"]') || addPaymentForm.querySelector('[name="id"]') || { }).value = '';
        (addPaymentForm.querySelector('[name="txn_id"]') || addPaymentForm.querySelector('[name="transaction_id"]') || { }).value = '';
        document.getElementById('offcanvasAddPaymentLabel') && (document.getElementById('offcanvasAddPaymentLabel').textContent = 'Add Payment');
        if (typeof $ !== 'undefined' && $.fn && $.fn.select2) $(addPaymentForm).find('select').val(null).trigger('change');
      });
    }

    // FormValidation + submit (mirrors user flow)
    if (addPaymentForm && typeof FormValidation !== 'undefined') {
      const fv = FormValidation.formValidation(addPaymentForm, {
        fields: {
          customer_id: { validators: { notEmpty: { message: 'Please select a customer' } } },
          amount_paid: { validators: { notEmpty: { message: 'Please enter amount' } } },
          payment_date: { validators: { notEmpty: { message: 'Please select payment date' } } },
          status: { validators: { notEmpty: { message: 'Please select status' } } }
        },
        plugins: {
          trigger: new FormValidation.plugins.Trigger(),
          bootstrap5: new FormValidation.plugins.Bootstrap5({ eleValidClass: '', rowSelector: '.mb-4' }),
          submitButton: new FormValidation.plugins.SubmitButton(),
          autoFocus: new FormValidation.plugins.AutoFocus()
        }
      }).on('core.form.valid', function () {
        const formData = new FormData(addPaymentForm);
        const params = new URLSearchParams();
        formData.forEach((v, k) => params.append(k, v));

        fetch(((typeof baseUrl !== 'undefined' ? baseUrl : (window.config && config.url ? config.url : '/'))).replace(/\/$/, '') + '/payment-list', {
          method: 'POST',
          headers: { 'X-CSRF-TOKEN': csrf, 'Content-Type': 'application/x-www-form-urlencoded' },
          body: params.toString()
        })
          .then(async r => {
            const txt = await r.text();
            const parsed = safeParseJson(txt) || (txt ? { message: txt } : null);
            if (!r.ok) {
              throw new Error((parsed && parsed.message) ? parsed.message : 'Validation failed');
            }
            return parsed;
          })
          .then(res => {
            dt_payment.draw();
            const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm); offcanvasInstance && offcanvasInstance.hide();
            Swal.fire({ icon: 'success', title: 'Success', text: (res && res.message) ? res.message : 'Payment saved successfully.', customClass: { confirmButton: 'btn btn-success' } });
            addPaymentForm.reset();
            if (typeof $ !== 'undefined' && $.fn && $.fn.select2) $(addPaymentForm).find('select').val(null).trigger('change');
          })
          .catch(err => {
            const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm); offcanvasInstance && offcanvasInstance.hide();
            Swal.fire({ icon: 'error', title: 'Error', text: err.message || 'Request failed.', customClass: { confirmButton: 'btn btn-success' } });
          });
      });

      // Reset when offcanvas closed
      offCanvasForm && offCanvasForm.addEventListener('hidden.bs.offcanvas', function () { fv.resetForm(true); });
    }

  } // end if dt_payment_table
});
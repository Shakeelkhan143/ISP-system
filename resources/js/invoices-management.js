/**
 * Page Invoice management
 */

'use strict';

document.addEventListener('DOMContentLoaded', function (e) {
  let borderColor, bodyBg, headingColor;

  borderColor = config.colors.borderColor;
  bodyBg = config.colors.bodyBg;
  headingColor = config.colors.headingColor;

  // Variable declaration for table
  const dt_invoice_table = document.querySelector('.datatables-invoices'),
    invoiceView = baseUrl + 'app/invoice/view', // link to view page (adjust if needed)
    offCanvasForm = document.getElementById('offcanvasAddInvoice');

  // Select2 initialization (for customer/subscription selects)
  var select2 = $('.select2');
  if (select2.length) {
    var $this = select2;
    $this.wrap('<div class="position-relative"></div>').select2({
      placeholder: 'Select',
      dropdownParent: $this.parent()
    });
  }

  // ajax setup
  $.ajaxSetup({
    headers: {
      'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')
    }
  });

  // Invoices datatable
  if (dt_invoice_table) {
    const dt_invoice = new DataTable(dt_invoice_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'invoice-list',
        dataSrc: function (json) {
          // Ensure recordsTotal and recordsFiltered are numeric and not undefined/null
          if (typeof json.recordsTotal !== 'number') {
            json.recordsTotal = 0;
          }
          if (typeof json.recordsFiltered !== 'number') {
            json.recordsFiltered = 0;
          }

          // Fallback for empty data to avoid pagination NaN issue
          json.data = Array.isArray(json.data) ? json.data : [];

          return json.data;
        }
      },
      columns: [
        { data: 'id' },
        { data: 'id' },
        { data: 'customer_name' },
        { data: 'subscription_id' },
        { data: 'invoice_date' },
        { data: 'billing_period' },
        { data: 'package_fee' },
        { data: 'additional_charges' },
        { data: 'total_amount' },
        { data: 'due_date' },
        { data: 'status' },
        { data: 'action' }
      ],
      columnDefs: [
        {
          // For Responsive control column
          className: 'control',
          searchable: false,
          orderable: false,
          responsivePriority: 2,
          targets: 0,
          render: function (data, type, full, meta) {
            return '';
          }
        },
        {
          // Fake id / serial number column
          searchable: false,
          orderable: false,
          targets: 1,
          render: function (data, type, full, meta) {
            return `<span>${full.fake_id}</span>`;
          }
        },
        {
          // Customer name (with avatar-initial similar style)
          targets: 2,
          responsivePriority: 4,
          render: function (data, type, full, meta) {
            const name = full['customer_name'] || 'N/A';

            // Avatar badge like user JS
            const stateNum = Math.floor(Math.random() * 6);
            const states = ['success', 'danger', 'warning', 'info', 'dark', 'primary', 'secondary'];
            const state = states[stateNum];

            // Extract initials
            const nameParts = (name.match(/\b\w/g) || []);
            const initials = (nameParts.length ? nameParts[0] : '') + (nameParts.length > 1 ? nameParts[nameParts.length - 1] : '');
            const initialsUpper = (initials || 'N').toUpperCase();

            const avatar = `<span class="avatar-initial rounded-circle bg-label-${state}">${initialsUpper}</span>`;

            const rowOutput = `
              <div class="d-flex justify-content-start align-items-center user-name">
                <div class="avatar-wrapper">
                  <div class="avatar avatar-sm me-4">
                    ${avatar}
                  </div>
                </div>
                <div class="d-flex flex-column">
                  <a href="${invoiceView}/${full['id'] || ''}" class="text-truncate text-heading">
                    <span class="fw-medium">${name}</span>
                  </a>
                  <small class="text-muted">${full['customer_email'] || ''}</small>
                </div>
              </div>
            `;

            return rowOutput;
          }
        },
        {
          // subscription id
          targets: 3,
          render: function (data, type, full, meta) {
            return full['subscription_id'] ? `<span class="text-nowrap">#${full['subscription_id']}</span>` : 'N/A';
          }
        },
        {
          // invoice date
          targets: 4,
          render: function (data, type, full, meta) {
            return full['invoice_date'] || 'N/A';
          }
        },
        {
          // billing period
          targets: 5,
          render: function (data, type, full, meta) {
            return full['billing_period'] || 'N/A';
          }
        },
        {
          // package fee
                    targets: 6,
          className: 'text-end',
          render: function (data, type, full, meta) {
            let pf = full['package_fee'] ?? '0';
            pf = pf.toString().replace(/,/g, '').trim(); // remove commas/spaces
            const num = parseFloat(pf);
            return `<span>${!isNaN(num) ? num.toFixed(2) : '0.00'}</span>`;
          }
        },
       {
  // additional charges
          targets: 7,
          className: 'text-end',
          render: function (data, type, full, meta) {
            let ac = full['additional_charges'] ?? '0';
            ac = ac.toString().replace(/,/g, '').trim(); // remove commas
            const num = parseFloat(ac);
            return `<span>${!isNaN(num) ? num.toFixed(2) : '0.00'}</span>`;
          }
        },
        {
          // total amount
          targets: 8,
          className: 'text-end',
          render: function (data, type, full, meta) {
            let ta = full['total_amount'] ?? '0';
            ta = ta.toString().replace(/,/g, '').trim(); // remove commas
            const num = parseFloat(ta);
            return `<strong>${!isNaN(num) ? num.toFixed(2) : '0.00'}</strong>`;
          }
        },
                {
          // due date
          targets: 9,
          render: function (data, type, full, meta) {
            return full['due_date'] || 'N/A';
          }
        },
        {
          // status (icon)
          targets: 10,
          className: 'text-center',
          render: function (data, type, full, meta) {
            const status = (full['status'] || 'unpaid').toLowerCase();
            if (status === 'paid') {
              return '<i class="icon-base ti fs-4 tabler-circle-check text-success"></i>';
            } else if (status === 'overdue') {
              return '<i class="icon-base ti fs-4 tabler-alert-circle text-danger"></i>';
            } else {
              return '<i class="icon-base ti fs-4 tabler-clock text-warning"></i>';
            }
          }
        },
        {
          // Actions
          targets: -1,
          title: 'Actions',
          searchable: false,
          orderable: false,
          render: function (data, type, full, meta) {
            return (
              '<div class="d-flex align-items-center gap-4">' +
              `<button class="btn btn-sm btn-icon edit-record" data-id="${full['id']}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddInvoice"><i class="icon-base ti tabler-edit icon-22px"></i></button>` +
              `<button class="btn btn-sm btn-icon delete-record" data-id="${full['id']}"><i class="icon-base ti tabler-trash icon-22px"></i></button>` +
              '<button class="btn btn-sm btn-icon dropdown-toggle hide-arrow" data-bs-toggle="dropdown"><i class="icon-base ti tabler-dots-vertical icon-22px"></i></button>' +
              '<div class="dropdown-menu dropdown-menu-end m-0">' +
              `<a href="${invoiceView}/${full['id']}" class="dropdown-item">View</a>` +
              '<a href="javascript:;" class="dropdown-item">Mark as Paid</a>' +
              '</div>' +
              '</div>'
            );
          }
        }
      ],
      order: [[2, 'desc']],
      layout: {
        topStart: {
          rowClass: 'row m-3 my-0 justify-content-between',
          features: [
            {
              pageLength: {
                menu: [7, 10, 20, 50, 70, 100],
                text: '_MENU_'
              }
            }
          ]
        },
        topEnd: {
          features: [
            {
              search: {
                placeholder: 'Search Invoice',
                text: '_INPUT_'
              }
            },
            {
              buttons: [
                {
                  extend: 'collection',
                  className: 'btn btn-label-secondary dropdown-toggle',
                  text: '<i class="icon-base ti tabler-upload me-2 icon-sm"></i>Export',
                  buttons: [
                    {
                      extend: 'print',
                      title: 'Invoices',
                      text: '<i class="icon-base ti tabler-printer me-2" ></i>Print',
                      className: 'dropdown-item',
                      exportOptions: {
                        columns: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
                        format: {
                          body: function (inner, coldex, rowdex) {
                            if (inner.length <= 0) return inner;

                            if (inner.indexOf('<') > -1) {
                              const parser = new DOMParser();
                              const doc = parser.parseFromString(inner, 'text/html');

                              // Try to extract text for invoice rows
                              let text = '';
                              const nameEl = doc.querySelector('.user-name .fw-medium');
                              if (nameEl) {
                                text = nameEl.textContent.trim();
                              } else {
                                text = doc.body.textContent || doc.body.innerText;
                              }
                              return text.trim();
                            }

                            return inner;
                          }
                        }
                      },
                      customize: function (win) {
                        win.document.body.style.color = config.colors.headingColor;
                        win.document.body.style.borderColor = config.colors.borderColor;
                        win.document.body.style.backgroundColor = config.colors.bodyBg;
                        const table = win.document.body.querySelector('table');
                        if (table) {
                          table.classList.add('compact');
                          table.style.color = 'inherit';
                          table.style.borderColor = 'inherit';
                          table.style.backgroundColor = 'inherit';
                        }
                      }
                    },
                    {
                      extend: 'csv',
                      title: 'Invoices',
                      text: '<i class="icon-base ti tabler-file-text me-2" ></i>Csv',
                      className: 'dropdown-item',
                      exportOptions: {
                        columns: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
                        format: {
                          body: function (inner, coldex, rowdex) {
                            if (inner.length <= 0) return inner;
                            const parser = new DOMParser();
                            const doc = parser.parseFromString(inner, 'text/html');
                            let text = '';
                            const nameEl = doc.querySelector('.user-name .fw-medium');
                            if (nameEl) {
                              text = nameEl.textContent.trim();
                            } else {
                              text = doc.body.textContent || doc.body.innerText;
                            }
                            return text.trim();
                          }
                        }
                      }
                    },
                    {
                      extend: 'excel',
                      text: '<i class="icon-base ti tabler-file-spreadsheet me-2"></i>Excel',
                      className: 'dropdown-item',
                      exportOptions: {
                        columns: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
                        format: {
                          body: function (inner, coldex, rowdex) {
                            if (inner.length <= 0) return inner;
                            const parser = new DOMParser();
                            const doc = parser.parseFromString(inner, 'text/html');
                            let text = '';
                            const nameEl = doc.querySelector('.user-name .fw-medium');
                            if (nameEl) {
                              text = nameEl.textContent.trim();
                            } else {
                              text = doc.body.textContent || doc.body.innerText;
                            }
                            return text.trim();
                          }
                        }
                      }
                    },
                    {
                      extend: 'pdf',
                      title: 'Invoices',
                      text: '<i class="icon-base ti tabler-file-code-2 me-2"></i>Pdf',
                      className: 'dropdown-item',
                      exportOptions: {
                        columns: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
                        format: {
                          body: function (inner, coldex, rowdex) {
                            if (inner.length <= 0) return inner;
                            const parser = new DOMParser();
                            const doc = parser.parseFromString(inner, 'text/html');
                            let text = '';
                            const nameEl = doc.querySelector('.user-name .fw-medium');
                            if (nameEl) {
                              text = nameEl.textContent.trim();
                            } else {
                              text = doc.body.textContent || doc.body.innerText;
                            }
                            return text.trim();
                          }
                        }
                      }
                    },
                    {
                      extend: 'copy',
                      title: 'Invoices',
                      text: '<i class="icon-base ti tabler-copy me-2" ></i>Copy',
                      className: 'dropdown-item',
                      exportOptions: {
                        columns: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
                        format: {
                          body: function (inner, coldex, rowdex) {
                            if (inner.length <= 0) return inner;
                            const parser = new DOMParser();
                            const doc = parser.parseFromString(inner, 'text/html');
                            let text = '';
                            const nameEl = doc.querySelector('.user-name .fw-medium');
                            if (nameEl) {
                              text = nameEl.textContent.trim();
                            } else {
                              text = doc.body.textContent || doc.body.innerText;
                            }
                            return text.trim();
                          }
                        }
                      }
                    }
                  ]
                },
                {
                  text: '<i class="icon-base ti tabler-plus icon-sm me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">Add New Invoice</span>',
                  className: 'add-new btn btn-primary',
                  attr: {
                    'data-bs-toggle': 'offcanvas',
                    'data-bs-target': '#offcanvasAddInvoice'
                  }
                }
              ]
            }
          ]
        },
        bottomStart: {
          rowClass: 'row mx-3 justify-content-between',
          features: [
            {
              info: {
                text: 'Showing _START_ to _END_ of _TOTAL_ entries'
              }
            }
          ]
        },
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
      // For responsive popup
      responsive: {
        details: {
          display: DataTable.Responsive.display.modal({
            header: function (row) {
              const data = row.data();
              return 'Details of Invoice #' + data['id'];
            }
          }),
          type: 'column',
          renderer: function (api, rowIdx, columns) {
            const data = columns
              .map(function (col) {
                return col.title !== '' // Do not show row in modal popup if title is blank (for check box)
                  ? `<tr data-dt-row="${col.rowIndex}" data-dt-column="${col.columnIndex}">
                      <td>${col.title}:</td>
                      <td>${col.data}</td>
                    </tr>`
                  : '';
              })
              .join('');

            if (data) {
              const div = document.createElement('div');
              div.classList.add('table-responsive');
              const table = document.createElement('table');
              div.appendChild(table);
              table.classList.add('table');
              const tbody = document.createElement('tbody');
              tbody.innerHTML = data;
              table.appendChild(tbody);
              return div;
            }
            return false;
          }
        }
      },
      initComplete: function () {
        // Remove btn-secondary from export buttons
        document.querySelectorAll('.dt-buttons .btn').forEach(btn => {
          btn.classList.remove('btn-secondary');
        });
      }
    });

    // Delete Record
    document.addEventListener('click', function (e) {
      if (e.target.closest('.delete-record')) {
        const deleteBtn = e.target.closest('.delete-record');
        const invoice_id = deleteBtn.dataset.id;
        const dtrModal = document.querySelector('.dtr-bs-modal.show');

        // hide responsive modal in small screen
        if (dtrModal) {
          const bsModal = bootstrap.Modal.getInstance(dtrModal);
          bsModal.hide();
        }

        // sweetalert for confirmation of delete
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
        }).then(function (result) {
          if (result.value) {
            // delete the data
            fetch(`${baseUrl}invoice-list/${invoice_id}`, {
              method: 'DELETE',
              headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                'Content-Type': 'application/json'
              }
            })
              .then(response => {
                if (response.ok) {
                  // redraw datatable
                  try {
                    dt_invoice.draw();
                  } catch (err) {
                    // fallback
                    dt_invoice_table && new DataTable(dt_invoice_table).draw();
                  }

                  // success sweetalert
                  Swal.fire({
                    icon: 'success',
                    title: 'Deleted!',
                    text: 'The invoice has been deleted!',
                    customClass: {
                      confirmButton: 'btn btn-success'
                    }
                  });
                } else {
                  throw new Error('Delete failed');
                }
              })
              .catch(error => {
                console.log(error);
                Swal.fire({
                  icon: 'error',
                  title: 'Error',
                  text: 'Could not delete invoice. See console for details.',
                  customClass: {
                    confirmButton: 'btn btn-danger'
                  }
                });
              });
          } else if (result.dismiss === Swal.DismissReason.cancel) {
            Swal.fire({
              title: 'Cancelled',
              text: 'The Invoice is not deleted!',
              icon: 'error',
              customClass: {
                confirmButton: 'btn btn-success'
              }
            });
          }
        });
      }
    });

    // edit record
    document.addEventListener('click', function (e) {
      if (e.target.closest('.edit-record')) {
        const editBtn = e.target.closest('.edit-record');
        const invoice_id = editBtn.dataset.id;
        const dtrModal = document.querySelector('.dtr-bs-modal.show');

        // hide responsive modal in small screen
        if (dtrModal) {
          const bsModal = bootstrap.Modal.getInstance(dtrModal);
          bsModal.hide();
        }

        // changing the title of offcanvas
        document.getElementById('offcanvasAddInvoiceLabel').innerHTML = 'Edit Invoice';

        // get data
        fetch(`${baseUrl}invoice-list/${invoice_id}/edit`)
          .then(response => response.json())
          .then(data => {
            // Fill form fields (IDs should exist in the offcanvas form)
            document.getElementById('invoice_id').value = data.id;
            document.getElementById('invoice_customer_id').value = data.customer_id || '';
            document.getElementById('subscription_id').value = data.subscription_id || '';
            document.getElementById('invoice_date').value = data.invoice_date || '';
            document.getElementById('billing_period').value = data.billing_period || '';
            document.getElementById('package_fee').value = typeof data.package_fee !== 'undefined' ? Number(data.package_fee).toFixed(2) : '';
            document.getElementById('additional_charges').value = typeof data.additional_charges !== 'undefined' ? Number(data.additional_charges).toFixed(2) : '';
            document.getElementById('total_amount').value = typeof data.total_amount !== 'undefined' ? Number(data.total_amount).toFixed(2) : '';
            document.getElementById('due_date').value = data.due_date || '';
            document.getElementById('status').value = data.status || 'unpaid';

            // If using select2, trigger change
            $('.select2').trigger('change');
          })
          .catch(err => {
            console.log(err);
          });
      }
    });

    // changing the title when adding new
    const addNewBtn = document.querySelector('.add-new');
    if (addNewBtn) {
      addNewBtn.addEventListener('click', function () {
        // resetting input field
        document.getElementById('invoice_id').value = '';
        document.getElementById('offcanvasAddInvoiceLabel').innerHTML = 'Add Invoice';

        // reset selects (if select2)
        document.getElementById('addNewInvoiceForm')?.reset();
        $('.select2').val(null).trigger('change');
      });
    }

    // Filter form control to default size (same adjustments as user js)
    setTimeout(() => {
      const elementsToModify = [
        { selector: '.dt-buttons .btn', classToRemove: 'btn-secondary' },
        { selector: '.dt-search .form-control', classToRemove: 'form-control-sm' },
        { selector: '.dt-length .form-select', classToRemove: 'form-select-sm', classToAdd: 'ms-0' },
        { selector: '.dt-length', classToAdd: 'mb-md-6 mb-0' },
        {
          selector: '.dt-layout-end',
          classToRemove: 'justify-content-between',
          classToAdd: 'd-flex gap-md-4 justify-content-md-between justify-content-center gap-2 flex-wrap'
        },
        { selector: '.dt-buttons', classToAdd: 'd-flex gap-4 mb-md-0 mb-4' },
        { selector: '.dt-layout-table', classToRemove: 'row mt-2' },
        { selector: '.dt-layout-full', classToRemove: 'col-md col-12', classToAdd: 'table-responsive' }
      ];

      elementsToModify.forEach(({ selector, classToRemove, classToAdd }) => {
        document.querySelectorAll(selector).forEach(element => {
          if (classToRemove) {
            classToRemove.split(' ').forEach(className => element.classList.remove(className));
          }
          if (classToAdd) {
            classToAdd.split(' ').forEach(className => element.classList.add(className));
          }
        });
      });
    }, 100);
  }

  // validating form and adding/updating invoice's data
  const addNewInvoiceForm = document.getElementById('addNewInvoiceForm');

  if (addNewInvoiceForm) {
    const fv = FormValidation.formValidation(addNewInvoiceForm, {
      fields: {
        customer_id: {
          validators: {
            notEmpty: {
              message: 'Please select a customer'
            }
          }
        },
        invoice_date: {
          validators: {
            notEmpty: {
              message: 'Please select invoice date'
            },
            date: {
              message: 'The value is not a valid date'
            }
          }
        },
        package_fee: {
          validators: {
            notEmpty: {
              message: 'Please enter package fee'
            },
            numeric: {
              message: 'Package fee should be numeric'
            }
          }
        },
        total_amount: {
          validators: {
            notEmpty: {
              message: 'Please enter total amount'
            },
            numeric: {
              message: 'Total amount should be numeric'
            }
          }
        },
        status: {
          validators: {
            notEmpty: {
              message: 'Please select status'
            }
          }
        }
      },
      plugins: {
        trigger: new FormValidation.plugins.Trigger(),
        bootstrap5: new FormValidation.plugins.Bootstrap5({
          eleValidClass: '',
          rowSelector: function (field, ele) {
            return '.mb-6';
          }
        }),
        submitButton: new FormValidation.plugins.SubmitButton(),
        autoFocus: new FormValidation.plugins.AutoFocus()
      }
    }).on('core.form.valid', function () {
      // adding or updating invoice when form successfully validate
      const formData = new FormData(addNewInvoiceForm);
      const formDataObj = {};

      formData.forEach((value, key) => {
        formDataObj[key] = value;
      });

      const searchParams = new URLSearchParams();
      for (const [key, value] of Object.entries(formDataObj)) {
        searchParams.append(key, value);
      }

      fetch(`${baseUrl}invoice-list`, {
        method: 'POST',
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: searchParams.toString()
      })
        .then(response => {
          if (!response.ok) {
            throw new Error('Network response was not ok');
          }
          return response.text();
        })
        .then(status => {
          // Refresh DataTable (try to use dt_invoice, fallback to recreating)
          try {
            dt_invoice.draw();
          } catch (err) {
            dt_invoice_table && new DataTable(dt_invoice_table).draw();
          }

          // Hide offcanvas
          const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm);
          offcanvasInstance && offcanvasInstance.hide();

          // sweetalert
          Swal.fire({
            icon: 'success',
            title: `Successfully ${status}!`,
            text: `Invoice ${status} Successfully.`,
            customClass: {
              confirmButton: 'btn btn-success'
            }
          });
        })
        .catch(err => {
          // Hide offcanvas
          const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm);
          offcanvasInstance && offcanvasInstance.hide();

          Swal.fire({
            title: 'Error!',
            text: 'Could not save invoice — maybe duplicate or validation error.',
            icon: 'error',
            customClass: {
              confirmButton: 'btn btn-success'
            }
          });
        });
    });

    // clearing form data when offcanvas hidden
    offCanvasForm.addEventListener('hidden.bs.offcanvas', function () {
      fv.resetForm(true);
      addNewInvoiceForm.reset();
      $('.select2').val(null).trigger('change');
    });
  }

  // If you have any amount masks or datepickers, initialize them here
  // Example: simple numeric formatting while typing for amount fields
  const amountFields = document.querySelectorAll('.amount-mask');
  if (amountFields) {
    amountFields.forEach(function (input) {
      input.addEventListener('input', event => {
        // allow only numbers and dot
        const clean = event.target.value.replace(/[^0-9.]/g, '');
        // preserve only one dot
        const parts = clean.split('.');
        event.target.value = parts.length > 1 ? parts[0] + '.' + parts[1].slice(0, 2) : parts[0];
      });
    });
  }

});

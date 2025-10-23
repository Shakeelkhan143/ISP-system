/**
 * Page Customer management (Full — User-style functional layout)
 */

'use strict';

document.addEventListener('DOMContentLoaded', function (e) {
  let borderColor, bodyBg, headingColor;

  borderColor = config.colors.borderColor;
  bodyBg = config.colors.bodyBg;
  headingColor = config.colors.headingColor;

  // Variable declaration for table
  const dt_customer_table = document.querySelector('.datatables-customers'),
    customerView = baseUrl + 'app/customer/view/details',
    offCanvasForm = document.getElementById('offcanvasAddCustomer');

  // Select2 initialization
  var select2 = $('.select2');
  if (select2.length) {
    var $this = select2;
    $this.wrap('<div class="position-relative"></div>').select2({
      placeholder: 'Select Option',
      dropdownParent: $this.parent()
    });
  }

  // ajax setup
  $.ajaxSetup({
    headers: {
      'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')
    }
  });

  // Customers datatable
  if (dt_customer_table) {
    const dt_customer = new DataTable(dt_customer_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'customer-list',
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
        // columns according to JSON
        { data: 'id' },
        { data: 'id' },
        { data: 'customer_name' },
        { data: 'cnic' },
        { data: 'owner_name' },
        { data: 'client_status' },
        { data: 'whatsapp_number' },
        { data: 'installation_date' },
        { data: 'action' }
      ],
      columnDefs: [
  {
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
    searchable: false,
    orderable: false,
    targets: 1,
    render: function (data, type, full, meta) {
      return `<span>${full.fake_id}</span>`;
    }
  },
  {
    // Customer Name with Avatar
    targets: 2,
    responsivePriority: 4,
    render: function (data, type, full, meta) {
      const { customer_name } = full;
      const states = ['success', 'danger', 'warning', 'info', 'dark', 'primary', 'secondary'];
      const state = states[Math.floor(Math.random() * states.length)];

      const initials = customer_name
        ? (customer_name.match(/\b\w/g) || []).slice(0, 2).join('').toUpperCase()
        : '';

      return `
        <div class="d-flex justify-content-start align-items-center customer-name">
          <div class="avatar avatar-sm me-3">
            <span class="avatar-initial rounded-circle bg-label-${state}">${initials}</span>
          </div>
          <div class="d-flex flex-column">
            <a href="${customerView}" class="text-truncate text-heading">
              <span class="fw-medium">${customer_name}</span>
            </a>
          </div>
        </div>
      `;
    }
  },
  {
    targets: 3,
    render: function (data, type, full, meta) {
      return `<span class="text-muted">${full.cnic || '-'}</span>`;
    }
  },
  {
    targets: 4,
    render: function (data, type, full, meta) {
      return `<span class="text-muted">${full.owner_name || '-'}</span>`;
    }
  },
  {
    targets: 5,
    className: 'text-center',
    render: function (data, type, full, meta) {
      const status = full.client_status || '';
      const badgeClass = status.toLowerCase() === 'active' ? 'success' : 'danger';
      return `<span class="badge bg-label-${badgeClass}">${status || 'Inactive'}</span>`;
    }
  },
  {
    targets: 6,
    render: function (data, type, full, meta) {
      return `<span class="text-muted">${full.whatsapp_number || '-'}</span>`;
    }
  },
  {
    targets: 7,
    render: function (data, type, full, meta) {
      return `<span class="text-muted">${full.installation_date || '-'}</span>`;
    }
  },
  {
    // Actions column
    targets: -1,
    title: 'Actions',
    searchable: false,
    orderable: false,
    render: function (data, type, full, meta) {
      return (
        '<div class="d-flex align-items-center gap-4">' +
        `<button class="btn btn-sm btn-icon edit-record" data-id="${full['id']}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddCustomer"><i class="icon-base ti tabler-edit icon-22px"></i></button>` +
        `<button class="btn btn-sm btn-icon delete-record" data-id="${full['id']}"><i class="icon-base ti tabler-trash icon-22px"></i></button>` +
        '<button class="btn btn-sm btn-icon dropdown-toggle hide-arrow" data-bs-toggle="dropdown"><i class="icon-base ti tabler-dots-vertical icon-22px"></i></button>' +
        '<div class="dropdown-menu dropdown-menu-end m-0">' +
        '<a href="' +
        customerView +
        '" class="dropdown-item">View</a>' +
        '<a href="javascript:;" class="dropdown-item">Suspend</a>' +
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
                placeholder: 'Search Customer',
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
                      title: 'Customers',
                      text: '<i class="icon-base ti tabler-printer me-2" ></i>Print',
                      className: 'dropdown-item',
                      exportOptions: {
                        columns: [1, 2, 3, 4, 5, 6, 7],
                        // prevent avatar to be print
                        format: {
                          body: function (inner, coldex, rowdex) {
                            if (!inner || inner.length <= 0) return inner;

                            // Check if inner is HTML content
                            if (inner.indexOf('<') > -1) {
                              const parser = new DOMParser();
                              const doc = parser.parseFromString(inner, 'text/html');

                              // Get all text content
                              let text = '';

                              // Handle specific elements
                              const nameElements = doc.querySelectorAll('.customer-name');
                              if (nameElements.length > 0) {
                                nameElements.forEach(el => {
                                  // Get text from nested structure
                                  const nameText =
                                    el.querySelector('.fw-medium')?.textContent ||
                                    el.querySelector('.d-block')?.textContent ||
                                    el.textContent;
                                  text += nameText.trim() + ' ';
                                });
                              } else {
                                // Get regular text content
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
                      title: 'Customers',
                      text: '<i class="icon-base ti tabler-file-text me-2" ></i>Csv',
                      className: 'dropdown-item',
                      exportOptions: {
                        columns: [1, 2, 3, 4, 5, 6, 7],
                        format: {
                          body: function (inner, coldex, rowdex) {
                            if (!inner || inner.length <= 0) return inner;

                            // Parse HTML content
                            const parser = new DOMParser();
                            const doc = parser.parseFromString(inner, 'text/html');

                            let text = '';

                            // Handle customer-name elements specifically
                            const nameElements = doc.querySelectorAll('.customer-name');
                            if (nameElements.length > 0) {
                              nameElements.forEach(el => {
                                const nameText =
                                  el.querySelector('.fw-medium')?.textContent ||
                                  el.querySelector('.d-block')?.textContent ||
                                  el.textContent;
                                text += nameText.trim() + ' ';
                              });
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
                        columns: [1, 2, 3, 4, 5, 6, 7],
                        format: {
                          body: function (inner, coldex, rowdex) {
                            if (!inner || inner.length <= 0) return inner;

                            const parser = new DOMParser();
                            const doc = parser.parseFromString(inner, 'text/html');

                            let text = '';
                            const nameElements = doc.querySelectorAll('.customer-name');
                            if (nameElements.length > 0) {
                              nameElements.forEach(el => {
                                const nameText =
                                  el.querySelector('.fw-medium')?.textContent ||
                                  el.querySelector('.d-block')?.textContent ||
                                  el.textContent;
                                text += nameText.trim() + ' ';
                              });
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
                      title: 'Customers',
                      text: '<i class="icon-base ti tabler-file-code-2 me-2"></i>Pdf',
                      className: 'dropdown-item',
                      exportOptions: {
                        columns: [1, 2, 3, 4, 5, 6, 7],
                        format: {
                          body: function (inner, coldex, rowdex) {
                            if (!inner || inner.length <= 0) return inner;

                            const parser = new DOMParser();
                            const doc = parser.parseFromString(inner, 'text/html');

                            let text = '';
                            const nameElements = doc.querySelectorAll('.customer-name');
                            if (nameElements.length > 0) {
                              nameElements.forEach(el => {
                                const nameText =
                                  el.querySelector('.fw-medium')?.textContent ||
                                  el.querySelector('.d-block')?.textContent ||
                                  el.textContent;
                                text += nameText.trim() + ' ';
                              });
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
                      title: 'Customers',
                      text: '<i class="icon-base ti tabler-copy me-2" ></i>Copy',
                      className: 'dropdown-item',
                      exportOptions: {
                        columns: [1, 2, 3, 4, 5, 6, 7],
                        format: {
                          body: function (inner, coldex, rowdex) {
                            if (!inner || inner.length <= 0) return inner;

                            const parser = new DOMParser();
                            const doc = parser.parseFromString(inner, 'text/html');

                            let text = '';
                            const nameElements = doc.querySelectorAll('.customer-name');
                            if (nameElements.length > 0) {
                              nameElements.forEach(el => {
                                const nameText =
                                  el.querySelector('.fw-medium')?.textContent ||
                                  el.querySelector('.d-block')?.textContent ||
                                  el.textContent;
                                text += nameText.trim() + ' ';
                              });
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
                  text: '<i class="icon-base ti tabler-plus icon-sm me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">Add New Customer</span>',
                  className: 'add-new btn btn-primary',
                  attr: {
                    'data-bs-toggle': 'offcanvas',
                    'data-bs-target': '#offcanvasAddCustomer'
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
              return 'Details of ' + (data['customer_name'] || 'Customer');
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

    // Inject "+" button into the Actions column header (opens Add Customer offcanvas)
    const setActionsHeaderButton = () => {
      const actionsHeader = dt_customer_table && dt_customer_table.querySelector('th:last-child');
      if (actionsHeader && !actionsHeader.querySelector('.add-in-header')) {
        actionsHeader.innerHTML = `
          <span class="me-2">Actions</span>
          <button type="button" class="btn btn-sm btn-icon add-in-header" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddCustomer" title="Add Customer">
            <i class="icon-base ti tabler-plus icon-18px"></i>
          </button>
        `;
      }
    };

    // Ensure the header button is applied after init and on each draw
    setTimeout(setActionsHeaderButton, 0);
    document.addEventListener('DOMContentLoaded', setActionsHeaderButton);
    dt_customer.on('draw', function () {
      setTimeout(setActionsHeaderButton, 0);
    });

    // Delete Record
    document.addEventListener('click', function (e) {
      if (e.target.closest('.delete-record')) {
        const deleteBtn = e.target.closest('.delete-record');
        const id = deleteBtn.dataset.id;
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
            fetch(`${baseUrl}customer-list/${id}`, {
              method: 'DELETE',
              headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                'Content-Type': 'application/json'
              }
            })
              .then(response => {
                if (response.ok) {
                  // redraw table
                  dt_customer_table && new DataTable(dt_customer_table).draw();

                  // success sweetalert
                  Swal.fire({
                    icon: 'success',
                    title: 'Deleted!',
                    text: 'The customer has been deleted!',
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
                  text: 'Something went wrong while deleting.',
                  customClass: {
                    confirmButton: 'btn btn-success'
                  }
                });
              });
          } else if (result.dismiss === Swal.DismissReason.cancel) {
            Swal.fire({
              title: 'Cancelled',
              text: 'The customer is not deleted!',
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
        const id = editBtn.dataset.id;
        const dtrModal = document.querySelector('.dtr-bs-modal.show');

        // hide responsive modal in small screen
        if (dtrModal) {
          const bsModal = bootstrap.Modal.getInstance(dtrModal);
          bsModal.hide();
        }

        // changing the title of offcanvas
        document.getElementById('offcanvasAddCustomerLabel').innerHTML = 'Edit Customer';

        // get data
        fetch(`${baseUrl}customer-list/${id}/edit`)
          .then(response => {
            if (!response.ok) throw new Error('Network response was not ok');
            return response.json();
          })
          .then(data => {
  document.getElementById('customer_id').value = data.id;
  document.getElementById('customer_name').value = data.customer_name || '';
  document.getElementById('cnic').value = data.cnic || '';
  document.getElementById('owner_name').value = data.owner_name || '';
  document.getElementById('client_status').value = data.client_status || '';
  document.getElementById('floor').value = data.floor || '';
  document.getElementById('service_address').value = data.service_address || '';
  document.getElementById('area').value = data.area || '';
  document.getElementById('pin_location').value = data.pin_location || '';
  document.getElementById('whatsapp_number').value = data.whatsapp_number || '';
  document.getElementById('installation_date').value = data.installation_date || '';
  document.getElementById('current_status').value = data.current_status || '';
})
          .catch(err => {
            console.log(err);
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Unable to fetch customer data.',
              customClass: { confirmButton: 'btn btn-success' }
            });
          });
      }
    });

    // changing the title
    const addNewBtn = document.querySelector('.add-new');
    if (addNewBtn) {
      addNewBtn.addEventListener('click', function () {
        document.getElementById('customer_id').value = ''; //resetting input field
        document.getElementById('offcanvasAddCustomerLabel').innerHTML = 'Add Customer';
      });
    }

    // Filter form control to default size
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

      // Apply class modifications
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

  // validating form and updating customer's data
  const addNewCustomerForm = document.getElementById('addNewCustomerForm');

  // customer form validation
  if (addNewCustomerForm) {
    const fv = FormValidation.formValidation(addNewCustomerForm, {
      fields: {
        customer_name: {
          validators: {
            notEmpty: {
              message: 'Please enter customer name'
            }
          }
        },
        whatsapp_number: {
          validators: {
            notEmpty: {
              message: 'Please enter WhatsApp number'
            }
          }
        },
        cnic: {
          validators: {
            // optional: pattern check can be added by user
            notEmpty: {
              message: 'Please enter CNIC'
            }
          }
        },
        owner_name: {
          validators: {
            notEmpty: {
              message: 'Please enter owner name'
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
      // adding or updating customer when form successfully validate
      const formData = new FormData(addNewCustomerForm);
      const formDataObj = {};

      // Convert FormData to simple object
      formData.forEach((value, key) => {
        formDataObj[key] = value;
      });

      // Convert to urlencoded string
      const searchParams = new URLSearchParams();
      for (const [key, value] of Object.entries(formDataObj)) {
        searchParams.append(key, value);
      }

      fetch(`${baseUrl}customer-list`, {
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
          // Refresh DataTable (use same pattern as user file)
          dt_customer_table && new DataTable(dt_customer_table).draw();

          // Hide offcanvas
          const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm);
          offcanvasInstance && offcanvasInstance.hide();

          // sweetalert
          Swal.fire({
            icon: 'success',
            title: `Successfully ${status}!`,
            text: `Customer ${status} Successfully.`,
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
            title: 'Duplicate Entry!',
            text: 'Unique fields (e.g., CNIC or WhatsApp number) should be unique.',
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
    });
  }

  // Phone mask initialization
  const phoneMaskList = document.querySelectorAll('.phone-mask');

  // Phone Number
  if (phoneMaskList) {
    phoneMaskList.forEach(function (phoneMask) {
      phoneMask.addEventListener('input', event => {
        const cleanValue = event.target.value.replace(/\D/g, '');
        phoneMask.value = formatGeneral(cleanValue, {
          blocks: [3, 3, 4],
          delimiters: [' ', ' ']
        });
      });
      registerCursorTracker({
        input: phoneMask,
        delimiter: ' '
      });
    });
  }
});

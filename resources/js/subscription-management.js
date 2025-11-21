/**
 * Page Subscription management
 */

'use strict';

// Datatable (js)
document.addEventListener('DOMContentLoaded', function (e) {
  let borderColor, bodyBg, headingColor;

  borderColor = config.colors.borderColor;
  bodyBg = config.colors.bodyBg;
  headingColor = config.colors.headingColor;

  // Variable declaration for table
  const dt_subscription_table = document.querySelector('.datatables-subscriptions'),
    subscriptionView = baseUrl + 'app/subscription/view',
    offCanvasForm = document.getElementById('offcanvasAddSubscription');

  // Select2 initialization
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

  // ✅ Auto-load package price when user selects a package
  $('#add-package').on('change', function () {
    const packageId = $(this).val();

    if (packageId) {
      $.ajax({
        url: baseUrl + 'packages/' + packageId + '/price',
        method: 'GET',
        success: function (response) {
          if (response.price) {
            $('#add-package-price').val(response.price);
            $('#add-final-price').val(response.price); // optional: auto-fill final price too
          }
        },
        error: function () {
          $('#add-package-price').val('');
          $('#add-final-price').val('');
          Swal.fire({
            icon: 'error',
            title: 'Error!',
            text: 'Unable to load package price.',
            customClass: { confirmButton: 'btn btn-danger' }
          });
        }
      });
    } else {
      $('#add-package-price').val('');
      $('#add-final-price').val('');
    }
  });

  // Subscriptions datatable
  if (dt_subscription_table) {
    const dt_subscription = new DataTable(dt_subscription_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'subscription-list',
        dataSrc: function (json) {
          if (typeof json.recordsTotal !== 'number') json.recordsTotal = 0;
          if (typeof json.recordsFiltered !== 'number') json.recordsFiltered = 0;
          json.data = Array.isArray(json.data) ? json.data : [];
          return json.data;
        }
      },
      columns: [
        { data: 'id' },
        { data: 'id' },
        { data: 'customer_name' },
        { data: 'package_name' },
        { data: 'service_name' },
        { data: 'type' },
        { data: 'subscription_date' },
        { data: 'status' },
        { data: 'final_price' },
        { data: 'action' }
      ],
      columnDefs: [
        {
          // For Responsive (first column control)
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
          // fake index
          searchable: false,
          orderable: false,
          targets: 1,
          render: function (data, type, full, meta) {
            return `<span>${full.fake_id}</span>`;
          }
        },
        {
          // Customer display (like user full name with avatar)
          targets: 2,
          responsivePriority: 4,
          render: function (data, type, full, meta) {
            const name = full['customer_name'] || 'N/A';

            // For Avatar badge (random state color like original)
            const stateNum = Math.floor(Math.random() * 6);
            const states = ['success', 'danger', 'warning', 'info', 'dark', 'primary', 'secondary'];
            const state = states[stateNum];

            // Extract initials from the name
            const nameParts = (name.match(/\b\w/g) || []);
            const initials = nameParts.length ? (nameParts.shift() + (nameParts.pop() || '')) : 'NA';
            const initialsUpper = initials.toUpperCase();

            // Create avatar badge using template literals
            const avatar = `<span class="avatar-initial rounded-circle bg-label-${state}">${initialsUpper}</span>`;

            // Create full output for row using template literals
            const rowOutput = `
              <div class="d-flex justify-content-start align-items-center subscription-name">
                <div class="avatar-wrapper">
                  <div class="avatar avatar-sm me-4">
                    ${avatar}
                  </div>
                </div>
                <div class="d-flex flex-column">
                  <a href="${subscriptionView}/${full.id}" class="text-truncate text-heading">
                    <span class="fw-medium">${name}</span>
                  </a>
                  <small class="text-muted">${full['customer_name'] ? '' : ''}</small>
                </div>
              </div>
            `;

            return rowOutput;
          }
        },
        {
          // Package
          targets: 3,
          render: function (data, type, full, meta) {
            return `<span class="subscription-package">${full['package_name'] ?? 'N/A'}</span>`;
          }
        },
        {
          // Service
          targets: 4,
          render: function (data, type, full, meta) {
            return `<span class="subscription-service">${full['service_name'] ?? 'N/A'}</span>`;
          }
        },
        {
          // Type
          targets: 5,
          render: function (data, type, full, meta) {
            return `<span class="subscription-type">${full['type'] ?? 'N/A'}</span>`;
          }
        },
        {
          // Subscription Date
          targets: 6,
          render: function (data, type, full, meta) {
            return `<span class="subscription-date">${full['subscription_date'] ?? 'N/A'}</span>`;
          }
        },
        {
          // Status (fixed target index)
          targets: 7,
          className: 'text-center',
          render: function (data, type, full, meta) {
            const status = full['status'] ?? 'active';
            if (status === 'active') {
              return '<span class="badge bg-success">Active</span>';
            } else if (status === 'inactive') {
              return '<span class="badge bg-danger">Inactive</span>';
            } else {
              return `<span class="badge bg-secondary">${status}</span>`;
            }
          }
        },
        {
          // Final Price (fixed target index)
          targets: 8,
          render: function (data, type, full, meta) {
            const price = (full['final_price'] !== null && full['final_price'] !== undefined) ? full['final_price'] : '';
            return `<span class="subscription-price">${price}</span>`;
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
              `<button class="btn btn-sm btn-icon edit-record" data-id="${full['id']}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddSubscription"><i class="icon-base ti tabler-edit icon-22px"></i></button>` +
              `<button class="btn btn-sm btn-icon delete-record" data-id="${full['id']}"><i class="icon-base ti tabler-trash icon-22px"></i></button>` +
              '<button class="btn btn-sm btn-icon dropdown-toggle hide-arrow" data-bs-toggle="dropdown"><i class="icon-base ti tabler-dots-vertical icon-22px"></i></button>' +
              '<div class="dropdown-menu dropdown-menu-end m-0">' +
              '<a href="' +
              subscriptionView +
              '/' + full['id'] +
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
                placeholder: 'Search Subscription',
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
                      title: 'Subscriptions',
                      text: '<i class="icon-base ti tabler-printer me-2" ></i>Print',
                      className: 'dropdown-item',
                      exportOptions: {
                        columns: [1, 2, 3, 4, 5, 6, 7, 8],
                        // prevent avatar to be print
                        format: {
                          body: function (inner, coldex, rowdex) {
                            if (inner.length <= 0) return inner;

                            // Check if inner is HTML content
                            if (inner.indexOf('<') > -1) {
                              const parser = new DOMParser();
                              const doc = parser.parseFromString(inner, 'text/html');

                              // Get all text content
                              let text = '';

                              // Handle specific elements
                              const subscriptionNameElements = doc.querySelectorAll('.subscription-name');
                              if (subscriptionNameElements.length > 0) {
                                subscriptionNameElements.forEach(el => {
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

                            return inner;
                          }
                        }
                      },
                      customize: function (win) {
                        win.document.body.style.color = config.colors.headingColor;
                        win.document.body.style.borderColor = config.colors.borderColor;
                        win.document.body.style.backgroundColor = config.colors.bodyBg;
                        const table = win.document.body.querySelector('table');
                        table.classList.add('compact');
                        table.style.color = 'inherit';
                        table.style.borderColor = 'inherit';
                        table.style.backgroundColor = 'inherit';
                      }
                    },
                    {
                      extend: 'csv',
                      title: 'Subscriptions',
                      text: '<i class="icon-base ti tabler-file-text me-2" ></i>Csv',
                      className: 'dropdown-item',
                      exportOptions: {
                        columns: [1, 2, 3, 4, 5, 6, 7, 8],
                        format: {
                          body: function (inner, coldex, rowdex) {
                            if (inner.length <= 0) return inner;

                            const parser = new DOMParser();
                            const doc = parser.parseFromString(inner, 'text/html');

                            let text = '';
                            const subscriptionNameElements = doc.querySelectorAll('.subscription-name');
                            if (subscriptionNameElements.length > 0) {
                              subscriptionNameElements.forEach(el => {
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
                        columns: [1, 2, 3, 4, 5, 6, 7, 8],
                        format: {
                          body: function (inner, coldex, rowdex) {
                            if (inner.length <= 0) return inner;

                            const parser = new DOMParser();
                            const doc = parser.parseFromString(inner, 'text/html');

                            let text = '';
                            const subscriptionNameElements = doc.querySelectorAll('.subscription-name');
                            if (subscriptionNameElements.length > 0) {
                              subscriptionNameElements.forEach(el => {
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
                      title: 'Subscriptions',
                      text: '<i class="icon-base ti tabler-file-code-2 me-2"></i>Pdf',
                      className: 'dropdown-item',
                      exportOptions: {
                        columns: [1, 2, 3, 4, 5, 6, 7, 8],
                        format: {
                          body: function (inner, coldex, rowdex) {
                            if (inner.length <= 0) return inner;

                            const parser = new DOMParser();
                            const doc = parser.parseFromString(inner, 'text/html');

                            let text = '';
                            const subscriptionNameElements = doc.querySelectorAll('.subscription-name');
                            if (subscriptionNameElements.length > 0) {
                              subscriptionNameElements.forEach(el => {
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
                      title: 'Subscriptions',
                      text: '<i class="icon-base ti tabler-copy me-2" ></i>Copy',
                      className: 'dropdown-item',
                      exportOptions: {
                        columns: [1, 2, 3, 4, 5, 6, 7, 8],
                        format: {
                          body: function (inner, coldex, rowdex) {
                            if (inner.length <= 0) return inner;

                            const parser = new DOMParser();
                            const doc = parser.parseFromString(inner, 'text/html');

                            let text = '';
                            const subscriptionNameElements = doc.querySelectorAll('.subscription-name');
                            if (subscriptionNameElements.length > 0) {
                              subscriptionNameElements.forEach(el => {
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
                  text: '<i class="icon-base ti tabler-plus icon-sm me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">Add New Subscription</span>',
                  className: 'add-new btn btn-primary',
                  attr: {
                    'data-bs-toggle': 'offcanvas',
                    'data-bs-target': '#offcanvasAddSubscription'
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
              // Use customer_name if available, else id
              return 'Details of ' + (data['customer_name'] || `Subscription #${data['id']}`);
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
        const subscription_id = deleteBtn.dataset.id;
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
            fetch(`${baseUrl}subscription-list/${subscription_id}`, {
              method: 'DELETE',
              headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                'Content-Type': 'application/json'
              }
            })
              .then(response => {
                if (response.ok) {
                  dt_subscription.draw();

                  // success sweetalert
                  Swal.fire({
                    icon: 'success',
                    title: 'Deleted!',
                    text: 'The subscription has been deleted!',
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
              });
          } else if (result.dismiss === Swal.DismissReason.cancel) {
            Swal.fire({
              title: 'Cancelled',
              text: 'The subscription is not deleted!',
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
        const subscription_id = editBtn.dataset.id;
        const dtrModal = document.querySelector('.dtr-bs-modal.show');

        // hide responsive modal in small screen
        if (dtrModal) {
          const bsModal = bootstrap.Modal.getInstance(dtrModal);
          bsModal.hide();
        }

        // changing the title of offcanvas
        const offcanvasTitle = document.getElementById('offcanvasAddSubscriptionLabel');
        if (offcanvasTitle) offcanvasTitle.innerHTML = 'Edit Subscription';

        // get data
        fetch(`${baseUrl}subscription-list/${subscription_id}/edit`)
          .then(response => response.json())
          .then(data => {
            // populate offcanvas form fields - use your input IDs below
            document.getElementById('subscription_id').value = data.id ?? '';
            document.getElementById('add-customer').value = data.customer_id ?? '';
            document.getElementById('add-package').value = data.package_id ?? '';
            document.getElementById('add-service').value = data.service_id ?? '';
            document.getElementById('add-type').value = data.type ?? '';
            document.getElementById('add-subscription-date').value = data.subscription_date ?? '';
            document.getElementById('add-username').value = data.username ?? '';
            document.getElementById('add-password').value = data.password ?? '';
            document.getElementById('add-package-price').value = data.package_price ?? '';
            document.getElementById('add-final-price').value = data.final_price ?? '';
            document.getElementById('add-discount').value = data.discount ?? '';
            document.getElementById('add-discount-comments').value = data.discount_comments ?? '';
            document.getElementById('add-status').value = data.status ?? 'active';

            // open offcanvas
            const offcanvasEl = document.getElementById('offcanvasAddSubscription');
            const offcanvasInst = new bootstrap.Offcanvas(offcanvasEl);
            offcanvasInst.show();
          })
          .catch(err => console.log(err));
      }
    });

    // changing the title when add-new is clicked
    const addNewBtn = document.querySelector('.add-new');
    if (addNewBtn) {
      addNewBtn.addEventListener('click', function () {
        // reset inputs
        const fieldsToReset = [
          'subscription_id', 'add-customer', 'add-package', 'add-service', 'add-type',
          'add-subscription-date', 'add-username', 'add-password', 'add-package-price',
          'add-final-price', 'add-discount', 'add-discount-comments', 'add-status'
        ];
        fieldsToReset.forEach(id => {
          const el = document.getElementById(id);
          if (el) {
            if (el.tagName === 'SELECT') el.selectedIndex = 0;
            else el.value = '';
          }
        });

        const offcanvasTitle = document.getElementById('offcanvasAddSubscriptionLabel');
        if (offcanvasTitle) offcanvasTitle.innerHTML = 'Add Subscription';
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

  // validating form and updating subscription's data
  const addNewSubscriptionForm = document.getElementById('addNewSubscriptionForm') || document.getElementById('addSubscriptionForm');

  // subscription form validation
  if (addNewSubscriptionForm) {
    const fv = FormValidation.formValidation(addNewSubscriptionForm, {
      fields: {
        customer_id: {
          validators: {
            notEmpty: {
              message: 'Please select customer'
            }
          }
        },
        package_id: {
          validators: {
            notEmpty: {
              message: 'Please select package'
            }
          }
        },
        subscription_date: {
          validators: {
            notEmpty: {
              message: 'Please select subscription date'
            },
            date: {
              format: 'YYYY-MM-DD',
              message: 'The date is not valid'
            }
          }
        },
        final_price: {
          validators: {
            notEmpty: {
              message: 'Please enter final price'
            },
            numeric: {
              message: 'The value is not a valid number'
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
      // adding or updating subscription when form successfully validate
      const form = addNewSubscriptionForm;
      const formData = new FormData(form);
      const formDataObj = {};

      // Convert FormData to URL-encoded string (to match original pattern)
      formData.forEach((value, key) => {
        formDataObj[key] = value;
      });

      const searchParams = new URLSearchParams();
      for (const [key, value] of Object.entries(formDataObj)) {
        searchParams.append(key, value);
      }

      fetch(`${baseUrl}subscription-list`, {
        method: 'POST',
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: searchParams.toString()
      })
        .then(response => {
          if (!response.ok) {
            // if validation error or duplicate etc
            return response.text().then(text => { throw new Error(text || 'Network response was not ok'); });
          }
          return response.text();
        })
        .then(status => {
          // Refresh DataTable using existing instance
          if (typeof dt_subscription !== 'undefined' && dt_subscription) {
            dt_subscription.draw();
          } else if (dt_subscription_table) {
            new DataTable(dt_subscription_table).draw();
          }

          // Hide offcanvas
          const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm);
          offcanvasInstance && offcanvasInstance.hide();

          // sweetalert
          Swal.fire({
            icon: 'success',
            title: `Successfully ${status}!`,
            text: `Subscription ${status} Successfully.`,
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
            text: err.message || 'There was an error saving the subscription.',
            icon: 'error',
            customClass: {
              confirmButton: 'btn btn-success'
            }
          });
        });
    });

    // clearing form data when offcanvas hidden
    if (offCanvasForm) {
      offCanvasForm.addEventListener('hidden.bs.offcanvas', function () {
        fv.resetForm(true);
      });
    }
  }

  // Phone mask initialization (if you have phone fields)
  const phoneMaskList = document.querySelectorAll('.phone-mask');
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
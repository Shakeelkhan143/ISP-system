/**
 * Page Customer management
 */

'use strict';

document.addEventListener('DOMContentLoaded', function (e) {
  let borderColor, bodyBg, headingColor;

  borderColor = config.colors.borderColor;
  bodyBg = config.colors.bodyBg;
  headingColor = config.colors.headingColor;

  // Variable declaration for table
  const dt_customer_table = document.querySelector('.datatables-customers'),
    customerView = baseUrl + 'app/customer/view/account',
    offCanvasForm = document.getElementById('offcanvasAddCustomer');

  // Select2 initialization
  var select2 = $('.select2');
  if (select2.length) {
    select2.wrap('<div class="position-relative"></div>').select2({
      placeholder: 'Select Option',
      dropdownParent: select2.parent()
    });
  }

  // AJAX setup
  $.ajaxSetup({
    headers: {
      'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')
    }
  });

  // Customers DataTable
  if (dt_customer_table) {
    const dt_customer = new DataTable(dt_customer_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'customer-list',
        dataSrc: function (json) {
          json.recordsTotal = typeof json.recordsTotal === 'number' ? json.recordsTotal : 0;
          json.recordsFiltered = typeof json.recordsFiltered === 'number' ? json.recordsFiltered : 0;
          json.data = Array.isArray(json.data) ? json.data : [];
          return json.data;
        }
      },
      // Columns with proper titles
      columns: [
        { data: 'id', title: 'ID' },
        { data: 'name', title: 'USER' },
        { data: 'email', title: 'EMAIL' },
        { data: 'verified', title: 'VERIFIED' },
        { data: 'action', title: 'ACTIONS' }
      ],
      columnDefs: [
        {
          targets: 0,
          className: 'control',
          searchable: false,
          orderable: false,
          responsivePriority: 1,
          render: function () { return ''; }
        },
        {
          targets: 1,
          render: function (data, type, full) {
            const { name } = full;
            const stateNum = Math.floor(Math.random() * 6);
            const states = ['success', 'danger', 'warning', 'info', 'dark', 'primary', 'secondary'];
            const state = states[stateNum];
            const initials = (name.match(/\b\w/g) || []).shift() + (name.match(/\b\w/g) || []).pop();
            const initialsUpper = initials.toUpperCase();
            const avatar = `<span class="avatar-initial rounded-circle bg-label-${state}">${initialsUpper}</span>`;

            return `
              <div class="d-flex justify-content-start align-items-center customer-name">
                <div class="avatar-wrapper">
                  <div class="avatar avatar-sm me-4">${avatar}</div>
                </div>
                <div class="d-flex flex-column">
                  <a href="${customerView}" class="text-truncate text-heading">
                    <span class="fw-medium">${name}</span>
                  </a>
                </div>
              </div>
            `;
          }
        },
        {
          targets: 2,
          render: function (data, type, full) {
            return `<span class="customer-email">${full.email}</span>`;
          }
        },
        {
          targets: 3,
          render: function (data, type, full) {
            const verified = full.verified; // true/false
            const state = verified ? 'success' : 'danger';
            const icon = verified ? '✓' : '✗';
            return `<span class="avatar-initial rounded-circle bg-label-${state}">${icon}</span>`;
          }
        },
        {
          targets: 4,
          searchable: false,
          orderable: false,
          render: function (data, type, full) {
            return `
              <div class="d-flex align-items-center gap-4">
                <button class="btn btn-sm btn-icon edit-record" data-id="${full.id}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddCustomer">
                  <i class="icon-base ti tabler-edit icon-22px"></i>
                </button>
                <button class="btn btn-sm btn-icon delete-record" data-id="${full.id}">
                  <i class="icon-base ti tabler-trash icon-22px"></i>
                </button>
              </div>
            `;
          }
        }
      ],
      order: [[1, 'desc']],
      displayLength: 7,
      responsive: {
        details: {
          display: DataTable.Responsive.display.modal({
            header: function (row) {
              const data = row.data();
              return 'Details of ' + data['name'];
            }
          }),
          type: 'column',
          renderer: function (api, rowIdx, columns) {
            const data = columns
              .map(col => col.title !== '' ? `<tr data-dt-row="${col.rowIndex}" data-dt-column="${col.columnIndex}">
                <td>${col.title}:</td><td>${col.data}</td>
              </tr>` : '')
              .join('');
            if (data) {
              const div = document.createElement('div');
              div.classList.add('table-responsive');
              const table = document.createElement('table');
              table.classList.add('table');
              const tbody = document.createElement('tbody');
              tbody.innerHTML = data;
              table.appendChild(tbody);
              div.appendChild(table);
              return div;
            }
            return false;
          }
        }
      }
    });

    // Delete Customer
    document.addEventListener('click', function (e) {
      if (e.target.closest('.delete-record')) {
        const deleteBtn = e.target.closest('.delete-record');
        const customer_id = deleteBtn.dataset.id;
        Swal.fire({
          title: 'Are you sure?',
          text: "You won't be able to revert this!",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes, delete it!',
          customClass: { confirmButton: 'btn btn-primary me-3', cancelButton: 'btn btn-label-secondary' },
          buttonsStyling: false
        }).then(function (result) {
          if (result.value) {
            fetch(`${baseUrl}customer-list/${customer_id}`, { method: 'DELETE', headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'), 'Content-Type': 'application/json' } })
              .then(res => res.ok ? dt_customer.draw() : console.log('Delete failed'))
              .catch(err => console.log(err));
          }
        });
      }
    });

    // Edit Customer
    document.addEventListener('click', function (e) {
      if (e.target.closest('.edit-record')) {
        const editBtn = e.target.closest('.edit-record');
        const customer_id = editBtn.dataset.id;

        document.getElementById('offcanvasAddCustomerLabel').innerHTML = 'Edit Customer';

        fetch(`${baseUrl}customer-list/${customer_id}/edit`)
          .then(res => res.json())
          .then(data => {
            document.getElementById('customer_id').value = data.id;
            document.getElementById('customer-name').value = data.name;
            document.getElementById('customer-email').value = data.email;
            document.getElementById('customer-cnic').value = data.cnic;
            document.getElementById('customer-phone').value = data.phone;
            document.getElementById('customer-address').value = data.address;
            document.getElementById('customer-package').value = data.package_id;
            document.getElementById('customer-status').value = data.status;
          });
      }
    });

    // Reset form when adding new customer
    const addNewBtn = document.querySelector('.add-new');
    if (addNewBtn) {
      addNewBtn.addEventListener('click', function () {
        document.getElementById('customer_id').value = '';
        document.getElementById('offcanvasAddCustomerLabel').innerHTML = 'Add Customer';
      });
    }

    // Form validation
    const addNewCustomerForm = document.getElementById('addNewCustomerForm');
    if (addNewCustomerForm) {
      const fv = FormValidation.formValidation(addNewCustomerForm, {
        fields: {
          name: { validators: { notEmpty: { message: 'Please enter full name' } } },
          email: { validators: { notEmpty: { message: 'Please enter email' }, emailAddress: { message: 'Invalid email address' } } },
          cnic: { validators: { notEmpty: { message: 'Please enter CNIC' } } },
          phone: { validators: { notEmpty: { message: 'Please enter phone number' } } },
          address: { validators: { notEmpty: { message: 'Please enter address' } } }
        },
        plugins: {
          trigger: new FormValidation.plugins.Trigger(),
          bootstrap5: new FormValidation.plugins.Bootstrap5({ rowSelector: '.mb-6', eleValidClass: '' }),
          submitButton: new FormValidation.plugins.SubmitButton(),
          autoFocus: new FormValidation.plugins.AutoFocus()
        }
      }).on('core.form.valid', function () {
        const formData = new FormData(addNewCustomerForm);
        const formDataObj = {};
        formData.forEach((value, key) => formDataObj[key] = value);
        const searchParams = new URLSearchParams(formDataObj);

        fetch(`${baseUrl}customer-list`, {
          method: 'POST',
          headers: { 
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'), 
            'Content-Type': 'application/x-www-form-urlencoded' 
          },
          body: searchParams.toString()
        })
        .then(res => {
          if (res.ok) return res.json();
          return res.json().then(err => { throw err; });
        })
        .then(data => {
          dt_customer.draw();
          const offcanvasInstance = bootstrap.Offcanvas.getOrCreateInstance(offCanvasForm);
          offcanvasInstance.hide();
          Swal.fire({ icon: 'success', title: 'Customer saved!', text: 'Customer has been saved successfully.', customClass: { confirmButton: 'btn btn-success' } });
        })
        .catch(err => {
          if (err.errors) {
            addNewCustomerForm.querySelectorAll('.invalid-feedback').forEach(el => el.remove());
            addNewCustomerForm.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
            Object.keys(err.errors).forEach(field => {
              const input = document.getElementById(`customer-${field}`);
              if (input) {
                input.classList.add('is-invalid');
                const errorDiv = document.createElement('div');
                errorDiv.className = 'invalid-feedback';
                errorDiv.innerText = err.errors[field][0];
                input.parentNode.appendChild(errorDiv);
              }
            });
          } else {
            Swal.fire('Error', 'Something went wrong!', 'error');
          }
        });
      });

      offCanvasForm.addEventListener('hidden.bs.offcanvas', function () {
        fv.resetForm(true);
        addNewCustomerForm.querySelectorAll('.invalid-feedback').forEach(el => el.remove());
        addNewCustomerForm.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
      });
    }

    // Phone mask
    const phoneMaskList = document.querySelectorAll('.phone-mask');
    phoneMaskList.forEach(phoneMask => {
      phoneMask.addEventListener('input', event => {
        const cleanValue = event.target.value.replace(/\D/g, '');
        phoneMask.value = formatGeneral(cleanValue, { blocks: [3, 3, 4], delimiters: [' ', ' '] });
      });
      registerCursorTracker({ input: phoneMask, delimiter: ' ' });
    });
  }
});

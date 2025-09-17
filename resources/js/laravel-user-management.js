/**
 * Page Payment Plan management
 */
'use strict';

document.addEventListener('DOMContentLoaded', function () {
  let borderColor = config.colors.borderColor;
  let bodyBg = config.colors.bodyBg;
  let headingColor = config.colors.headingColor;

  // Table + offcanvas selectors
  const dt_paymentplan_table = document.querySelector('.datatables-paymentplans'),
    paymentPlanView = baseUrl + 'app/payment-plan/view',
    offCanvasForm = document.getElementById('offcanvasAddPaymentPlan');

  // Select2 initialization
  var select2 = $('.select2');
  if (select2.length) {
    var $this = select2;
    $this.wrap('<div class="position-relative"></div>').select2({
      placeholder: 'Select Package',
      dropdownParent: $this.parent()
    });
  }

  $.ajaxSetup({
    headers: {
      'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')
    }
  });

  if (dt_paymentplan_table) {
    const dt_paymentplan = new DataTable(dt_paymentplan_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'payment-plan-list',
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
        { data: 'name' },
        { data: 'package_name' },
        { data: 'billing_cycle' },
        { data: 'discount_percentage' },
        { data: 'action' }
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
          searchable: false,
          orderable: false,
          targets: 1,
          render: (data, type, full) => `<span>${full.fake_id}</span>`
        },
        {
          targets: 2,
          responsivePriority: 4,
          render: (data, type, full) => {
            const { name } = full;
            const stateNum = Math.floor(Math.random() * 6);
            const states = ['success', 'danger', 'warning', 'info', 'dark', 'primary', 'secondary'];
            const state = states[stateNum];
            const initials = (name.match(/\b\w/g) || []).shift() + (name.match(/\b\w/g) || []).pop();
            const initialsUpper = initials.toUpperCase();
            const avatar = `<span class="avatar-initial rounded-circle bg-label-${state}">${initialsUpper}</span>`;
            return `
              <div class="d-flex justify-content-start align-items-center plan-name">
                <div class="avatar-wrapper">
                  <div class="avatar avatar-sm me-4">${avatar}</div>
                </div>
                <div class="d-flex flex-column">
                  <a href="${paymentPlanView}" class="text-truncate text-heading">
                    <span class="fw-medium">${name}</span>
                  </a>
                </div>
              </div>`;
          }
        },
        {
          targets: 3,
          render: (data, type, full) => `<span>${full.package_name ?? ''}</span>`
        },
        {
          targets: 4,
          render: (data, type, full) => `<span>${full.billing_cycle}</span>`
        },
        {
          targets: 5,
          render: (data, type, full) => `<span>${full.discount_percentage ?? 0}%</span>`
        },
        {
          targets: -1,
          title: 'Actions',
          searchable: false,
          orderable: false,
          render: (data, type, full) => `
            <div class="d-flex align-items-center gap-4">
              <button class="btn btn-sm btn-icon edit-record" data-id="${full.id}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddPaymentPlan"><i class="icon-base ti tabler-edit icon-22px"></i></button>
              <button class="btn btn-sm btn-icon delete-record" data-id="${full.id}"><i class="icon-base ti tabler-trash icon-22px"></i></button>
            </div>`
        }
      ],
      order: [[2, 'desc']],
      // keep same layout, export, responsive as user JS:
      // …(same layout, buttons, export options — update title 'Payment Plans' instead of 'Users')…
      // (copy your existing export block but change title text)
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
              const data = row.data();
              return 'Details of ' + data['name'];
            }
          }),
          type: 'column',
          renderer: function (api, rowIdx, columns) {
            const data = columns.map(col => col.title !== '' ?
              `<tr data-dt-row="${col.rowIndex}" data-dt-column="${col.columnIndex}">
                <td>${col.title}:</td>
                <td>${col.data}</td>
              </tr>` : '').join('');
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
        document.querySelectorAll('.dt-buttons .btn').forEach(btn => btn.classList.remove('btn-secondary'));
      }
    });

    // Delete
    document.addEventListener('click', function (e) {
      if (e.target.closest('.delete-record')) {
        const id = e.target.closest('.delete-record').dataset.id;
        const dtrModal = document.querySelector('.dtr-bs-modal.show');
        if (dtrModal) bootstrap.Modal.getInstance(dtrModal).hide();
        Swal.fire({
          title: 'Are you sure?',
          text: "You won't be able to revert this!",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes, delete it!',
          customClass: { confirmButton: 'btn btn-primary me-3', cancelButton: 'btn btn-label-secondary' },
          buttonsStyling: false
        }).then(result => {
          if (result.value) {
            fetch(`${baseUrl}payment-plan-list/${id}`, {
              method: 'DELETE',
              headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                'Content-Type': 'application/json'
              }
            }).then(response => {
              if (response.ok) {
                dt_paymentplan.draw();
                Swal.fire({ icon: 'success', title: 'Deleted!', text: 'Payment Plan deleted!', customClass: { confirmButton: 'btn btn-success' } });
              } else {
                throw new Error('Delete failed');
              }
            });
          }
        });
      }
    });

    // Edit
    document.addEventListener('click', function (e) {
      if (e.target.closest('.edit-record')) {
        const id = e.target.closest('.edit-record').dataset.id;
        const dtrModal = document.querySelector('.dtr-bs-modal.show');
        if (dtrModal) bootstrap.Modal.getInstance(dtrModal).hide();
        document.getElementById('offcanvasAddPaymentPlanLabel').innerHTML = 'Edit Payment Plan';
        fetch(`${baseUrl}payment-plan-list/${id}/edit`)
          .then(response => response.json())
          .then(data => {
            document.getElementById('paymentplan_id').value = data.id;
            document.getElementById('paymentplan_name').value = data.name;
            document.getElementById('paymentplan_package_id').value = data.package_id;
            document.getElementById('paymentplan_billing_cycle').value = data.billing_cycle;
            document.getElementById('paymentplan_discount_percentage').value = data.discount_percentage;
          });
      }
    });

    // Add new button
    const addNewBtn = document.querySelector('.add-new');
    if (addNewBtn) {
      addNewBtn.addEventListener('click', function () {
        document.getElementById('paymentplan_id').value = '';
        document.getElementById('offcanvasAddPaymentPlanLabel').innerHTML = 'Add Payment Plan';
      });
    }
  }

  // Payment Plan form validation (similar to addNewUserForm but adapted)
  const addNewPaymentPlanForm = document.getElementById('addNewPaymentPlanForm');
  if (addNewPaymentPlanForm) {
    const fv = FormValidation.formValidation(addNewPaymentPlanForm, {
      fields: {
        name: { validators: { notEmpty: { message: 'Please enter name' } } },
        package_id: { validators: { notEmpty: { message: 'Please select package' } } },
        billing_cycle: { validators: { notEmpty: { message: 'Please enter billing cycle' } } }
      },
      plugins: {
        trigger: new FormValidation.plugins.Trigger(),
        bootstrap5: new FormValidation.plugins.Bootstrap5({ eleValidClass: '', rowSelector: '.mb-6' }),
        submitButton: new FormValidation.plugins.SubmitButton(),
        autoFocus: new FormValidation.plugins.AutoFocus()
      }
    }).on('core.form.valid', function () {
      const formData = new FormData(addNewPaymentPlanForm);
      const formDataObj = {};
      formData.forEach((value, key) => { formDataObj[key] = value; });
      const searchParams = new URLSearchParams();
      for (const [key, value] of Object.entries(formDataObj)) searchParams.append(key, value);
      fetch(`${baseUrl}payment-plan-list`, {
        method: 'POST',
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: searchParams.toString()
      })
        .then(response => {
          if (!response.ok) throw new Error('Network response was not ok');
          return response.text();
        })
        .then(status => {
          dt_paymentplan_table && new DataTable(dt_paymentplan_table).draw();
          const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm);
          offcanvasInstance && offcanvasInstance.hide();
          Swal.fire({ icon: 'success', title: `Successfully ${status}!`, text: `Payment Plan ${status} Successfully.`, customClass: { confirmButton: 'btn btn-success' } });
        })
        .catch(err => {
          const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm);
          offcanvasInstance && offcanvasInstance.hide();
          Swal.fire({ title: 'Duplicate Entry!', text: 'Name must be unique.', icon: 'error', customClass: { confirmButton: 'btn btn-success' } });
        });
    });
    offCanvasForm.addEventListener('hidden.bs.offcanvas', function () { fv.resetForm(true); });
  }
});

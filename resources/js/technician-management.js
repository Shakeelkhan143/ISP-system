/**
 * Page Technician management
 */
'use strict';

document.addEventListener('DOMContentLoaded', function () {
  let borderColor = config.colors.borderColor,
      bodyBg = config.colors.bodyBg,
      headingColor = config.colors.headingColor;

  const dt_technician_table = document.querySelector('.datatables-technicians'),
        technicianView = baseUrl + 'app/technician/view/account',
        offCanvasForm = document.getElementById('offcanvasAddTechnician');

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

  if (dt_technician_table) {
    const dt_technician = new DataTable(dt_technician_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'technician-list',
        dataSrc: function (json) {
          if (typeof json.recordsTotal !== 'number') json.recordsTotal = 0;
          if (typeof json.recordsFiltered !== 'number') json.recordsFiltered = 0;
          json.data = Array.isArray(json.data) ? json.data : [];
          return json.data;
        }
      },
      columns: [
        { data: null },
        { data: 'fake_id' },
        { data: 'name' },
        { data: 'email' },
        { data: 'phone' },
        { data: 'specialization' },
        { data: null }
      ],
      columnDefs: [
        {
          targets: 0,
          className: 'control d-md-none', // <-- responsive plus icon only for small screens
          orderable: false,
          searchable: false,
          responsivePriority: 1,
          render: () => ''
        },
        {
          targets: 1,
          orderable: false,
          searchable: false,
          render: (data, type, full) => `<span>${full.fake_id ?? full.id}</span>`
        },
        {
          targets: 2,
          responsivePriority: 4,
          render: function (data, type, full) {
            const name = full.name || '';
            const stateNum = Math.floor(Math.random() * 6);
            const states = ['success', 'danger', 'warning', 'info', 'dark', 'primary', 'secondary'];
            const state = states[stateNum];
            const initialsArr = name.match(/\b\w/g) || [];
            const initials = initialsArr.length >= 2 ? initialsArr[0] + initialsArr[initialsArr.length - 1] : initialsArr[0] || '';
            const avatar = `<span class="avatar-initial rounded-circle bg-label-${state}">${initials.toUpperCase()}</span>`;
            return `
              <div class="d-flex justify-content-start align-items-center user-name">
                <div class="avatar avatar-sm me-4">${avatar}</div>
                <div class="d-flex flex-column">
                  <a href="${technicianView}" class="text-truncate text-heading">
                    <span class="fw-medium">${name}</span>
                  </a>
                </div>
              </div>`;
          }
        },
        { targets: 3, render: (data, type, full) => `<span>${full.email ?? ''}</span>` },
        { targets: 4, render: (data, type, full) => `<span>${full.phone ?? ''}</span>` },
        { targets: 5, render: (data, type, full) => `<span>${full.specialization ?? ''}</span>` },
        {
          targets: -1,
          title: 'Actions',
          responsivePriority: 2,
          searchable: false,
          orderable: false,
          render: (data, type, full) => `
            <div class="d-flex align-items-center gap-4">
              <button class="btn btn-sm btn-icon edit-record" data-id="${full.id}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddTechnician">
                <i class="icon-base ti tabler-edit icon-22px"></i>
              </button>
              <button class="btn btn-sm btn-icon delete-record" data-id="${full.id}">
                <i class="icon-base ti tabler-trash icon-22px"></i>
              </button>
              <button class="btn btn-sm btn-icon dropdown-toggle hide-arrow d-md-none" data-bs-toggle="dropdown">
                <i class="icon-base ti tabler-dots-vertical icon-22px"></i>
              </button>
              <div class="dropdown-menu dropdown-menu-end m-0">
                <a href="${technicianView}" class="dropdown-item">View</a>
              </div>
            </div>`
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
            { search: { placeholder: 'Search Technician', text: '_INPUT_' } },
            {
              buttons: [
                {
                  extend: 'collection',
                  className: 'btn btn-label-secondary dropdown-toggle',
                  text: '<i class="icon-base ti tabler-upload me-2 icon-sm"></i>Export',
                  buttons: [
                    { extend: 'print', title: 'Technicians' },
                    { extend: 'csv', title: 'Technicians' },
                    { extend: 'excel', title: 'Technicians' },
                    { extend: 'pdf', title: 'Technicians' },
                    { extend: 'copy', title: 'Technicians' }
                  ]
                },
                {
                  text: '<i class="icon-base ti tabler-plus icon-sm me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">Add New Technician</span>',
                  className: 'add-new btn btn-primary',
                  attr: { 'data-bs-toggle': 'offcanvas', 'data-bs-target': '#offcanvasAddTechnician' }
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
          type: 'column',
          display: DataTable.Responsive.display.modal({
            header: row => 'Details of ' + row.data().name
          }),
          renderer: function (api, rowIdx, columns) {
            const data = columns.map(col => {
              return col.title !== ''
                ? `<tr data-dt-row="${col.rowIndex}" data-dt-column="${col.columnIndex}">
                     <td>${col.title}:</td>
                     <td>${col.data}</td>
                   </tr>`
                : '';
            }).join('');
            if (data) {
              const div = document.createElement('div');
              div.classList.add('table-responsive');
              const table = document.createElement('table');
              table.classList.add('table');
              table.innerHTML = `<tbody>${data}</tbody>`;
              div.appendChild(table);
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

    // Delete Record
    document.addEventListener('click', function (e) {
      if (e.target.closest('.delete-record')) {
        const btn = e.target.closest('.delete-record');
        const id = btn.dataset.id;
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
            fetch(`${baseUrl}technician-list/${id}`, { method: 'DELETE', headers: { 'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content') } })
            .then(res => res.json())
            .then(data => {
              dt_technician.draw();
              Swal.fire({ icon: 'success', title: 'Deleted!', text: data.message, customClass: { confirmButton: 'btn btn-success' } });
            });
          }
        });
      }
    });

    // Edit Record
    document.addEventListener('click', function (e) {
      if (e.target.closest('.edit-record')) {
        const btn = e.target.closest('.edit-record');
        const id = btn.dataset.id;
        document.getElementById('offcanvasAddTechnicianLabel').innerHTML = 'Edit Technician';
        fetch(`${baseUrl}technician-list/${id}/edit`)
          .then(res => res.json())
          .then(data => {
            document.getElementById('technician_id').value = data.id;
            document.getElementById('technician_name').value = data.name;
            document.getElementById('technician_email').value = data.email;
            document.getElementById('technician_phone').value = data.phone;
            document.getElementById('technician_specialization').value = data.specialization;
          });
      }
    });

    // Reset form on Add New
    const addNewBtn = document.querySelector('.add-new');
    if (addNewBtn) {
      addNewBtn.addEventListener('click', function () {
        document.getElementById('technician_id').value = '';
        document.getElementById('offcanvasAddTechnicianLabel').innerHTML = 'Add Technician';
        document.getElementById('addNewTechnicianForm').reset();
      });
    }

    // Form submit (Add/Update)
    const technicianForm = document.getElementById('addNewTechnicianForm');
    if (technicianForm) {
      const fv = FormValidation.formValidation(technicianForm, {
        fields: {
          technician_name: { validators: { notEmpty: { message: 'Please enter full name' } } },
          technician_email: { validators: { notEmpty: { message: 'Please enter email' }, emailAddress: { message: 'Invalid email' } } },
          technician_phone: { validators: { notEmpty: { message: 'Please enter phone' } } },
          technician_specialization: { validators: { notEmpty: { message: 'Please enter specialization' } } }
        },
        plugins: {
          trigger: new FormValidation.plugins.Trigger(),
          bootstrap5: new FormValidation.plugins.Bootstrap5({ eleValidClass: '', rowSelector: '.mb-6' }),
          submitButton: new FormValidation.plugins.SubmitButton(),
          autoFocus: new FormValidation.plugins.AutoFocus()
        }
      }).on('core.form.valid', function () {
        let formData = new FormData(technicianForm);
        fetch(`${baseUrl}technician-list`, { method: 'POST', headers: { 'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content') }, body: formData })
        .then(res => res.json())
        .then(data => {
          bootstrap.Offcanvas.getInstance(offCanvasForm).hide();
          technicianForm.reset();
          dt_technician.draw();
          Swal.fire({ icon: 'success', title: 'Success', text: data.message });
        })
        .catch(err => console.error(err));
      });

      offCanvasForm.addEventListener('hidden.bs.offcanvas', function () {
        fv.resetForm(true);
      });
    }

    // Phone mask initialization
    const phoneMaskList = document.querySelectorAll('.phone-mask');
    if (phoneMaskList) {
      phoneMaskList.forEach(function (phoneMask) {
        phoneMask.addEventListener('input', event => {
          const cleanValue = event.target.value.replace(/\D/g, '');
          phoneMask.value = formatGeneral(cleanValue, { blocks: [3,3,4], delimiters: [' ',' '] });
        });
        registerCursorTracker({ input: phoneMask, delimiter: ' ' });
      });
    }
  }
});

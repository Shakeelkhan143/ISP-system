/**
 * Page Service management
 */
'use strict';

document.addEventListener('DOMContentLoaded', function (e) {
  let borderColor, bodyBg, headingColor;

  borderColor = config.colors.borderColor;
  bodyBg = config.colors.bodyBg;
  headingColor = config.colors.headingColor;

  // Variable declaration for table
  const dt_service_table = document.querySelector('.datatables-services'),
    serviceView = baseUrl + 'app/service/view/details',
    offCanvasForm = document.getElementById('offcanvasAddService');

  // ajax setup
  $.ajaxSetup({
    headers: {
      'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')
    }
  });

  if (dt_service_table) {
    const dt_service = new DataTable(dt_service_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'service-list',
        dataSrc: function (json) {
          if (typeof json.recordsTotal !== 'number') json.recordsTotal = 0;
          if (typeof json.recordsFiltered !== 'number') json.recordsFiltered = 0;
          json.data = Array.isArray(json.data) ? json.data : [];
          return json.data;
        }
      },
      columns: [
        { data: 'id' }, // responsive control
        { data: 'id' }, // counter 1..n
        { data: 'service_name' },
        { data: 'description' },
        { data: 'category' },
        { data: 'installation_charges' },
        { data: null } // action buttons
      ],
      columnDefs: [
        {
          className: 'control',
          searchable: false,
          orderable: false,
          responsivePriority: 2,
          targets: 0,
          render: function () {
            return '';
          }
        },
        {
          targets: 1,
          searchable: false,
          orderable: false,
          render: function (data, type, full, meta) {
            return `<span>${meta.row + 1}</span>`; // 1 to n counter
          }
        },
        {
          targets: 2,
          responsivePriority: 4,
          render: function (data, type, full) {
            const { service_name } = full;
            const stateNum = Math.floor(Math.random() * 6);
            const states = ['success', 'danger', 'warning', 'info', 'dark', 'primary'];
            const state = states[stateNum];
            const initials = (service_name.match(/\b\w/g) || []).join('').substring(0, 2).toUpperCase();
            const avatar = `<span class="avatar-initial rounded-circle bg-label-${state}">${initials}</span>`;
            return `
              <div class="d-flex justify-content-start align-items-center service-name">
                <div class="avatar-wrapper">
                  <div class="avatar avatar-sm me-4">${avatar}</div>
                </div>
                <div class="d-flex flex-column">
                  <a href="${serviceView}" class="text-truncate text-heading">
                    <span class="fw-medium">${service_name}</span>
                  </a>
                </div>
              </div>`;
          }
        },
        {
          targets: 3,
          render: function (data, type, full) {
            return `<span class="text-truncate">${full.description || '—'}</span>`;
          }
        },
        {
          targets: 4,
          render: function (data, type, full) {
            return `<span class="badge bg-label-primary">${full.category || '—'}</span>`;
          }
        },
        {
          targets: 5,
          className: 'text-center',
          render: function (data, type, full) {
            return full.installation_charges || '<span class="text-muted">Unlimited</span>';
          }
        },
        {
          targets: -1,
          title: 'Actions',
          searchable: false,
          orderable: false,
          render: function (data, type, full) {
            return `
              <div class="d-flex align-items-center gap-3">
                <button class="btn btn-sm btn-icon edit-record" data-id="${full.id}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddService">
                  <i class="icon-base ti tabler-edit icon-22px"></i>
                </button>
                <button class="btn btn-sm btn-icon delete-record" data-id="${full.id}">
                  <i class="icon-base ti tabler-trash icon-22px"></i>
                </button>
              </div>`;
          }
        }
      ],
      order: [[2, 'asc']],
      displayLength: 7,
      layout: {
        topEnd: {
          features: [
            {
              search: { placeholder: 'Search Service', text: '_INPUT_' }
            },
            {
              buttons: [
                {
                  extend: 'collection',
                  className: 'btn btn-label-secondary dropdown-toggle me-2',
                  text: '<i class="icon-base ti tabler-upload me-2 icon-sm"></i>Export',
                  buttons: ['print', 'csv', 'excel', 'pdf', 'copy']
                },
                {
                  text: '<i class="icon-base ti tabler-plus icon-sm me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">Add New Service</span>',
                  className: 'add-new btn btn-primary',
                  attr: { 'data-bs-toggle': 'offcanvas', 'data-bs-target': '#offcanvasAddService' }
                }
              ]
            }
          ]
        },
        bottomStart: {
          rowClass: 'row mx-3 justify-content-between',
          features: [
            { info: { text: 'Showing _START_ to _END_ of _TOTAL_ entries' } }
          ]
        },
        bottomEnd: 'paging'
      },
      language: {
        paginate: {
          first: '<i class="icon-base ti tabler-chevrons-left icon-18px"></i>',
          last: '<i class="icon-base ti tabler-chevrons-right icon-18px"></i>',
          next: '<i class="icon-base ti tabler-chevron-right icon-18px"></i>',
          previous: '<i class="icon-base ti tabler-chevron-left icon-18px"></i>'
        }
      },
      responsive: true,
      initComplete: function () {
        document.querySelectorAll('.dt-buttons .btn').forEach(btn => btn.classList.remove('btn-secondary'));
      }
    });

    // Delete Record
    document.addEventListener('click', function (e) {
      if (e.target.closest('.delete-record')) {
        const deleteBtn = e.target.closest('.delete-record');
        const service_id = deleteBtn.dataset.id;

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
            fetch(`${baseUrl}service-list/${service_id}`, { method: 'DELETE', headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'), 'Content-Type': 'application/json' } })
              .then(res => res.ok ? dt_service.draw() : null)
              .then(() => Swal.fire({ icon: 'success', title: 'Deleted!', text: 'Service deleted successfully!', customClass: { confirmButton: 'btn btn-success' } }))
              .catch(err => console.log(err));
          }
        });
      }
    });

    // Edit Record
    document.addEventListener('click', function (e) {
      if (e.target.closest('.edit-record')) {
        const service_id = e.target.closest('.edit-record').dataset.id;
        document.getElementById('offcanvasAddServiceLabel').innerHTML = 'Edit Service';
        fetch(`${baseUrl}service-list/${service_id}/edit`)
          .then(res => res.json())
          .then(data => {
            document.getElementById('service_id').value = data.id;
            document.getElementById('service_name').value = data.service_name;
            document.getElementById('description').value = data.description;
            document.getElementById('category').value = data.category;
            document.getElementById('installation_charges').value = data.installation_charges || 'Unlimited';
          });
      }
    });

    // Add New Service
    const addNewBtn = document.querySelector('.add-new');
    if (addNewBtn) addNewBtn.addEventListener('click', function () {
      document.getElementById('service_id').value = '';
      document.getElementById('offcanvasAddServiceLabel').innerHTML = 'Add Service';
    });

    // Form Validation & Submit
    const addNewServiceForm = document.getElementById('addNewServiceForm');
    if (addNewServiceForm) {
      const fv = FormValidation.formValidation(addNewServiceForm, {
        fields: {
          service_name: { validators: { notEmpty: { message: 'Please enter service name' } } },
          category: { validators: { notEmpty: { message: 'Please enter category' } } }
        },
        plugins: { trigger: new FormValidation.plugins.Trigger(), bootstrap5: new FormValidation.plugins.Bootstrap5({ eleValidClass: '', rowSelector: '.mb-6' }), submitButton: new FormValidation.plugins.SubmitButton(), autoFocus: new FormValidation.plugins.AutoFocus() }
      }).on('core.form.valid', function () {
        const formData = new FormData(addNewServiceForm);
        const formObj = {};
        formData.forEach((v, k) => formObj[k] = v);

        const method = formObj.service_id ? 'PUT' : 'POST';
        const url = formObj.service_id ? `${baseUrl}service-list/${formObj.service_id}` : `${baseUrl}service-list`;

        fetch(url, { method, headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'), 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(formObj).toString() })
          .then(res => res.text())
          .then(status => {
            dt_service.draw();
            const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm);
            offcanvasInstance && offcanvasInstance.hide();
            Swal.fire({ icon: 'success', title: `Successfully ${status}!`, text: `Service ${status} successfully.`, customClass: { confirmButton: 'btn btn-success' } });
          });
      });

      offCanvasForm.addEventListener('hidden.bs.offcanvas', function () { fv.resetForm(true); });
    }
  }
});

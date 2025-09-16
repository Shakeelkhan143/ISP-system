/**
 * Page Package management
 */
'use strict';

document.addEventListener('DOMContentLoaded', function () {
  let borderColor = config.colors.borderColor;
  let bodyBg = config.colors.bodyBg;
  let headingColor = config.colors.headingColor;

  const dt_package_table = document.querySelector('.datatables-packages'),
        packageView = baseUrl + 'app/package/view',
        offCanvasForm = document.getElementById('offcanvasAddPackage');

  // 👇 declare dt_package here so it’s visible to everything
  let dt_package;

  // Select2 initialization
  const select2 = $('.select2');
  if (select2.length) {
    select2.wrap('<div class="position-relative"></div>').select2({
      placeholder: 'Select Category',
      dropdownParent: select2.parent()
    });
  }

  // Ajax setup
  $.ajaxSetup({
    headers: { 'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content') }
  });

  // Packages DataTable
  if (dt_package_table) {
    dt_package = new DataTable(dt_package_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'package-list',
        dataSrc: function (json) {
          if (typeof json.recordsTotal !== 'number') json.recordsTotal = 0;
          if (typeof json.recordsFiltered !== 'number') json.recordsFiltered = 0;
          json.data = Array.isArray(json.data) ? json.data : [];
          return json.data;
        }
      },
      columns: [
        { data: 'fake_id' },
        { data: 'name' },
        { data: 'duration' },
        { data: 'price' },
        { data: 'speed' },
        { data: 'action' }
      ],
      columnDefs: [
        { className: 'control', searchable: false, orderable: false, responsivePriority: 2, targets: 0, render: (data, type, full) => full.fake_id },
        { targets: 1, responsivePriority: 4, render: (data, type, full) => `<a href="${packageView}" class="text-heading fw-medium">${full.name}</a>` },
        { searchable: false, orderable: false, targets: 2, render: (data, type, full) => `<span>${full.duration} Months<span>` },
        { targets: 3, render: (data, type, full) => `<span class="package-price">Rs ${full.price}/-</span>` },
        { targets: 4, render: (data, type, full) => `<span class="package-price">${full.speed} Mbps</span>` },
        {
          targets: -1,
          title: 'Actions',
          searchable: false,
          orderable: false,
          render: (data, type, full) => `
            <div class="d-flex align-items-center gap-4">
              <button class="btn btn-sm btn-icon edit-record" data-id="${full.id}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddPackage">
                <i class="icon-base ti tabler-edit icon-22px"></i>
              </button>
              <button class="btn btn-sm btn-icon delete-record" data-id="${full.id}">
                <i class="icon-base ti tabler-trash icon-22px"></i>
              </button>
              <button class="btn btn-sm btn-icon dropdown-toggle hide-arrow" data-bs-toggle="dropdown">
                <i class="icon-base ti tabler-dots-vertical icon-22px"></i>
              </button>
              <div class="dropdown-menu dropdown-menu-end m-0">
                <a href="${packageView}" class="dropdown-item">View</a>
              </div>
            </div>
          `
        }
      ],
      order: [[2, 'asc']],
      layout: {
        topStart: {
          rowClass: 'row m-3 my-0 justify-content-between',
          features: [{ pageLength: { menu: [7, 10, 20, 50, 70, 100], text: '_MENU_' } }]
        },
        topEnd: {
          features: [
            { search: { placeholder: 'Search Package', text: '_INPUT_' } },
            {
              buttons: [
                {
                  extend: 'collection',
                  className: 'btn btn-label-secondary dropdown-toggle',
                  text: '<i class="icon-base ti tabler-upload me-2 icon-sm"></i>Export',
                  buttons: [
                    { extend: 'print', title: 'Packages', text: '<i class="icon-base ti tabler-printer me-2"></i>Print', className: 'dropdown-item', exportOptions: { columns: [1, 2, 3, 4] } },
                    { extend: 'csv', title: 'Packages', text: '<i class="icon-base ti tabler-file-text me-2"></i>Csv', className: 'dropdown-item', exportOptions: { columns: [1, 2, 3, 4] } },
                    { extend: 'excel', title: 'Packages', text: '<i class="icon-base ti tabler-file-spreadsheet me-2"></i>Excel', className: 'dropdown-item', exportOptions: { columns: [1, 2, 3, 4] } },
                    { extend: 'pdf', title: 'Packages', text: '<i class="icon-base ti tabler-file-code-2 me-2"></i>Pdf', className: 'dropdown-item', exportOptions: { columns: [1, 2, 3, 4] } },
                    { extend: 'copy', title: 'Packages', text: '<i class="icon-base ti tabler-copy me-2"></i>Copy', className: 'dropdown-item', exportOptions: { columns: [1, 2, 3, 4] } }
                  ]
                },
                {
                  text: '<i class="icon-base ti tabler-plus icon-sm me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">Add New Package</span>',
                  className: 'add-new btn btn-primary',
                  attr: { 'data-bs-toggle': 'offcanvas', 'data-bs-target': '#offcanvasAddPackage' }
                }
              ]
            }
          ]
        },
        bottomStart: { features: [{ info: { text: 'Showing _START_ to _END_ of _TOTAL_ entries' } }] },
        bottomEnd: 'paging'
      },
      displayLength: 7,
      initComplete: function () {
        document.querySelectorAll('.dt-buttons .btn').forEach(btn => btn.classList.remove('btn-secondary'));
      }
    });

    // Delete Record
    document.addEventListener('click', function (e) {
      if (e.target.closest('.delete-record')) {
        const package_id = e.target.closest('.delete-record').dataset.id;
        Swal.fire({
          title: 'Are you sure?',
          text: "You won't be able to revert this!",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes, delete it!',
          customClass: { confirmButton: 'btn btn-primary me-3', cancelButton: 'btn btn-label-secondary' },
          buttonsStyling: false
        }).then(result => {
          if (result.isConfirmed) {
            fetch(`${baseUrl}package-list/${package_id}`, { method: 'DELETE', headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'), 'Content-Type': 'application/json' } })
              .then(res => res.ok ? dt_package.draw() : Promise.reject('Delete failed'))
              .then(() => Swal.fire({ icon: 'success', title: 'Deleted!', text: 'Package deleted successfully!', customClass: { confirmButton: 'btn btn-success' } }))
              .catch(err => console.log(err));
          }
        });
      }
    });

    // Edit Record
   document.addEventListener('click', function (e) {
  if (e.target.closest('.edit-record')) {
    const package_id = e.target.closest('.edit-record').dataset.id;
    // Reset form before loading new data
    document.getElementById('addNewPackageForm').reset();
    document.getElementById('offcanvasAddPackageLabel').innerHTML = 'Updated Package';
    fetch(`${baseUrl}package-list/${package_id}/edit`)
      .then(res => res.json())
      .then(data => {
        // Use the correct input IDs
        document.getElementById('package_id').value = data.id;
        document.getElementById('package-name').value = data.name ?? '';
        document.getElementById('package-servicename').value = data.servicename ?? '';
        document.getElementById('package-location').value = data.location?? '';
        document.getElementById('package-description').value = data.description ?? '';
        document.getElementById('package-price').value = data.price ?? '';
        document.getElementById('package-duration').value = data.duration ?? '';
        document.getElementById('package-speed').value = data.speed ?? '';
      });
  }
});

    // Reset Add New
    const addNewBtn = document.querySelector('.add-new');
    if (addNewBtn) {
      addNewBtn.addEventListener('click', function () {
        document.getElementById('package_id').value = '';
        document.getElementById('offcanvasAddPackageLabel').innerHTML = 'Add Package';
      });
    }
  }

  // Form Validation
  const addNewPackageForm = document.getElementById('addNewPackageForm');
  if (addNewPackageForm) {
    const fv = FormValidation.formValidation(addNewPackageForm, {
      fields: {
        name: { validators: { notEmpty: { message: 'Please enter package name' } } },
        price: { validators: { notEmpty: { message: 'Please enter package price' } } },
        duration: { validators: { notEmpty: { message: 'Please enter package duration' } } },
        speed: { validators: { notEmpty: { message: 'Please enter package speed' } } }
      },
      plugins: { trigger: new FormValidation.plugins.Trigger(), bootstrap5: new FormValidation.plugins.Bootstrap5({ rowSelector: '.mb-6' }), submitButton: new FormValidation.plugins.SubmitButton(), autoFocus: new FormValidation.plugins.AutoFocus() }
    }).on('core.form.valid', function () {
      const formData = new FormData(addNewPackageForm);
      const searchParams = new URLSearchParams();
      formData.forEach((v, k) => searchParams.append(k, v));

      fetch(`${baseUrl}package-list`, { method: 'POST', headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'), 'Content-Type': 'application/x-www-form-urlencoded' }, body: searchParams.toString() })
        .then(async res => {
          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            throw errData;
          }
          return res.json();
        })
        .then(() => {
          dt_package.draw();
          const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm);
          offcanvasInstance.hide();
          Swal.fire({ icon: 'success', title: 'Package saved!', customClass: { confirmButton: 'btn btn-success' } });
        })
        .catch(err => {
          const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm);
          offcanvasInstance.hide();
          Swal.fire({
            title: err.message || 'Duplicate Entry!',
            text: err.message ? '' : 'Package name must be unique.',
            icon: 'error',
            customClass: { confirmButton: 'btn btn-success' }
          });
        });
    });

    offCanvasForm.addEventListener('hidden.bs.offcanvas', function () { fv.resetForm(true); });
  }
});

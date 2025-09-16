/**
 * Page Location management
 */
'use strict';

document.addEventListener('DOMContentLoaded', function () {
  let borderColor = config.colors.borderColor,
      bodyBg = config.colors.bodyBg,
      headingColor = config.colors.headingColor;

  // Table selector
  const dt_location_table = document.querySelector('.datatables-locations'),
        locationView = baseUrl + 'app/location/view/details',
        offCanvasForm = document.getElementById('offcanvasAddLocation');

  // Select2 initialization
  var select2 = $('.select2');
  if (select2.length) {
    var $this = select2;
    $this.wrap('<div class="position-relative"></div>').select2({
      placeholder: 'Select Country',
      dropdownParent: $this.parent()
    });
  }

  // Ajax setup
  $.ajaxSetup({
    headers: {
      'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')
    }
  });

  // Locations datatable
  if (dt_location_table) {
    const dt_location = new DataTable(dt_location_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'location-list',
        dataSrc: json => {
          if (typeof json.recordsTotal !== 'number') json.recordsTotal = 0;
          if (typeof json.recordsFiltered !== 'number') json.recordsFiltered = 0;
          json.data = Array.isArray(json.data) ? json.data : [];
          return json.data;
        }
      },
      columns: [
        { data: 'id' },
        { data: 'fake_id' },
        { data: 'name' },
        { data: 'city' },
        { data: 'area' },
        { data: 'postal_code' }, // Postal Code column
        { data: 'description' },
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
            const initials = ((name.match(/\b\w/g) || []).shift() || '') +
                             ((name.match(/\b\w/g) || []).pop() || '');
            const avatar = `<span class="avatar-initial rounded-circle bg-label-${state}">${initials.toUpperCase()}</span>`;
            return `
              <div class="d-flex justify-content-start align-items-center user-name">
                <div class="avatar-wrapper">
                  <div class="avatar avatar-sm me-4">${avatar}</div>
                </div>
                <div class="d-flex flex-column">
                  <a href="${locationView}" class="text-truncate text-heading">
                    <span class="fw-medium">${name}</span>
                  </a>
                </div>
              </div>`;
          }
        },
        { targets: 3, render: data => `<span>${data ?? ''}</span>` },
        { targets: 4, render: data => `<span>${data ?? ''}</span>` },
        {
          // ✅ Postal Code column with color
          targets: 5,
          className: 'text-center fw-bold',
          render: (data) => data
            ? `<span class="text-success">${data}</span>`
            : '<span class="text-danger">Missing</span>'
        },
        { targets: 6, render: data => `<span>${data ?? ''}</span>` },
        {
          targets: -1,
          title: 'Actions',
          searchable: false,
          orderable: false,
          render: (data, type, full) =>
            `<div class="d-flex align-items-center gap-4">
              <button class="btn btn-sm btn-icon edit-record" data-id="${full['id']}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddLocation"><i class="icon-base ti tabler-edit icon-22px"></i></button>
              <button class="btn btn-sm btn-icon delete-record" data-id="${full['id']}"><i class="icon-base ti tabler-trash icon-22px"></i></button>
            </div>`
        }
      ],
      order: [[2, 'desc']],
      layout: {
        topStart: {
          rowClass: 'row m-3 my-0 justify-content-between',
          features: [
            { pageLength: { menu: [7, 10, 20, 50, 70, 100], text: '_MENU_' } }
          ]
        },
        topEnd: {
          features: [
            {
              search: { placeholder: 'Search Location', text: '_INPUT_' }
            },
            {
              buttons: [
                {
                  text: '<i class="icon-base ti tabler-plus icon-sm me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">Add New Location</span>',
                  className: 'add-new btn btn-primary',
                  attr: { 'data-bs-toggle': 'offcanvas', 'data-bs-target': '#offcanvasAddLocation' }
                }
              ]
            }
          ]
        },
        bottomStart: {
          rowClass: 'row mx-3 justify-content-between',
          features: [{ info: { text: 'Showing _START_ to _END_ of _TOTAL_ entries' } }]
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
      initComplete: () => document.querySelectorAll('.dt-buttons .btn').forEach(btn => btn.classList.remove('btn-secondary'))
    });

    // Delete record
    document.addEventListener('click', function (e) {
      if (e.target.closest('.delete-record')) {
        const id = e.target.closest('.delete-record').dataset.id;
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
            fetch(`${baseUrl}location-list/${id}`, {
              method: 'DELETE',
              headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                'Content-Type': 'application/json'
              }
            }).then(r => {
              if (r.ok) {
                dt_location.ajax.reload();
                Swal.fire({ icon: 'success', title: 'Deleted!', text: 'Location deleted!', customClass: { confirmButton: 'btn btn-success' } });
              }
            });
          }
        });
      }
    });

    // Edit record
    document.addEventListener('click', function (e) {
      if (e.target.closest('.edit-record')) {
        const id = e.target.closest('.edit-record').dataset.id;
        document.getElementById('offcanvasAddLocationLabel').innerHTML = 'Edit Location';
        fetch(`${baseUrl}location-list/${id}/edit`)
          .then(r => r.json())
          .then(data => {
            document.getElementById('location_id').value = data.id;
            document.getElementById('add-location-name').value = data.name;
            document.getElementById('add-location-city').value = data.city;
            document.getElementById('add-location-area').value = data.area;
            document.getElementById('add-location-postal_code').value = data.postal_code;
            document.getElementById('add-location-description').value = data.description;
          });
      }
    });

    // Add new
    const addNewBtn = document.querySelector('.add-new');
    if (addNewBtn) {
      addNewBtn.addEventListener('click', function () {
        document.getElementById('location_id').value = '';
        document.getElementById('offcanvasAddLocationLabel').innerHTML = 'Add Location';
      });
    }
  }

  // Form validation for location
  const addNewLocationForm = document.getElementById('addNewLocationForm');
  if (addNewLocationForm) {
    const fv = FormValidation.formValidation(addNewLocationForm, {
      fields: {
        name: { validators: { notEmpty: { message: 'Please enter location name' } } },
        city: { validators: { notEmpty: { message: 'Please enter city' } } },
        area: { validators: { notEmpty: { message: 'Please enter area' } } },
        postal_code: { validators: { notEmpty: { message: 'Please enter postal code' } } }
      },
      plugins: {
        trigger: new FormValidation.plugins.Trigger(),
        bootstrap5: new FormValidation.plugins.Bootstrap5({ eleValidClass: '', rowSelector: () => '.mb-6' }),
        submitButton: new FormValidation.plugins.SubmitButton(),
        autoFocus: new FormValidation.plugins.AutoFocus()
      }
    }).on('core.form.valid', function () {
      const formData = new FormData(addNewLocationForm);
      const obj = {};
      formData.forEach((v, k) => { obj[k] = v; });
      const searchParams = new URLSearchParams();
      for (const [k, v] of Object.entries(obj)) searchParams.append(k, v);

      fetch(`${baseUrl}location-list`, {
        method: 'POST',
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: searchParams.toString()
      })
      .then(async r => {
        const data = await r.json();
        if (!r.ok) throw data;
        return data;
      })
      .then(response => {
        $('.datatables-locations').DataTable().ajax.reload();
        bootstrap.Offcanvas.getInstance(offCanvasForm)?.hide();
        Swal.fire({ icon: 'success', title: '✅ Successfully', text: response.message, timer: 1500, showConfirmButton: false });
      })
      .catch(err => {
        bootstrap.Offcanvas.getInstance(offCanvasForm)?.hide();
        Swal.fire({ icon: 'error', title: 'Duplicate Entry!', text: err.message || 'Your location must be unique.', customClass: { confirmButton: 'btn btn-success' } });
      });
    });

    offCanvasForm.addEventListener('hidden.bs.offcanvas', function () {
      fv.resetForm(true);
    });
  }
});

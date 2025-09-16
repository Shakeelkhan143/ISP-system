'use strict';

document.addEventListener('DOMContentLoaded', function () {
  const dt_service_table = document.querySelector('.datatables-services');
  const offCanvasForm = document.getElementById('offcanvasAddService');

  // CSRF meta should exist in HTML: <meta name="csrf-token" content="{{ csrf_token() }}">
  $.ajaxSetup({
    headers: {
      'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')
    }
  });

  let dt_service;

  if (dt_service_table) {
    dt_service = new DataTable(dt_service_table, {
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
        { data: 'id' },
        { data: 'id' },
        { data: 'name' },
        { data: 'price' },
        { data: 'description' },
        { data: null }
      ],
      columnDefs: [
        { className: 'control', searchable: false, orderable: false, responsivePriority: 2, targets: 0, render: () => '' },
        { searchable: false, orderable: false, targets: 1, render: (data, type, full) => `<span>${full.fake_id}</span>` },
        { targets: 2, responsivePriority: 4, render: (data, type, full) => `<span class="fw-medium">${full.name}</span>` },
        { targets: 3, render: (data, type, full) => `<span>${full.price}</span>` },
        { targets: 4, render: (data, type, full) => `<span>${full.description || ''}</span>` },
        {
          targets: -1, title: 'Actions', searchable: false, orderable: false,
          render: (data, type, full) => `
              <div class="d-flex align-items-center gap-4">
                <button class="btn btn-sm btn-icon edit-record" data-id="${full.id}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddService">
                  <i class="icon-base ti tabler-edit icon-22px"></i>
                </button>
                <button class="btn btn-sm btn-icon delete-record" data-id="${full.id}">
                  <i class="icon-base ti tabler-trash icon-22px"></i>
                </button>
              </div>`
        }
      ],
      order: [[2, 'desc']],
      layout: {
        topStart: {
          rowClass: 'row m-3 my-0 justify-content-between',
          features: [{ pageLength: { menu: [7, 10, 20, 50, 70, 100], text: '_MENU_' } }]
        },
        topEnd: {
          features: [
            { search: { placeholder: 'Search Service', text: '_INPUT_' } },
            {
              buttons: [
                {
                  text: '<i class="icon-base ti tabler-plus icon-sm me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">Add New Service</span>',
                  className: 'add-new btn btn-primary',
                  attr: { 'data-bs-toggle': 'offcanvas', 'data-bs-target': '#offcanvasAddService' }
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
      responsive: true,
      initComplete: function () {
        document.querySelectorAll('.dt-buttons .btn').forEach(btn => btn.classList.remove('btn-secondary'));
      }
    });

    // Delete
    document.addEventListener('click', function (e) {
      if (e.target.closest('.delete-record')) {
        const service_id = e.target.closest('.delete-record').dataset.id;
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
            fetch(`${baseUrl}service-list/${service_id}`, {
              method: 'DELETE',
              headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                'Accept': 'application/json',
                'Content-Type': 'application/json'
              }
            })
              .then(async response => {
                const contentType = response.headers.get('content-type') || '';
                const data = contentType.includes('application/json') ? await response.json() : { raw: await response.text() };
                if (!response.ok) {
                  console.error('Delete failed', response.status, data);
                  throw new Error((data && data.message) ? data.message : 'Delete failed');
                }
                return data;
              })
              .then(() => {
                dt_service && dt_service.draw();
                Swal.fire({ icon: 'success', title: 'Deleted!', text: 'The service has been deleted!', customClass: { confirmButton: 'btn btn-success' } });
              })
              .catch(err => {
                console.error(err);
                Swal.fire({ title: 'Error!', text: 'Could not delete. Check console and server logs.', icon: 'error' });
              });
          }
        });
      }
    });

    // Edit record
    document.addEventListener('click', function (e) {
      if (e.target.closest('.edit-record')) {
        const service_id = e.target.closest('.edit-record').dataset.id;
        const dtrModal = document.querySelector('.dtr-bs-modal.show');
        if (dtrModal) bootstrap.Modal.getInstance(dtrModal).hide();

        document.getElementById('offcanvasAddServiceLabel').innerHTML = 'Edit Service';

        fetch(`${baseUrl}service-list/${service_id}/edit`, { headers: { 'Accept': 'application/json' } })
          .then(resp => resp.json())
          .then(data => {
            // NOTE: make sure form inputs have name attributes matching controller expectations (see checklist)
            document.getElementById('service_id').value = data.id;
            document.getElementById('add-service-name').value = data.name;
            document.getElementById('add-service-price').value = data.price;
            document.getElementById('add-service-description').value = data.description;
          })
          .catch(err => console.error('Edit fetch error:', err));
      }
    });

    document.querySelector('.add-new')?.addEventListener('click', function () {
      // ensure the hidden input name is 'id' (see checklist)
      document.getElementById('service_id').value = '';
      document.getElementById('offcanvasAddServiceLabel').innerHTML = 'Add Service';
    });
  }

  // form validation + submit
  const addNewServiceForm = document.getElementById('addNewServiceForm');
  if (addNewServiceForm) {
    const fv = FormValidation.formValidation(addNewServiceForm, {
      fields: {
        name: { validators: { notEmpty: { message: 'Please enter service name' } } },
        price: { validators: { notEmpty: { message: 'Please enter price' } } }
      },
      plugins: {
        trigger: new FormValidation.plugins.Trigger(),
        bootstrap5: new FormValidation.plugins.Bootstrap5({ eleValidClass: '', rowSelector: '.mb-6' }),
        submitButton: new FormValidation.plugins.SubmitButton(),
        autoFocus: new FormValidation.plugins.AutoFocus()
      }
    }).on('core.form.valid', function () {
      const formData = new FormData(addNewServiceForm);
      const searchParams = new URLSearchParams();
      formData.forEach((value, key) => searchParams.append(key, value));

      fetch(`${baseUrl}service-list`, {
        method: 'POST',
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
          'Accept': 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: searchParams.toString()
      })
        .then(async response => {
          const contentType = response.headers.get('content-type') || '';
          const data = contentType.includes('application/json') ? await response.json() : { raw: await response.text() };

          if (!response.ok) {
            // log full response for debugging
            console.error('Save failed', response.status, data);

            if (response.status === 422) {
              // validation or duplicate or custom message
              const message = data.message ?? (data.errors ? Object.values(data.errors).flat()[0] : 'Validation failed');
              throw new Error('validation:' + message);
            }

            if (response.status === 419) {
              throw new Error('csrf');
            }

            const serverMsg = data.message || data.error || data.raw || 'Unknown server error';
            throw new Error('server:' + serverMsg);
          }

          return data;
        })
        .then(data => {
          const statusText = data.status || data.message || 'Saved';
          dt_service && dt_service.draw();
          const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm);
          offcanvasInstance && offcanvasInstance.hide();
          Swal.fire({ icon: 'success', title: `Successfully ${statusText}!`, text: `Service ${statusText} Successfully.`, customClass: { confirmButton: 'btn btn-success' } });
        })
        .catch(err => {
          const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm);
          offcanvasInstance && offcanvasInstance.hide();
          console.error('Submit error:', err);

          if (err.message && err.message.startsWith('validation:')) {
            Swal.fire({ title: 'Validation Error', text: err.message.replace('validation:', ''), icon: 'error' });
          } else if (err.message === 'csrf') {
            Swal.fire({ title: 'CSRF Error', text: 'CSRF token mismatch. Refresh the page and try again.', icon: 'error' });
          } else if (err.message && err.message.startsWith('server:')) {
            Swal.fire({ title: 'Server Error', text: err.message.replace('server:', ''), icon: 'error' });
          } else {
            Swal.fire({ title: 'Error!', text: 'Something went wrong. Check browser console, Network tab and storage/logs/laravel.log', icon: 'error' });
          }
        });
    });

    offCanvasForm.addEventListener('hidden.bs.offcanvas', function () {
      fv.resetForm(true);
    });
  }
});

/**
 * Page Area management (A to Z like User management)
 */

'use strict';

document.addEventListener('DOMContentLoaded', function (e) {
  let borderColor, bodyBg, headingColor;

  borderColor = config.colors.borderColor;
  bodyBg = config.colors.bodyBg;
  headingColor = config.colors.headingColor;

  // Variable declaration for table
  const dt_area_table = document.querySelector('.datatables-areas'),
    areaView = baseUrl + 'app/area/view', // adjust if you have a view route
    offCanvasForm = document.getElementById('offcanvasAddArea');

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

  // Areas datatable
  if (dt_area_table) {
    const dt_area = new DataTable(dt_area_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'area-list',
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
        { data: 'area_name' },
        { data: 'area_code' },
        { data: 'status' },
        { data: 'action' }
      ],
      columnDefs: [
        {
          className: 'control',
          searchable: false,
          orderable: false,
          responsivePriority: 2,
          targets: 0,
          render: function () { return ''; }
        },
        {
          searchable: false,
          orderable: false,
          targets: 1,
          render: function (data, type, full) { return `<span>${full.fake_id || data}</span>`; }
        },
        {
          targets: 2,
          responsivePriority: 4,
          render: function (data, type, full) {
            const name = full.area_name || '-';
            const initials = (name.match(/\b\w/g) || []).slice(0, 2).join('').toUpperCase();
            const stateNum = Math.floor(Math.random() * 6);
            const states = ['success', 'danger', 'warning', 'info', 'dark', 'primary'];
            const state = states[stateNum];
            const avatar = `<span class="avatar-initial rounded-circle bg-label-${state}">${initials}</span>`;
            return `
              <div class="d-flex justify-content-start align-items-center">
                <div class="avatar-wrapper me-3">
                  <div class="avatar avatar-sm">${avatar}</div>
                </div>
                <div class="d-flex flex-column">
                  <a href="${areaView}/${full.id}" class="text-truncate text-heading"><span class="fw-medium">${name}</span></a>
                </div>
              </div>`;
          }
        },
        { targets: 3, render: data => data || '-' },
        {
          targets: 4,
          className: 'text-center',
          render: data => {
            const status = (data || '').toLowerCase();
            if (status === 'active') return '<span class="badge bg-success">Active</span>';
            if (status === 'inactive') return '<span class="badge bg-secondary">Inactive</span>';
            return `<span class="badge bg-secondary">${data || 'Unknown'}</span>`;
          }
        },
        {
          targets: -1,
          title: 'Actions',
          searchable: false,
          orderable: false,
          render: function (data, type, full) {
            return (
              '<div class="d-flex align-items-center gap-2">' +
              `<button class="btn btn-sm btn-icon edit-record" data-id="${full['id']}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddArea"><i class="icon-base ti tabler-edit icon-18px"></i></button>` +
              `<button class="btn btn-sm btn-icon delete-record" data-id="${full['id']}"><i class="icon-base ti tabler-trash icon-18px"></i></button>` +
              '<button class="btn btn-sm btn-icon dropdown-toggle hide-arrow" data-bs-toggle="dropdown"><i class="icon-base ti tabler-dots-vertical icon-18px"></i></button>' +
              '<div class="dropdown-menu dropdown-menu-end m-0">' +
              `<a href="${areaView}/${full['id']}" class="dropdown-item">View</a>` +
              '<a href="javascript:;" class="dropdown-item">Other</a>' +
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
          features: [{ pageLength: { menu: [7, 10, 20, 50, 70, 100], text: '_MENU_' } }]
        },
        topEnd: {
          features: [
            { search: { placeholder: 'Search Area', text: '_INPUT_' } },
            {
              buttons: [
                {
                  extend: 'collection',
                  className: 'btn btn-label-secondary dropdown-toggle',
                  text: '<i class="icon-base ti tabler-upload me-2 icon-sm"></i>Export',
                  buttons: [
                    { extend: 'print', title: 'Areas', text: 'Print', className: 'dropdown-item', exportOptions: { columns: [1,2,3,4] } },
                    { extend: 'csv', title: 'Areas', text: 'Csv', className: 'dropdown-item', exportOptions: { columns: [1,2,3,4] } },
                    { extend: 'excel', text: 'Excel', className: 'dropdown-item', exportOptions: { columns: [1,2,3,4] } },
                    { extend: 'pdf', title: 'Areas', text: 'Pdf', className: 'dropdown-item', exportOptions: { columns: [1,2,3,4] } },
                    { extend: 'copy', title: 'Areas', text: 'Copy', className: 'dropdown-item', exportOptions: { columns: [1,2,3,4] } }
                  ]
                },
                {
                  text: '<i class="icon-base ti tabler-plus icon-sm me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">Add New Area</span>',
                  className: 'add-new btn btn-primary',
                  attr: { 'data-bs-toggle': 'offcanvas', 'data-bs-target': '#offcanvasAddArea' }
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
          display: DataTable.Responsive.display.modal({ header: row => 'Details of ' + (row.data()['area_name'] || row.data()['id']) }),
          type: 'column',
          renderer: function (api, rowIdx, columns) {
            const data = columns.map(col => col.title !== '' ? `<tr><td>${col.title}:</td><td>${col.data}</td></tr>` : '').join('');
            if (data) {
              const div = document.createElement('div');
              div.classList.add('table-responsive');
              div.innerHTML = `<table class="table"><tbody>${data}</tbody></table>`;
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

    // Delete handler
    document.addEventListener('click', function (e) {
      if (e.target.closest('.delete-record')) {
        const deleteBtn = e.target.closest('.delete-record');
        const area_id = deleteBtn.dataset.id;
        const dtrModal = document.querySelector('.dtr-bs-modal.show');
        if (dtrModal) {
          const bsModal = bootstrap.Modal.getInstance(dtrModal);
          bsModal && bsModal.hide();
        }

        Swal.fire({
          title: 'Are you sure?',
          text: "You won't be able to revert this!",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes, delete it!',
          customClass: { confirmButton: 'btn btn-primary me-3', cancelButton: 'btn btn-label-secondary' },
          buttonsStyling: false
        }).then(function (result) {
          if (result.isConfirmed) {
            fetch(`${baseUrl}area-list/${area_id}`, {
              method: 'DELETE',
              headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                'Content-Type': 'application/json'
              }
            })
              .then(response => {
                if (response.ok) {
                  dt_area && dt_area.draw();
                  Swal.fire({ icon: 'success', title: 'Deleted!', text: 'The area has been deleted!', customClass: { confirmButton: 'btn btn-success' } });
                } else throw new Error('Delete failed');
              })
              .catch(() => Swal.fire({ icon: 'error', title: 'Error', text: 'Delete failed.' }));
          }
        });
      }
    });

    // Edit handler
    document.addEventListener('click', function (e) {
      if (e.target.closest('.edit-record')) {
        const editBtn = e.target.closest('.edit-record');
        const area_id = editBtn.dataset.id;
        const dtrModal = document.querySelector('.dtr-bs-modal.show');
        if (dtrModal) {
          const bsModal = bootstrap.Modal.getInstance(dtrModal);
          bsModal && bsModal.hide();
        }
        const offcanvasLabel = document.getElementById('offcanvasAddAreaLabel');
        if (offcanvasLabel) offcanvasLabel.innerHTML = 'Edit Area';

        fetch(`${baseUrl}area-list/${area_id}/edit`)
          .then(response => response.json())
          .then(data => {
            const setIf = (id, value) => { const el = document.getElementById(id); if (el) el.value = value ?? ''; };
            setIf('area_id', data.id);
            setIf('add-area-name', data.area_name);
            setIf('add-area-code', data.area_code);
            setIf('add-area-status', data.status || 'active');
            setIf('add-area-description', data.description || '');
            if (window.jQuery && jQuery('#add-area-parent').length) {
              jQuery('#add-area-parent').val(data.parent_id || '').trigger('change');
            }
          })
          .catch(err => {
            console.error('Failed to load area data:', err);
            Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to load area data.' });
          });
      }
    });

    // Add new button reset
    const addNewBtn = document.querySelector('.add-new');
    if (addNewBtn) {
      addNewBtn.addEventListener('click', function () {
        const form = document.getElementById('addNewAreaForm');
        if (form) {
          form.reset();
          if (window.jQuery && jQuery('#add-area-parent').length) jQuery('#add-area-parent').val('').trigger('change');
        }
        const idInput = document.getElementById('area_id');
        if (idInput) idInput.value = '';
        const offcanvasLabel = document.getElementById('offcanvasAddAreaLabel');
        if (offcanvasLabel) offcanvasLabel.innerHTML = 'Add Area';
      });
    }

    // Styling tweaks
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
          if (classToRemove) classToRemove.split(' ').forEach(c => element.classList.remove(c));
          if (classToAdd) classToAdd.split(' ').forEach(c => element.classList.add(c));
        });
      });
    }, 100);
  }

  // Form validation & submit
  const addNewAreaForm = document.getElementById('addNewAreaForm');

  if (addNewAreaForm) {
    const fv = FormValidation.formValidation(addNewAreaForm, {
      fields: {
        area_name: { validators: { notEmpty: { message: 'Please enter area name' } } },
        area_code: { validators: { notEmpty: { message: 'Please enter area code' } } }
      },
      plugins: {
        trigger: new FormValidation.plugins.Trigger(),
        bootstrap5: new FormValidation.plugins.Bootstrap5({ eleValidClass: '', rowSelector: field => '.mb-6' }),
        submitButton: new FormValidation.plugins.SubmitButton(),
        autoFocus: new FormValidation.plugins.AutoFocus()
      }
    }).on('core.form.valid', function () {
      // prepare payload
      const formData = new FormData(addNewAreaForm);
      const formDataObj = {};
      formData.forEach((value, key) => { formDataObj[key] = value; });
      // ensure id key existence (backend expects id)
      if (formDataObj.area_id && !formDataObj.id) formDataObj.id = formDataObj.area_id;

      const searchParams = new URLSearchParams();
      for (const [key, value] of Object.entries(formDataObj)) searchParams.append(key, value);

      fetch(`${baseUrl}area-list`, {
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
          // Refresh DataTable
          dt_area_table && new DataTable(dt_area_table).draw();

          // Hide offcanvas
          const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm);
          offcanvasInstance && offcanvasInstance.hide();

          Swal.fire({
            icon: 'success',
            title: `Successfully ${status}!`,
            text: `Area ${status} Successfully.`,
            customClass: { confirmButton: 'btn btn-success' }
          });
        })
        .catch(err => {
          const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm);
          offcanvasInstance && offcanvasInstance.hide();
          Swal.fire({ title: 'Error', text: 'Unable to save area. Check input or network.', icon: 'error' });
          console.error(err);
        });
    });

    // reset form when offcanvas hidden
    offCanvasForm && offCanvasForm.addEventListener('hidden.bs.offcanvas', function () {
      fv.resetForm(true);
    });
  }
});
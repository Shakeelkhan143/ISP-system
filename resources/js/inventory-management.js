/**
 * Page Inventory management (A to Z like User management)
 */

'use strict';

document.addEventListener('DOMContentLoaded', function (e) {
  let borderColor, bodyBg, headingColor;

  borderColor = config.colors.borderColor;
  bodyBg = config.colors.bodyBg;
  headingColor = config.colors.headingColor;

  // Elements / URLs
  const dt_inventory_table = document.querySelector('.datatables-inventory'),
    inventoryView = baseUrl + 'app/inventory/view', // adjust if you have a view route
    offCanvasForm = document.getElementById('offcanvasAddInventory');

  // Select2 initialization (if you add customer dropdown)
  var select2 = $('.select2');
  if (select2.length) {
    var $this = select2;
    $this.wrap('<div class="position-relative"></div>').select2({
      placeholder: 'Select',
      dropdownParent: $this.parent()
    });
  }

  // ajax setup for CSRF
  $.ajaxSetup({
    headers: {
      'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')
    }
  });

  // Datatable initialisation
  let dt_inventory = null;
  if (dt_inventory_table) {
    dt_inventory = new DataTable(dt_inventory_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'inventory-list',
        dataSrc: function (json) {
          if (!json) return [];
          if (typeof json.recordsTotal !== 'number') json.recordsTotal = 0;
          if (typeof json.recordsFiltered !== 'number') json.recordsFiltered = 0;
          json.data = Array.isArray(json.data) ? json.data : [];
          return json.data;
        }
      },
      columns: [
        { data: 'id' },
        { data: 'id' },
        { data: 'inventory_name' },
        { data: 'model' },
        { data: 'serial_no' },
        { data: 'condition' },
        { data: 'asset_category' },
        { data: 'location' },
        { data: 'status' },
        { data: 'customer' },
        { data: 'action' }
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
          searchable: false,
          orderable: false,
          targets: 1,
          render: function (data, type, full) {
            return `<span>${full.fake_id || data}</span>`;
          }
        },
        {
          targets: 2,
          responsivePriority: 4,
          render: function (data, type, full) {
            const name = full.inventory_name || '-';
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
                  <a href="${inventoryView}/${full.id}" class="text-truncate text-heading"><span class="fw-medium">${name}</span></a>
                  <small class="text-muted">${full.asset_category || ''}</small>
                </div>
              </div>`;
          }
        },
        { targets: 3, render: data => data || '-' },
        { targets: 4, render: data => data || '-' },
        {
          targets: 5,
          render: data => data ? `<span class="badge bg-label-primary">${data}</span>` : '<span class="text-muted">-</span>'
        },
        { targets: 6, render: data => data || '-' },
        { targets: 7, render: data => data || '-' },
        {
          targets: 8,
          className: 'text-center',
          render: data => {
            const status = (data || '').toLowerCase();
            if (status === 'available') return '<span class="badge bg-success">Available</span>';
            if (status === 'in-use' || status === 'in use') return '<span class="badge bg-info">In Use</span>';
            if (status === 'damaged') return '<span class="badge bg-danger">Damaged</span>';
            return `<span class="badge bg-secondary">${data || 'Unknown'}</span>`;
          }
        },
        { targets: 9, render: data => data || 'N/A' },
        {
          targets: -1,
          title: 'Actions',
          searchable: false,
          orderable: false,
          render: function (data, type, full) {
            return (
              '<div class="d-flex align-items-center gap-2">' +
              `<button class="btn btn-sm btn-icon edit-record" data-id="${full['id']}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddInventory"><i class="icon-base ti tabler-edit icon-18px"></i></button>` +
              `<button class="btn btn-sm btn-icon delete-record" data-id="${full['id']}"><i class="icon-base ti tabler-trash icon-18px"></i></button>` +
              '<button class="btn btn-sm btn-icon dropdown-toggle hide-arrow" data-bs-toggle="dropdown"><i class="icon-base ti tabler-dots-vertical icon-18px"></i></button>' +
              '<div class="dropdown-menu dropdown-menu-end m-0">' +
              `<a href="${inventoryView}/${full['id']}" class="dropdown-item">View</a>` +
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
                placeholder: 'Search Inventory',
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
                      title: 'Inventory',
                      text: '<i class="icon-base ti tabler-printer me-2" ></i>Print',
                      className: 'dropdown-item',
                      exportOptions: { columns: [1, 2, 3, 4, 5, 6, 7, 8] },
                      customize: function (win) {
                        win.document.body.style.color = headingColor;
                        win.document.body.style.borderColor = borderColor;
                        win.document.body.style.backgroundColor = bodyBg;
                        const table = win.document.body.querySelector('table');
                        table && table.classList.add('compact');
                      }
                    },
                    {
                      extend: 'csv',
                      title: 'Inventory',
                      text: '<i class="icon-base ti tabler-file-text me-2" ></i>Csv',
                      className: 'dropdown-item',
                      exportOptions: { columns: [1, 2, 3, 4, 5, 6, 7, 8] }
                    },
                    {
                      extend: 'excel',
                      text: '<i class="icon-base ti tabler-file-spreadsheet me-2"></i>Excel',
                      className: 'dropdown-item',
                      exportOptions: { columns: [1, 2, 3, 4, 5, 6, 7, 8] }
                    },
                    {
                      extend: 'pdf',
                      title: 'Inventory',
                      text: '<i class="icon-base ti tabler-file-code-2 me-2"></i>Pdf',
                      className: 'dropdown-item',
                      exportOptions: { columns: [1, 2, 3, 4, 5, 6, 7, 8] }
                    },
                    {
                      extend: 'copy',
                      title: 'Inventory',
                      text: '<i class="icon-base ti tabler-copy me-2" ></i>Copy',
                      className: 'dropdown-item',
                      exportOptions: { columns: [1, 2, 3, 4, 5, 6, 7, 8] }
                    }
                  ]
                },
                {
                  text: '<i class="icon-base ti tabler-plus icon-sm me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">Add New Item</span>',
                  className: 'add-new btn btn-primary',
                  attr: {
                    'data-bs-toggle': 'offcanvas',
                    'data-bs-target': '#offcanvasAddInventory'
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
              info: { text: 'Showing _START_ to _END_ of _TOTAL_ entries' }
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
      responsive: {
        details: {
          display: DataTable.Responsive.display.modal({
            header: row => 'Details of ' + (row.data()['inventory_name'] || row.data()['id'])
          }),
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
        const inventory_id = deleteBtn.dataset.id;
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
            fetch(`${baseUrl}inventory-list/${inventory_id}`, {
              method: 'DELETE',
              headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                'Content-Type': 'application/json'
              }
            })
              .then(response => {
                if (response.ok) {
                  dt_inventory && dt_inventory.draw();
                  Swal.fire({ icon: 'success', title: 'Deleted!', text: 'The item has been deleted!', customClass: { confirmButton: 'btn btn-success' } });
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
        const inventory_id = editBtn.dataset.id;
        const dtrModal = document.querySelector('.dtr-bs-modal.show');
        if (dtrModal) {
          const bsModal = bootstrap.Modal.getInstance(dtrModal);
          bsModal && bsModal.hide();
        }
        const offcanvasLabel = document.getElementById('offcanvasAddInventoryLabel');
        if (offcanvasLabel) offcanvasLabel.innerHTML = 'Edit Inventory';

        fetch(`${baseUrl}inventory-list/${inventory_id}/edit`)
          .then(response => response.json())
          .then(data => {
            const setIf = (id, value) => { const el = document.getElementById(id); if (el) el.value = value ?? ''; };
            setIf('inventory_id', data.id);
            setIf('add-inventory-name', data.inventory_name);
            setIf('add-inventory-model', data.model);
            setIf('add-inventory-serial', data.serial_no);
            setIf('add-inventory-condition', data.condition);
            setIf('add-inventory-category', data.asset_category);
            setIf('add-inventory-location', data.location);
            setIf('add-inventory-pin', data.pin_location);
            setIf('add-inventory-status', data.status || 'available');
            const forOffice = document.getElementById('add-inventory-for-office');
            if (forOffice) forOffice.checked = !!data.for_office_use;
            if (window.jQuery && jQuery('#add-inventory-customer').length) {
              jQuery('#add-inventory-customer').val(data.customer_id || '').trigger('change');
            }
          });
      }
    });

    // Add new button reset
    const addNewBtn = document.querySelector('.add-new');
    if (addNewBtn) {
      addNewBtn.addEventListener('click', function () {
        const form = document.getElementById('addNewInventoryForm');
        if (form) {
          form.reset();
          if (window.jQuery && jQuery('#add-inventory-customer').length) jQuery('#add-inventory-customer').val('').trigger('change');
        }
        const idInput = document.getElementById('inventory_id');
        if (idInput) idInput.value = '';
        const offcanvasLabel = document.getElementById('offcanvasAddInventoryLabel');
        if (offcanvasLabel) offcanvasLabel.innerHTML = 'Add Inventory';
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
 const addNewInventoryForm = document.getElementById('addNewInventoryForm');

  if (addNewInventoryForm) {
    addNewInventoryForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const formData = new FormData(addNewInventoryForm);

      fetch(`${baseUrl}inventory-list`, {
        method: 'POST',
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
        },
        body: formData
      })
        .then(async response => {
          if (!response.ok) throw new Error('Network response was not ok');
          const data = await response.json();
          return data;
        })
        .then(result => {
          if (result.errors) {
            // Laravel validation failed
            let messages = Object.values(result.errors).flat().join('\n');
            Swal.fire({
              icon: 'error',
              title: 'Validation Error',
              text: messages
            });
          } else {
            // Success
            dt_inventory && dt_inventory.draw();
            const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm);
            offcanvasInstance && offcanvasInstance.hide();
            Swal.fire({
              icon: 'success',
              title: 'Success!',
              text: `Inventory has been ${result.status || 'saved'} successfully.`,
              customClass: { confirmButton: 'btn btn-success' }
            });
            addNewInventoryForm.reset();
          }
        })
        .catch(() => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to save data. Please check your network connection.'
          });
        });
    });
  }
});

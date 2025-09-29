/**
 * Page Usage Logs management
 */
'use strict';

document.addEventListener('DOMContentLoaded', function (e) {
  let borderColor = config.colors.borderColor;
  let bodyBg = config.colors.bodyBg;
  let headingColor = config.colors.headingColor;

  // Variable declaration for table
  const dt_usage_table = document.querySelector('.datatables-usagelogs'),
        offCanvasForm = document.getElementById('offcanvasAddUsageLog');

  // ajax setup
  $.ajaxSetup({
    headers: { 'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content') }
  });

  // UsageLogs datatable
  if (dt_usage_table) {
    const dt_usage = new DataTable(dt_usage_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'usagelogs-list',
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
        { data: 'log_date' },
        { data: 'data_used_gb' },
        { data: null }
      ],
      columnDefs: [
        { className: 'control', searchable: false, orderable: false, responsivePriority: 2, targets: 0, render: () => '' },
        { searchable: false, orderable: false, targets: 1, render: (data, type, full, meta) => `<span>${full.fake_id ?? meta.row + 1}</span>` },
        {
          targets: 2,
          responsivePriority: 4,
          render: (data, type, full) => {
            const name = full.customer_name ?? '';
            const states = ['success', 'danger', 'warning', 'info', 'dark', 'primary', 'secondary'];
            const state = states[Math.floor(Math.random() * states.length)];
            const initials = (name.match(/\b\w/g) || []).shift() + (name.match(/\b\w/g) || []).pop();
            const avatar = `<span class="avatar-initial rounded-circle bg-label-${state}">${(initials ?? '').toUpperCase()}</span>`;
            return `
              <div class="d-flex justify-content-start align-items-center user-name">
                <div class="avatar-wrapper"><div class="avatar avatar-sm me-4">${avatar}</div></div>
                <div class="d-flex flex-column"><span class="fw-medium">${name}</span></div>
              </div>`;
          }
        },
        { targets: 3, render: (data, type, full) => `<span>${full.log_date ?? ''}</span>` },
        { targets: 4, render: (data, type, full) => `<span>${full.data_used_gb ?? ''} GB</span>` },
        {
          targets: -1,
          title: 'Actions',
          searchable: false,
          orderable: false,
          render: (data, type, full) => `
            <div class="d-flex align-items-center gap-4">
              <button class="btn btn-sm btn-icon edit-record" data-id="${full.id}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddUsageLog">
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
        topStart: { rowClass: 'row m-3 my-0 justify-content-between', features: [{ pageLength: { menu: [7, 10, 20, 50, 70, 100], text: '_MENU_' } }] },
        topEnd: {
          features: [
            { search: { placeholder: 'Search Usage Logs', text: '_INPUT_' } },
            {
              buttons: [
                {
                  extend: 'collection',
                  className: 'btn btn-label-secondary dropdown-toggle',
                  text: '<i class="icon-base ti tabler-upload me-2 icon-sm"></i>Export',
                  buttons: [
                    { extend: 'print', title: 'Usage Logs', className: 'dropdown-item', exportOptions: { columns: [1, 2, 3, 4, 5] } },
                    { extend: 'csv', title: 'Usage Logs', className: 'dropdown-item', exportOptions: { columns: [1, 2, 3, 4, 5] } },
                    { extend: 'excel', title: 'Usage Logs', className: 'dropdown-item', exportOptions: { columns: [1, 2, 3, 4, 5] } },
                    { extend: 'pdf', title: 'Usage Logs', className: 'dropdown-item', exportOptions: { columns: [1, 2, 3, 4, 5] } },
                    { extend: 'copy', title: 'Usage Logs', className: 'dropdown-item', exportOptions: { columns: [1, 2, 3, 4, 5] } }
                  ]
                },
                {
                  text: '<i class="icon-base ti tabler-plus icon-sm me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">Add New Log</span>',
                  className: 'add-new btn btn-primary',
                  attr: { 'data-bs-toggle': 'offcanvas', 'data-bs-target': '#offcanvasAddUsageLog' }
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
        paginate: { first: '<i class="icon-base ti tabler-chevrons-left scaleX-n1-rtl icon-18px"></i>', last: '<i class="icon-base ti tabler-chevrons-right scaleX-n1-rtl icon-18px"></i>', next: '<i class="icon-base ti tabler-chevron-right scaleX-n1-rtl icon-18px"></i>', previous: '<i class="icon-base ti tabler-chevron-left scaleX-n1-rtl icon-18px"></i>' }
      },
      responsive: {
        details: {
          display: DataTable.Responsive.display.modal({ header: row => 'Details of ' + row.data()['customer_name'] }),
          type: 'column',
          renderer: (api, rowIdx, columns) => {
            const data = columns.map(col => col.title !== '' ? `<tr data-dt-row="${col.rowIndex}" data-dt-column="${col.columnIndex}"><td>${col.title}:</td><td>${col.data}</td></tr>` : '').join('');
            if (data) { const div = document.createElement('div'); div.classList.add('table-responsive'); const table = document.createElement('table'); table.classList.add('table'); const tbody = document.createElement('tbody'); tbody.innerHTML = data; table.appendChild(tbody); div.appendChild(table); return div; }
            return false;
          }
        }
      },
      initComplete: () => { document.querySelectorAll('.dt-buttons .btn').forEach(btn => btn.classList.remove('btn-secondary')); }
    });

    // Delete record
    document.addEventListener('click', function (e) {
      const btn = e.target.closest('.delete-record');
      if (!btn) return;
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
          fetch(`${baseUrl}usagelogs-list/${id}`, { method: 'DELETE', headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content') } })
            .then(() => { dt_usage.ajax.reload(); Swal.fire({ icon: 'success', title: 'Deleted!', text: 'The log has been deleted!', customClass: { confirmButton: 'btn btn-success' } }); });
        }
      });
    });

    // Edit record
    document.addEventListener('click', function (e) {
      const btn = e.target.closest('.edit-record');
      if (!btn) return;
      const id = btn.dataset.id;
      document.getElementById('offcanvasAddUsageLogLabel').innerHTML = 'Edit Usage Log';
      fetch(`${baseUrl}usagelogs-list/${id}/edit`)
        .then(r => r.json())
        .then(data => {
          document.getElementById('usage_log_id').value = data.id;
          document.getElementById('customer_id').value = data.customer_id;
          document.getElementById('log_date').value = data.log_date;
          document.getElementById('data_used_gb').value = data.data_used_gb;
        });
    });

    // Add New button
    const addNewBtn = document.querySelector('.add-new');
    if (addNewBtn) {
      addNewBtn.addEventListener('click', function () {
        document.getElementById('usage_log_id').value = '';
        document.getElementById('customer_id').value = '';
        document.getElementById('log_date').value = '';
        document.getElementById('data_used_gb').value = '';
        document.getElementById('offcanvasAddUsageLogLabel').innerHTML = 'Add Usage Log';
      });
    }

    // Form validation and submit
    const addNewUsageForm = document.getElementById('addNewUsageLogForm');
    if (addNewUsageForm) {
      const fv = FormValidation.formValidation(addNewUsageForm, {
        fields: {
          customer_id: { validators: { notEmpty: { message: 'Please select customer' } } },
          log_date: { validators: { notEmpty: { message: 'Please enter log date' } } },
          data_used_gb: { validators: { notEmpty: { message: 'Please enter data used (GB)' } } }
        },
        plugins: {
          trigger: new FormValidation.plugins.Trigger(),
          bootstrap5: new FormValidation.plugins.Bootstrap5({ eleValidClass: '', rowSelector: '.mb-6' }),
          submitButton: new FormValidation.plugins.SubmitButton(),
          autoFocus: new FormValidation.plugins.AutoFocus()
        }
      }).on('core.form.valid', function () {
        const formData = new FormData(addNewUsageForm);
        const searchParams = new URLSearchParams();
        formData.forEach((value, key) => searchParams.append(key, value));

        const logID = document.getElementById('usage_log_id').value;
        const url = logID ? `${baseUrl}usagelogs-list/${logID}` : `${baseUrl}usagelogs-list`;
        const method = logID ? 'PUT' : 'POST';

        fetch(url, {
          method: method,
          headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'), 'Content-Type': 'application/x-www-form-urlencoded' },
          body: searchParams.toString()
        })
        .then(r => r.json())
        .then(data => {
          dt_usage.ajax.reload();
          const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm);
          offcanvasInstance && offcanvasInstance.hide();
          Swal.fire({ icon: 'success', title: `Successfully ${data.status}!`, text: `Usage Log ${data.status} Successfully.`, customClass: { confirmButton: 'btn btn-success' } });
        })
        .catch(() => {
          const offcanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm);
          offcanvasInstance && offcanvasInstance.hide();
          Swal.fire({ title: 'Duplicate Entry!', text: 'Log already exists.', icon: 'error', customClass: { confirmButton: 'btn btn-success' } });
        });
      });

      offCanvasForm.addEventListener('hidden.bs.offcanvas', function () { fv.resetForm(true); });
    }
  }
});

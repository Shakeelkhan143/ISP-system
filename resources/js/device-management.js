/**
 * Page Device Management
 */
'use strict';

document.addEventListener('DOMContentLoaded', function () {
  let borderColor = config.colors.borderColor,
      bodyBg = config.colors.bodyBg,
      headingColor = config.colors.headingColor;

  const dt_device_table = document.querySelector('.datatables-devices'),
        offCanvasForm   = document.getElementById('offcanvasAddDevice');

  $.ajaxSetup({
    headers: { 'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content') }
  });

  if (dt_device_table) {
    const dt_device = new DataTable(dt_device_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'device-list',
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
        { data: 'customer_name' },
        { data: 'mac_address' },
        { data: 'ip_address' },
        { data: 'device_type' },
        { data: 'status' },
        { data: null }
      ],
      columnDefs: [
        {
          className: 'control',
          searchable: false,
          orderable: false,
          responsivePriority: 1,
          targets: 0,
          render: () => ''
        },
        {
          searchable: false,
          orderable: false,
          targets: 1,
          render: (data, type, full, meta) => `<span>${meta.row + 1}</span>`
        },
        { targets: 2, render: (data, type, full) => `<span>${full.customer_name ?? '-'}</span>` },
        { targets: 3, render: (data, type, full) => `<span>${full.mac_address}</span>` },
        { targets: 4, render: (data, type, full) => `<span>${full.ip_address ?? '-'}</span>` },
        { targets: 5, render: (data, type, full) => `<span>${full.device_type}</span>` },
        {
          targets: 6,
          className: 'text-center',
          render: (data, type, full) => {
            const st = full.status;
            const badge = st === 'active' ? 'success' : st === 'inactive' ? 'secondary' : 'warning';
            return `<span class="badge bg-label-${badge}">${st}</span>`;
          }
        },
        {
          targets: -1,
          title: 'Actions',
          searchable: false,
          orderable: false,
          render: (data, type, full) => `
            <div class="d-flex align-items-center gap-4">
              <button class="btn btn-sm btn-icon edit-record" data-id="${full.id}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddDevice">
                <i class="icon-base ti tabler-edit icon-22px"></i>
              </button>
              <button class="btn btn-sm btn-icon delete-record" data-id="${full.id}">
                <i class="icon-base ti tabler-trash icon-22px"></i>
              </button>
            </div>`
        }
      ],
      order: [[1, 'asc']],
      layout: {
        topStart: {
          rowClass: 'row m-3 my-0 justify-content-between',
          features: [
            {
              pageLength: { menu: [7, 10, 20, 50, 70, 100], text: '_MENU_' }
            }
          ]
        },
        topEnd: {
          features: [
            { search: { placeholder: 'Search Device', text: '_INPUT_' } },
            {
              buttons: [
                {
                  extend: 'collection',
                  className: 'btn btn-label-secondary dropdown-toggle',
                  text: '<i class="icon-base ti tabler-upload me-2 icon-sm"></i>Export',
                  buttons: [
                    { extend: 'print',  title: 'Devices', className: 'dropdown-item', exportOptions: { columns: [1,2,3,4,5,6] } },
                    { extend: 'csv',    title: 'Devices', className: 'dropdown-item', exportOptions: { columns: [1,2,3,4,5,6] } },
                    { extend: 'excel',  title: 'Devices', className: 'dropdown-item', exportOptions: { columns: [1,2,3,4,5,6] } },
                    { extend: 'pdf',    title: 'Devices', className: 'dropdown-item', exportOptions: { columns: [1,2,3,4,5,6] } },
                    { extend: 'copy',   title: 'Devices', className: 'dropdown-item', exportOptions: { columns: [1,2,3,4,5,6] } }
                  ]
                },
                {
                  text: '<i class="icon-base ti tabler-plus icon-sm me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">Add New Device</span>',
                  className: 'add-new-device btn btn-primary',
                  attr: { 'data-bs-toggle': 'offcanvas', 'data-bs-target': '#offcanvasAddDevice' }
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
      responsive: true,
      initComplete: () => {
        document.querySelectorAll('.dt-buttons .btn').forEach(btn => btn.classList.remove('btn-secondary'));
      }
    });

    // Delete record
    document.addEventListener('click', e => {
      const btn = e.target.closest('.delete-record');
      if (!btn) return;
      const id = btn.dataset.id;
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
          fetch(`${baseUrl}device-list/${id}`, {
            method: 'DELETE',
            headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content') }
          })
          .then(r => { if(!r.ok) throw new Error(); dt_device.draw(); Swal.fire({ icon:'success', title:'Deleted!', text:'Device deleted!', customClass:{confirmButton:'btn btn-success'} }); })
          .catch(console.error);
        }
      });
    });

    // Edit record
    document.addEventListener('click', e => {
      const btn = e.target.closest('.edit-record');
      if (!btn) return;
      const id = btn.dataset.id;
      document.getElementById('offcanvasAddDeviceLabel').textContent = 'Edit Device';
      fetch(`${baseUrl}device-list/${id}/edit`)
        .then(r => r.json())
        .then(data => {
          document.getElementById('device_id').value = data.id;
          document.getElementById('device_mac').value = data.mac_address;
          document.getElementById('device_ip').value = data.ip_address;
          document.getElementById('device_type').value = data.device_type;
          document.getElementById('device_status').value = data.status;
          document.getElementById('device_customer').value = data.customer_id;
        });
    });

    // Reset for adding new
    document.querySelector('.add-new-device')?.addEventListener('click', () => {
      document.getElementById('device_id').value = '';
      document.getElementById('offcanvasAddDeviceLabel').textContent = 'Add Device';
    });

    // Form validation & submit
    const addNewDeviceForm = document.getElementById('addNewDeviceForm');
    if (addNewDeviceForm) {
      const fv = FormValidation.formValidation(addNewDeviceForm, {
        fields: {
          mac_address: { validators: { notEmpty: { message: 'Enter MAC Address' } } },
          device_type: { validators: { notEmpty: { message: 'Enter Device Type' } } }
        },
        plugins: {
          trigger: new FormValidation.plugins.Trigger(),
          bootstrap5: new FormValidation.plugins.Bootstrap5({ eleValidClass: '', rowSelector: '.mb-6' }),
          submitButton: new FormValidation.plugins.SubmitButton(),
          autoFocus: new FormValidation.plugins.AutoFocus()
        }
      }).on('core.form.valid', function () {
        const formData = new URLSearchParams(new FormData(addNewDeviceForm));
        fetch(`${baseUrl}device-list`, {
          method: 'POST',
          headers: {
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: formData.toString()
        })
        .then(r => {
          if(r.status === 422) return r.json().then(err => Promise.reject(err));
          if(!r.ok) throw new Error();
          return r.json ? r.json() : r.text();
        })
        .then(status => {
          dt_device.draw();
          bootstrap.Offcanvas.getInstance(offCanvasForm)?.hide();
          Swal.fire({ icon: 'success', title: `Successfully ${status.status || status}!`, text: `Device ${status.status || status} Successfully.`, customClass:{ confirmButton:'btn btn-success' } });
        })
        .catch(err => {
          bootstrap.Offcanvas.getInstance(offCanvasForm)?.hide();
          let msg = 'Something went wrong';
          if(err?.errors) msg = Object.values(err.errors).flat().join('\n');
          Swal.fire({ title:'Validation Error', text: msg, icon:'error', customClass:{ confirmButton:'btn btn-success' } });
        });
      });

      offCanvasForm.addEventListener('hidden.bs.offcanvas', () => fv.resetForm(true));
    }
  }
});

/**
 * Page Technician management - Complete JS (Updated with Duplicate Check)
 */

'use strict';

document.addEventListener('DOMContentLoaded', function () {
  let borderColor = config.colors.borderColor;
  let bodyBg = config.colors.bodyBg;
  let headingColor = config.colors.headingColor;

  const dt_technician_table = document.querySelector('.datatables-technicians'),
    technicianView = baseUrl + 'app/technician/view/account',
    offCanvasForm = document.getElementById('offcanvasAddTechnician'),
    addTechnicianForm = document.getElementById('addNewTechnicianForm');

  // Create top alert element for duplicate warning
  const duplicateAlert = document.createElement('div');
  duplicateAlert.classList.add('alert','alert-danger','d-none','mt-2');
  duplicateAlert.id = 'duplicateAlert';
  offCanvasForm.querySelector('.offcanvas-body').prepend(duplicateAlert);

  // Initialize Select2
  const select2 = $('.select2');
  if (select2.length) {
    select2.wrap('<div class="position-relative"></div>').select2({
      placeholder: 'Select Option',
      dropdownParent: select2.parent()
    });
  }

  // AJAX CSRF setup
  $.ajaxSetup({
    headers: {
      'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')
    }
  });

  // Initialize DataTable
  if (dt_technician_table) {
    const dt_technician = new DataTable(dt_technician_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'technician-list',
        dataSrc: function (json) {
          json.recordsTotal = typeof json.recordsTotal === 'number' ? json.recordsTotal : 0;
          json.recordsFiltered = typeof json.recordsFiltered === 'number' ? json.recordsFiltered : 0;
          json.data = Array.isArray(json.data) ? json.data : [];
          return json.data;
        }
      },
      columns: [
        { data: 'id' }, // control
        { data: 'id' }, // fake_id
        { data: 'first_name' }, // Name
        { data: 'email' },
        { data: 'status' },
        { data: 'action' }
      ],
      columnDefs: [
        { targets: 0, className: 'control', orderable: false, searchable: false, responsivePriority: 2, render: () => '' },
        { targets: 1, orderable: false, searchable: false, render: (data, type, full) => `<span>${full.fake_id}</span>` },
        {
          targets: 2,
          responsivePriority: 4,
          render: (data, type, full) => {
            const fullName = full.first_name + ' ' + full.last_name;
            const states = ['success','danger','warning','info','dark','primary','secondary'];
            const state = states[Math.floor(Math.random()*states.length)];
            const initials = (full.first_name?.charAt(0)||'') + (full.last_name?.charAt(0)||'');
            const avatar = `<span class="avatar-initial rounded-circle bg-label-${state}">${initials.toUpperCase()}</span>`;
            return `
              <div class="d-flex justify-content-start align-items-center user-name">
                <div class="avatar-wrapper">
                  <div class="avatar avatar-sm me-4">${avatar}</div>
                </div>
                <div class="d-flex flex-column">
                  <a href="${technicianView}" class="text-truncate text-heading">
                    <span class="fw-medium">${fullName}</span>
                  </a>
                </div>
              </div>
            `;
          }
        },
        { targets: 3, render: (data, type, full) => `<span class="user-email">${full.email}</span>` },
        { targets: 4, className: 'text-center', render: (data, type, full) => full.status === 'active'
            ? '<i class="icon-base ti fs-4 tabler-shield-check text-success"></i>'
            : '<i class="icon-base ti fs-4 tabler-shield-x text-danger"></i>'
        },
        {
          targets: -1,
          title: 'Actions',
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
              <button class="btn btn-sm btn-icon dropdown-toggle hide-arrow" data-bs-toggle="dropdown">
                <i class="icon-base ti tabler-dots-vertical icon-22px"></i>
              </button>
              <div class="dropdown-menu dropdown-menu-end m-0">
                <a href="${technicianView}" class="dropdown-item">View</a>
                <a href="javascript:;" class="dropdown-item">Suspend</a>
              </div>
            </div>
          `
        }
      ],
      order: [[2,'desc']],
      layout: {
        topStart: {
          rowClass: 'row m-3 my-0 justify-content-between',
          features: [{ pageLength: { menu: [7,10,20,50,70,100], text: '_MENU_' } }]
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
                  buttons: ['print','csv','excel','pdf','copy']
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
      displayLength: 7
    });

    // Delete technician
    document.addEventListener('click', e => {
      if (!e.target.closest('.delete-record')) return;
      const tech_id = e.target.closest('.delete-record').dataset.id;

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
          fetch(`${baseUrl}technician/delete/${tech_id}`, { method:'DELETE', headers:{ 'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content'), 'Content-Type':'application/json' }})
            .then(res => res.ok ? dt_technician.draw() : Promise.reject('Delete failed'))
            .then(() => Swal.fire({ icon:'success', title:'Deleted!', text:'The technician has been deleted!', customClass:{ confirmButton:'btn btn-success' } }))
            .catch(err => console.log(err));
        } else if (result.dismiss === Swal.DismissReason.cancel) {
          Swal.fire({ title:'Cancelled', text:'The Technician is not deleted!', icon:'error', customClass:{ confirmButton:'btn btn-success' } });
        }
      });
    });

    // Edit technician
    document.addEventListener('click', e => {
      if (!e.target.closest('.edit-record')) return;
      const tech_id = e.target.closest('.edit-record').dataset.id;
      document.getElementById('offcanvasAddTechnicianLabel').innerText = 'Edit Technician';

      fetch(`${baseUrl}technician/edit/${tech_id}`)
        .then(res => res.json())
        .then(data => {
          document.getElementById('tech_id').value = data.id;
          document.getElementById('first_name').value = data.first_name;
          document.getElementById('last_name').value = data.last_name;
          document.getElementById('email').value = data.email;
          document.getElementById('phone').value = data.phone;
          document.getElementById('specialization').value = data.specialization;
          document.getElementById('status').value = data.status;
        });
    });

    // Reset form on Add New Technician
    document.querySelector('.add-new').addEventListener('click', () => {
      addTechnicianForm.reset();
      document.getElementById('tech_id').value = '';
      document.getElementById('offcanvasAddTechnicianLabel').innerText = 'Add Technician';
      duplicateAlert.classList.add('d-none');
    });

    // Store technician with duplicate check
    if (addTechnicianForm) {
      addTechnicianForm.addEventListener('submit', function (e) {
        e.preventDefault();
        duplicateAlert.classList.add('d-none');

        const email = document.getElementById('email').value.trim();

        // Duplicate check via AJAX
        fetch(`${baseUrl}technician/check-duplicate`, {
          method:'POST',
          headers:{ 
            'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content'),
            'Content-Type':'application/json'
          },
          body: JSON.stringify({ email: email, id: document.getElementById('tech_id').value })
        })
        .then(res => res.json())
        .then(res => {
          if(res.exists){
            duplicateAlert.innerText = 'Duplicate technician found with this email!';
            duplicateAlert.classList.remove('d-none');
            return;
          }

          // Submit form if no duplicate
          const formData = new FormData(addTechnicianForm);
          const searchParams = new URLSearchParams();
          formData.forEach((value,key) => searchParams.append(key,value));

          fetch(`${baseUrl}technician-list`, {
            method:'POST',
            headers:{ 
              'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content'), 
              'Content-Type':'application/x-www-form-urlencoded' 
            },
            body: searchParams.toString()
          })
          .then(res => res.text())
          .then(status => {
            dt_technician.draw();
            addTechnicianForm.reset();
            document.getElementById('tech_id').value = '';
            document.getElementById('offcanvasAddTechnicianLabel').innerText = 'Add Technician';
            const offCanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm) || new bootstrap.Offcanvas(offCanvasForm);
            offCanvasInstance.hide();
            Swal.fire({ icon:'success', title:`Successfully ${status}!`, text:`Technician ${status} successfully.`, customClass:{ confirmButton:'btn btn-success' } });
          })
          .catch(err => {
            const offCanvasInstance = bootstrap.Offcanvas.getInstance(offCanvasForm) || new bootstrap.Offcanvas(offCanvasForm);
            offCanvasInstance.hide();
            Swal.fire({ title:'Error!', text:'Something went wrong.', icon:'error', customClass:{ confirmButton:'btn btn-success' } });
          });

        })
        .catch(err => console.log(err));
      });
    }
  }
});

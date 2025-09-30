/**
 * Page Support Ticket management
 */

'use strict';

document.addEventListener('DOMContentLoaded', function () {
  let borderColor = config.colors.borderColor,
      bodyBg = config.colors.bodyBg,
      headingColor = config.colors.headingColor;

  // Variable declaration for table
  const dt_ticket_table = document.querySelector('.datatables-tickets'),
        ticketView = baseUrl + 'app/supporttickets/view',
        offCanvasForm = document.getElementById('offcanvasAddTicket');

  // Select2 initialization
  const select2 = $('.select2');
  if (select2.length) {
    select2.wrap('<div class="position-relative"></div>').select2({
      placeholder: 'Select Option',
      dropdownParent: select2.parent()
    });
  }

  // Ajax setup
  $.ajaxSetup({
    headers: { 'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content') }
  });

  // Tickets datatable
  if (dt_ticket_table) {
    const dt_ticket = new DataTable(dt_ticket_table, {
      processing: true,
      serverSide: true,
      ajax: {
        url: baseUrl + 'supportticket-list',
        dataSrc: function (json) {
          if (typeof json.recordsTotal !== 'number') json.recordsTotal = 0;
          if (typeof json.recordsFiltered !== 'number') json.recordsFiltered = 0;
          json.data = Array.isArray(json.data) ? json.data : [];
          return json.data;
        }
      },
      columns: [
        { data: 'id' },
        { data: 'fake_id' },
        { data: 'customer' },
        { data: 'technician' },
        { data: 'status' },
        { data: 'action' } // Removed created_at to avoid double column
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
          render: function (data) { return `<span>${data}</span>`; }
        },
        {
          targets: 2,
          render: function (data) {
            const name = data || 'Unknown';
            const initialsArray = name.match(/\b\w/g) || [];
            const initials = (initialsArray.shift() || '') + (initialsArray.pop() || '');
            const initialsUpper = initials.toUpperCase();
            const states = ['success', 'danger', 'warning', 'info', 'dark', 'primary', 'secondary'];
            const state = states[Math.floor(Math.random() * states.length)];
            return `<div class="d-flex align-items-center">
                      <div class="avatar avatar-xs me-3">
                        <span class="avatar-initial rounded-circle bg-label-${state}">${initialsUpper}</span>
                      </div>
                      <div class="d-flex flex-column">
                        <span class="fw-medium">${name}</span>
                      </div>
                    </div>`;
          }
        },
        {
          targets: 3,
          render: function (data) { return data || 'N/A'; }
        },
        {
          targets: 4,
          className: 'text-center',
          render: function (data) {
            const st = (data || '').toLowerCase();
            switch (st) {
              case 'pending': return '<span class="badge bg-warning text-dark">Pending</span>';
              case 'in progress': return '<span class="badge bg-info text-dark">In Progress</span>';
              case 'resolved': return '<span class="badge bg-success">Resolved</span>';
              case 'closed': return '<span class="badge bg-dark">Closed</span>';
              default: return '<span class="badge bg-secondary">N/A</span>';
            }
          }
        },
        {
          targets: -1,
          title: 'Actions',
          searchable: false,
          orderable: false,
          render: function (data, type, full) {
            return `<div class="d-flex align-items-center gap-4">
                      <button class="btn btn-sm btn-icon edit-record" data-id="${full.id}" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAddTicket">
                        <i class="icon-base ti tabler-edit icon-22px"></i>
                      </button>
                      <button class="btn btn-sm btn-icon delete-record" data-id="${full.id}">
                        <i class="icon-base ti tabler-trash icon-22px"></i>
                      </button>
                      <button class="btn btn-sm btn-icon dropdown-toggle hide-arrow" data-bs-toggle="dropdown">
                        <i class="icon-base ti tabler-dots-vertical icon-22px"></i>
                      </button>
                      <div class="dropdown-menu dropdown-menu-end m-0">
                        <a href="${ticketView}/${full.id}" class="dropdown-item">View</a>
                        <a href="javascript:;" class="dropdown-item change-status" data-id="${full.id}" data-status="in progress">Mark In Progress</a>
                        <a href="javascript:;" class="dropdown-item change-status" data-id="${full.id}" data-status="resolved">Mark Resolved</a>
                      </div>
                    </div>`;
          }
        }
      ],
      order: [[1, 'desc']],
      layout: {
        topStart: {
          rowClass: 'row m-3 my-0 justify-content-between',
          features: [
            { pageLength: { menu: [7, 10, 20, 50, 70, 100], text: '_MENU_' } }
          ]
        },
        topEnd: {
          features: [
            { search: { placeholder: 'Search Ticket', text: '_INPUT_' } },
            {
              buttons: [
                {
                  extend: 'collection',
                  className: 'btn btn-label-secondary dropdown-toggle',
                  text: '<i class="icon-base ti tabler-upload me-2 icon-sm"></i>Export',
                  buttons: ['print', 'csv', 'excel', 'pdf', 'copy']
                },
                {
                  text: '<i class="icon-base ti tabler-plus icon-sm me-0 me-sm-2"></i><span class="d-none d-sm-inline-block">Add Ticket</span>',
                  className: 'add-new btn btn-primary',
                  attr: { 'data-bs-toggle': 'offcanvas', 'data-bs-target': '#offcanvasAddTicket' }
                }
              ]
            }
          ]
        },
        bottomStart: { rowClass: 'row mx-3 justify-content-between', features: [{ info: { text: 'Showing _START_ to _END_ of _TOTAL_ tickets' } }] },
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
      }
    });

    // Delete Record
    document.addEventListener('click', function (e) {
      if (e.target.closest('.delete-record')) {
        const ticket_id = e.target.closest('.delete-record').dataset.id;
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
            fetch(`${baseUrl}supportticket-list/${ticket_id}`, { method: 'DELETE', headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content') } })
              .then(res => { if (res.ok) dt_ticket.draw(); })
              .then(() => Swal.fire({ icon: 'success', title: 'Deleted!', text: 'Ticket has been deleted!', customClass: { confirmButton: 'btn btn-success' } }));
          }
        });
      }
    });

    // Edit Record
    document.addEventListener('click', function (e) {
      if (e.target.closest('.edit-record')) {
        const ticket_id = e.target.closest('.edit-record').dataset.id;
        document.getElementById('offcanvasAddTicketLabel').innerHTML = 'Edit Ticket';
        fetch(`${baseUrl}supportticket-list/${ticket_id}/edit`)
          .then(res => res.json())
          .then(data => {
            document.getElementById('ticket_id').value = data.id;
            document.getElementById('ticket_subject').value = data.subject || '';
            document.getElementById('ticket_description').value = data.description || '';
            document.getElementById('customer_id').value = data.customer_id || '';       // Fixed ID
            document.getElementById('technician_id').value = data.technician_id || ''; // Fixed ID
            document.getElementById('ticket_status').value = data.status || 'pending';
            $('.select2').trigger('change');
          });
      }
    });

    // Add New button
    document.querySelectorAll('.add-new').forEach(btn => btn.addEventListener('click', function () {
      document.getElementById('ticket_id').value = '';
      document.getElementById('offcanvasAddTicketLabel').innerHTML = 'Add Ticket';
    }));

    // Form validation & submission
    const addNewTicketForm = document.getElementById('addNewTicketForm');
    if (addNewTicketForm) {
      const fv = FormValidation.formValidation(addNewTicketForm, {
        fields: {
          ticket_subject: { validators: { notEmpty: { message: 'Please enter ticket subject' } } },
          customer_id: { validators: { notEmpty: { message: 'Please select customer' } } },
          ticket_status: { validators: { notEmpty: { message: 'Please select status' } } }
        },
        plugins: { 
          trigger: new FormValidation.plugins.Trigger(),
          bootstrap5: new FormValidation.plugins.Bootstrap5({ eleValidClass: '', rowSelector: '.mb-6' }),
          submitButton: new FormValidation.plugins.SubmitButton(),
          autoFocus: new FormValidation.plugins.AutoFocus()
        }
      }).on('core.form.valid', function () {
        const formData = new FormData(addNewTicketForm);
        const searchParams = new URLSearchParams();
        formData.forEach((v, k) => searchParams.append(k, v));
        fetch(`${baseUrl}supportticket-list`, { method: 'POST', headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'), 'Content-Type': 'application/x-www-form-urlencoded' }, body: searchParams.toString() })
          .then(res => res.text())
          .then(status => {
            dt_ticket.draw();
            bootstrap.Offcanvas.getInstance(offCanvasForm).hide();
            Swal.fire({ icon: 'success', title: `Successfully ${status}!`, text: `Ticket ${status} successfully.`, customClass: { confirmButton: 'btn btn-success' } });
          })
          .catch(() => {
            bootstrap.Offcanvas.getInstance(offCanvasForm).hide();
            Swal.fire({ title: 'Error!', text: 'Duplicate or invalid entry!', icon: 'error', customClass: { confirmButton: 'btn btn-success' } });
          });
      });

      offCanvasForm.addEventListener('hidden.bs.offcanvas', function () { fv.resetForm(true); });
    }
  }
});

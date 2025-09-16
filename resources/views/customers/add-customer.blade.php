<div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasAddCustomer" aria-labelledby="offcanvasAddCustomerLabel">
  <div class="offcanvas-header border-bottom">
    <h5 id="offcanvasAddCustomerLabel" class="offcanvas-title">Add Customer</h5>
    <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
  </div>
  <div class="offcanvas-body mx-0 flex-grow-0 p-6 h-100">
    <form class="add-new-customer pt-0" id="addNewCustomerForm">
      <input type="hidden" name="id" id="customer_id">
      <!-- Full Name -->
      <div class="mb-6 form-control-validation">
        <label class="form-label" for="customer-name">Full Name</label>
        <input type="text" class="form-control" id="customer-name" placeholder="John Doe" name="name" required>
      </div>

      <!-- Email -->
      <div class="mb-6 form-control-validation">
        <label class="form-label" for="customer-email">Email</label>
        <input type="email" id="customer-email" class="form-control" placeholder="john.doe@example.com" name="email" required>
      </div>

      <!-- CNIC -->
      <div class="mb-6">
        <label class="form-label" for="customer-cnic">CNIC</label>
        <input type="text" id="customer-cnic" class="form-control" placeholder="12345-6789012-3" name="cnic" required>
      </div>

      <!-- Phone -->
      <div class="mb-6">
        <label class="form-label" for="customer-phone">Phone</label>
        <input type="text" id="customer-phone" class="form-control phone-mask" placeholder="+92 300 1234567" name="phone" required>
      </div>

      <!-- Address -->
      <div class="mb-6">
        <label class="form-label" for="customer-address">Address</label>
        <textarea id="customer-address" class="form-control" placeholder="House #, Street, City" name="address" rows="2" required></textarea>
      </div>

      <!-- Package (foreign key, nullable) -->
      <div class="mb-6">
        <label class="form-label" for="customer-package">Package</label>
        <select id="customer-package" class="form-select" name="package_id">
           <option value="basic">basic</option>
            <option value="gold">gold</option>
        </select>
      </div>

      <!-- Status -->
      <div class="mb-6">
        <label class="form-label" for="customer-status">Status</label>
        <select id="customer-status" class="form-select" name="status">
          <option value="active" selected>Active</option>
          <option value="inactive">Inactive</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      <!-- Submit / Cancel buttons -->
      <button type="submit" class="btn btn-primary me-3 data-submit">Submit</button>
      <button type="reset" class="btn btn-label-danger" data-bs-dismiss="offcanvas">Cancel</button>
    </form>
  </div>
</div>

<div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasAddPackage" aria-labelledby="offcanvasAddPackageLabel">
  <div class="offcanvas-header border-bottom">
    <h5 id="offcanvasAddPackageLabel" class="offcanvas-title">Add Package</h5>
    <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
  </div>
  <div class="offcanvas-body mx-0 flex-grow-0 p-6 h-100">
    <form class="add-new-package pt-0" id="addNewPackageForm">
      <input type="hidden" name="id" id="package_id">

      <!-- Service Name -->
      <div class="mb-6 form-control-validation">
        <label class="form-label" for="package-servicename">Service Name</label>
        <input type="text" class="form-control" id="package-servicename" placeholder="Internet" name="servicename" required>
      </div>

      <!-- Package Name -->
      <div class="mb-6 form-control-validation">
        <label class="form-label" for="package-name">Package Name</label>
        <input type="text" class="form-control" id="package-name" placeholder="Gold Package" name="name" required>
      </div>

      <!-- Location -->
      <div class="mb-6 form-control-validation">
        <label class="form-label" for="package-location">Location</label>
        <input type="text" class="form-control" id="package-location" placeholder="Karachi" name="location" required>
      </div>

      <!-- Speed -->
      <div class="mb-6 form-control-validation">
        <label class="form-label" for="package-speed">Speed</label>
        <input type="text" class="form-control" id="package-speed" placeholder="100 Mbps" name="speed" required>
      </div>

      <!-- Duration -->
      <div class="mb-6 form-control-validation">
        <label class="form-label" for="package-duration">Duration</label>
        <input type="text" class="form-control" id="package-duration" placeholder="3 Months" name="duration" required>
      </div>

      <!-- Price -->
      <div class="mb-6 form-control-validation">
        <label class="form-label" for="package-price">Price</label>
        <input type="number" class="form-control" id="package-price" placeholder="5000" name="price" required>
      </div>

      <!-- Description -->
      <div class="mb-6 form-control-validation">
        <label class="form-label" for="package-description">Description</label>
        <textarea id="package-description" class="form-control" placeholder="Describe the package" name="description" rows="2"></textarea>
      </div>

      <!-- Buttons -->
      <button type="submit" class="btn btn-primary me-3 data-submit">Submit</button>
      <button type="reset" class="btn btn-label-danger" data-bs-dismiss="offcanvas">Cancel</button>
    </form>
  </div>
</div>

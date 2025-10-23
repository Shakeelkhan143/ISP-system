<?php

use App\Http\Controllers\ClientController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\LocationController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\PaymentPlanController;
use App\Http\Controllers\TechnicianController;
use App\Http\Controllers\UsageLogController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\language\LanguageController;
use App\Http\Controllers\pages\HomePage;
use App\Http\Controllers\pages\Page2;
use App\Http\Controllers\pages\MiscError;
use App\Http\Controllers\authentications\LoginBasic;
use App\Http\Controllers\authentications\RegisterBasic;
use App\Http\Controllers\Analytics;
use App\Http\Controllers\Crm;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\PackageController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\DeviceController;
use App\Http\Controllers\SupportticketController;
use App\Http\Controllers\SubscriptionController;
use App\Http\Controllers\InventoryController;

// Main Page Route
Route::get('/', [HomePage::class, 'index'])->name('home');
Route::resource('/user-list', UserController::class);
Route::get('/users', [UserController::class, 'UserManagement'])->name('users');

// customer
Route::resource('/customer-list', CustomerController::class);
Route::get('/customers', [CustomerController::class, 'CustomerManagement'])->name('customers');



// Resource routes for CRUD (index, store, edit, update, destroy)
Route::resource('/package-list', PackageController::class);

// Page route to view the package management dashboard
Route::get('/packages', [PackageController::class, 'PackageManagement'])->name('packages');

//services
Route::get('/services', [ServiceController::class, 'ServiceManagement'])->name('services');
Route::resource('/service-list', ServiceController::class);

// subscriptions

Route::get('/subscriptions', [SubscriptionController::class, 'SubscriptionManagement'])->name('subscriptions');
Route::resource('/subscription-list', SubscriptionController::class);



// Invoice Management page (view)
Route::get('/invoices', [InvoiceController::class, 'InvoiceManagement'])->name('invoices');
Route::resource('/invoice-list', InvoiceController::class);


// Payment Management page (view)
Route::get('/payments', [PaymentController::class, 'PaymentManagement'])->name('payments.management');

// DataTables + CRUD
Route::resource('/payment-list', PaymentController::class);



// Inventory Management Page
// routes/web.php
Route::get('/inventory', [InventoryController::class, 'InventoryManagement'])->name('inventory.management');

// DataTable Ajax Route
Route::resource('/inventory-list', InventoryController::class);





// authentication
Route::get('/auth/login-basic', [LoginBasic::class, 'index'])->name('auth-login-basic');
Route::get('/auth/register-basic', [RegisterBasic::class, 'index'])->name('auth-register-basic');

// Route::middleware([
//   'auth:sanctum',
//   config('jetstream.auth_session'),
//   'verified',
// ])->group(function () {
//   Route::get('/dashboard', [Analytics::class, 'index'])->name('dashboard');
// });



<?php

use App\Http\Controllers\DepartmentController;
use App\Http\Controllers\MasterItemController;
use App\Http\Controllers\MaterialRequestController;
use App\Http\Controllers\ProjectManagerApprovalController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

Route::middleware(['auth', 'verified', 'not_pm'])->group(function () {
    Route::resource('material-requests', MaterialRequestController::class)->only(['index', 'create', 'store']);
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('material-requests/{material_request}', [MaterialRequestController::class, 'show'])->name('material-requests.show');
    Route::get('pm-approvals', [ProjectManagerApprovalController::class, 'index'])->name('pm-approvals.index');
    Route::post('pm-approvals/{materialRequest}/approve', [ProjectManagerApprovalController::class, 'approve'])->name('pm-approvals.approve');
    Route::post('pm-approvals/{materialRequest}/reject', [ProjectManagerApprovalController::class, 'reject'])->name('pm-approvals.reject');
});

Route::middleware(['auth', 'verified', 'admin'])->group(function () {
    Route::resource('users', UserController::class)->except('show');
    Route::resource('roles', RoleController::class)->except('show');
    Route::resource('departments', DepartmentController::class)->except('show');
    Route::resource('projects', ProjectController::class)->except('show');
    Route::resource('master-items', MasterItemController::class)->except('show');
});

require __DIR__.'/settings.php';

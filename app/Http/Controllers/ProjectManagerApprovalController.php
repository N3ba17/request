<?php

namespace App\Http\Controllers;

use App\Models\MaterialRequest;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ProjectManagerApprovalController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        if ($user->role?->slug !== 'project-manager') {
            abort(403);
        }

        $projectIds = Project::query()->where('project_manager_id', $user->id)->pluck('id');

        $requests = MaterialRequest::query()
            ->with(['user:id,name', 'items.project:id,name'])
            ->whereHas('items', fn ($q) => $q->whereIn('project_id', $projectIds))
            ->latest()
            ->paginate(12);

        return Inertia::render('pm-approvals/index', [
            'requests' => $requests,
        ]);
    }

    public function approve(MaterialRequest $materialRequest): RedirectResponse
    {
        $materialRequest->update(['status' => 'pm_approved']);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Request approved.')]);

        return back();
    }

    public function reject(MaterialRequest $materialRequest): RedirectResponse
    {
        $materialRequest->update(['status' => 'pm_rejected']);

        Inertia::flash('toast', ['type' => 'error', 'message' => __('Request rejected.')]);

        return back();
    }
}
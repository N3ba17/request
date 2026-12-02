<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMaterialRequestRequest;
use App\Models\MaterialRequest;
use App\Models\Project;
use App\Models\RequestItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MaterialRequestController extends Controller
{
    public function index(Request $request): Response
    {
        $requests = MaterialRequest::query()
            ->with(['user:id,name', 'items.project:id,name'])
            ->when($request->user()->role?->slug !== 'admin', fn ($q) => $q->where('user_id', $request->user()->id))
            ->latest()
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('material-requests/index', [
            'requests' => $requests,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('material-requests/create', [
            'projects' => Project::query()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(StoreMaterialRequestRequest $request): RedirectResponse
    {
        $materialRequest = MaterialRequest::create([
            'user_id' => $request->user()->id,
            'status' => 'pending',
            'notes' => $request->input('notes'),
        ]);

        $projectId = (int) $request->input('project_id');

        foreach ($request->validated('items') as $item) {
            RequestItem::create([
                'material_request_id' => $materialRequest->id,
                'project_id' => $projectId,
                'name' => $item['name'],
                'quantity' => $item['quantity'],
                'original_quantity' => $item['quantity'],
                'boq_number' => $item['boq_number'] ?? null,
            ]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Request submitted.')]);

        return to_route('material-requests.index');
    }

    public function show(MaterialRequest $materialRequest): Response
    {
        return Inertia::render('material-requests/show', [
            'request' => $materialRequest->load(['user:id,name', 'items.project:id,name']),
        ]);
    }
}
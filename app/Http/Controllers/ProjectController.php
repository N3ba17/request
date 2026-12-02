<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreProjectRequest;
use App\Http\Requests\UpdateProjectRequest;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $status = $request->string('status')->trim()->toString();

        $projects = Project::query()
            ->with([
                'projectManager:id,name',
                'quantitySurveyor:id,name',
            ])
            ->when(
                $search !== '',
                fn ($query) => $query->where(function ($nestedQuery) use ($search): void {
                    $nestedQuery
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('code', 'like', "%{$search}%")
                        ->orWhere('client', 'like', "%{$search}%")
                        ->orWhere('location', 'like', "%{$search}%");
                }),
            )
            ->when($status !== '', fn ($query) => $query->where('status', $status))
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(12, ['*'], 'page')
            ->withQueryString();

        return Inertia::render('projects/index', [
            'projects' => $projects,
            'users' => $this->users(),
            'statuses' => $this->statuses(),
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('projects/create', [
            'users' => $this->users(),
            'statuses' => $this->statuses(),
        ]);
    }

    public function store(StoreProjectRequest $request): RedirectResponse
    {
        Project::create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Project created.')]);

        return to_route('projects.index');
    }

    public function edit(Project $project): Response
    {
        return Inertia::render('projects/edit', [
            'project' => $project,
            'users' => $this->users(),
            'statuses' => $this->statuses(),
        ]);
    }

    public function update(UpdateProjectRequest $request, Project $project): RedirectResponse
    {
        $project->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Project updated.')]);

        return to_route('projects.index');
    }

    public function destroy(Project $project): RedirectResponse
    {
        $project->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Project deleted.')]);

        return to_route('projects.index');
    }

    /**
     * Get the users that can be assigned to a project.
     *
     * @return Collection<int, User>
     */
    private function users(): Collection
    {
        return User::query()
            ->with('role:id,name,slug')
            ->orderBy('name')
            ->get(['id', 'name', 'role_id']);
    }

    /**
     * Get the available project statuses.
     *
     * @return array<int, array{value: string, label: string}>
     */
    private function statuses(): array
    {
        return collect(Project::STATUSES)
            ->map(fn (string $label, string $value): array => [
                'value' => $value,
                'label' => $label,
            ])
            ->values()
            ->all();
    }
}

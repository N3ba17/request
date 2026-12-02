<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Models\Department;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $roleId = $request->integer('role_id', 0) ?: null;
        $departmentId = $request->integer('department_id', 0) ?: null;

        $users = User::query()
            ->with(['role', 'department'])
            ->when(
                $search !== '',
                fn ($query) => $query->where(function ($nestedQuery) use ($search): void {
                    $nestedQuery
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                }),
            )
            ->when($roleId !== null, fn ($query) => $query->where('role_id', $roleId))
            ->when($departmentId !== null, fn ($query) => $query->where('department_id', $departmentId))
            ->orderBy('name')
            ->paginate(12, ['*'], 'page')
            ->withQueryString();

        return Inertia::render('users/index', [
            'users' => $users,
            'roles' => Role::query()->orderBy('name')->get(['id', 'name']),
            'departments' => Department::query()->orderBy('name')->get(['id', 'name']),
            'filters' => [
                'search' => $search,
                'role_id' => $roleId,
                'department_id' => $departmentId,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('users/create', [
            'roles' => $this->roles(),
            'departments' => $this->departments(),
        ]);
    }

    public function store(StoreUserRequest $request): RedirectResponse
    {
        $attributes = $request->validated();
        $attributes['password'] = ($attributes['password'] ?? null) ?: 'password';

        $user = User::create($attributes);
        $user->markEmailAsVerified();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('User created.')]);

        return to_route('users.index');
    }

    public function edit(User $user): Response
    {
        return Inertia::render('users/edit', [
            'user' => $user->load(['role', 'department']),
            'roles' => $this->roles(),
            'departments' => $this->departments(),
        ]);
    }

    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        $attributes = $request->validated();

        if ($user->is($request->user()) && $request->integer('role_id') !== $this->adminRoleId()) {
            throw ValidationException::withMessages([
                'role_id' => __('You cannot remove your own administrator role.'),
            ]);
        }

        if (blank($attributes['password'] ?? null)) {
            unset($attributes['password']);
        }

        $user->update($attributes);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('User updated.')]);

        return to_route('users.index');
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($user->is($request->user())) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => __('You cannot delete your own account.'),
            ]);

            return back();
        }

        $user->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('User deleted.')]);

        return to_route('users.index');
    }

    /**
     * Get the roles available for assignment.
     *
     * @return Collection<int, Role>
     */
    private function roles(): Collection
    {
        return Role::query()->orderBy('name')->get();
    }

    /**
     * Get the departments available for assignment.
     *
     * @return Collection<int, Department>
     */
    private function departments(): Collection
    {
        return Department::query()->orderBy('name')->get();
    }

    private function adminRoleId(): ?int
    {
        return Role::query()->where('slug', Role::ADMIN_SLUG)->value('id');
    }
}

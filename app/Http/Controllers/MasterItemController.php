<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMasterItemRequest;
use App\Http\Requests\UpdateMasterItemRequest;
use App\Models\MasterItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class MasterItemController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $category = $request->string('category')->trim()->toString();
        $status = $request->string('status')->trim()->toString();

        $masterItems = MasterItem::query()
            ->with('uoms')
            ->when(
                $search !== '',
                fn ($query) => $query->where(function ($nestedQuery) use ($search): void {
                    $nestedQuery
                        ->where('code', 'like', "%{$search}%")
                        ->orWhere('name', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%")
                        ->orWhereHas('uoms', fn ($uomQuery) => $uomQuery->where('uom', 'like', "%{$search}%"));
                }),
            )
            ->when($category !== '', fn ($query) => $query->where('category', $category))
            ->when($status === 'active', fn ($query) => $query->where('is_active', true))
            ->when($status === 'inactive', fn ($query) => $query->where('is_active', false))
            ->orderBy('name')
            ->paginate(12, ['*'], 'page')
            ->withQueryString();

        return Inertia::render('master-items/index', [
            'masterItems' => $masterItems,
            'summary' => $this->summary(),
            'categories' => $this->categories(),
            'filters' => [
                'search' => $search,
                'category' => $category,
                'status' => $status,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('master-items/create', [
            'categories' => $this->categories(),
            'standardUoms' => MasterItem::STANDARD_UOMS,
        ]);
    }

    public function store(StoreMasterItemRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated): void {
            $masterItem = MasterItem::create($this->masterItemAttributes($validated));

            $masterItem->uoms()->createMany($this->uomRows($validated['uoms']));
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Master item created.')]);

        return to_route('master-items.index');
    }

    public function edit(MasterItem $masterItem): Response
    {
        return Inertia::render('master-items/edit', [
            'masterItem' => $masterItem->load('uoms'),
            'categories' => $this->categories(),
            'standardUoms' => MasterItem::STANDARD_UOMS,
        ]);
    }

    public function update(UpdateMasterItemRequest $request, MasterItem $masterItem): RedirectResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($masterItem, $validated): void {
            $masterItem->update($this->masterItemAttributes($validated));

            $masterItem->uoms()->delete();
            $masterItem->uoms()->createMany($this->uomRows($validated['uoms']));
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Master item updated.')]);

        return to_route('master-items.index');
    }

    public function destroy(MasterItem $masterItem): RedirectResponse
    {
        $masterItem->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Master item deleted.')]);

        return to_route('master-items.index');
    }

    /**
     * Get the catalog summary counters shown above the listing.
     *
     * @return array{total: int, active: int, material: int, service: int, machine: int, multi_uom: int}
     */
    private function summary(): array
    {
        return [
            'total' => MasterItem::count(),
            'active' => MasterItem::where('is_active', true)->count(),
            'material' => MasterItem::where('category', 'material')->count(),
            'service' => MasterItem::where('category', 'service')->count(),
            'machine' => MasterItem::where('category', 'machine')->count(),
            'multi_uom' => MasterItem::has('uoms', '>', 1)->count(),
        ];
    }

    /**
     * Get the available item categories.
     *
     * @return array<int, array{value: string, label: string}>
     */
    private function categories(): array
    {
        return collect(MasterItem::CATEGORIES)
            ->map(fn (string $label, string $value): array => [
                'value' => $value,
                'label' => $label,
            ])
            ->values()
            ->all();
    }

    /**
     * Build the master item attributes from validated input.
     *
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function masterItemAttributes(array $validated): array
    {
        $specifications = [];

        foreach ($validated['default_specifications'] ?? [] as $specification) {
            $key = trim((string) $specification['key']);

            if ($key !== '') {
                $specifications[$key] = trim((string) ($specification['value'] ?? ''));
            }
        }

        return [
            'code' => $validated['code'],
            'name' => $validated['name'],
            'category' => $validated['category'],
            'description' => $validated['description'] ?? null,
            'base_uom' => $validated['base_uom'],
            'is_active' => (bool) ($validated['is_active'] ?? true),
            'default_specifications' => $specifications === [] ? null : $specifications,
        ];
    }

    /**
     * Build the unit of measurement rows from validated input.
     *
     * @param  array<int, array<string, mixed>>  $uoms
     * @return array<int, array<string, mixed>>
     */
    private function uomRows(array $uoms): array
    {
        return array_map(
            fn (array $uom): array => [
                'uom' => trim((string) $uom['uom']),
                'conversion_factor_to_base' => (float) $uom['conversion_factor_to_base'],
                'unit_price' => $uom['unit_price'] ?? null,
                'is_default' => (bool) ($uom['is_default'] ?? false),
            ],
            $uoms,
        );
    }
}

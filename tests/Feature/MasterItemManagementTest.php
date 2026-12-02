<?php

use App\Models\MasterItem;
use App\Models\User;

/**
 * Build a valid payload for a master item request.
 *
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function masterItemPayload(array $overrides = []): array
{
    return array_merge([
        'code' => 'MAT-TEST-001',
        'name' => 'Galvanized Hex Bolt M16',
        'category' => 'material',
        'description' => 'Structural fastener for steel connections.',
        'base_uom' => 'Pcs',
        'is_active' => true,
        'uoms' => [
            [
                'uom' => 'Pcs',
                'conversion_factor_to_base' => 1,
                'unit_price' => 1.25,
                'is_default' => true,
            ],
            [
                'uom' => 'Box',
                'conversion_factor_to_base' => 50,
                'unit_price' => 55,
                'is_default' => false,
            ],
        ],
        'default_specifications' => [
            ['key' => 'Grade', 'value' => '8.8'],
        ],
    ], $overrides);
}

test('guests are redirected to the login page', function () {
    $this->get(route('master-items.index'))->assertRedirect(route('login'));
});

test('users without the administrator role are forbidden', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('master-items.index'))
        ->assertForbidden();

    $this->actingAs($user)
        ->post(route('master-items.store'), masterItemPayload())
        ->assertForbidden();
});

test('administrators can view the master data page', function () {
    $admin = User::factory()->admin()->create();
    MasterItem::factory()->create();

    $this->actingAs($admin)
        ->get(route('master-items.index'))
        ->assertOk();
});

test('administrators can view the create and edit forms', function () {
    $admin = User::factory()->admin()->create();
    $masterItem = MasterItem::factory()->create();

    $this->actingAs($admin)
        ->get(route('master-items.create'))
        ->assertOk()
        ->assertInertia(
            fn ($page) => $page
                ->component('master-items/create')
                ->has('categories', 3)
                ->has('standardUoms'),
        );

    $this->actingAs($admin)
        ->get(route('master-items.edit', $masterItem))
        ->assertOk()
        ->assertInertia(
            fn ($page) => $page
                ->component('master-items/edit')
                ->where('masterItem.code', $masterItem->code),
        );
});

test('the master data page filters by search term and category', function () {
    $admin = User::factory()->admin()->create();
    MasterItem::factory()->create(['code' => 'MAT-CABLE-XLPE', 'name' => 'XLPE Cable']);
    MasterItem::factory()->category('service')->create(['name' => 'Core Sampling']);

    $this->actingAs($admin)
        ->get(route('master-items.index', ['search' => 'cable']))
        ->assertOk()
        ->assertInertia(
            fn ($page) => $page
                ->component('master-items/index')
                ->has('masterItems.data', 1)
                ->where('masterItems.data.0.code', 'MAT-CABLE-XLPE')
                ->where('filters.search', 'cable'),
        );

    $this->actingAs($admin)
        ->get(route('master-items.index', ['category' => 'service']))
        ->assertOk()
        ->assertInertia(
            fn ($page) => $page
                ->has('masterItems.data', 1)
                ->where('masterItems.data.0.category', 'service'),
        );
});

test('the master data page filters by status', function () {
    $admin = User::factory()->admin()->create();
    MasterItem::factory()->active()->create(['name' => 'Active Item']);
    MasterItem::factory()->inactive()->create(['name' => 'Retired Item']);

    $this->actingAs($admin)
        ->get(route('master-items.index', ['status' => 'inactive']))
        ->assertOk()
        ->assertInertia(
            fn ($page) => $page
                ->has('masterItems.data', 1)
                ->where('masterItems.data.0.name', 'Retired Item'),
        );
});

test('administrators can create a master item with units and specifications', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->post(
        route('master-items.store'),
        masterItemPayload(['code' => '  mat-bolt-m16  ', 'name' => '  Hex Bolt  ']),
    );

    $response->assertRedirect(route('master-items.index'));

    $this->assertDatabaseHas('master_items', [
        'code' => 'MAT-BOLT-M16',
        'name' => 'Hex Bolt',
        'category' => 'material',
        'base_uom' => 'Pcs',
        'is_active' => true,
    ]);

    $masterItem = MasterItem::where('code', 'MAT-BOLT-M16')->firstOrFail();

    expect($masterItem->default_specifications)->toBe(['Grade' => '8.8'])
        ->and($masterItem->uoms)->toHaveCount(2)
        ->and($masterItem->uoms()->where('is_default', true)->count())->toBe(1)
        ->and($masterItem->uoms()->where('uom', 'Box')->value('conversion_factor_to_base'))->toEqual('50.0000');
});

test('creating a master item rejects a duplicate code', function () {
    $admin = User::factory()->admin()->create();
    MasterItem::factory()->create(['code' => 'MAT-DUP-001']);

    $response = $this->actingAs($admin)->post(
        route('master-items.store'),
        masterItemPayload(['code' => 'mat-dup-001']),
    );

    $response->assertSessionHasErrors('code');
});

test('creating a master item rejects missing required fields', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->post(route('master-items.store'), []);

    $response->assertSessionHasErrors(['code', 'name', 'category', 'base_uom', 'uoms']);
});

test('creating a master item rejects duplicate units of measurement', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->post(
        route('master-items.store'),
        masterItemPayload([
            'uoms' => [
                ['uom' => 'Pcs', 'conversion_factor_to_base' => 1, 'is_default' => true],
                ['uom' => 'pcs', 'conversion_factor_to_base' => 10, 'is_default' => false],
            ],
        ]),
    );

    $response->assertSessionHasErrors('uoms.1.uom');
});

test('creating a master item requires exactly one default unit', function (bool $firstDefault, bool $secondDefault, string $errorKey) {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->post(
        route('master-items.store'),
        masterItemPayload([
            'uoms' => [
                ['uom' => 'Pcs', 'conversion_factor_to_base' => 1, 'is_default' => $firstDefault],
                ['uom' => 'Box', 'conversion_factor_to_base' => 50, 'is_default' => $secondDefault],
            ],
        ]),
    );

    $response->assertSessionHasErrors($errorKey);
})->with([
    'no default unit' => [false, false, 'uoms'],
    'two default units' => [true, true, 'uoms'],
]);

test('creating a master item rejects a non-positive conversion factor', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->post(
        route('master-items.store'),
        masterItemPayload([
            'uoms' => [
                ['uom' => 'Pcs', 'conversion_factor_to_base' => 0, 'is_default' => true],
            ],
        ]),
    );

    $response->assertSessionHasErrors('uoms.0.conversion_factor_to_base');
});

test('creating a master item rejects duplicate specification names', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->post(
        route('master-items.store'),
        masterItemPayload([
            'default_specifications' => [
                ['key' => 'Grade', 'value' => '8.8'],
                ['key' => 'grade', 'value' => '10.9'],
            ],
        ]),
    );

    $response->assertSessionHasErrors('default_specifications.1.key');
});

test('creating a master item rejects an unknown category', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->post(
        route('master-items.store'),
        masterItemPayload(['category' => 'weapon']),
    );

    $response->assertSessionHasErrors('category');
});

test('administrators can update a master item and replace its units', function () {
    $admin = User::factory()->admin()->create();
    $masterItem = MasterItem::factory()->create(['code' => 'MAT-OLD-001']);
    $masterItem->uoms()->create([
        'uom' => 'Pcs',
        'conversion_factor_to_base' => 1,
        'unit_price' => 10,
        'is_default' => true,
    ]);

    $response = $this->actingAs($admin)->put(
        route('master-items.update', $masterItem),
        masterItemPayload([
            'code' => 'MAT-NEW-001',
            'name' => 'Updated Item Name',
            'category' => 'service',
            'uoms' => [
                ['uom' => 'Lump Sum', 'conversion_factor_to_base' => 1, 'unit_price' => null, 'is_default' => true],
            ],
        ]),
    );

    $response->assertRedirect(route('master-items.index'));

    $masterItem->refresh();

    expect($masterItem->code)->toBe('MAT-NEW-001')
        ->and($masterItem->name)->toBe('Updated Item Name')
        ->and($masterItem->category)->toBe('service')
        ->and($masterItem->uoms)->toHaveCount(1)
        ->and($masterItem->uoms->first()->uom)->toBe('Lump Sum');
});

test('updating a master item allows keeping its own code', function () {
    $admin = User::factory()->admin()->create();
    $masterItem = MasterItem::factory()->create(['code' => 'MAT-KEEP-001']);
    MasterItem::factory()->create(['code' => 'MAT-OTHER-001']);

    $response = $this->actingAs($admin)->put(
        route('master-items.update', $masterItem),
        masterItemPayload(['code' => 'MAT-KEEP-001']),
    );

    $response->assertRedirect(route('master-items.index'));
});

test('updating a master item rejects another item code', function () {
    $admin = User::factory()->admin()->create();
    $masterItem = MasterItem::factory()->create(['code' => 'MAT-FIRST-001']);
    MasterItem::factory()->create(['code' => 'MAT-SECOND-001']);

    $response = $this->actingAs($admin)->put(
        route('master-items.update', $masterItem),
        masterItemPayload(['code' => 'MAT-SECOND-001']),
    );

    $response->assertSessionHasErrors('code');
});

test('administrators can delete a master item and its units', function () {
    $admin = User::factory()->admin()->create();
    $masterItem = MasterItem::factory()->create();
    $masterItem->uoms()->create([
        'uom' => 'Pcs',
        'conversion_factor_to_base' => 1,
        'is_default' => true,
    ]);

    $this->actingAs($admin)
        ->delete(route('master-items.destroy', $masterItem))
        ->assertRedirect(route('master-items.index'));

    $this->assertModelMissing($masterItem);
    $this->assertDatabaseCount('master_item_uoms', 0);
});

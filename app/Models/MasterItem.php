<?php

namespace App\Models;

use Database\Factories\MasterItemFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property string $code
 * @property string $name
 * @property string $category
 * @property string|null $description
 * @property string $base_uom
 * @property bool $is_active
 * @property array<string, string>|null $default_specifications
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read string $category_label
 * @property-read HasMany<MasterItemUom, $this> $uoms
 */
#[Fillable([
    'code',
    'name',
    'category',
    'description',
    'base_uom',
    'is_active',
    'default_specifications',
])]
class MasterItem extends Model
{
    /** @use HasFactory<MasterItemFactory> */
    use HasFactory;

    /**
     * The available master item categories.
     *
     * @var array<string, string>
     */
    public const CATEGORIES = [
        'material' => 'Material',
        'service' => 'Service',
        'machine' => 'Machinery',
    ];

    /**
     * The standard units of measurement offered when configuring an item.
     *
     * @var list<string>
     */
    public const STANDARD_UOMS = [
        'Pcs',
        'Roll',
        'Meters',
        'Box',
        'Units',
        'Metric Tons',
        'Bags (25kg)',
        'Bundle',
        'Liters',
        'Hours',
        'Days',
        'Week',
        'Month (30 Days)',
        'Test Session',
        'Weld Joints',
        'Lump Sum',
    ];

    /**
     * The accessors to append to the model's array form.
     *
     * @var list<string>
     */
    protected $appends = ['category_label'];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'default_specifications' => 'array',
        ];
    }

    /**
     * Get the units of measurement available for the item.
     *
     * @return HasMany<MasterItemUom, $this>
     */
    public function uoms(): HasMany
    {
        return $this->hasMany(MasterItemUom::class);
    }

    /**
     * Get the human-readable item category.
     *
     * @return Attribute<string, never>
     */
    protected function categoryLabel(): Attribute
    {
        return Attribute::get(
            fn (): string => self::CATEGORIES[$this->category] ?? Str::headline($this->category),
        );
    }
}

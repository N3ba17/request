<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $master_item_id
 * @property string $uom
 * @property string $conversion_factor_to_base
 * @property string|null $unit_price
 * @property bool $is_default
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read MasterItem|null $masterItem
 */
#[Fillable([
    'master_item_id',
    'uom',
    'conversion_factor_to_base',
    'unit_price',
    'is_default',
])]
class MasterItemUom extends Model
{
    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'conversion_factor_to_base' => 'decimal:4',
            'unit_price' => 'decimal:2',
            'is_default' => 'boolean',
        ];
    }

    /**
     * Get the master item the unit of measurement belongs to.
     *
     * @return BelongsTo<MasterItem, $this>
     */
    public function masterItem(): BelongsTo
    {
        return $this->belongsTo(MasterItem::class);
    }
}

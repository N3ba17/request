<?php

namespace App\Models;

use Database\Factories\ProjectFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property string $name
 * @property string|null $code
 * @property string|null $client
 * @property string|null $location
 * @property string|null $description
 * @property string $status
 * @property Carbon|null $start_date
 * @property Carbon|null $end_date
 * @property string|null $budget
 * @property int|null $project_manager_id
 * @property int|null $qs_id
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read string $status_label
 * @property-read User|null $projectManager
 * @property-read User|null $quantitySurveyor
 */
#[Fillable([
    'name',
    'code',
    'client',
    'location',
    'description',
    'status',
    'start_date',
    'end_date',
    'budget',
    'project_manager_id',
    'qs_id',
])]
class Project extends Model
{
    /** @use HasFactory<ProjectFactory> */
    use HasFactory;

    /**
     * The available project statuses.
     *
     * @var array<string, string>
     */
    public const STATUSES = [
        'planning' => 'Planning',
        'in_progress' => 'In Progress',
        'on_hold' => 'On Hold',
        'completed' => 'Completed',
        'cancelled' => 'Cancelled',
    ];

    /**
     * The accessors to append to the model's array form.
     *
     * @var list<string>
     */
    protected $appends = ['status_label'];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'budget' => 'decimal:2',
        ];
    }

    /**
     * Get the user managing the project.
     *
     * @return BelongsTo<User, $this>
     */
    public function projectManager(): BelongsTo
    {
        return $this->belongsTo(User::class, 'project_manager_id');
    }

    /**
     * Get the quantity surveyor assigned to the project.
     *
     * @return BelongsTo<User, $this>
     */
    public function quantitySurveyor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'qs_id');
    }

    /**
     * Get the human-readable project status.
     *
     * @return Attribute<string, never>
     */
    protected function statusLabel(): Attribute
    {
        return Attribute::get(
            fn (): string => self::STATUSES[$this->status] ?? Str::headline($this->status),
        );
    }
}

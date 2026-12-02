<?php

namespace App\Models;

use Database\Factories\RoleFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string $slug
 * @property string|null $description
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'slug', 'description'])]
class Role extends Model
{
    /** @use HasFactory<RoleFactory> */
    use HasFactory;

    /**
     * The slug of the role that grants administrator access.
     */
    public const ADMIN_SLUG = 'admin';

    /**
     * The slug of the project manager role.
     */
    public const PROJECT_MANAGER_SLUG = 'project-manager';

    /**
     * The slug of the quantity surveyor role.
     */
    public const QUANTITY_SURVEYOR_SLUG = 'qs';

    /**
     * Get the users assigned to the role.
     *
     * @return HasMany<User, $this>
     */
    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    /**
     * Determine if the role grants administrator access.
     */
    public function isAdmin(): bool
    {
        return $this->slug === self::ADMIN_SLUG;
    }
}

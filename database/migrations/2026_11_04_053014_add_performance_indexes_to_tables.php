<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            if (! Schema::hasIndex('users', 'users_name_index')) { $table->index('name'); }
            if (! Schema::hasIndex('users', 'users_email_index')) { $table->index('email'); }
            if (! Schema::hasIndex('users', 'users_role_id_index')) { $table->index('role_id'); }
            if (! Schema::hasIndex('users', 'users_department_id_index')) { $table->index('department_id'); }
        });
        Schema::table('roles', function (Blueprint $table): void {
            if (! Schema::hasIndex('roles', 'roles_name_index')) { $table->index('name'); }
            if (! Schema::hasIndex('roles', 'roles_slug_index')) { $table->index('slug'); }
        });
        Schema::table('departments', function (Blueprint $table): void {
            if (! Schema::hasIndex('departments', 'departments_name_index')) { $table->index('name'); }
            if (! Schema::hasIndex('departments', 'departments_code_index')) { $table->index('code'); }
        });
        Schema::table('projects', function (Blueprint $table): void {
            if (! Schema::hasIndex('projects', 'projects_name_index')) { $table->index('name'); }
            if (! Schema::hasIndex('projects', 'projects_code_index')) { $table->index('code'); }
            if (! Schema::hasIndex('projects', 'projects_client_index')) { $table->index('client'); }
            if (! Schema::hasIndex('projects', ['created_at', 'id'])) { $table->index(['created_at', 'id']); }
        });
    }

    public function down(): void
    {
        // no-op safe
    }
};
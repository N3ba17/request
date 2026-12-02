<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('request_items', function (Blueprint $table): void {
            $table->unsignedInteger('original_quantity')->nullable()->after('quantity');
        });
    }

    public function down(): void
    {
        Schema::table('request_items', function (Blueprint $table): void {
            $table->dropColumn('original_quantity');
        });
    }
};
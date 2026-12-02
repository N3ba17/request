<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('master_item_uoms', function (Blueprint $table) {
            $table->id();
            $table->foreignId('master_item_id')->constrained()->cascadeOnDelete();
            $table->string('uom');
            $table->decimal('conversion_factor_to_base', 12, 4);
            $table->decimal('unit_price', 12, 2)->nullable();
            $table->boolean('is_default')->default(false);
            $table->timestamps();

            $table->unique(['master_item_id', 'uom']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('master_item_uoms');
    }
};

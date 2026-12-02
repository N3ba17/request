<?php

namespace Database\Seeders;

use App\Models\MasterItem;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class MasterItemSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the master data catalog with representative items.
     */
    public function run(): void
    {
        $items = [
            [
                'code' => 'MAT-CBL-XLPE',
                'name' => 'XLPE Armored Power Cable 4-Core 95mm²',
                'category' => 'material',
                'description' => 'Low-voltage flame-retardant armored copper power cable suitable for underground ducting and substation feeds.',
                'base_uom' => 'Meters',
                'is_active' => true,
                'default_specifications' => [
                    'Conductor' => 'Stranded Annealed Copper IEC 60228',
                    'Insulation' => 'XLPE 0.6/1kV Rated',
                    'Armoring' => 'Galvanized Steel Wire Armor (SWA)',
                ],
                'uoms' => [
                    ['uom' => 'Roll', 'conversion_factor_to_base' => 100, 'unit_price' => 4800, 'is_default' => true],
                    ['uom' => 'Meters', 'conversion_factor_to_base' => 1, 'unit_price' => 52, 'is_default' => false],
                    ['uom' => 'Pcs', 'conversion_factor_to_base' => 10, 'unit_price' => 500, 'is_default' => false],
                ],
            ],
            [
                'code' => 'MAT-ST-32MM',
                'name' => 'Deformed Steel Rebar 32mm Grade 60',
                'category' => 'material',
                'description' => 'High-tensile structural reinforcement bar for bridge piers, viaduct foundations, and heavy slabs.',
                'base_uom' => 'Pcs',
                'is_active' => true,
                'default_specifications' => [
                    'Standard' => 'ASTM A615 / A615M',
                    'Grade' => 'Grade 60 (Yield 420 MPa)',
                    'Cut Length' => '12.0 Meters',
                ],
                'uoms' => [
                    ['uom' => 'Metric Tons', 'conversion_factor_to_base' => 13, 'unit_price' => 950, 'is_default' => true],
                    ['uom' => 'Bundle', 'conversion_factor_to_base' => 10, 'unit_price' => 740, 'is_default' => false],
                    ['uom' => 'Pcs', 'conversion_factor_to_base' => 1, 'unit_price' => 76, 'is_default' => false],
                ],
            ],
            [
                'code' => 'MAT-MEM-HDPE',
                'name' => 'HDPE Waterproofing Geomembrane Sheet 2.0mm',
                'category' => 'material',
                'description' => 'High-density polyethylene impermeable liner membrane for foundation waterproofing and containment basins.',
                'base_uom' => 'Pcs',
                'is_active' => true,
                'default_specifications' => [
                    'Thickness' => '2.0 mm (ASTM D5199)',
                    'Roll Width' => '7.0 Meters Standard',
                ],
                'uoms' => [
                    ['uom' => 'Roll', 'conversion_factor_to_base' => 25, 'unit_price' => 1125, 'is_default' => true],
                    ['uom' => 'Pcs', 'conversion_factor_to_base' => 1, 'unit_price' => 48, 'is_default' => false],
                ],
            ],
            [
                'code' => 'SRV-TEST-CORE',
                'name' => 'Concrete Core Sampling & Compressive Test',
                'category' => 'service',
                'description' => 'On-site concrete coring, specimen preparation and laboratory compressive strength reporting.',
                'base_uom' => 'Test Session',
                'is_active' => true,
                'default_specifications' => [
                    'Standard' => 'BS EN 12504-1',
                    'Report' => 'Signed laboratory certificate',
                ],
                'uoms' => [
                    ['uom' => 'Test Session', 'conversion_factor_to_base' => 1, 'unit_price' => 220, 'is_default' => true],
                    ['uom' => 'Lump Sum', 'conversion_factor_to_base' => 1, 'unit_price' => 1500, 'is_default' => false],
                ],
            ],
            [
                'code' => 'MCH-CRN-50T',
                'name' => 'Mobile Crane Hire 50-Ton Capacity',
                'category' => 'machine',
                'description' => 'Operator-included mobile crane hire for heavy precast placement and steel erection campaigns.',
                'base_uom' => 'Days',
                'is_active' => true,
                'default_specifications' => [
                    'Capacity' => '50 Ton at 8m radius',
                    'Operator' => 'Certified operator included',
                ],
                'uoms' => [
                    ['uom' => 'Days', 'conversion_factor_to_base' => 1, 'unit_price' => 1200, 'is_default' => true],
                    ['uom' => 'Hours', 'conversion_factor_to_base' => 8, 'unit_price' => 160, 'is_default' => false],
                    ['uom' => 'Week', 'conversion_factor_to_base' => 6, 'unit_price' => 6500, 'is_default' => false],
                ],
            ],
        ];

        foreach ($items as $item) {
            $uoms = $item['uoms'];
            unset($item['uoms']);

            $masterItem = MasterItem::firstOrCreate(['code' => $item['code']], $item);

            foreach ($uoms as $uom) {
                $masterItem->uoms()->firstOrCreate(['uom' => $uom['uom']], $uom);
            }
        }
    }
}

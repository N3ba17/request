import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Plus, Scale, SlidersHorizontal, Trash2 } from 'lucide-react';
import {
    store,
    update,
} from '@/actions/App/Http/Controllers/MasterItemController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { index } from '@/routes/master-items';
import type { MasterItem, MasterItemCategoryOption } from '@/types';

type UomRow = {
    _key: string;
    uom: string;
    conversion_factor_to_base: string;
    unit_price: string;
    is_default: boolean;
};

type SpecRow = {
    _key: string;
    key: string;
    value: string;
};

type Props = {
    categories: MasterItemCategoryOption[];
    standardUoms: string[];
    masterItem?: MasterItem;
};

let rowSequence = 0;

function nextKey(prefix: 'uom' | 'spec'): string {
    rowSequence += 1;

    return `${prefix}-${rowSequence}`;
}

function uomRow(uom?: {
    uom: string;
    conversion_factor_to_base: string;
    unit_price: string | null;
    is_default: boolean;
}): UomRow {
    return {
        _key: nextKey('uom'),
        uom: uom?.uom ?? '',
        conversion_factor_to_base: uom?.conversion_factor_to_base ?? '1',
        unit_price: uom?.unit_price ?? '',
        is_default: uom?.is_default ?? false,
    };
}

function specRow(key?: string, value?: string): SpecRow {
    return {
        _key: nextKey('spec'),
        key: key ?? '',
        value: value ?? '',
    };
}

export default function MasterItemForm({
    categories,
    standardUoms,
    masterItem,
}: Props) {
    const initialUoms = masterItem?.uoms?.length
        ? masterItem.uoms.map((uom) =>
              uomRow({
                  uom: uom.uom,
                  conversion_factor_to_base: uom.conversion_factor_to_base,
                  unit_price: uom.unit_price,
                  is_default: uom.is_default,
              }),
          )
        : [
              uomRow({
                  uom: 'Pcs',
                  conversion_factor_to_base: '1',
                  unit_price: '',
                  is_default: true,
              }),
          ];

    const initialSpecs = masterItem?.default_specifications
        ? Object.entries(masterItem.default_specifications).map(
              ([key, value]) => specRow(key, value),
          )
        : [];

    const { data, setData, post, put, processing, errors, transform } = useForm(
        {
            code: masterItem?.code ?? '',
            name: masterItem?.name ?? '',
            category: masterItem?.category ?? 'material',
            description: masterItem?.description ?? '',
            base_uom: masterItem?.base_uom ?? 'Pcs',
            is_active: masterItem?.is_active ?? true,
            uoms: initialUoms,
            default_specifications: initialSpecs,
        },
    );

    const setUoms = (uoms: UomRow[]) => setData('uoms', uoms);

    const updateUom = (
        key: string,
        field: keyof UomRow,
        value: string | boolean,
    ) => {
        setUoms(
            data.uoms.map((uom) =>
                uom._key === key ? { ...uom, [field]: value } : uom,
            ),
        );
    };

    const makeDefaultUom = (key: string) => {
        setUoms(
            data.uoms.map((uom) => ({
                ...uom,
                is_default: uom._key === key,
            })),
        );
    };

    const addUom = () => {
        const used = new Set(
            data.uoms.map((uom) => uom.uom.trim().toLowerCase()),
        );
        const next =
            standardUoms.find((option) => !used.has(option.toLowerCase())) ??
            'Units';

        setUoms([
            ...data.uoms,
            uomRow({
                uom: next,
                conversion_factor_to_base: '1',
                unit_price: '',
                is_default: false,
            }),
        ]);
    };

    const removeUom = (key: string) => {
        if (data.uoms.length <= 1) {
            return;
        }

        const remaining = data.uoms.filter((uom) => uom._key !== key);

        if (!remaining.some((uom) => uom.is_default)) {
            remaining[0] = { ...remaining[0], is_default: true };
        }

        setUoms(remaining);
    };

    const setSpecs = (default_specifications: SpecRow[]) =>
        setData('default_specifications', default_specifications);

    const updateSpec = (key: string, field: keyof SpecRow, value: string) => {
        setSpecs(
            data.default_specifications.map((spec) =>
                spec._key === key ? { ...spec, [field]: value } : spec,
            ),
        );
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        transform((current) => ({
            ...current,
            uoms: current.uoms
                .filter((uom) => uom.uom.trim() !== '')
                .map((uom) => ({
                    uom: uom.uom.trim(),
                    conversion_factor_to_base: uom.conversion_factor_to_base,
                    unit_price:
                        uom.unit_price.trim() === ''
                            ? null
                            : uom.unit_price.trim(),
                    is_default: uom.is_default,
                })),
            default_specifications: current.default_specifications
                .filter((spec) => spec.key.trim() !== '')
                .map((spec) => ({
                    key: spec.key.trim(),
                    value: spec.value.trim(),
                })),
        }));

        if (masterItem) {
            put(update.url(masterItem));
        } else {
            post(store.url());
        }
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="code">Item code / SKU</Label>

                    <Input
                        id="code"
                        value={data.code}
                        onChange={(event) =>
                            setData('code', event.target.value)
                        }
                        required
                        placeholder="e.g. MAT-CBL-25MM"
                        className="font-mono uppercase"
                    />

                    <InputError message={errors.code} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="name">Item name</Label>

                    <Input
                        id="name"
                        value={data.name}
                        onChange={(event) =>
                            setData('name', event.target.value)
                        }
                        required
                        placeholder="Standard item name"
                    />

                    <InputError message={errors.name} />
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label>Category</Label>

                    <ToggleGroup
                        type="single"
                        variant="outline"
                        value={data.category}
                        onValueChange={(value) => {
                            if (value) {
                                setData('category', value);
                            }
                        }}
                        className="w-full"
                        aria-label="Item category"
                    >
                        {categories.map((category) => (
                            <ToggleGroupItem
                                key={category.value}
                                value={category.value}
                                className="flex-1"
                            >
                                {category.label}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>

                    <InputError message={errors.category} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="base_uom">Base unit of measurement</Label>

                    <Input
                        id="base_uom"
                        list="standard-uom-list"
                        value={data.base_uom}
                        onChange={(event) =>
                            setData('base_uom', event.target.value)
                        }
                        required
                        placeholder="e.g. Pcs, Meters, Days"
                    />

                    <InputError message={errors.base_uom} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>

                <textarea
                    id="description"
                    value={data.description}
                    onChange={(event) =>
                        setData('description', event.target.value)
                    }
                    rows={3}
                    placeholder="Procurement description, usage notes, or approved vendor standard"
                    className="flex min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30"
                />

                <InputError message={errors.description} />
            </div>

            <div className="flex items-center gap-2">
                <Checkbox
                    id="is_active"
                    checked={data.is_active}
                    onCheckedChange={(value) =>
                        setData('is_active', value === true)
                    }
                />

                <Label htmlFor="is_active" className="font-normal">
                    Active in request forms
                </Label>
            </div>

            <section className="overflow-hidden rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
                <header className="flex items-center justify-between gap-3 border-b border-border/70 bg-muted/40 px-4 py-3">
                    <div>
                        <h3 className="flex items-center gap-2 text-sm font-semibold">
                            <Scale className="size-4 text-muted-foreground" />
                            Units of measurement
                        </h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            Add the units requesters can pick from, with the
                            conversion back to the base unit.
                        </p>
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addUom}
                    >
                        <Plus />
                        Add UOM
                    </Button>
                </header>

                <div className="space-y-3 p-4">
                    <div className="hidden gap-2 px-1 text-xs font-medium text-muted-foreground sm:grid sm:grid-cols-12">
                        <span className="col-span-4">Unit</span>
                        <span className="col-span-3">
                            Equiv. in {data.base_uom || 'base'}
                        </span>
                        <span className="col-span-3">Unit price</span>
                        <span className="col-span-2 text-right">Default</span>
                    </div>

                    {data.uoms.map((uom) => (
                        <div
                            key={uom._key}
                            className="grid gap-2 rounded-lg border border-border/70 bg-background/60 p-3 sm:grid-cols-12 sm:items-center"
                        >
                            <div className="sm:col-span-4">
                                <Input
                                    list="standard-uom-list"
                                    value={uom.uom}
                                    onChange={(event) =>
                                        updateUom(
                                            uom._key,
                                            'uom',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Roll, Pcs, Box"
                                    aria-label="Unit of measurement"
                                />
                            </div>

                            <div className="sm:col-span-3">
                                <Input
                                    type="number"
                                    min="0.0001"
                                    step="any"
                                    value={uom.conversion_factor_to_base}
                                    onChange={(event) =>
                                        updateUom(
                                            uom._key,
                                            'conversion_factor_to_base',
                                            event.target.value,
                                        )
                                    }
                                    aria-label="Conversion factor to base unit"
                                />
                            </div>

                            <div className="sm:col-span-3">
                                <Input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={uom.unit_price}
                                    onChange={(event) =>
                                        updateUom(
                                            uom._key,
                                            'unit_price',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Optional"
                                    aria-label="Unit price"
                                />
                            </div>

                            <div className="flex items-center justify-between gap-2 sm:col-span-2 sm:justify-end">
                                <Button
                                    type="button"
                                    variant={
                                        uom.is_default ? 'default' : 'outline'
                                    }
                                    size="sm"
                                    onClick={() => makeDefaultUom(uom._key)}
                                    aria-pressed={uom.is_default}
                                >
                                    {uom.is_default ? 'Default' : 'Set'}
                                </Button>

                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="text-muted-foreground hover:text-destructive"
                                    onClick={() => removeUom(uom._key)}
                                    disabled={data.uoms.length <= 1}
                                    aria-label={`Remove ${uom.uom || 'unit'}`}
                                >
                                    <Trash2 />
                                </Button>
                            </div>
                        </div>
                    ))}

                    <InputError message={errors.uoms} />
                    {data.uoms.map((uom, position) => (
                        <InputError
                            key={`uom-error-${uom._key}`}
                            message={
                                errors[`uoms.${position}.uom`] ??
                                errors[
                                    `uoms.${position}.conversion_factor_to_base`
                                ] ??
                                errors[`uoms.${position}.unit_price`]
                            }
                        />
                    ))}
                </div>
            </section>

            <section className="overflow-hidden rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
                <header className="flex items-center justify-between gap-3 border-b border-border/70 bg-muted/40 px-4 py-3">
                    <div>
                        <h3 className="flex items-center gap-2 text-sm font-semibold">
                            <SlidersHorizontal className="size-4 text-muted-foreground" />
                            Default specifications
                        </h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            Pre-filled when a requester selects this item from
                            the catalog.
                        </p>
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                            setSpecs([
                                ...data.default_specifications,
                                specRow(),
                            ])
                        }
                    >
                        <Plus />
                        Add attribute
                    </Button>
                </header>

                <div className="space-y-3 p-4">
                    {data.default_specifications.length === 0 && (
                        <p className="text-sm text-muted-foreground">
                            No technical attributes configured yet.
                        </p>
                    )}

                    {data.default_specifications.map((spec, position) => (
                        <div key={spec._key} className="flex items-start gap-2">
                            <div className="w-1/3">
                                <Input
                                    value={spec.key}
                                    onChange={(event) =>
                                        updateSpec(
                                            spec._key,
                                            'key',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Attribute (e.g. Grade)"
                                    aria-label="Specification name"
                                />
                                <InputError
                                    message={
                                        errors[
                                            `default_specifications.${position}.key`
                                        ]
                                    }
                                />
                            </div>

                            <div className="flex-1">
                                <Input
                                    value={spec.value}
                                    onChange={(event) =>
                                        updateSpec(
                                            spec._key,
                                            'value',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Standard value (e.g. ASTM A615)"
                                    aria-label="Specification value"
                                />
                                <InputError
                                    message={
                                        errors[
                                            `default_specifications.${position}.value`
                                        ]
                                    }
                                />
                            </div>

                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="text-muted-foreground hover:text-destructive"
                                onClick={() =>
                                    setSpecs(
                                        data.default_specifications.filter(
                                            (row) => row._key !== spec._key,
                                        ),
                                    )
                                }
                                aria-label="Remove attribute"
                            >
                                <Trash2 />
                            </Button>
                        </div>
                    ))}
                </div>
            </section>

            <datalist id="standard-uom-list">
                {standardUoms.map((option) => (
                    <option key={option} value={option} />
                ))}
            </datalist>

            <div className="flex items-center gap-2">
                <Button type="submit" disabled={processing}>
                    {masterItem ? 'Save changes' : 'Create master item'}
                </Button>

                <Button variant="ghost" asChild>
                    <Link href={index()}>Cancel</Link>
                </Button>
            </div>
        </form>
    );
}

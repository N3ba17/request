export type MasterItemCategoryOption = {
    value: string;
    label: string;
};

export type MasterItemUom = {
    id: number;
    uom: string;
    conversion_factor_to_base: string;
    unit_price: string | null;
    is_default: boolean;
};

export type MasterItemSpecification = {
    key: string;
    value: string;
};

export type MasterItem = {
    id: number;
    code: string;
    name: string;
    category: string;
    category_label: string;
    description: string | null;
    base_uom: string;
    is_active: boolean;
    default_specifications: Record<string, string> | null;
    uoms?: MasterItemUom[];
    created_at: string;
    updated_at: string;
};

export type MasterItemSummary = {
    total: number;
    active: number;
    material: number;
    service: number;
    machine: number;
    multi_uom: number;
};

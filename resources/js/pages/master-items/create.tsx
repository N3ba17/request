import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import MasterItemForm from '@/components/master-item-form';
import { create, index } from '@/routes/master-items';
import type { MasterItemCategoryOption } from '@/types';

type Props = {
    categories: MasterItemCategoryOption[];
    standardUoms: string[];
};

export default function MasterItemsCreate({ categories, standardUoms }: Props) {
    return (
        <>
            <Head title="Create master item" />

            <div className="flex max-w-4xl flex-1 flex-col gap-6 p-4">
                <Heading
                    title="Create master item"
                    description="Add a catalog entry with its units of measurement and default specifications."
                />

                <MasterItemForm
                    categories={categories}
                    standardUoms={standardUoms}
                />
            </div>
        </>
    );
}

MasterItemsCreate.layout = {
    breadcrumbs: [
        {
            title: 'Master Data',
            href: index(),
        },
        {
            title: 'Create master item',
            href: create(),
        },
    ],
};

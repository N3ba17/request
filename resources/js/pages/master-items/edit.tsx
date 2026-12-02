import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import MasterItemForm from '@/components/master-item-form';
import { edit, index } from '@/routes/master-items';
import type { MasterItem, MasterItemCategoryOption } from '@/types';

type Props = {
    masterItem: MasterItem;
    categories: MasterItemCategoryOption[];
    standardUoms: string[];
};

export default function MasterItemsEdit({
    masterItem,
    categories,
    standardUoms,
}: Props) {
    return (
        <>
            <Head title={`Edit ${masterItem.code}`} />

            <div className="flex max-w-4xl flex-1 flex-col gap-6 p-4">
                <Heading
                    title="Edit master item"
                    description="Update the catalog entry, its units of measurement and default specifications."
                />

                <MasterItemForm
                    masterItem={masterItem}
                    categories={categories}
                    standardUoms={standardUoms}
                />
            </div>
        </>
    );
}

MasterItemsEdit.layout = (props: Props) => ({
    breadcrumbs: [
        {
            title: 'Master Data',
            href: index(),
        },
        {
            title: 'Edit master item',
            href: edit(props.masterItem),
        },
    ],
});

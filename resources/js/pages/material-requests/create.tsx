import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { create, index, store } from '@/routes/material-requests';
import type { MaterialRequestProject } from '@/types';

type ItemInput = {
    name: string;
    quantity: string;
    boq_number: string;
};

type FormData = {
    project_id: string;
    notes: string;
    items: ItemInput[];
};

const EMPTY_ITEM: ItemInput = {
    name: '',
    quantity: '1',
    boq_number: '',
};

export default function Create({
    projects,
}: {
    projects: MaterialRequestProject[];
}) {
    const { data, setData, post, processing, errors } = useForm<FormData>({
        project_id: '',
        notes: '',
        items: [{ ...EMPTY_ITEM }],
    });

    const fieldErrors = errors as Record<string, string | undefined>;

    const addItem = () => {
        setData('items', [...data.items, { ...EMPTY_ITEM }]);
    };

    const removeItem = (position: number) => {
        if (data.items.length === 1) {
            return;
        }

        setData(
            'items',
            data.items.filter((_, idx) => idx !== position),
        );
    };

    const updateItem = (
        position: number,
        field: keyof ItemInput,
        value: string,
    ) => {
        setData(
            'items',
            data.items.map((item, idx) =>
                idx === position ? { ...item, [field]: value } : item,
            ),
        );
    };

    const totalUnits = data.items.reduce(
        (sum, item) => sum + (Number.parseInt(item.quantity, 10) || 0),
        0,
    );

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post(store.url());
    };

    return (
        <>
            <Head title="New Material Request" />

            <div className="flex w-full max-w-4xl flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <Heading
                        title="New Material Request"
                        description="Select a project and list the materials or BOQ items you need."
                    />

                    <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="w-fit shrink-0"
                    >
                        <Link href={index()} prefetch>
                            <ArrowLeft data-icon="inline-start" />
                            Back to requests
                        </Link>
                    </Button>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                    <Card className="gap-0 overflow-hidden border-border/70 bg-card/40 py-0 shadow-none">
                        <CardHeader className="border-b border-border/70 px-5 py-4">
                            <CardTitle className="text-sm font-semibold">
                                Project & context
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Choose the destination project and add optional
                                delivery instructions.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="flex flex-col gap-5 p-5">
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="project_id">Project</Label>
                                <Select
                                    value={data.project_id}
                                    onValueChange={(value) =>
                                        setData('project_id', value)
                                    }
                                >
                                    <SelectTrigger
                                        id="project_id"
                                        className="w-full"
                                        aria-invalid={Boolean(
                                            fieldErrors.project_id,
                                        )}
                                    >
                                        <SelectValue placeholder="Select a project" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {projects.map((project) => (
                                                <SelectItem
                                                    key={project.id}
                                                    value={String(project.id)}
                                                >
                                                    {project.name}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                <InputError message={fieldErrors.project_id} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <div className="flex items-center justify-between gap-2">
                                    <Label htmlFor="notes">Notes</Label>
                                    <span className="text-xs text-muted-foreground tabular-nums">
                                        {data.notes.length}/1000
                                    </span>
                                </div>
                                <textarea
                                    id="notes"
                                    rows={3}
                                    maxLength={1000}
                                    value={data.notes}
                                    onChange={(event) =>
                                        setData('notes', event.target.value)
                                    }
                                    placeholder="Optional site zone, delivery date target, or urgency notes…"
                                    aria-invalid={Boolean(fieldErrors.notes)}
                                    className="flex min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:ring-destructive/40"
                                />
                                <InputError message={fieldErrors.notes} />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="gap-0 overflow-hidden border-border/70 bg-card/40 py-0 shadow-none">
                        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-border/70 px-5 py-4">
                            <div className="flex flex-col gap-1">
                                <CardTitle className="text-sm font-semibold">
                                    Line items
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Specify each requested material, BOQ
                                    reference, and quantity.
                                </CardDescription>
                            </div>

                            <Badge
                                variant="secondary"
                                className="rounded-full tabular-nums"
                            >
                                {data.items.length}{' '}
                                {data.items.length === 1 ? 'item' : 'items'} ·{' '}
                                {totalUnits}{' '}
                                {totalUnits === 1 ? 'unit' : 'units'}
                            </Badge>
                        </CardHeader>

                        <CardContent className="flex flex-col gap-3 p-5">
                            <div className="hidden grid-cols-12 gap-3 px-1 text-xs font-medium text-muted-foreground md:grid">
                                <span className="col-span-6">Item name</span>
                                <span className="col-span-3">BOQ number</span>
                                <span className="col-span-2">Quantity</span>
                                <span className="col-span-1 text-right">
                                    <span className="sr-only">Remove</span>
                                </span>
                            </div>

                            <div className="flex flex-col gap-3">
                                {data.items.map((item, position) => {
                                    const nameError =
                                        fieldErrors[`items.${position}.name`];
                                    const boqError =
                                        fieldErrors[
                                            `items.${position}.boq_number`
                                        ];
                                    const qtyError =
                                        fieldErrors[
                                            `items.${position}.quantity`
                                        ];

                                    return (
                                        <div
                                            key={position}
                                            className="grid grid-cols-1 gap-3 rounded-lg border border-border/70 bg-background/60 p-3 md:grid-cols-12 md:items-start md:border-0 md:bg-transparent md:p-0"
                                        >
                                            <div className="flex flex-col gap-1.5 md:col-span-6">
                                                <Label
                                                    htmlFor={`item-name-${position}`}
                                                    className="md:sr-only"
                                                >
                                                    Item name
                                                </Label>
                                                <Input
                                                    id={`item-name-${position}`}
                                                    value={item.name}
                                                    onChange={(event) =>
                                                        updateItem(
                                                            position,
                                                            'name',
                                                            event.target.value,
                                                        )
                                                    }
                                                    placeholder="e.g. Portland Cement 50kg"
                                                    aria-invalid={Boolean(
                                                        nameError,
                                                    )}
                                                />
                                                <InputError
                                                    message={nameError}
                                                />
                                            </div>

                                            <div className="flex flex-col gap-1.5 md:col-span-3">
                                                <Label
                                                    htmlFor={`item-boq-${position}`}
                                                    className="md:sr-only"
                                                >
                                                    BOQ number
                                                </Label>
                                                <Input
                                                    id={`item-boq-${position}`}
                                                    value={item.boq_number}
                                                    onChange={(event) =>
                                                        updateItem(
                                                            position,
                                                            'boq_number',
                                                            event.target.value,
                                                        )
                                                    }
                                                    placeholder="Optional"
                                                    aria-invalid={Boolean(
                                                        boqError,
                                                    )}
                                                />
                                                <InputError
                                                    message={boqError}
                                                />
                                            </div>

                                            <div className="flex flex-col gap-1.5 md:col-span-2">
                                                <Label
                                                    htmlFor={`item-qty-${position}`}
                                                    className="md:sr-only"
                                                >
                                                    Quantity
                                                </Label>
                                                <Input
                                                    id={`item-qty-${position}`}
                                                    type="number"
                                                    min={1}
                                                    value={item.quantity}
                                                    onChange={(event) =>
                                                        updateItem(
                                                            position,
                                                            'quantity',
                                                            event.target.value,
                                                        )
                                                    }
                                                    className="tabular-nums"
                                                    aria-invalid={Boolean(
                                                        qtyError,
                                                    )}
                                                />
                                                <InputError
                                                    message={qtyError}
                                                />
                                            </div>

                                            <div className="flex justify-end md:col-span-1">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() =>
                                                        removeItem(position)
                                                    }
                                                    disabled={
                                                        data.items.length === 1
                                                    }
                                                    aria-label={`Remove item ${position + 1}`}
                                                    className="text-muted-foreground hover:text-destructive"
                                                >
                                                    <Trash2 />
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <InputError message={fieldErrors.items} />

                            <div className="pt-1">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={addItem}
                                >
                                    <Plus data-icon="inline-start" />
                                    Add line item
                                </Button>
                            </div>
                        </CardContent>

                        <CardFooter className="justify-between gap-3 border-t border-border/70 bg-muted/20 px-5 py-4">
                            <Button variant="ghost" asChild>
                                <Link href={index()}>Cancel</Link>
                            </Button>

                            <Button type="submit" disabled={processing}>
                                {processing && (
                                    <Spinner data-icon="inline-start" />
                                )}
                                {processing ? 'Submitting…' : 'Submit request'}
                            </Button>
                        </CardFooter>
                    </Card>
                </form>
            </div>
        </>
    );
}

Create.layout = {
    breadcrumbs: [
        { title: 'Material Requests', href: index() },
        { title: 'New Material Request', href: create() },
    ],
};

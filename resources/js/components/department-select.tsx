import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { Department } from '@/types';

type Props = {
    id?: string;
    value: string;
    departments: Department[];
    onChange: (value: string) => void;
};

export default function DepartmentSelect({
    id,
    value,
    departments,
    onChange,
}: Props) {
    return (
        <Select value={value} onValueChange={onChange}>
            <SelectTrigger id={id} className="w-full">
                <SelectValue placeholder="Select a department" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="none">No department</SelectItem>
                {departments.map((department) => (
                    <SelectItem
                        key={department.id}
                        value={String(department.id)}
                    >
                        {department.name}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

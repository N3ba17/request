import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { Role } from '@/types';

type Props = {
    id?: string;
    value: string;
    roles: Role[];
    onChange: (value: string) => void;
};

export default function RoleSelect({ id, value, roles, onChange }: Props) {
    return (
        <Select value={value} onValueChange={onChange}>
            <SelectTrigger id={id} className="w-full">
                <SelectValue placeholder="Select a role" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="none">No role</SelectItem>
                {roles.map((role) => (
                    <SelectItem key={role.id} value={String(role.id)}>
                        {role.name}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

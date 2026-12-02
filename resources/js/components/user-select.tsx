import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { User } from '@/types';

type Props = {
    id?: string;
    value: string;
    users: User[];
    onChange: (value: string) => void;
};

export default function UserSelect({ id, value, users, onChange }: Props) {
    return (
        <Select value={value} onValueChange={onChange}>
            <SelectTrigger id={id} className="w-full">
                <SelectValue placeholder="Select a user" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="none">Unassigned</SelectItem>
                {users.map((user) => (
                    <SelectItem key={user.id} value={String(user.id)}>
                        {user.name}
                        {user.role ? ` — ${user.role.name}` : ''}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

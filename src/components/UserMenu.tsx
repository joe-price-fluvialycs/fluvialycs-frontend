import { useClerk, useUser } from "@clerk/clerk-react";
import { LogOut } from "lucide-react";
import { Avatar, AvatarFallback } from "./ui/avatar";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "./ui/dropdown-menu";

export function UserMenu() {
	const { user } = useUser();
	const { signOut } = useClerk();

	const firstName = user?.firstName ?? "";
	const lastName = user?.lastName ?? "";
	const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<button
					type="button"
					className="flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary"
				>
					<Avatar className="h-8 w-8 cursor-pointer">
						<AvatarFallback className="bg-primary text-xs text-primary-foreground">
							{initials}
						</AvatarFallback>
					</Avatar>
					<span className="hidden text-sm font-medium sm:inline">
						{firstName} {lastName}
					</span>
				</button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-48">
				<DropdownMenuItem onClick={() => signOut()}>
					<LogOut className="mr-2 h-4 w-4" />
					Sign out
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

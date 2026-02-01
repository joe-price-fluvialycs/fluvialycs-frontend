type SettingsItemProps = {
	label: string;
	description?: string;
	children: React.ReactNode;
};

export function SettingsItem({
	label,
	description,
	children,
}: SettingsItemProps) {
	return (
		<div className="flex items-center justify-between gap-4">
			<div className="space-y-0.5">
				<p className="text-sm font-medium">{label}</p>
				{description && (
					<p className="text-xs text-muted-foreground">{description}</p>
				)}
			</div>
			<div className="shrink-0">{children}</div>
		</div>
	);
}

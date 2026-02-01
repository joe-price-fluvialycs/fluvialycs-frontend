import { Loader2, MapPin, Search } from "lucide-react";
import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import type { MapboxSuggestion } from "@/lib/mapbox";

type MapSearchBarProps = {
	suggestions: MapboxSuggestion[];
	onQueryChange: (query: string) => void;
	onSelect: (suggestion: MapboxSuggestion) => void;
	isLoading?: boolean;
};

export function MapSearchBar({
	suggestions,
	onQueryChange,
	onSelect,
	isLoading = false,
}: MapSearchBarProps) {
	const [query, setQuery] = useState("");
	const [dismissed, setDismissed] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);

	function handleChange(value: string) {
		setQuery(value);
		setDismissed(false);
		onQueryChange(value);
	}

	function handleSelect(suggestion: MapboxSuggestion) {
		setQuery(suggestion.name);
		setDismissed(true);
		onSelect(suggestion);
	}

	const showDropdown = !dismissed && (suggestions.length > 0 || isLoading);

	return (
		<div className="relative">
			<div className="relative">
				<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
				<Input
					ref={inputRef}
					type="text"
					placeholder="Search for an address..."
					value={query}
					onChange={(e) => handleChange(e.target.value)}
					onFocus={() => setDismissed(false)}
					onBlur={() => {
						// Delay to allow click on suggestion
						setTimeout(() => setDismissed(true), 200);
					}}
					className="w-[calc(100vw-5rem)] bg-background pl-9 shadow-lg sm:w-72"
				/>
			</div>
			{showDropdown && (
				<div
					role="listbox"
					className="absolute z-20 mt-1 w-[calc(100vw-5rem)] overflow-hidden rounded-md border bg-popover shadow-lg sm:w-72"
				>
					{isLoading && suggestions.length === 0 ? (
						<div className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground">
							<Loader2 className="h-3 w-3 animate-spin" />
							Searching...
						</div>
					) : (
						suggestions.map((suggestion) => (
							<div key={suggestion.mapbox_id}>
								<button
									type="button"
									className="flex min-h-11 w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-accent"
									onMouseDown={(e) => e.preventDefault()}
									onClick={() => handleSelect(suggestion)}
								>
									<MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
									<div>
										<p className="font-medium">{suggestion.name}</p>
										<p className="text-xs text-muted-foreground">
											{suggestion.place_formatted}
										</p>
									</div>
								</button>
							</div>
						))
					)}
				</div>
			)}
		</div>
	);
}

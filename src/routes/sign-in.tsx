import { SignIn } from "@clerk/clerk-react";
import { createFileRoute } from "@tanstack/react-router";
import background from "../assets/background.svg";
import { FluvialycsLogo } from "../components/FluvialycsLogo";
import { ThemeToggle } from "../components/ThemeToggle";
import { useClerkAppearance } from "../hooks/useClerkAppearance";

export const Route = createFileRoute("/sign-in")({
	component: SignInPage,
});

function SignInPage() {
	const clerkAppearance = useClerkAppearance();

	return (
		<div className="flex min-h-screen bg-background text-foreground">
			<div className="fixed right-4 top-4 z-50 rounded-full bg-muted shadow-sm">
				<ThemeToggle />
			</div>
			<div className="flex flex-2 flex-col items-center justify-center px-8">
				<FluvialycsLogo className="mb-8 h-16 w-auto" aria-label="Fluvialycs" />
				<SignIn
					routing="hash"
					fallback={
						<div className="flex h-40 items-center justify-center">
							<div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
						</div>
					}
					appearance={clerkAppearance}
				/>
			</div>
			<div
				className="relative hidden flex-3 bg-cover bg-center lg:block"
				style={{ backgroundImage: `url(${background})` }}
			>
				<div className="absolute inset-0 flex items-center justify-center bg-black/50">
					<p className="max-w-md text-center text-3xl font-bold text-white">
						Don&apos;t let the next flood hit you without warning
					</p>
				</div>
			</div>
		</div>
	);
}

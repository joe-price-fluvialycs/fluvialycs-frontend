import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";

import "@fontsource/chakra-petch/400.css";
import "@fontsource/chakra-petch/500.css";
import "@fontsource/chakra-petch/600.css";
import "@fontsource/chakra-petch/700.css";

import { useAuth } from "@clerk/clerk-react";
import type { QueryClient } from "@tanstack/react-query";
import { AppNav } from "../components/AppNav";
import { Toaster } from "../components/ui/sonner";
import { ThemeProvider } from "../hooks/useTheme";
import ClerkProvider from "../integrations/clerk/provider";
import { themeScript } from "../lib/theme-script";
import appCss from "../styles.css?url";

interface MyRouterContext {
	queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
			{ title: "Fluvialycs" },
		],
		links: [{ rel: "stylesheet", href: appCss }],
	}),

	shellComponent: RootDocument,
	component: RootComponent,
});

function RootComponent() {
	return <Outlet />;
}

function AppLayout({ children }: { children: React.ReactNode }) {
	const { isSignedIn, isLoaded } = useAuth();

	if (!isLoaded) {
		return (
			<div className="flex h-screen items-center justify-center">
				<div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
			</div>
		);
	}

	return (
		<>
			<AppNav />
			<main className={isSignedIn ? "pt-14" : ""}>{children}</main>
		</>
	);
}

function RootDocument({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: inline theme script prevents FOUC */}
				<script dangerouslySetInnerHTML={{ __html: themeScript }} />
				<HeadContent />
			</head>
			<body>
				<ClerkProvider>
					<ThemeProvider>
						<AppLayout>{children}</AppLayout>
						<Toaster />
					</ThemeProvider>
				</ClerkProvider>
				<Scripts />
			</body>
		</html>
	);
}

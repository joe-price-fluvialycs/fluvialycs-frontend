import { useAuth } from "@clerk/clerk-react";
import { useMemo } from "react";
import { createApiClient } from "../lib/api";

export function useApiClient() {
	const { getToken } = useAuth();

	return useMemo(() => createApiClient(() => getToken()), [getToken]);
}

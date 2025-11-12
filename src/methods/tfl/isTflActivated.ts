import { z } from "zod";

// TODO: Give this a better name
interface ContainsIsActivated {
	IsTFLActivated: boolean;
}

export const ZIsActivated = z
	.union([
		z.boolean(),
		z.object({ is_activated: z.boolean() }),
		z.object({ IsTFLActivated: z.boolean() }),
	])
	.transform((v) =>
		typeof v === "boolean"
			? v
			: "is_activated" in v
				? v.is_activated
				: (v as ContainsIsActivated).IsTFLActivated,
	);

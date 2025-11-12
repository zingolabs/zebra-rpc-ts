import { z } from "zod";

export const ZBlockchainInfo = z
	.object({
		chain: z.string(), // TODO: This should be typed
		blocks: z.number().int().nonnegative(),
		bestblockhash: z.string().optional(),
	})
	.loose();

export type BlockchainInfo = z.infer<typeof ZBlockchainInfo>;

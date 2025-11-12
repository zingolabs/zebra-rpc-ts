import type { z } from "zod";
import { type BlockchainInfo, ZBlockchainInfo } from "./methods/blockchainInfo";
import { ZIsActivated } from "./methods/tfl/isTflActivated";
import { ZRoster } from "./schemas/tfl";
import {
	type TFLStakerZats,
	type TFLStakerZec,
	toZecString,
} from "./types/common";

type JsonRpcId = number | string;
type JsonRpcRequest = {
	jsonrpc: "2.0";
	method: string;
	params?: unknown;
	id: JsonRpcId;
};

type JsonRpcError = { code: number; message: string; data?: unknown };
type JsonRpcSuccess<T> = { jsonrpc: "2.0"; result: T; id: JsonRpcId };
type JsonRpcFailure = {
	jsonrpc: "2.0";
	error: JsonRpcError;
	id: JsonRpcId | null;
};

export class ZebraClient {
	/**
	 * Constructs a new ZebraClient instance.
	 * @param {string} url - The URL of the Zebra JSON-RPC server.
	 * @param {Object} [opts] - Optional configuration object.
	 * @param {Object} [opts.headers] - Optional headers to include in JSON-RPC requests.
	 * @param {Function} [opts.fetchImpl] - Optional custom fetch implementation. Useful for testing.
	 * @param {number} [opts.timeoutMs] - Optional timeout in milliseconds.
	 */
	constructor(
		private url: string,
		private opts: {
			headers?: Record<string, string>;
			fetchImpl?: typeof fetch;
			timeoutMs?: number;
		} = {},
	) {}

	// TFL superset methods
	private static readonly RPC_TFL_IS_ACTIVATED = "is_tfl_activated";
	private static readonly RPC_TFL_ROSTER_ZATS = "get_tfl_roster_zats";

	private async call<Out>(
		method: string,
		params: unknown,
		outSchema: z.ZodType<Out>,
		id: JsonRpcId = Date.now(),
	): Promise<Out> {
		const controller = new AbortController();
		const timer =
			this.opts.timeoutMs != null
				? setTimeout(() => controller.abort(), this.opts.timeoutMs)
				: undefined;

		try {
			const req: JsonRpcRequest = { jsonrpc: "2.0", method, params, id };

			const res = await (this.opts.fetchImpl ?? fetch)(this.url, {
				method: "POST",
				headers: {
					"content-type": "application/json",
					...(this.opts.headers ?? {}),
				},
				body: JSON.stringify(req),
				signal: controller.signal,
			});

			const json = (await res.json()) as
				| JsonRpcSuccess<unknown>
				| JsonRpcFailure;

			if ("error" in json) {
				const err = new Error(json.error.message);

				// TODO: double check this cast is correct
				(err as Error & JsonRpcError).code = json.error.code;
				(err as Error & JsonRpcError).data = json.error.data;
				throw err;
			}

			return outSchema.parse(json.result);
		} finally {
			if (timer) clearTimeout(timer);
		}
	}

	async getBlockchainInfo(): Promise<BlockchainInfo> {
		return this.call("getblockchaininfo", [], ZBlockchainInfo);
	}

	/** Returns true/false if TFL is activated, or null on RPC/shape error (mirrors Rust Option<bool>) */
	async isTflActivated(): Promise<boolean | null> {
		try {
			return await this.call(
				ZebraClient.RPC_TFL_IS_ACTIVATED,
				[],
				ZIsActivated,
			);
		} catch (_e) {
			// TODO: the TFL wrapper should return a boolean, and not a null
			// TODO: handle error properly
			return null;
		}
	}

	/** Returns roster in zats (bigint), or null on error (mirrors Option<Vec<_>>) */
	async getTflRosterZats(): Promise<TFLStakerZats[] | null> {
		try {
			const roster = await this.call(
				ZebraClient.RPC_TFL_ROSTER_ZATS,
				[],
				ZRoster,
			);
			return roster;
		} catch {
			return null;
		}
	}

	/** Returns roster in ZEC, or null on error */
	async getTflRosterZec(): Promise<TFLStakerZec[] | null> {
		const zats = await this.getTflRosterZats();
		if (!zats) return null;
		return zats.map(({ id, stakeZats }) => ({
			id,
			stakeZec: toZecString(stakeZats),
		}));
	}
}

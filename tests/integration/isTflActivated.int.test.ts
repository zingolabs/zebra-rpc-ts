import { beforeAll, describe, expect, it } from "vitest";
import { ZebraClient } from "../../src";
import { basic_auth } from "../helpers/auth";

const ZURL = process.env.ZEBRA_URL ?? "http://127.0.0.1:8232";
const ZUSER = process.env.ZEBRA_USER ?? "";
const ZPASS = process.env.ZEBRA_PASS ?? "";

let client: ZebraClient;

beforeAll(() => {
	const headers: Record<string, string> = {};
	if (ZUSER || ZPASS) headers.Authorization = basic_auth(ZUSER, ZPASS);
	client = new ZebraClient(ZURL, { headers, timeoutMs: 10_000 });
});

describe("ZebraClient (integration) - isTflActivated", () => {
	it("returns boolean if available, or null if the TFL service isn't exposed", async () => {
		const val = await client.isTflActivated();
		console.log(val);
		expect(typeof val === "boolean").toBe(true);
	});
});

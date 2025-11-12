/**
 * Creates a basic authorization token from a username and password.
 * @param {string} user - The username to use for the token.
 * @param {string} pass - The password to use for the token.
 * @returns {string} The basic authorization token.
 */
export function basic_auth(user: string, pass: string): string {
	return `Basic ${Buffer.from(`${user}:${pass}`, "utf8").toString("base64")}`;
}

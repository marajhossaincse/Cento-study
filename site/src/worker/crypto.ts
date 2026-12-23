// Small crypto helpers on top of Web Crypto.

const encoder = new TextEncoder();

export function b64url(bytes: ArrayBuffer | Uint8Array): string {
	let s = "";
	for (const b of new Uint8Array(bytes)) {
		s += String.fromCharCode(b);
	}
	return btoa(s).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function fromB64url(s: string): Uint8Array<ArrayBuffer> | null {
	try {
		const bin = atob(s.replaceAll("-", "+").replaceAll("_", "/"));
		const out = new Uint8Array(bin.length);
		for (let i = 0; i < bin.length; i++) {
			out[i] = bin.charCodeAt(i);
		}
		return out;
	} catch {
		return null;
	}
}

export async function sha256(text: string): Promise<ArrayBuffer> {
	return crypto.subtle.digest("SHA-256", encoder.encode(text));
}

/** Constant-time string comparison (hash both sides to equal length first). */
export async function safeEqual(a: string, b: string): Promise<boolean> {
	const [ha, hb] = await Promise.all([sha256(a), sha256(b)]);
	return crypto.subtle.timingSafeEqual(ha, hb);
}

// ---------- passwords ----------

// PBKDF2-SHA256. 50,000 iterations takes about 4 ms, inside the free plan's 10 ms CPU
// limit per request. Generated passwords carry about 59 bits of randomness on top.
export const PBKDF2_ITERATIONS = 50_000;

// No i, l, o, 0 or 1, so passwords are easy to read aloud and type.
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

/** A random password like "k7tm-x3qa-9fhd" (12 characters, about 59 bits). */
export function generatePassword(): string {
	const out: Array<string> = [];
	const limit = 256 - (256 % ALPHABET.length); // rejection sampling keeps it uniform
	while (out.length < 12) {
		for (const b of crypto.getRandomValues(new Uint8Array(16))) {
			if (b < limit && out.length < 12) {
				out.push(ALPHABET[b % ALPHABET.length] ?? "");
			}
		}
	}
	return `${out.slice(0, 4).join("")}-${out.slice(4, 8).join("")}-${out.slice(8).join("")}`;
}

/** Students may type a generated password with or without dashes, spaces or capitals. */
export function normalisePassword(p: string): string {
	return p.toLowerCase().replaceAll(/[\s-]/g, "");
}

export interface PasswordHash {
	salt: string;
	hash: string;
	iterations: number;
}

async function derive(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number): Promise<ArrayBuffer> {
	const key = await crypto.subtle.importKey("raw", encoder.encode(normalisePassword(password)), "PBKDF2", false, ["deriveBits"]);
	return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
}

export async function hashPassword(password: string): Promise<PasswordHash> {
	const salt = crypto.getRandomValues(new Uint8Array(16));
	const bits = await derive(password, salt, PBKDF2_ITERATIONS);
	return { salt: b64url(salt), hash: b64url(bits), iterations: PBKDF2_ITERATIONS };
}

export async function verifyPassword(password: string, stored: PasswordHash): Promise<boolean> {
	const salt = fromB64url(stored.salt);
	const expected = fromB64url(stored.hash);
	if (!salt || !expected) {
		return false;
	}
	const bits = await derive(password, salt, stored.iterations);
	return bits.byteLength === expected.byteLength && crypto.subtle.timingSafeEqual(bits, expected);
}

/** Spend the same time as a real check, so unknown usernames are not revealed by timing. */
export async function dummyVerify(password: string): Promise<void> {
	await derive(password, new Uint8Array(16), PBKDF2_ITERATIONS);
}

// ---------- HMAC ----------

export async function hmacKey(secret: string): Promise<CryptoKey> {
	return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function hmacSign(key: CryptoKey, data: string): Promise<string> {
	return b64url(await crypto.subtle.sign("HMAC", key, encoder.encode(data)));
}

export async function hmacVerify(key: CryptoKey, data: string, sig: string): Promise<boolean> {
	const bytes = fromB64url(sig);
	return bytes !== null && crypto.subtle.verify("HMAC", key, bytes, encoder.encode(data));
}

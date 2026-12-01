import "server-only";

/**
 * Replace the bodies with your user store or identity provider. The rest of the starter only depends
 * on these three functions and types, so nothing else needs to change.
 *
 * Store password hashes with a slow, salted hash (argon2id or bcrypt), compare in constant time, and
 * return the same result for "unknown email" and "wrong password" so accounts cannot be enumerated.
 */
export type User = { id: string; name: string; role: "user" | "admin" };

export async function authenticate(_email: string, _password: string): Promise<User | null> {
  throw new Error("Implement authenticate() in lib/users.ts (verify the password hash against your user store)");
}

export async function findUserById(_id: string): Promise<User | null> {
  throw new Error("Implement findUserById() in lib/users.ts");
}

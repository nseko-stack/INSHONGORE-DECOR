export async function getCachedJson<T>(key: string): Promise<T | null> {
  void key;
  return null;
}

export async function setCachedJson(
  key: string,
  value: unknown,
  ttlSeconds = 300
): Promise<void> {
  void key;
  void value;
  void ttlSeconds;
}

export async function deleteCachedKeys(...keys: string[]): Promise<void> {
  void keys;
}

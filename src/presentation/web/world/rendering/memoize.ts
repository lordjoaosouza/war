export function memoize<Key, Value extends object>(create: (key: Key) => Value): (key: Key) => Value {
  const created = new Map<Key, Value>();
  return (key) => {
    const ready = created.get(key);
    if (ready) return ready;
    const value = create(key);
    created.set(key, value);
    return value;
  };
}

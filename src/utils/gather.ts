type Waiting<T> = { resolve: (value: T | null) => void; reject: (reason: unknown) => void };

/**
 * Turns many small questions into a few big ones: everything asked within `wait` milliseconds goes out together, at
 * most `most` keys at a time. A key without an answer gives null.
 */
export function gather<T>(ask: (keys: string[]) => Promise<Map<string, T>>, { wait = 20, most = 200 } = {}): (key: string) => Promise<T | null> {
  let waiting = new Map<string, Waiting<T>[]>();
  let timer: ReturnType<typeof setTimeout> | null = null;

  const send = () => {
    const all = [...waiting];
    waiting = new Map();
    timer = null;
    for (let start = 0; start < all.length; start += most) {
      const part = all.slice(start, start + most);
      ask(part.map(([key]) => key)).then(
        (answers) => part.forEach(([key, askers]) => askers.forEach((one) => one.resolve(answers.get(key) ?? null))),
        (error) => part.forEach(([, askers]) => askers.forEach((one) => one.reject(error))),
      );
    }
  };

  return (key) =>
    new Promise((resolve, reject) => {
      waiting.set(key, [...(waiting.get(key) ?? []), { resolve, reject }]);
      timer ??= setTimeout(send, wait);
    });
}

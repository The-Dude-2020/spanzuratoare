const TIMEOUT = 8000;

export class ApiError extends Error {
  constructor({ status = 0, code = '', message = '', network = false } = {}) {
    super(message);
    Object.assign(this, { status, code, network });
  }
}

/* URLs stay relative, so the game works at the root and under a path prefix. */
export function createApi(fetcher = (...args) => fetch(...args)) {
  async function call(url, body) {
    const options = { cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT) };
    if (body) Object.assign(options, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    let response;
    let data;
    try {
      response = await fetcher(url, options);
      data = await response.json();
    } catch {
      throw new ApiError({ network: true });
    }
    if (response.ok) return data;
    if (!data?.code) throw new ApiError({ status: response.status, network: true });
    throw new ApiError({ status: response.status, code: data.code, message: data.error });
  }
  const one = id => `api/games/${encodeURIComponent(id)}`;
  return {
    create: body => call('api/games', body),
    get: id => call(one(id)),
    guess: (id, letter) => call(`${one(id)}/guesses`, { letter }),
    hint: id => call(`${one(id)}/hint`, {}),
  };
}

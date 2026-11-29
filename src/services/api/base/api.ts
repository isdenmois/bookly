import { createApi } from './create-api';

/**
 * React Native's `fetch` typings do not ship the DOM `RequestRedirect` union.
 */
export type RequestRedirect = 'error' | 'follow' | 'manual';

type ParamsFunction<Params> = (params: Params) => Promise<any>;

export type Pagination<T> = T & { page: number };

/** The callable produced by `create`. */
export type ApiFunction<Fn extends (...args: any[]) => any, Out> = (...args: Parameters<Fn>) => Promise<Out>;

interface ApiCreator {
  /**
   * Creates GET request
   * @param url - URL
   * @param cache - allows save response to in-memory cache
   * @example api.get('/')
   * @example api.get('/', true)
   */
  get<T extends (...args: any[]) => any>(url: string, cache?: boolean): API<T>;
  get<Params>(url: string, cache?: boolean): API<ParamsFunction<Params>>;

  /**
   * Creates POST request
   * @param url - URL
   * @example api.post('/')
   */
  post<T extends (...args: any[]) => any>(url: string): API<T>;

  /**
   * Creates PUT request
   * @param url - URL
   * @example api.put('/')
   */
  put<T extends (...args: any[]) => any>(url: string): API<T>;
}

export const api: ApiCreator = {
  get(url: string, cache?: boolean) {
    return new APIBuilder('GET', url, cache);
  },
  post(url: string) {
    return new APIBuilder('POST', url);
  },
  put(url: string) {
    return new APIBuilder('PUT', url);
  },
} as any;

/**
 * Typed builder for a request schema. `Fn` carries the request parameters and
 * `Out` the mapped response, so `create()` returns a callable whose result type
 * follows the `response()` mapper.
 */
export interface API<Fn extends (...args: any[]) => any, Out = any> {
  /**
   * Defines Content-Type header for request
   * @default 'application/json'
   * @param type - header value
   * @example api.get('/').contentType('application/xml')
   */
  contentType(type: string): API<Fn, Out>;

  /**
   * Marks schema as auth required
   * @example api.get('/').withAuth()
   */
  withAuth(): API<Fn, Out>;

  /**
   * Allows use auth but without requiring
   * @example api.get('/').withAuth()
   */
  withPassiveAuth(): API<Fn, Out>;

  /**
   * Disable parsing JSON
   * @example api.get('/').withAuth()
   */
  notParse(): API<Fn, Out>;

  /**
   * Sets request redirect options for fetch
   * @param redirect - header value
   * @example api.get('/').redirect('manual')
   */
  redirect(redirect: RequestRedirect): API<Fn, Out>;

  /**
   * Adds param to query params
   * @param param - param name
   * @example
   * getWork = createApi(api.get('/work').query('id'))
   *
   * getWork({id: 1, q: 2}) // Will send request to /work?id=1 and ignore q param
   */
  query(param: string): API<Fn, Out>;

  /**
   * Creates query params from execute function arguments
   * @param map - function that creates query params
   * @example
   * schema = api
   *   .get('/login')
   *   .query((login, password) => ({ login, password }))
   * login = createApi(schema)
   *
   * login('user', 'pass') // Will send request to /login?user=user&password=pass
   */
  query(map: (...args: any[]) => Record<string, unknown>): API<Fn, Out>;

  /**
   * Picks fields
   * @param fields - fields list to pick
   * @example
   * api
   *   .get('/search')
   *   .query(['bookId', 'sort'])
   */
  query(fields: string[]): API<Fn, Out>;

  /**
   * Maps value and adds param to query params
   * @param param - param name
   * @param map - function that maps param value
   * @example
   * schema = api
   *   .get('/search')
   *   .query('q', q => q.trim().replace(' ', '+'))
   * search = createApi(schema)
   *
   * search({ q: 'stephen king ' }) // Will send request to /search?q=stephen+king
   */
  query(param: string, map: string | ((value: any) => unknown)): API<Fn, Out>;

  /**
   * Creates body from execute function arguments
   * @param map - function that creates body
   * @example
   * schema = api
   *   .post('/login')
   *   .body((login, password) => ({ login, password }))
   * login = createApi(schema)
   *
   * login('user', 'pass') // Will send request to /login with body: user=user&password=pass
   */
  body(map: (...args: any[]) => unknown): API<Fn, Out>;

  /**
   * Filters array before response mapping
   * @param predicate - Filter predicate
   */
  filterBefore(predicate: (item: any) => boolean): API<Fn, Out>;

  /**
   * Map response with map schema or function. The `data` argument is the raw,
   * unvalidated remote payload, so it stays `any`; the returned `T` is the
   * typed result callers receive.
   * @param object - map schema
   * @example api.get('/').response({id: 'work_id'})
   */
  response<T>(map: (data: any) => T): API<Fn, T>;
  response<T>(map: Record<string, string | ((data: any) => unknown)>): API<Fn, T>;

  /**
   * Filter mapped result
   * @param fn - Filter predicate
   * @example
   * schema = api
   *   .get('/books')
   *   .filter('thumbnail') // Only books with thumbnail
   */
  filter(predicate: (item: any) => boolean): API<Fn, Out>;

  create(baseUrl: string): ApiFunction<Fn, Out>;
}

export interface Schema {
  baseUrl?: string;
  method: string;
  url: string;
  cache?: boolean;
  headers?: Record<string, string>;
  redirect?: RequestRedirect;
  response?: any | ((data: any) => unknown) | Record<string, unknown>;
  query?: unknown;
  body?: (...args: any[]) => unknown;
  notParse?: boolean;
  needAuth?: boolean;
  passiveAuth?: boolean;
  filter?: (item: any) => boolean;
  filterBefore?: (item: any) => boolean;
}

class APIBuilder {
  r: Schema = {} as Schema;

  constructor(method: string, url: string, cache?: boolean) {
    this.r.method = method;
    this.r.url = url;
    this.r.cache = cache;
  }

  baseUrl(url: string) {
    this.r.baseUrl = url;
    return this;
  }

  withAuth(): this {
    this.r.needAuth = true;
    return this;
  }

  withPassiveAuth(): this {
    this.r.passiveAuth = true;
    return this;
  }

  notParse(): this {
    this.r.notParse = true;
    return this;
  }

  contentType(type: string) {
    this.r.headers = this.r.headers || {};
    this.r.headers['Content-Type'] = type;
    return this;
  }

  redirect(redirect: RequestRedirect) {
    this.r.redirect = redirect;
    return this;
  }

  query(param: any, map?: any) {
    if (typeof param === 'function' || Array.isArray(param)) {
      this.r.query = param;
      return this;
    }
    const query = (this.r.query as Record<string, unknown>) || {};

    query[param] = map || param;
    this.r.query = query;

    return this;
  }

  body(map: (...args: any[]) => unknown) {
    this.r.body = map;
    return this;
  }

  response(map: unknown) {
    this.r.response = map as Schema['response'];
    return this;
  }

  filter(fn: (item: any) => boolean) {
    this.r.filter = fn;
    return this;
  }

  filterBefore(fn: (item: any) => boolean) {
    this.r.filterBefore = fn;
    return this;
  }

  create(baseUrl: string) {
    return createApi(baseUrl, this.r);
  }
}

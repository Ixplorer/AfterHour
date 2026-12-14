import {handleCareerApi} from './careerApi.mjs';
import {assets} from './assets.mjs';

const decodedAssets = new Map();

function decodeAsset(key, encoded) {
  let bytes = decodedAssets.get(key);
  if (!bytes) {
    const binary = atob(encoded);
    bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    decodedAssets.set(key, bytes);
  }
  return bytes;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === '/api/career') {
      try {
        return await handleCareerApi(request, env, url);
      } catch {
        return Response.json(
          {error: 'Save service unavailable'},
          {status: 503, headers: {'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Vary': 'Cookie'}}
        );
      }
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', {status: 405});
    }
    if (path === '/city/') {
      return Response.redirect(new URL('/city' + url.search, url), 308);
    }
    const key = path === '/' ? '/index.html' : path === '/city' ? '/city.html' : path;
    const ref = assets[key];
    if (!Array.isArray(ref)) return new Response('Not found', {status: 404});
    const [type, encoded] = ref;
    const body = request.method === 'HEAD' ? null : decodeAsset(key, encoded);
    return new Response(body, {
      headers: {
        'Content-Type': type,
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  },
};

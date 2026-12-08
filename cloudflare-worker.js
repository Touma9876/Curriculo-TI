/**
 * Cloudflare Worker — publicação do currículo no GitHub Pages.
 * Configure os secrets GITHUB_TOKEN e, opcionalmente, ALLOWED_ORIGIN.
 * Variáveis: GITHUB_REPOSITORY=touma9876/Curriculo-TI e GITHUB_BRANCH=main.
 */
const REPO = 'touma9876/Curriculo-TI';
const BRANCH = 'main';
const FILE_PATH = 'dados-publicados.json';
const ALLOWED_ORIGIN = 'https://touma9876.github.io';

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Vary': 'Origin'
    };

    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (origin !== ALLOWED_ORIGIN) return json({ error: 'Origem não autorizada.' }, 403, cors);
    if (request.method !== 'POST') return json({ error: 'Use POST para publicar.' }, 405, cors);
    if (!env.GITHUB_TOKEN) return json({ error: 'Token do GitHub não configurado no Worker.' }, 500, cors);
    if (!env.PUBLISH_PASSWORD) return json({ error: 'Senha de publicação não configurada no Worker.' }, 500, cors);
    if (request.headers.get('Authorization') !== 'Bearer ' + env.PUBLISH_PASSWORD) {
      return json({ error: 'Senha de publicação incorreta.' }, 401, cors);
    }

    try {
      const body = await request.json();
      if (!body || !body.state || typeof body.state !== 'object') {
        return json({ error: 'Dados de publicação inválidos.' }, 400, cors);
      }
      const content = JSON.stringify(body.state, null, 2);
      if (content.length > 900000) return json({ error: 'Conteúdo muito grande. Reduza o tamanho da foto ou dos dados.' }, 413, cors);

      const api = 'https://api.github.com/repos/' + REPO + '/contents/' + FILE_PATH;
      const headers = {
        'Authorization': 'Bearer ' + env.GITHUB_TOKEN,
        'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'Curriculo-Suporte-Publisher',
        'Content-Type': 'application/json'
      };

      let sha;
      const current = await fetch(api + '?ref=' + BRANCH, { headers });
      if (current.ok) {
        const file = await current.json();
        sha = file.sha;
      } else if (current.status !== 404) {
        const detail = await current.text();
        return json({ error: 'GitHub recusou a leitura do arquivo: ' + detail.slice(0, 300) }, 502, cors);
      }

      const put = await fetch(api, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          message: 'Publicar alterações do currículo pelo site',
          content: btoa(unescape(encodeURIComponent(content))),
          branch: BRANCH,
          ...(sha ? { sha } : {})
        })
      });
      const result = await put.json();
      if (!put.ok) return json({ error: result.message || 'GitHub não aceitou a publicação.' }, 502, cors);
      return json({ success: true, commit: result.commit && result.commit.sha }, 200, cors);
    } catch (error) {
      return json({ error: error.message || 'Erro inesperado na publicação.' }, 500, cors);
    }
  }
};

function json(data, status, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers }
  });
}

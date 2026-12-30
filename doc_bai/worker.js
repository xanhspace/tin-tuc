// Chế độ đọc riêng: chỉ đúng một email (secret EMAIL) được lấy chữ của một bài báo, lấy lúc bấm đọc, không lưu lại.
const DU_AN = 'tin-tuc-gon-69db';
const TRANG = 'https://tin-tuc.web.app';
const BAO = ['vnexpress.net', 'tuoitre.vn', 'thanhnien.vn', 'dantri.com.vn'];
const KHOA_CONG_KHAI = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

const byte = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const giai = (s) => JSON.parse(new TextDecoder().decode(byte(s)));

// Kiểm tra mã đăng nhập của Firebase: đúng chữ ký, đúng dự án, còn hạn, đúng email.
async function dungChu(req, env) {
  try {
    const [dau, than, ky] = (req.headers.get('authorization') || '').replace(/^Bearer /, '').split('.');
    const h = giai(dau), p = giai(than), luc = Date.now() / 1000;
    if (h.alg !== 'RS256' || p.aud !== DU_AN || p.iss !== `https://securetoken.google.com/${DU_AN}`) return false;
    if (!(p.exp > luc) || !p.sub || p.email_verified !== true || p.firebase?.sign_in_provider !== 'google.com') return false;
    if (!env.EMAIL || String(p.email).toLowerCase() !== env.EMAIL.trim().toLowerCase()) return false;
    const { keys } = await (await fetch(KHOA_CONG_KHAI, { cf: { cacheTtl: 3600, cacheEverything: true } })).json();
    const jwk = keys.find((k) => k.kid === h.kid);
    if (!jwk) return false;
    const khoa = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', khoa, byte(ky), new TextEncoder().encode(`${dau}.${than}`));
  } catch { return false; }
}

const laBao = (u) => u.protocol === 'https:' && BAO.some((d) => u.hostname === d || u.hostname.endsWith('.' + d));

const THUC_THE = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”',
  agrave: 'à', aacute: 'á', acirc: 'â', atilde: 'ã', egrave: 'è', eacute: 'é', ecirc: 'ê', igrave: 'ì', iacute: 'í', ograve: 'ò', oacute: 'ó', ocirc: 'ô', otilde: 'õ', ugrave: 'ù', uacute: 'ú', yacute: 'ý' };
const chu = (s) => s.replace(/<[^>]*>/g, '').replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, k) => {
  if (k[0] === '#') {
    const n = k[1].toLowerCase() === 'x' ? parseInt(k.slice(2), 16) : Number(k.slice(1));
    return n <= 0x10ffff ? String.fromCodePoint(n) : m;
  }
  const v = THUC_THE[k.toLowerCase()];
  return v === undefined ? m : (k[0] === k[0].toUpperCase() ? v.toUpperCase() : v);
}).replace(/\s+/g, ' ').trim();

// Phần thân bài của từng báo, để không lẫn tin liên quan và chân trang.
const DAU_THAN = /<(article|div)\b[^>]*(?:class="[^"]*(?:fck_detail|detail-content|singular-content)[^"]*"|id="articleContent"|data-role="content")[^>]*>/i;
const HET_THAN = /<footer|class="[^"]*(?:detail-author-bot|box-author-detail|detail__related|list-news-relation|article-footer|box-comment|author-bio)|id="comment"/i;

export function tachDoan(html) {
  const sach = html.replace(/<(script|style|figure|header|footer|nav|aside)\b[\s\S]*?<\/\1>/gi, '');
  const m0 = sach.match(DAU_THAN);
  if (!m0) return [];
  let than = sach.slice(m0.index);
  if (m0[1].toLowerCase() === 'article') than = than.split('</article>')[0];
  than = than.split(HET_THAN)[0];
  return [...than.matchAll(/<(p|h2|h3)\b([^>]*)>([\s\S]*?)<\/\1>/gi)]
    .filter((m) => !/VCObjectBox|relate/i.test(m[2])).map((m) => chu(m[3])).filter((t) => t.length > 1).slice(0, 200);
}

export default {
  async fetch(req, env) {
    const cors = { 'access-control-allow-origin': TRANG, 'access-control-allow-headers': 'authorization', vary: 'origin' };
    const tra = (than, status = 200) => Response.json(than, { status, headers: { ...cors, 'cache-control': 'private, no-store' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'GET') return tra({ loi: 'Không hỗ trợ' }, 405);
    if (!(await dungChu(req, env))) return tra({ loi: 'Chỉ chủ trang được đọc' }, 403);

    let url;
    try { url = new URL(new URL(req.url).searchParams.get('u')); } catch { return tra({ loi: 'Thiếu địa chỉ bài' }, 400); }
    // Tự theo từng bước chuyển hướng để không bị dẫn ra ngoài các báo trong danh sách.
    for (let i = 0; i < 4; i++) {
      if (!laBao(url)) return tra({ loi: 'Báo này không nằm trong danh sách' }, 400);
      const r = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 (compatible; TinGonReader/1.0)' } });
      if (r.status >= 300 && r.status < 400) { url = new URL(r.headers.get('location'), url); continue; }
      if (!r.ok) return tra({ loi: `Báo từ chối (${r.status})` }, 502);
      const doan = tachDoan(await r.text());
      return doan.length ? tra({ doan }) : tra({ loi: 'Bài này không tách được chữ' }, 422);
    }
    return tra({ loi: 'Chuyển hướng quá nhiều' }, 502);
  },
};

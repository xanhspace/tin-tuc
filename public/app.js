// Giải nghĩa sẵn các từ viết tắt / chuyên ngành hay gặp (dùng cả khi chưa có AI).
const TU_DIEN = {
  GDP: 'Tổng giá trị hàng hóa, dịch vụ cả nước làm ra trong một thời kỳ', CPI: 'Chỉ số giá tiêu dùng, đo mức tăng giá (lạm phát)',
  FDI: 'Vốn nước ngoài đầu tư trực tiếp vào Việt Nam', 'VN-Index': 'Chỉ số chung của sàn chứng khoán TP HCM',
  IPO: 'Lần đầu công ty bán cổ phiếu ra công chúng', ETF: 'Quỹ mua theo cả rổ cổ phiếu, giao dịch như một cổ phiếu',
  USD: 'Đô la Mỹ', VAT: 'Thuế giá trị gia tăng, cộng vào giá bán', NHNN: 'Ngân hàng Nhà nước', 'trái phiếu': 'Giấy vay nợ: doanh nghiệp hoặc nhà nước vay tiền và trả lãi',
  'thanh khoản': 'Mức độ dễ mua bán, đổi ra tiền', 'sổ đỏ': 'Giấy chứng nhận quyền sử dụng đất', 'sổ hồng': 'Giấy chứng nhận quyền sở hữu nhà và đất',
  TTTM: 'Trung tâm thương mại', NOXH: 'Nhà ở xã hội, giá thấp cho người đủ điều kiện', 'quy hoạch': 'Kế hoạch nhà nước về việc khu đất nào được dùng làm gì',
  UBND: 'Ủy ban nhân dân, cơ quan hành chính địa phương', HĐND: 'Hội đồng nhân dân, cơ quan đại diện của dân ở địa phương', TAND: 'Tòa án nhân dân',
  VKSND: 'Viện kiểm sát nhân dân, cơ quan truy tố', CSGT: 'Cảnh sát giao thông', PCCC: 'Phòng cháy chữa cháy', BHXH: 'Bảo hiểm xã hội', BHYT: 'Bảo hiểm y tế',
  'khởi tố': 'Cơ quan chức năng chính thức mở vụ án hoặc buộc tội một người để điều tra', 'bị can': 'Người đã bị khởi tố, đang điều tra',
  'bị cáo': 'Người đã bị đưa ra tòa xét xử', 'phúc thẩm': 'Xử lại khi có kháng cáo, kháng nghị', 'sơ thẩm': 'Phiên xử lần đầu',
  'tạm giam': 'Giữ người trong trại để phục vụ điều tra, chưa phải án tù', 'án treo': 'Có án tù nhưng không phải vào trại nếu chấp hành tốt thử thách',
  BOT: 'Doanh nghiệp bỏ vốn làm đường, thu phí một thời gian rồi giao lại cho nhà nước', ETC: 'Thu phí không dừng',
  AI: 'Trí tuệ nhân tạo', chip: 'Vi mạch, "bộ não" của thiết bị điện tử', '5G': 'Mạng di động thế hệ thứ năm', NASA: 'Cơ quan Hàng không Vũ trụ Mỹ',
  EV: 'Xe điện', SUV: 'Xe gầm cao đa dụng', MPV: 'Xe gia đình nhiều chỗ', hybrid: 'Xe chạy kết hợp xăng và điện', ADAS: 'Hệ thống hỗ trợ người lái',
  WHO: 'Tổ chức Y tế Thế giới', NATO: 'Liên minh quân sự Bắc Đại Tây Dương', ASEAN: 'Hiệp hội các nước Đông Nam Á', EU: 'Liên minh châu Âu',
  OPEC: 'Nhóm các nước xuất khẩu dầu mỏ', FIFA: 'Liên đoàn Bóng đá Thế giới', AFC: 'Liên đoàn Bóng đá châu Á', 'V-League': 'Giải bóng đá vô địch quốc gia Việt Nam',
};

const $ = (s) => document.querySelector(s);
let du = { muc: [], luc: 0 };
let chon = location.hash.slice(1);

// Tạo phần tử; chữ luôn gán bằng textContent nên nội dung từ báo không chạy được mã.
function el(ten, thuocTinh = {}, ...con) {
  const n = Object.assign(document.createElement(ten), thuocTinh);
  n.append(...con.filter(Boolean));
  return n;
}

function truoc(ms) {
  if (!ms) return '';
  const p = Math.max(1, Math.round((Date.now() - ms) / 60000));
  return p < 60 ? `${p} phút trước` : p < 1440 ? `${Math.floor(p / 60)} giờ trước` : new Date(ms).toLocaleDateString('vi-VN');
}

const anh = (src) => src && el('img', { src, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', onerror() { this.remove(); } });

function ve() {
  const q = $('#tim').value.trim().toLocaleLowerCase('vi');
  if (!du.muc.some((m) => m.ma === chon)) chon = du.muc[0]?.ma;
  $('#tab').replaceChildren(...du.muc.map((m) => el('button', {
    textContent: m.ten, role: 'tab', ariaSelected: String(!q && m.ma === chon),
    onclick() { chon = m.ma; $('#tim').value = ''; history.replaceState(null, '', '#' + m.ma); ve(); scrollTo(0, 0); },
  })));
  $('#tab [aria-selected=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  const ds = q
    ? [...new Map(du.muc.flatMap((m) => m.bai).map((b) => [b.l, b])).values()].filter((b) => `${b.t} ${b.m}`.toLocaleLowerCase('vi').includes(q))
    : du.muc.find((m) => m.ma === chon)?.bai ?? [];
  $('#ds').replaceChildren(...(ds.length ? ds.map((b) => el('button', { className: 'bai', onclick: () => mo(b) },
    anh(b.a),
    el('div', {}, el('b', { textContent: b.t }), el('span', { textContent: b.ai?.gon || b.m }),
      el('small', { textContent: `${b.n} · ${truoc(b.d)}${b.ai ? ' · có phân tích' : ''}` })),
  )) : [el('p', { textContent: 'Không có bài nào.' })]));
  $('#gio').textContent = du.luc ? `Cập nhật ${truoc(du.luc)}` : '';
}

function timTu(vanBan) {
  return Object.entries(TU_DIEN).filter(([tu]) => {
    const vietTat = tu !== tu.toLowerCase();
    return new RegExp(`(?<![\\p{L}\\p{N}])${tu}(?![\\p{L}\\p{N}])`, vietTat ? 'u' : 'iu').test(vanBan);
  }).map(([tu, nghia]) => ({ tu, nghia }));
}

const phan = (tieuDe, ...con) => [el('h3', { textContent: tieuDe }), ...con];
const gach = (ds) => el('ul', {}, ...ds.map((x) => el('li', { textContent: x })));

function cauHoi(b) {
  return `Đọc bài "${b.t}" tại ${b.l} (tóm tắt: ${b.m}). Hãy giải thích bằng tiếng Việt, ngắn gọn dễ hiểu: 1) chuyện gì, vì sao; 2) giải nghĩa từ chuyên ngành, viết tắt; 3) ai bị ảnh hưởng và thế nào; 4) 2-3 câu để tôi kể lại cho người khác. Không bịa thêm; nếu không mở được bài thì nói rõ.`;
}

function mo(b) {
  const ai = b.ai;
  const tu = [...(ai?.tuKho ?? [])];
  for (const x of timTu(`${b.t} ${b.m}`)) if (!tu.some((y) => y.tu.toLowerCase() === x.tu.toLowerCase())) tu.push(x);
  const chiaSe = `${b.t}\n\n${ai?.keLai || b.m}\n\nNguồn (${b.n}): ${b.l}`;
  const bao = el('p', { className: 'nho', role: 'status' });
  const chep = async (vanBan, loi) => {
    try { await navigator.clipboard.writeText(vanBan); bao.textContent = loi; } catch { bao.textContent = 'Máy không cho chép tự động.'; }
  };

  $('#ct').replaceChildren(...[
    el('h2', { textContent: b.t }),
    el('small', { className: 'nho', textContent: `${b.n} · ${truoc(b.d)}` }),
    anh(b.a),
    el('p', { textContent: ai?.gon || b.m }),
    ...(ai?.noiDung?.length ? phan('Nội dung', ...ai.noiDung.map((x) => el('p', { textContent: x }))) : []),
    ...(ai ? [
      ...(ai.conSo?.length ? phan('Con số chính', gach(ai.conSo)) : []),
      ...(ai.mocThoiGian?.length ? phan('Mốc thời gian', el('ul', {}, ...ai.mocThoiGian.map((x) => el('li', {}, el('b', { textContent: x.luc }), `: ${x.viec}`)))) : []),
      ...phan('Phân tích', gach(ai.phanTich)),
      ...phan('Ai bị ảnh hưởng', gach(ai.anhHuong)),
      ...(ai.hoiDap?.length ? phan('Hỏi nhanh đáp gọn', ...ai.hoiDap.flatMap((x) => [el('p', {}, el('b', { textContent: x.hoi })), el('p', { textContent: x.dap })])) : []),
    ] : []),
    ...(tu.length ? phan('Giải nghĩa từ', el('ul', {}, ...tu.map((x) => el('li', {}, el('b', { textContent: x.tu }), `: ${x.nghia}`)))) : []),
    ...(ai?.keLai ? phan('Kể lại cho người khác', el('p', { className: 'ke', textContent: ai.keLai })) : []),
    el('p', { className: 'nho', textContent: ai
      ? 'Phần phân tích do AI (Gemini) viết, có thể sai sót. Hãy đối chiếu bài gốc trước khi chia sẻ.'
      : 'Bài này chưa có phân tích tự động. Bấm "Hỏi ChatGPT" hoặc "Hỏi Gemini" để được giải thích kỹ.' }),
    el('div', { className: 'nut' },
      el('a', { textContent: 'Đọc bài gốc ↗', href: b.l, target: '_blank', rel: 'noopener noreferrer' }),
      el('a', { textContent: 'Hỏi ChatGPT', href: 'https://chatgpt.com/?q=' + encodeURIComponent(cauHoi(b)), target: '_blank', rel: 'noopener noreferrer' }),
      el('button', { textContent: 'Hỏi Gemini', onclick() {
        window.open('https://gemini.google.com/app', '_blank', 'noopener');
        chep(cauHoi(b), 'Đã chép câu hỏi — dán vào Gemini rồi gửi.');
      } }),
      el('button', { textContent: 'Chia sẻ', onclick() {
        if (navigator.share) navigator.share({ text: chiaSe }).catch(() => {});
        else chep(chiaSe, 'Đã chép nội dung chia sẻ.');
      } }),
    ),
    bao,
  ].filter(Boolean));
  $('#hop').showModal();
  $('#hop').scrollTop = 0;
}

async function tai() {
  try {
    const r = await fetch('tin.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    du = await r.json();
    ve();
  } catch {
    if (!du.luc) $('#ds').textContent = 'Không tải được tin. Kiểm tra mạng rồi thử lại.';
  }
}

$('#tim').oninput = ve;
$('#thoat').onclick = () => $('#hop').close();
$('#hop').onclick = (e) => { if (e.target === $('#hop')) $('#hop').close(); };
addEventListener('visibilitychange', () => { if (!document.hidden) tai(); });
setInterval(tai, 5 * 60000);
tai();

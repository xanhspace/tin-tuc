// Chế độ đọc riêng của chủ trang: đăng nhập Google, lấy chữ của đúng bài đang mở, không lưu lại.
const MAY_DOC = 'https://doc-bai.tin-gon-doc.workers.dev';
const SDK = 'https://www.gstatic.com/firebasejs/12.0.0';
const CAU_HINH = { apiKey: 'AIzaSyC5Tq01YSZNiHfC922IbsktIBFG--_tav8', authDomain: 'tin-tuc-gon-69db.firebaseapp.com', projectId: 'tin-tuc-gon-69db', appId: '1:399571398916:web:9ed1355acec76ee5f4a051' };

let san;
// Tải sẵn từ lúc mở bài, để bấm nút là cửa sổ đăng nhập không bị trình duyệt chặn.
function chuanBi() {
  san ??= (async () => {
    const [{ initializeApp }, a] = await Promise.all([import(`${SDK}/firebase-app.js`), import(`${SDK}/firebase-auth.js`)]);
    const auth = a.getAuth(initializeApp(CAU_HINH));
    await auth.authStateReady();
    return { a, auth };
  })().catch((e) => { san = undefined; throw e; });
  return san;
}

window.nutDocToanBai = (b) => {
  chuanBi().catch(() => {});
  const khung = document.createElement('div');
  const nut = Object.assign(document.createElement('button'), { className: 'doc', textContent: 'Đọc toàn bài (chủ trang)' });
  const bao = Object.assign(document.createElement('p'), { className: 'nho', role: 'status' });
  khung.append(nut, bao);
  nut.onclick = async () => {
    nut.disabled = true;
    bao.textContent = 'Đang lấy bài…';
    try {
      const { a, auth } = await chuanBi();
      if (!auth.currentUser) await a.signInWithPopup(auth, new a.GoogleAuthProvider());
      const r = await fetch(`${MAY_DOC}/?u=${encodeURIComponent(b.l)}`, { headers: { authorization: `Bearer ${await auth.currentUser.getIdToken()}` } });
      const d = await r.json();
      if (r.status === 403) await a.signOut(auth); // để lần sau chọn lại đúng email
      if (!r.ok) throw new Error(d.loi);
      khung.replaceChildren(
        Object.assign(document.createElement('h3'), { textContent: `Toàn bài · nguồn ${b.n}` }),
        ...d.doan.map((t) => Object.assign(document.createElement('p'), { textContent: t })),
      );
    } catch (e) {
      bao.textContent = `Chưa đọc được: ${e.message}`;
      nut.disabled = false;
    }
  };
  return khung;
};

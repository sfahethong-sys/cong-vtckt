'use strict'; var WEB_MA = 'c36c30313ecba1e8';
/* Phần giao diện dùng chung cho trang Cổng và mọi phân hệ. Mọi dữ liệu đưa vào HTML đều phải qua e().
   Mỗi nơi tự khai: guiMay(), hetPhien(), menu(), nutDau(), veDangNhap(), MAN.home. */
var S = { phien: '', trang: null, man: 'home', nho: {}, tab: {}, vai: 'SV', loc: {}, ngam: {}, ngamLoi: {}, lanGhi: 0 }, A = {}, F = {}, MAN = {};
/* Nhận diện của Viện: khai ở thuong-hieu/, chèn vào khi đóng gói. Mọi màn hình dùng dauTrang(), không tự viết đầu trang. */
var TH = { logo: 'logo-nen-dam.png', moTa: 'Đại học Công nghiệp TP. Hồ Chí Minh – Viện Tài chính – Kế toán' };
function dauTrang(ten, phai) { return '<header class="dau"><img src="' + TH.logo + '" width="1504" height="240" alt="' + e(TH.moTa) + '">' + (ten ? '<div class="tent">' + e(ten) + '</div>' : '') + (phai ? '<div class="phai">' + phai + '</div>' : '') + '</header>'; }
function e(v) { return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function $(q, g) { return (g || document).querySelector(q); }
function $$(q, g) { return Array.prototype.slice.call((g || document).querySelectorAll(q)); }
function tien(n) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' đ'; }
function gio(t) { var m = String(t || '').match(/^(\d{4})-(\d\d)-(\d\d)(?: (\d\d:\d\d))?/); return m ? m[3] + '/' + m[2] + '/' + m[1] + (m[4] ? ' ' + m[4] : '') : ''; }
/* ---- bảng thông báo và bảng chờ: mọi màn hình dùng chung, không tự làm riêng ----
   bao(nội dung, 'loi' | 'nhac' | bỏ trống): bảng giữa màn hình, có tiêu đề và nút Đóng; nhiều thông báo thì lần lượt từng bảng.
   moCho(nội dung) / dongCho(): bảng chờ, chặn mọi thao tác nên không gửi hai lần; gọi lồng nhau được. */
var BAO = { hang: [], dang: '' }, CHO = { so: 0, hen: [] };
function hopRieng(id, lop) { var h = $('#' + id); if (!h) { h = document.createElement('dialog'); h.id = id; h.className = lop; document.body.appendChild(h); } return h; }
function bao(t, loai, xong) { if (!t || t === BAO.dang || BAO.hang.some(function (x) { return x.t === t; })) return; BAO.hang.push({ t: String(t), loai: loai || 'ok', xong: xong }); hienBao(); }
function hienBao() {
  if (BAO.dang || CHO.so || !BAO.hang.length) return;
  var x = BAO.hang.shift(), h = hopRieng('thongbao', 'bang-tb'), L = { loi: ['!', 'Chưa thực hiện được'], nhac: ['i', 'Thông báo'], ok: ['✓', 'Thông báo'] }[x.loai] || ['i', 'Thông báo'];
  BAO.dang = x.t; h.dataset.loai = x.loai; h.setAttribute('aria-labelledby', 'tbTieu');
  h.innerHTML = '<form method="dialog"><h2 id="tbTieu"><span class="bieu" aria-hidden="true">' + L[0] + '</span>' + L[1] + '</h2><p>' + e(x.t) + '</p><div><button class="nut" autofocus>Đóng</button></div></form>';
  h.onclick = function (v) { if (v.target === h) h.close(); };   // chạm ra ngoài bảng cũng đóng, để thao tác liên tục ở quầy bán được nhanh
  h.onclose = function () { BAO.dang = ''; if (x.xong) x.xong(); hienBao(); };
  h.showModal();
}
function moCho(t) {
  CHO.so++; document.body.classList.add('ban'); var h = hopRieng('bangcho', 'bang-tb');
  if (CHO.so === 1) {
    h.innerHTML = '<div role="status" aria-live="polite"><h2><span class="quay" aria-hidden="true"></span>Vui lòng chờ</h2><p class="noi"></p><p class="phu them" hidden></p><div class="hang" hidden><button type="button" class="nut phu2">Tải lại trang</button></div></div>';
    $('button', h).onclick = function () { location.reload(); };
    h.oncancel = function (v) { v.preventDefault(); }; h.onclose = function () { if (CHO.so) h.showModal(); };
    CHO.hen = [setTimeout(function () { choThem('Thời gian xử lý lâu hơn dự kiến. Vui lòng không đóng trang và không gửi lại yêu cầu.'); }, 10000),
      setTimeout(function () { choThem('Hệ thống chưa phản hồi. Nếu đang nhập danh sách lớn, vui lòng tiếp tục chờ. Trường hợp khác, có thể tải lại trang và kiểm tra dữ liệu trước khi thực hiện lại.'); $('.hang', h).hidden = false; }, 60000)];
    if (!h.open) h.showModal();
  }
  $('.noi', h).textContent = t || 'Hệ thống đang xử lý yêu cầu.'; if (navigator.onLine === false) matMang();
}
function choThem(t) { var p = $('#bangcho .them'); if (p && CHO.so) { p.textContent = t; p.hidden = false; } }
function matMang() { choThem('Thiết bị đang mất kết nối mạng. Vui lòng kiểm tra Wi-Fi hoặc dữ liệu di động.'); }
window.addEventListener('offline', matMang);
window.addEventListener('online', function () { choThem('Đã có kết nối mạng trở lại. Hệ thống đang tiếp tục xử lý.'); });
function dongCho() { if (!CHO.so || --CHO.so) return; CHO.hen.forEach(clearTimeout); document.body.classList.remove('ban'); var h = $('#bangcho'); if (h && h.open) h.close(); setTimeout(hienBao, 0); }
/** Bảng chờ khi rời trang: giữ đến lúc trang mới hiện; 20 giây chưa chuyển được thì báo. */
function choChuyen(t) { moCho(t); var h = setTimeout(function () { dongCho(); bao('Chưa chuyển được trang. Vui lòng kiểm tra kết nối mạng và thực hiện lại.', 'loi'); }, 20000); window.addEventListener('pageshow', function (v) { if (v.persisted) { clearTimeout(h); dongCho(); } }, { once: true }); }
document.addEventListener('click', function (v) { var a = v.target.closest('a[data-chuyen]'); if (a && !v.ctrlKey && !v.metaKey && !v.shiftKey) choChuyen(a.dataset.chuyen); });
function chuCho(viec) {
  var m = { dangNhap: 'Hệ thống đang xác thực thông tin đăng nhập.', dangXuat: 'Hệ thống đang đăng xuất.', moPhanHe: 'Hệ thống đang chuyển đến phân hệ.', mo: 'Hệ thống đang mở phân hệ.', trangChu: 'Hệ thống đang mở giao diện.' }[viec];
  return m || (/(\.tai|[tT]im|timNguoi|xem|xemNhom|xemTep|baoCao|\.xuat\w*Don|xuatMa)$/.test(viec) ? 'Hệ thống đang tải dữ liệu.' : 'Hệ thống đang xử lý yêu cầu.');
}
/* Ô nhập thiếu hoặc sai: cũng hiện bảng thông báo tiếng Việt, thay cho dòng nhắc nhỏ của trình duyệt. */
var SAI = [];
function tenO(i) { var l = i.closest('label'), t = i.getAttribute('aria-label') || ''; if (!t && l) { l = l.cloneNode(true); $$('small,input,select,textarea', l).forEach(function (x) { x.remove(); }); t = l.textContent; } return (t || 'Thông tin').trim(); }
function loiO(i) { var v = i.validity, t = '“' + tenO(i) + '” '; return v.valueMissing ? '' : v.tooShort ? t + 'phải có ít nhất ' + i.minLength + ' ký tự.' : v.rangeUnderflow || v.rangeOverflow ? t + 'phải ' + (i.min !== '' && i.max !== '' ? 'từ ' + i.min + ' đến ' + i.max : i.min !== '' ? 'từ ' + i.min + ' trở lên' : 'không quá ' + i.max) + '.' : t + 'không đúng định dạng' + (i.placeholder ? ', ví dụ: ' + i.placeholder.replace(/^Ví dụ:\s*/, '') : '') + '.'; }
document.addEventListener('invalid', function (v) {
  v.preventDefault(); if (!SAI.length) setTimeout(function () {
    var ds = SAI, thieu = ds.filter(function (i) { return i.validity.valueMissing; }).map(tenO), khac = ds.map(loiO).filter(Boolean); SAI = [];
    bao((thieu.length ? 'Vui lòng bổ sung: ' + thieu.join('; ') + '. ' : '') + khac.join(' '), 'loi', function () { if (document.contains(ds[0])) ds[0].focus(); });
  }, 0); SAI.push(v.target);
}, true);
function nhan(t, loai) { return '<span class="nhan ' + (loai || '') + '">' + e(t) + '</span>'; }
function nut(viec, chu, kieu, dl) { var t = ''; for (var k in (dl || {})) t += ' data-' + k + '="' + e(dl[k]) + '"'; return '<button type="button" class="nut ' + (kieu || '') + '" data-a="' + viec + '"' + t + '>' + e(chu) + '</button>'; }
function o(ten, nhanO, thuoc, ghi) { return '<label class="o">' + e(nhanO) + '<input name="' + ten + '" ' + (thuoc || '') + '>' + (ghi ? '<small>' + e(ghi) + '</small>' : '') + '</label>'; }
function chonO(ten, nhanO, ds, chon, thuoc) { return '<label class="o">' + e(nhanO) + '<select name="' + ten + '" ' + (thuoc || '') + '>' + ds.map(function (x) { var v = Array.isArray(x) ? x : [x, x]; return '<option value="' + e(v[0]) + '"' + (v[0] === chon ? ' selected' : '') + '>' + e(v[1]) + '</option>'; }).join('') + '</select></label>'; }
function bangHTML(dau, dong, so, trong) { so = so || []; if (!dong.length) return '<p class="phu">' + e(trong || 'Chưa có dữ liệu.') + '</p>'; return '<div class="bang"><table><thead><tr>' + dau.map(function (x, i) { return '<th' + (so.indexOf(i) !== -1 ? ' class="so"' : '') + '>' + e(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + dong.map(function (r) { return '<tr>' + r.map(function (x, i) { return '<td' + (so.indexOf(i) !== -1 ? ' class="so"' : '') + '>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }

/* Nơi giữ mã phiên: trong tab; riêng ứng dụng quản trị đổi sang localStorage để mở lại không phải đăng nhập (phiên vẫn hết sau 6 giờ). */
var NOI_LUU = { kho: 'sessionStorage', ten: 'vtckt' };
function giuKhoa(ten, t) { try { var k = window[NOI_LUU.kho]; if (t === undefined) return k.getItem(ten) || ''; t ? k.setItem(ten, t) : k.removeItem(ten); } catch (x) {} return ''; }
function luuPhien(t) { if (t !== S.phien && window.khiDoiPhien) khiDoiPhien(t); S.phien = t; giuKhoa(NOI_LUU.ten, t); }

/* ===== NHỚ TRONG TAB ĐỂ HIỂN THỊ NGAY =====
   Chỉ nằm trong sessionStorage của tab đang mở, gắn với đúng phiên đăng nhập trên Cổng ('vtckt'): đăng xuất, đăng nhập tài khoản khác, xem theo tài khoản khác thì không còn dùng được.
   Không quá 30 phút, không qua ngày mới. Chỉ lưu các màn hình ghi ở GIU_LAI. Tiền, tồn kho, mã LMS, danh sách toàn khóa, thời hạn gia hạn riêng KHÔNG đưa vào đây.
   Đây chỉ là phần hiển thị trong lúc chờ; quyền và thời hạn luôn do máy chủ kiểm ở mỗi lần đọc và lưu. */
var GIU_LAI = { 'kltn.sv.tai': 1, 'kltn.gv.tai': 1 }, NHO_MS = 30 * 60000, T_MO_TRANG = Date.now();
function trongTab(ten, t) { try { if (t === undefined) return sessionStorage.getItem(ten) || ''; t ? sessionStorage.setItem(ten, t) : sessionStorage.removeItem(ten); } catch (x) { return ''; } return ''; }
function homNay() { return new Date().toDateString(); }
function docNho(ph) {
  var goc = trongTab('vtckt'), r = null, ra = 0; try { r = JSON.parse(trongTab('vtckt_nho_' + ph)); ra = Number(localStorage.getItem('vtckt_ra')) || 0; } catch (x) {}
  if (r && goc && r.goc === goc && r.ngay === homNay() && r.luc > ra && Date.now() - r.luc < NHO_MS && r.trang && !r.trang.xem) return r;
  trongTab('vtckt_nho_' + ph, ''); return null;
}
/** Thời điểm nhận danh mục, quyền từ máy chủ; vẽ lại màn hình không làm nội dung cũ thành mới. */
var TRANG_LUC = { o: null, luc: 0 };
function trangLuc() { if (TRANG_LUC.o !== S.trang) TRANG_LUC = { o: S.trang, luc: Date.now() }; return TRANG_LUC.luc; }
function ghiNho(ph, r, luc) { r.goc = trongTab('vtckt'); r.ngay = homNay(); r.luc = luc; if (!r.goc || trongTab('vtckt_app') || r.trang.xem) return trongTab('vtckt_nho_' + ph, ''); var t = JSON.stringify(r); if (t.length < 1500000) trongTab('vtckt_nho_' + ph, t); }
/** Xóa mọi nội dung nhớ và phiên phân hệ của tab. raHan: người dùng đăng xuất hoặc phiên đã hết, các tab khác cũng bỏ nội dung nhớ. */
function xoaNho(raHan) {
  try { Object.keys(sessionStorage).forEach(function (k) { if (/^vtckt_/.test(k) && !/^vtckt_(app|goc|do|qt)/.test(k)) sessionStorage.removeItem(k); }); if (raHan) localStorage.setItem('vtckt_ra', String(Date.now())); } catch (x) {}
  S.nho = {}; S.cho = null; S.ngam = {}; S.ngamLoi = {}; S.hien = '';
}
/* Bấm nút Quay lại của trình duyệt sau khi đăng xuất: không hiện lại trang cũ. */
window.addEventListener('pageshow', function (v) { var ra = 0; try { ra = Number(localStorage.getItem('vtckt_ra')) || 0; } catch (x) {} if (v.persisted && ra > T_MO_TRANG) { $('#app').innerHTML = ''; location.reload(); } });

/* ===== ĐO TỐC ĐỘ: chỉ ghi tên việc và thời gian, giữ trong tab, xem ở Cổng, mục Đo tốc độ ===== */
function ghiDo(x) { try { var ds = JSON.parse(trongTab('vtckt_do') || '[]'); ds.push(x); trongTab('vtckt_do', JSON.stringify(ds.slice(-200))); } catch (y) {} }
function doMo() { var t = Number(trongTab('vtckt_bam')); if (!t) return; trongTab('vtckt_bam', ''); if (Date.now() - t < 120000) ghiDo({ v: 'mo:' + (window.MA_PH || ''), ms: Date.now() - t }); }
/* ===== THÔNG BÁO HỆ THỐNG VỪA ĐƯỢC CẬP NHẬT =====
   Trang tự đọc lại dấu mã (WEB_MA) của chính tệp mình trên GitHub: lúc mở trang, mỗi 5 phút và khi người dùng quay lại thẻ. Máy chủ gửi dấu mã của mình (bm) trong mỗi phản hồi.
   Dấu đổi: đề nghị đăng xuất và đăng nhập lại. Đang nhập dở, đang mở hộp thoại hoặc đang lưu thì chỉ hiện dải nhỏ cuối màn hình, không che và không làm mất nội dung. Chưa đăng nhập thì tự tải trang mới. */
var TEP_WEB = ["thu.html","thu-cong.js","thu-kieu.css","thu-khoa-luan.html","thu-khoa-luan.js","thu-giao-trinh.html","thu-giao-trinh.js"], CN = { tep: document.currentScript ? document.currentScript.src : '', may: '', thay: '', moi: false, daHoi: false, luc: 0 };
function xemBanMoi(ngay) {
  if (!CN.tep || CN.moi || document.hidden || (ngay !== true && Date.now() - CN.luc < 60000)) return; CN.luc = Date.now();
  fetch(CN.tep, { cache: 'no-cache', credentials: 'omit' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
    var m = t.slice(0, 200).match(/WEB_MA = '([0-9a-f]{16})'/); if (!m || m[1] === WEB_MA) { CN.thay = ''; return; }
    if (CN.thay === m[1]) return coBanMoi(); CN.thay = m[1]; setTimeout(function () { xemBanMoi(true); }, 30000);   // chờ 30 giây cho đợt tải tệp lên hoàn tất rồi mới báo
  }).catch(im);
}
function coBanMoi() { if (CN.moi) return; CN.moi = true; nhacBanMoi(); setInterval(nhacBanMoi, 2000); }
function nhacBanMoi() {
  if (CN.xong || document.hidden) return; veDai();
  if (!S.trang) {
    var dau = CN.thay || CN.may, dangNhap = S.maKH || S.phien || CHO.so || $('dialog[open]') || $$('#app input,#app textarea').some(function (i) { return i.value; });
    if (!dangNhap && trongTab('vtcktmoi') !== dau) { trongTab('vtcktmoi', dau); taiBanMoi(); } return;   // mỗi phiên bản chỉ tự tải lại một lần
  }
  if (CN.daHoi || S.trang.xem || CHO.so || dangBan()) return; CN.daHoi = true; hoiBanMoi();
}
function hoiBanMoi() {
  var h = hopRieng('bangmoi', 'bang-tb'); h.dataset.loai = 'nhac'; h.setAttribute('aria-labelledby', 'moiTieu');
  h.innerHTML = '<form method="dialog"><h2 id="moiTieu"><span class="bieu" aria-hidden="true">i</span>Hệ thống vừa được cập nhật</h2><p>Vui lòng thoát ra và đăng nhập lại để sử dụng phiên bản mới.</p><p class="phu">Dữ liệu đã lưu được giữ nguyên. Nội dung đang nhập mà chưa lưu sẽ không được giữ lại. Trường hợp còn nội dung chưa lưu, vui lòng chọn “Để sau” và lưu trước.</p><div class="hang"><button type="button" class="nut" data-a="thoatMoi">Đăng xuất và đăng nhập lại</button><button class="nut phu2">Để sau</button></div></form>';
  h.onclose = function () { veDai(); hienBao(); }; h.showModal();
}
A.hoiMoi = function () { if (S.trang) hoiBanMoi(); else taiBanMoi(); };
A.thoatMoi = function () {
  $('#bangmoi').close(); goiMay('dangXuat').catch(function (x) { if (!x.tuMay) throw x; }).then(function () { CN.xong = true; trongTab('vtckt', ''); luuPhien(''); S.trang = null; $('#app').innerHTML = ''; veDai(); taiBanMoi(); }).catch(function (x) { bao(x.message, 'loi'); });
};
/** Lấy lại toàn bộ tệp giao diện từ GitHub, không dùng bản trình duyệt đang giữ (tối đa 10 phút), rồi mở lại trang; ở phân hệ thì mở trang Cổng. */
function taiBanMoi() {
  var roi = false, di = function () { if (roi) return; roi = true; if (window.MA_PH) location.replace(TEP_WEB[0]); else location.reload(); };
  CN.xong = true; veDai(); choChuyen('Hệ thống đang mở phiên bản mới.'); setTimeout(di, 8000);
  Promise.all(TEP_WEB.map(function (f) { return fetch(f, { cache: 'reload', credentials: 'omit' }).then(function (r) { return r.text(); }).catch(im); })).then(di);
}
setTimeout(xemBanMoi, 5000); setInterval(xemBanMoi, 300000); document.addEventListener('visibilitychange', xemBanMoi);
var LA_EXEC = /^https:\/\/script\.google\.com\/(a\/macros\/[A-Za-z0-9.-]+|macros)\/s\/[A-Za-z0-9_-]+\/exec$/;
/* Gửi dạng text/plain để trình duyệt không hỏi trước (Apps Script không trả lời OPTIONS); không gửi cookie Google. Mỗi trang tự khai guiMay() với địa chỉ của mình. */
function guiWeb(diaChi, yc, giu) { return fetch(diaChi, { method: 'POST', keepalive: !!giu, credentials: 'omit', redirect: 'follow', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(yc) }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }); }
/* Trang giao diện của từng phân hệ, đặt cùng thư mục với trang Cổng. Khai ở dong-goi.js. */
var TRANG_PH = {"KLTN":"thu-khoa-luan.html","GIAOTRINH":"thu-giao-trinh.html"};
/** chu === false: gọi ngầm, không hiện bảng chờ. Lỗi do máy chủ trả lời có tuMay = true, khác với lỗi mất kết nối. */
function goiMay(viec, dl, hk, chu) {
  var ngam = chu === false, tu = Date.now(), phien = S.phien; if (!ngam) { S.lanGhi++; moCho(chu || chuCho(viec)); }
  return guiMay({ viec: viec, phien: S.phien, hk: hk || '', dl: dl || {} }).then(function (r) {
    try { r = JSON.parse(r); } catch (x) { r = { ok: false, loi: 'Không đọc được phản hồi từ máy chủ. Vui lòng thử lại.' }; }
    if (r.bm) { if (CN.may && CN.may !== r.bm) coBanMoi(); else CN.may = r.bm; }
    ghiDo({ v: viec, ms: Date.now() - tu, may: r.ms, cong: r.msCong, ngam: ngam ? 1 : 0, loi: r.ok ? 0 : 1 });
    if (r.ok) return r.dl;
    if (r.hetPhien && ngam && S.phien !== phien) throw new Error(r.loi);   // phiên đã đổi trong lúc chờ
    if (r.hetPhien && viec !== 'dangXuat') { if (window.hetXem && hetXem()) throw new Error(r.loi); luuPhien(''); S.trang = null; S.nho = {}; veDangNhap(r.loi); }
    var x1 = new Error(r.loi); x1.tuMay = true; throw x1;
  }, function () { throw new Error('Không kết nối được máy chủ. Vui lòng kiểm tra kết nối mạng, sau đó tải lại trang để kiểm tra dữ liệu đã được ghi nhận hay chưa trước khi thực hiện lại.'); }).finally(function () { if (!ngam) { S.lanGhi++; dongCho(); } });
}
/** Dữ liệu màn hình: xem ve(). datMan nhận dữ liệu mới của một màn hình. */
function layMan(khoa, viec, hk) { return goiMay(viec, {}, hk, 'Hệ thống đang tải dữ liệu.').then(function (r) { return datMan(khoa, r.tt || r.qt || r); }); }
function datMan(khoa, dl, t) { S.nho[khoa] = { t: t || Date.now(), dl: dl }; if (S.cho && S.cho.id === khoa) S.cho = null; if (window.nhoTrang) nhoTrang(); return dl; }
/** Vừa lưu ở một màn hình thì các màn hình khác có thể đã khác: lần mở sau phải cập nhật lại. */
function cuHet(tru) { Object.keys(S.nho).forEach(function (k) { if (k !== tru) S.nho[k].t = 0; }); }
/** Gọi việc có ghi dữ liệu: khóa nút, báo kết quả, vẽ lại màn hình hiện tại. rieng = true: nơi gọi tự hiện bảng kết quả riêng. */
function lam(viec, dl, nutBam, rieng) {
  var man = manHT(), n = nutBam && nutBam.tagName === 'BUTTON' ? [nutBam] : nutBam ? $$('button', nutBam) : []; n.forEach(function (b) { b.disabled = true; });
  return goiMay(viec, dl, man.hk, 'Đang lưu dữ liệu. Vui lòng không đóng trang và không bấm lại.').then(function (r) { cuHet(); if (r && (r.tt || r.qt)) datMan(S.man, r.tt || r.qt); if (!rieng) bao(r && r.tb); if (r && (r.tt || r.qt)) ve(); return r; })
    .catch(function (x) { bao(x.message, 'loi'); throw x; }).finally(function () { n.forEach(function (b) { b.disabled = false; }); });
}
function im() {}
function docForm(f) { var d = {}; $$('input[name],select[name],textarea[name]', f).forEach(function (i) { d[i.name] = i.type === 'checkbox' ? i.checked : i.type === 'file' ? i.files[0] || null : i.value; }); return d; }

/** Ảnh lớn được thu nhỏ trên máy người dùng trước khi gửi. */
function docTep(f, mb) {   // mb: giới hạn, mặc định 5
  if (!f) return Promise.resolve(null);
  moCho('Hệ thống đang chuẩn bị tệp.'); return docTep_(f, mb || 5).finally(dongCho);
}
function docTep_(f, mb) {
  var doc = function (b) { return new Promise(function (ok, hong) { var r = new FileReader(); r.onload = function () { ok({ b64: String(r.result).split(',')[1], ten: f.name }); }; r.onerror = function () { hong(new Error('Không đọc được tệp.')); }; r.readAsDataURL(b); }); };
  if (!/^image\//.test(f.type) || f.size < 1200000) { if (f.size > mb * 1024 * 1024) return Promise.reject(new Error('Tệp vượt quá ' + mb + ' MB.')); return doc(f); }
  return new Promise(function (ok, hong) { var r = new FileReader(), a = new Image(); a.onload = function () { var t = Math.min(1, 2000 / Math.max(a.width, a.height)), c = document.createElement('canvas'); c.width = a.width * t; c.height = a.height * t; c.getContext('2d').drawImage(a, 0, 0, c.width, c.height); c.toBlob(function (b) { ok(doc(b)); }, 'image/jpeg', .85); }; a.onerror = function () { hong(new Error('Không mở được ảnh. Vui lòng chụp màn hình hoặc lưu ảnh ở định dạng JPG.')); }; r.onload = function () { a.src = r.result; }; r.onerror = a.onerror; r.readAsDataURL(f); });   // trang Cổng không cho phép ảnh blob:
}
function xemTep(viec, dl) { var w = window.open('', '_blank'); goiMay(viec, dl, manHT().hk).then(function (t) { var s = atob(t.b64), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); var u = URL.createObjectURL(new Blob([a], { type: t.loai })); if (!/pdf|^image/.test(t.loai)) { if (w) w.close(); var l = document.createElement('a'); l.href = u; l.download = t.ten; l.click(); return; } if (w) w.location = u; else hopTin('Minh chứng', '<p><a href="' + u + '" target="_blank">Mở minh chứng</a></p>'); }).catch(function (x) { if (w) w.close(); bao(x.message, 'loi'); }); }
function taiCSV(ten, dong) { var t = '\ufeff' + dong.map(function (r) { return r.map(function (x) { x = String(x === null || x === undefined ? '' : x); if (/^[=+\-@]/.test(x) && !/^-?\d+$/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv;charset=utf-8' })); a.download = ten; a.click(); }

/* ---- hộp thoại ---- */
function hopTin(tieu, html) { var h = $('#hop'); h.innerHTML = '<form method="dialog"><h2>' + e(tieu) + '</h2>' + html + '<div class="hang"><button class="nut">Đóng</button></div></form>'; h.showModal(); }
/** Hỏi xác nhận; than là HTML các ô nhập. Trả Promise dữ liệu form, bấm Thôi thì không làm gì. */
function hoi(tieu, than, chuNut, do1) { return new Promise(function (ok) { var h = $('#hop'); h.innerHTML = '<form><h2>' + e(tieu) + '</h2>' + than + '<div class="hang"><button class="nut ' + (do1 ? 'do' : '') + '">' + e(chuNut) + '</button><button type="button" class="nut phu2" data-dong>Đóng</button></div></form>'; $('form', h).onsubmit = function (v) { v.preventDefault(); var d = docForm(v.target); h.close(); ok(d); }; $('[data-dong]', h).onclick = function () { h.close(); }; h.showModal(); }); }
function hoiLyDo(tieu, chu) { return hoi(tieu, o('lyDo', 'Lý do', 'required minlength="3" maxlength="300"', 'Nội dung này được hiển thị cho sinh viên.'), chu, true); }

/* ---- điều hướng ---- */
document.addEventListener('click', function (v) { var b = v.target.closest('[data-a]'); if (b && A[b.dataset.a]) A[b.dataset.a](b, b.dataset); });
document.addEventListener('submit', function (v) { var f = v.target; if (f.dataset.f && F[f.dataset.f]) { v.preventDefault(); F[f.dataset.f](docForm(f), f); } });
document.addEventListener('input', function (v) { var i = v.target; if (i.dataset.loc) { S.loc[i.dataset.loc] = i.value; clearTimeout(S.choLoc); S.choLoc = setTimeout(function () { ve(); var m = $('[data-loc="' + i.dataset.loc + '"]'); if (m) { m.focus(); var n = m.value.length; try { m.setSelectionRange(n, n); } catch (x) {} } }, 250); } });
A.tab = function (b, d) { S.tab[S.man] = d.id; ve(); };
A.man = function (b, d) { S.man = d.id; ve(); window.scrollTo(0, 0); };
A.taiLai = function () { delete S.nho[S.man]; ve(true); };
function manHT() { var p = S.man.split(':'); return { loai: p[0], hk: p[1] || '' }; }
function tabHTML(ds, mac) { var c = S.tab[S.man] || mac; return '<div class="tab" role="tablist">' + ds.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (t[0] === c) + '" class="' + (t[0] === c ? 'chon' : '') + '" data-a="tab" data-id="' + t[0] + '">' + e(t[1]) + (t[2] ? '<span class="dem">' + t[2] + '</span>' : '') + '</button>'; }).join('') + '</div>'; }
function tabHT(mac) { return S.tab[S.man] || mac; }
function dauMan(t, phu) { return '<div class="hang cach"><div><h1>' + e(t) + '</h1><p class="phu">' + e(phu) + '</p></div>' + nut('taiLai', 'Tải lại', 'phu2 nho') + '</div>'; }

function khung(than, mo) {   // mo: nội dung cũ, chỉ để nhìn trong lúc chờ số liệu mới, không thao tác được
  var T = S.trang.toi; S.hien = S.man; S.dung = false;
  $('#app').innerHTML = dauTrang(TEN_TRANG, '<span>' + e(T.ten) + ' · ' + e(T.ma) + '</span>' + nutDau()) + (S.trang.xem ? '<div class="dangxem" role="status"><span>Đang xem theo tài khoản <b>' + e(T.ten) + '</b> (' + e(T.ma) + '). Không được thay đổi dữ liệu.</span>' + (window.nutThoatXem ? nutThoatXem() : '') + '</div>' : '') + '<div class="khung"><nav class="trai" aria-label="Danh mục">' +
    menu().map(function (m) { return '<button type="button" data-a="man" data-id="' + m.id + '" class="' + (m.id === S.man ? 'chon' : '') + '"' + (m.id === S.man ? ' aria-current="page"' : '') + '>' + e(m.ten) + (m.phu ? '<small>' + e(m.phu) + '</small>' : '') + '</button>'; }).join('') + '</nav><main' + (mo ? ' class="mo" inert aria-busy="true"' : '') + '>' + than + '</main></div>';
  veDai(); if (window.nhoTrang) nhoTrang();
}
/* ---- hiện ngay, cập nhật phía sau ----
   Màn hình thuộc GIU_LAI: hiện ngay nội dung đã có rồi đọc lại ngầm và thay nội dung (mở lại màn hình: quá 20 giây; đang ở trong màn hình: quá 1 phút; tải lại trang: luôn đọc lại).
   Màn hình khác (tiền, tồn kho, mã LMS, quản lý): mở lại sau 20 giây là phải chờ số liệu mới, nội dung cũ chỉ hiện mờ và không bấm được;
   đang ở trong màn hình thì chuyển thẻ, lọc vẫn tức thì, quá 1 phút đọc lại ngầm, quá 5 phút phải chờ. */
var TUOI = { ngam: 60000, vao: 20000, dung: 300000 };
/** Người dùng đang nhập dở hoặc đang mở hộp thoại: không tự thay nội dung. */
function dangBan() { var a = document.activeElement; return !!(S.dung || $('dialog[open]') || (a && a.closest('main') && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))); }
['input', 'change'].forEach(function (s) { document.addEventListener(s, function (v) { if (v.target.closest && v.target.closest('main') && v.target.dataset.loc === undefined) S.dung = true; }, true); });
function veDai() {   // dải nhỏ cuối màn hình báo tình trạng cập nhật; không chặn thao tác
  var d = $('#dai'), id = S.man, t = ''; if (!d) { d = document.createElement('div'); d.id = 'dai'; d.setAttribute('role', 'status'); document.body.appendChild(d); }
  if (S.trang) t = S.cho && S.cho.id === id ? '<span>Có dữ liệu mới.</span>' + nut('hienMoi', 'Hiển thị', 'nho') : S.ngam[id] ? '<span class="quay" aria-hidden="true"></span><span>Đang cập nhật dữ liệu mới nhất…</span>' : S.ngamLoi[id] ? '<span>Chưa cập nhật được dữ liệu mới nhất.</span>' + nut('taiLai', 'Tải lại', 'nho') : '';
  if (!t && CN.moi && !CN.xong && !(S.trang && S.trang.xem)) t = '<span>Hệ thống vừa được cập nhật. Vui lòng ' + (S.trang ? 'đăng nhập lại.' : 'tải lại trang.') + '</span>' + nut('hoiMoi', S.trang ? 'Đăng nhập lại' : 'Tải lại trang', 'nho');
  d.hidden = !t; if (d._t !== t) { d._t = t; d.innerHTML = t; }
}
A.hienMoi = function () { ve(); };
function capNhatNgam(id) {
  var p = id.split(':'), M = MAN[p[0]], lan = S.lanGhi, phien = S.phien; if (S.ngam[id] || Date.now() - (S.ngamLoi[id] || 0) < TUOI.ngam) return; delete S.ngamLoi[id]; var luot = S.ngam[id] = {}; veDai();
  goiMay(M.viec, {}, p[1] || '', false).then(function (r) { if (S.ngam[id] === luot) { delete S.ngam[id]; nhanNgam(id, r.tt || r.qt || r, lan, phien); } }).catch(function (x) {
    if (S.ngam[id] !== luot) return; delete S.ngam[id]; if (!S.trang || S.phien !== phien) return veDai();
    if (!x.tuMay) { S.ngamLoi[id] = Date.now(); return veDai(); }
    delete S.nho[id]; if (window.nhoTrang) nhoTrang(); if (S.man === id) khung('<div class="tin loi">' + e(x.message) + '</div><div>' + nut('taiLai', 'Thử lại') + '</div>');   // máy chủ từ chối (ví dụ quyền vừa bị thu hồi): bỏ ngay nội dung cũ
  });
}
function nhanNgam(id, dl, lan, phien) {
  var n = S.nho[id]; if (!n || !S.trang || S.phien !== phien) return veDai();
  if (S.lanGhi !== lan) { if (S.man === id && !CHO.so && Date.now() - n.t > TUOI.ngam) capNhatNgam(id); return veDai(); }   // có yêu cầu khác trong lúc chờ, có thể đã lưu: bỏ kết quả ngầm này, còn cũ thì đọc lại
  if (JSON.stringify(dl) === JSON.stringify(n.dl)) { n.t = Date.now(); if (window.nhoTrang) nhoTrang(); return veDai(); }
  if (S.man === id && dangBan()) { S.cho = { id: id, dl: dl }; return veDai(); }
  datMan(id, dl); if (S.man === id) { var y = window.scrollY; ve(); window.scrollTo(0, y); }
}
function ve(moi) {
  if (!S.trang) return veDangNhap();
  var m = manHT(), M = MAN[m.loai], id = S.man; if (!M) { S.man = 'home'; return ve(); }
  if (!M.viec) { khung(M.ve()); return doMo(); }
  if (S.cho && S.cho.id === id) datMan(id, S.cho.dl);
  var n = S.nho[id], tuoi = n ? Date.now() - n.t : Infinity, vaoMan = S.hien !== id, giuDuoc = GIU_LAI[M.viec];
  if (n && !moi && (giuDuoc || tuoi < (vaoMan ? TUOI.vao : TUOI.dung))) { khung(M.ve(n.dl, m.hk)); doMo(); if (tuoi > (vaoMan ? TUOI.vao : TUOI.ngam)) capNhatNgam(id); return; }
  khung(n ? M.ve(n.dl, m.hk) : '<p class="cho">Hệ thống đang tải dữ liệu…</p>', !!n);
  layMan(id, M.viec, m.hk).then(function (d) { if (S.man === id) { khung(M.ve(d, m.hk)); doMo(); } }).catch(function (x) { if (x.tuMay) delete S.nho[id]; bao(x.message, 'loi'); if (S.trang && S.man === id) khung('<div class="tin loi">' + e(x.message) + '</div><div>' + nut('taiLai', 'Thử lại') + '</div>'); });
}
/* ---- dán bảng: xem trước rồi mới lưu ---- */
function khoiDan(id, tieu, ghi, viec, them) { return '<form class="the" data-f="dan" data-viec="' + viec + '" id="' + id + '"><h2>' + e(tieu) + '</h2><p class="phu">' + e(ghi) + '</p>' + (them || '') + '<label class="o">Chọn tệp Excel (.xlsx, .xls)<input type="file" data-excel accept=".xlsx,.xls"></label><div class="trangXL"></div><label class="o">Hoặc sao chép bảng từ Excel vào ô dưới đây (kèm dòng tiêu đề)<textarea name="text" required spellcheck="false"></textarea></label><div class="xem"></div><div class="hang"><button class="nut phu2">Kiểm tra trước</button><button type="button" class="nut" data-a="danLuu" hidden>Lưu danh sách</button></div></form>'; }
F.dan = function (d, f) { goiMay(f.dataset.viec, d, manHT().hk || d.maHK).then(function (r) {
  var ct = ['Đọc được ' + r.so + ' dòng hợp lệ']; if (r.moi !== undefined) ct.push(r.moi + ' sinh viên mới'); if (r.nhac) ct = ct.concat(r.nhac); if (r.chuaNganh) ct.push(r.chuaNganh + ' người chưa xác định được ngành, vui lòng chọn ngành ở trên và kiểm tra lại');
  $('.xem', f).innerHTML = '<div class="tin ' + (r.loi.length ? 'cho1' : 'ok') + '">' + e(ct.join('. ')) + '.' + (r.loi.length ? '<br>Bỏ qua: ' + r.loi.map(e).join('; ') : '') + '</div>' + (r.mau.length ? '<p class="phu" style="margin:10px 0 6px">' + e(r.tieuMau || 'Các dòng đầu tiên:') + '</p>' + bangHTML(r.mau[0].map(function () { return ''; }), r.mau.map(function (x) { return x.map(e); })) : ''); $('[data-a=danLuu]', f).hidden = !r.so;
}).catch(function (x) { bao(x.message, 'loi'); }); };
A.danLuu = function (b) { var f = b.closest('form'), d = docForm(f); d.luu = true; var ma = manHT().hk || d.maHK, man = S.man; b.disabled = true; goiMay(f.dataset.viec, d, ma, 'Đang lưu danh sách. Vui lòng không đóng trang và không bấm lại.').then(function (r) { cuHet(); if (r.tt || r.qt) datMan(man, r.tt || r.qt); if (r.luuTT) S.tt = null; bao(r.tb); ve(); }).catch(function (x) { bao(x.message, 'loi'); b.disabled = false; }); };
/* ----- đọc tệp .xlsx, .xls ngay trong trình duyệt, đưa vào ô nhập như khi sao chép từ Excel; tệp không được gửi đi ----- */
document.addEventListener('change', function (v) {
  var i = v.target, f = i.closest && i.closest('form[data-f=dan]'); if (!f) return;
  $('.xem', f).innerHTML = ''; $('[data-a=danLuu]', f).hidden = true;   // đổi dữ liệu hoặc lựa chọn thì phải kiểm tra lại trước khi lưu
  if (i.dataset.trangxl !== undefined) { f.elements.text.value = f._xl[i.value].text; return; } if (i.dataset.excel === undefined || !i.files[0]) return;
  var hien = $('.trangXL', f); hien.innerHTML = ''; f.elements.text.value = ''; moCho('Đang đọc tệp Excel…');
  docXLSX(i.files[0]).then(function (ds) {
    var k = 0; ds.forEach(function (t, n) { if (t.ten === 'Phân công') k = n; }); f._xl = ds; f.elements.text.value = ds[k].text; dongCho();
    if (ds.length > 1) hien.innerHTML = '<label class="o">Trang tính<select data-trangxl>' + ds.map(function (t, n) { return '<option value="' + n + '"' + (n === k ? ' selected' : '') + '>' + e(t.ten) + '</option>'; }).join('') + '</select></label>';
    f.requestSubmit($('button:not([type=button])', f));
  }).catch(function (x) { dongCho(); i.value = ''; bao(x && x.choNguoiDung ? x.message : 'Không đọc được tệp này. Vui lòng mở tệp, sao chép bảng và dán vào ô bên dưới.', 'loi'); });
});

/** Kiểu hiển thị của ô: 'ngay', số chữ số tối thiểu (định dạng 000…) hoặc ''. */
function kieuO(id, ma) { var m = (ma || '').replace(/"[^"]*"|\[[^\]]*\]|\\./g, ''); return (id >= 14 && id <= 17) || id === 22 || /[dy]/i.test(m) ? 'ngay' : /^0{2,}$/.test(m) ? m.length : ''; }
/** lech: 1462 nếu tệp tính ngày từ năm 1904. */
function chuSo(v, k, lech) {
  if (k === 'ngay') { var d = new Date(Math.round((Number(v) + lech - 25569) * 864e5)); return ('0' + d.getUTCDate()).slice(-2) + '/' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '/' + d.getUTCFullYear(); }
  v = String(v); v = /e/i.test(v) || /\.\d{10,}/.test(v) ? String(Number(Number(v).toPrecision(15))) : v; while (k && v.length < k) v = '0' + v; return v;
}
/** Tệp .xls của Excel 97–2003 (phần mềm của Trường xuất dạng này). u: Uint8Array. Kết quả như docXLSX. */
function docXLS(u, hong) {
  var dv = new DataView(u.buffer, u.byteOffset, u.byteLength), co = 1 << dv.getUint16(30, true), nho = 1 << dv.getUint16(32, true), fat = [], i, j, HET = 0xFFFFFFFA;
  var khuc = function (n) { return u.subarray((n + 1) * co, (n + 2) * co); }, so32 = function (a) { var d = new DataView(a.buffer, a.byteOffset, a.byteLength), r = []; for (var k = 0; k + 3 < a.length; k += 4) r.push(d.getUint32(k, true)); return r; };
  var noi = function (ds) { var t = new Uint8Array(ds.reduce(function (n, x) { return n + x.length; }, 0)), p = 0; ds.forEach(function (x) { t.set(x, p); p += x.length; }); return t; };
  var chuoi = function (dau, bang, lay) { var r = [], n = dau; while (n < HET && r.length <= bang.length) { r.push(lay(n)); n = bang[n]; } return noi(r); };
  var dsFat = so32(u.subarray(76, 512)), them = dv.getUint32(68, true); for (i = dv.getUint32(72, true); i > 0 && them < HET; i--) { var x = so32(khuc(them)); them = x.pop(); dsFat = dsFat.concat(x); }
  dsFat.forEach(function (n) { if (n < HET) so32(khuc(n)).forEach(function (y) { fat.push(y); }); });
  var tm = chuoi(dv.getUint32(48, true), fat, khuc), td = new DataView(tm.buffer), goc = null, so = null; for (i = 0; i + 128 <= tm.length; i += 128) { var ten = ''; for (j = 0; j < td.getUint16(i + 64, true) - 2; j += 2) ten += String.fromCharCode(td.getUint16(i + j, true)); var muc = { dau: td.getUint32(i + 116, true), dai: td.getUint32(i + 120, true) }; if (tm[i + 66] === 5) goc = muc; else if (tm[i + 66] === 2 && (ten === 'Workbook' || ten === 'Book')) so = muc; }
  if (!so) throw hong('Tệp không có bảng tính Excel hoặc có đặt mật khẩu. Vui lòng mở tệp bằng Excel, chọn Lưu thành dạng Excel Workbook (.xlsx) và chọn lại.');
  var w; if (so.dai < dv.getUint32(56, true) && goc) { var kho = chuoi(goc.dau, fat, khuc); w = chuoi(so.dau, so32(chuoi(dv.getUint32(60, true), fat, khuc)), function (n) { return kho.subarray(n * nho, (n + 1) * nho); }); } else w = chuoi(so.dau, fat, khuc);
  w = w.subarray(0, so.dai); var d = new DataView(w.buffer, w.byteOffset, w.byteLength), banGhi = function (p, lam) { while (p + 4 <= w.length) { var n = d.getUint16(p + 2, true); if (lam(d.getUint16(p, true), p + 4, n) === false) return; p += 4 + n; } };
  var chu = function (p, n, rong) { var r = ''; for (var k = 0; k < n; k++) r += String.fromCharCode(rong ? d.getUint16(p + 2 * k, true) : w[p + k]); return r; };
  if (d.getUint16(0, true) !== 0x809 || d.getUint16(4, true) !== 0x600) throw hong('Tệp thuộc phiên bản Excel quá cũ. Vui lòng mở tệp bằng Excel, chọn Lưu thành dạng Excel Workbook (.xlsx) và chọn lại.');
  var trang = [], rieng = {}, xf = [], manh = [], lech = 0, truoc = 0;
  banGhi(0, function (l, p, n) {
    if (l === 0x2F) throw hong('Tệp có đặt mật khẩu. Vui lòng mở tệp bằng Excel, bỏ mật khẩu, lưu lại và chọn lại.');
    if (l === 0x0A) return false; if (l === 0x22) lech = d.getUint16(p, true) ? 1462 : 0; if (l === 0x85 && !(w[p + 4] & 3) && !w[p + 5]) trang.push({ vt: d.getUint32(p, true), ten: chu(p + 8, w[p + 6], w[p + 7] & 1) });
    if (l === 0x41E) rieng[d.getUint16(p, true)] = chu(p + 5, d.getUint16(p + 2, true), w[p + 4] & 1); if (l === 0xE0) xf.push(d.getUint16(p + 2, true)); if (l === 0xFC || (l === 0x3C && truoc === 0xFC)) manh.push([p, p + n]); if (l !== 0x3C) truoc = l;
  });
  // Bảng chuỗi dùng chung có thể bị cắt sang bản ghi nối tiếp; khi cắt giữa chữ, đoạn sau có thêm một byte báo kiểu chữ.
  var chung = [], m = 0, q = 0, kieu = xf.map(function (id) { return kieuO(id, rieng[id]); });
  if (manh.length) {
    var qua = function () { while (m < manh.length && q >= manh[m][1]) { m++; if (m < manh.length) q = manh[m][0]; } if (m >= manh.length) throw hong('Tệp Excel bị thiếu dữ liệu. Vui lòng xuất lại tệp.'); }, b1 = function () { qua(); return w[q++]; }, b2 = function () { var a = b1(); return a + b1() * 256; }, b4 = function () { var a = b2(); return a + b2() * 65536; };
    q = manh[0][0]; b4(); for (i = b4(); i > 0; i--) { var dai = b2(), co1 = b1(), rich = co1 & 8 ? b2() : 0, mo = co1 & 4 ? b4() : 0, rong = co1 & 1, t = ''; for (j = 0; j < dai; j++) { if (q >= manh[m][1]) { qua(); rong = w[q++] & 1; } t += String.fromCharCode(rong ? b2() : b1()); } for (j = rich * 4 + mo; j > 0; j--) b1(); chung.push(t); }
  }
  var rk = function (p) { var v = d.getInt32(p, true), r; if (v & 2) r = v >> 2; else { var f = new DataView(new ArrayBuffer(8)); f.setInt32(0, v & ~3); r = f.getFloat64(0); } return v & 1 ? r / 100 : r; };
  return trang.map(function (s) {
    var o = [], sau = 0, cho = null, dat = function (p, c, v) { var r = d.getUint16(p, true); (o[r] = o[r] || [])[c] = String(v).replace(/\s+/g, ' ').trim(); }, num = function (p, c, k, v) { dat(p, c, chuSo(v, kieu[d.getUint16(k, true)], lech)); };
    banGhi(s.vt, function (l, p, n) {
      if (l === 0x809) { sau++; return; } if (l === 0x0A) { sau--; return sau > 0; } if (sau !== 1) return; var c = d.getUint16(p + 2, true);   // biểu đồ nhúng nằm trong cặp mở–đóng riêng, bỏ qua
      if (l === 0xFD) dat(p, c, chung[d.getUint32(p + 6, true)] || ''); else if (l === 0x203) num(p, c, p + 4, d.getFloat64(p + 6, true)); else if (l === 0x27E) num(p, c, p + 4, rk(p + 6)); else if (l === 0x204) dat(p, c, chu(p + 9, d.getUint16(p + 6, true), w[p + 8] & 1));
      else if (l === 0xBD) for (var k = 0; k < (n - 6) / 6; k++) num(p, c + k, p + 4 + 6 * k, rk(p + 6 + 6 * k));
      else if (l === 6) { if (d.getUint16(p + 12, true) !== 0xFFFF) num(p, c, p + 4, d.getFloat64(p + 6, true)); else if (!w[p + 6]) cho = [p, c]; } else if (l === 0x207 && cho) { dat(cho[0], cho[1], chu(p + 3, d.getUint16(p, true), w[p + 2] & 1)); cho = null; }
    });
    return { ten: s.ten, text: Array.from(o, function (r) { return Array.from(r || [], function (y) { return y || ''; }).join('\t').replace(/\t+$/, ''); }).join('\n').replace(/\n+$/, '') };
  });
}
/** Trả [{ ten, text }], mỗi trang tính một phần tử; text gồm các ô cách nhau bằng tab, như khi sao chép từ Excel. */
function docXLSX(tep) {
  var hong = function (t) { var x = new Error(t); x.choNguoiDung = true; return x; }, muc = {}, u, dv, giai = new TextDecoder(), R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  var nap = function (ten) {
    var m = muc[ten]; if (!m) return Promise.resolve(null); var bd = m.vt + 30 + dv.getUint16(m.vt + 26, true) + dv.getUint16(m.vt + 28, true), nd = u.subarray(bd, bd + m.nen);
    return (m.kieu ? new Response(new Blob([nd]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer() : Promise.resolve(nd)).then(function (b) { return new DOMParser().parseFromString(giai.decode(b), 'application/xml'); });
  }, the = function (g, ten) { return g ? [].slice.call(g.getElementsByTagNameNS('*', ten)) : []; };
  var chu = function (g) { return the(g, 't').filter(function (t) { return t.parentNode.localName !== 'rPh'; }).map(function (t) { return t.textContent; }).join(''); };
  return tep.arrayBuffer().then(function (b) {
    u = new Uint8Array(b); dv = new DataView(b); if (u.length > 512 && dv.getUint32(0) === 0xD0CF11E0) { u = docXLS(u, hong); return null; } if (u[0] !== 0x50 || u[1] !== 0x4B) throw hong('Tệp không ở định dạng Excel (.xlsx, .xls) hoặc có đặt mật khẩu. Vui lòng mở tệp bằng Excel, chọn Lưu thành dạng Excel Workbook (.xlsx) và chọn lại.');
    if (typeof DecompressionStream === 'undefined') throw hong('Trình duyệt chưa hỗ trợ đọc tệp Excel. Vui lòng cập nhật trình duyệt, hoặc sao chép bảng và dán vào ô bên dưới.');
    var c = u.length - 22, p, i; while (c >= 0 && dv.getUint32(c, true) !== 0x06054b50) c--; p = dv.getUint32(c + 16, true);
    for (i = dv.getUint16(c + 10, true); i > 0; i--) { var n = dv.getUint16(p + 28, true); muc[giai.decode(u.subarray(p + 46, p + 46 + n))] = { kieu: dv.getUint16(p + 10, true), nen: dv.getUint32(p + 20, true), vt: dv.getUint32(p + 42, true) }; p += 46 + n + dv.getUint16(p + 30, true) + dv.getUint16(p + 32, true); }
    return Promise.all(['xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/sharedStrings.xml', 'xl/styles.xml'].map(nap));
  }).then(function (x) {
    if (!x) return u; var lk = {}, chung = the(x[2], 'si').map(chu), rieng = {}, goc = the(x[0], 'workbookPr')[0], lech = goc && /^(1|true)$/.test(goc.getAttribute('date1904')) ? 1462 : 0; the(x[1], 'Relationship').forEach(function (r) { lk[r.getAttribute('Id')] = r.getAttribute('Target').replace(/^\/xl\/|^\//, ''); }); the(x[3], 'numFmt').forEach(function (d) { rieng[d.getAttribute('numFmtId')] = d.getAttribute('formatCode'); });
    var kieu = the(the(x[3], 'cellXfs')[0], 'xf').map(function (k) { var id = Number(k.getAttribute('numFmtId')); return kieuO(id, rieng[id]); });
    return Promise.all(the(x[0], 'sheet').filter(function (s) { return !/idden/.test(s.getAttribute('state') || ''); }).map(function (s) {
      return nap('xl/' + lk[s.getAttributeNS(R, 'id')]).then(function (g) {
        var dong = []; the(g, 'row').forEach(function (r, n) {
          var o = []; the(r, 'c').forEach(function (c, i) { var a = (c.getAttribute('r') || '').replace(/\d+/, ''), j = a ? a.split('').reduce(function (n, y) { return n * 26 + y.charCodeAt(0) - 64; }, 0) - 1 : i, t = c.getAttribute('t'), v = the(c, 'v')[0]; v = v ? v.textContent : ''; o[j] = (t === 's' ? chung[Number(v)] || '' : t === 'inlineStr' ? chu(c) : t === 'e' ? '' : t === 'str' || t === 'b' || v === '' ? v : chuSo(v, kieu[Number(c.getAttribute('s') || 0)], lech)).replace(/\s+/g, ' ').trim(); });
          dong[(Number(r.getAttribute('r')) || n + 1) - 1] = Array.from(o, function (y) { return y || ''; }).join('\t').replace(/\t+$/, '');   // giữ dòng trống để số dòng báo lỗi khớp với tệp
        }); return { ten: s.getAttribute('name'), text: Array.from(dong, function (y) { return y || ''; }).join('\n').replace(/\n+$/, '') };
      });
    }));
  }).then(function (ds) { ds = ds.filter(function (t) { return t.text; }); if (!ds.length) throw hong('Tệp không có dữ liệu.'); return ds; });
}

/* Phần riêng của trang phân hệ (GitHub Pages): vào bằng vé của Cổng, không có ô mật khẩu ở đây.
   Trang Cổng ghi sẵn địa chỉ máy chủ của phân hệ vào sessionStorage trước khi chuyển sang. Phiên của phân hệ giữ riêng, không ghi đè phiên của Cổng. */
var MA_PH = document.body.dataset.ph, NOI = {}; NOI_LUU.ten = 'vtckt_' + MA_PH;
try { NOI = JSON.parse(giuKhoa('vtckt_ph_' + MA_PH)) || {}; } catch (x) {} if (!LA_EXEC.test(NOI.may)) NOI = {};
var TEN_TRANG = NOI.ten || document.body.dataset.ten;
function khiDoiPhien(t) { if (!t) { xoaNho(true); } }
/** Ghi nội dung nhớ của phân hệ: danh mục và các màn hình thuộc GIU_LAI. */
var MO_LUC = Date.now();
function nhoTrang() {
  if (!S.trang || !S.phien || S.trang.xem) return; var ds = {}; Object.keys(S.nho).forEach(function (k) { var M = MAN[k.split(':')[0]]; if (M && GIU_LAI[M.viec]) ds[k] = S.nho[k]; });
  ghiNho(MA_PH, { mo: MO_LUC, trang: S.trang, man: S.man, ds: ds }, trangLuc());
}
function guiMay(yc) { return guiWeb(NOI.may, yc); }
function veCong(chu, kieu) { return '<a class="' + kieu + '" href="' + TEP_WEB[0] + '" data-chuyen="Hệ thống đang chuyển về trang Cổng.">' + e(chu) + '</a>'; }
function nutDau() { return S.trang && S.trang.xem ? veCong('Về Cổng', 'nutdau') : veCong('Về Cổng', 'nutdau') + '<button type="button" data-a="ra">Đăng xuất</button>'; }
function menu() { var ds = S.trang.the.map(function (t) { return { id: maMan(t), ten: t.tenHK, phu: t.trangThai }; }); if (S.trang.qlHK === undefined ? S.trang.vien : S.trang.qlHK) ds.push({ id: 'hocKy', ten: 'Quản lý học kỳ' }); return window.menuRieng ? ds.concat(menuRieng()) : ds; }
function veDangNhap(tin) {
  bao(tin, 'nhac');
  $('#app').innerHTML = dauTrang(TEN_TRANG) + '<div class="vao" style="max-width:560px"><div class="the"><h1>Đăng nhập từ Cổng</h1><p>' + e(tin || 'Phân hệ được truy cập từ trang Cổng của Viện.') + '</p><div>' + veCong('Mở trang Cổng', 'nut') + '</div></div></div>';
}
MAN.home = { ve: function () { return '<h1>' + e(TEN_TRANG) + '</h1><div class="tin">' + (S.trang.the.length ? 'Vui lòng chọn học kỳ tại danh mục.' : 'Hiện chưa có học kỳ nào được mở cho tài khoản này trong phân hệ.') + '</div>'; } };
MAN.hocKy = { viec: 'hk.tai', ve: function (d) {
  return dauMan('Quản lý học kỳ', 'Mỗi học kỳ sử dụng một Google Sheet riêng') + '<section class="the"><h2>Các học kỳ</h2>' + bangHTML(['Học kỳ', 'Google Sheet', 'Trạng thái'], d.ds.map(function (t) { return [e(t.ten), e(t.file), '<select class="don" data-tthk="' + e(t.ma) + '" aria-label="Trạng thái ' + e(t.ten) + '">' + d.dsTT.map(function (x) { return '<option' + (x === t.tt ? ' selected' : '') + '>' + e(x) + '</option>'; }).join('') + '</select>']; })) + '<p class="phu">Chưa mở: chỉ hiển thị với giáo vụ. Đăng ký, Đang thực hiện: hiển thị với sinh viên. Lưu trữ: không được thay đổi dữ liệu.</p></section>' +
    '<form class="the" data-f="hkThem"><h2>Bắt đầu học kỳ mới</h2><p>Hệ thống tạo một Google Sheet mới. Dữ liệu học kỳ trước được giữ nguyên tại Sheet của học kỳ đó. ' + e(CHEP_GHI) + '</p><div class="hang">' + o('ma', 'Mã học kỳ', 'required pattern="\\d{3}" placeholder="263"', 'Ba chữ số: 263 là HK3 năm học 2026–2027.') + o('ten', 'Tên học kỳ', 'required minlength="5" maxlength="40" placeholder="HK3 2026–2027"') + '</div><div><button class="nut">Tạo học kỳ</button></div></form>';
} };
/** Nút Tải lại đọc lại cả danh mục bên trái, vì quyền của tài khoản có thể vừa thay đổi. */
A.taiLai = function () { goiMay('trangChu').then(function (r) { S.trang = r; S.nho = {}; S.tt = null; if (S.man !== 'home' && !menu().some(function (m) { return m.id === S.man; })) return vao(r); ve(true); }).catch(function (x) { bao(x.message, 'loi'); }); };
function hkXong(r) { S.trang = r.trang; var n = S.nho.hocKy; S.nho = {}; if (n) S.nho.hocKy = n; ve(); }
F.hkThem = function (d, f) { lam('hk.them', d, f).then(hkXong).catch(im); };
document.addEventListener('change', function (v) { var s = v.target; if (s.dataset.tthk === undefined) return; hoi('Chuyển sang trạng thái “' + s.value + '”?', s.value === 'Lưu trữ' ? '<p>Dữ liệu học kỳ này không thể thay đổi cho đến khi trạng thái được điều chỉnh lại.</p>' : s.value === 'Chưa mở' ? '<p>Học kỳ này không hiển thị với sinh viên.</p>' : '<p>Học kỳ này được hiển thị ngay với sinh viên có tên trong danh sách.</p>', 'Đổi trạng thái').then(function () { return lam('hk.trangThai', { ma: s.dataset.tthk, tt: s.value }); }).then(hkXong).catch(im); $('#hop').addEventListener('close', function () { if (document.body.contains(s)) ve(); }, { once: true }); });
A.ra = function () { goiMay('dangXuat').catch(im).then(function () { trongTab('vtckt', ''); luuPhien(''); S.trang = null; S.nho = {}; veDangNhap('Tài khoản đã đăng xuất khỏi hệ thống.'); }); };
/** dau: dữ liệu màn hình đầu do máy chủ gửi kèm; man: màn hình đang xem lần trước. */
function vao(r, dau, man) { S.trang = r; dau = dau || r.dau; delete r.dau; var t = r.the.filter(function (x) { return x.trangThai === 'Đăng ký' || x.trangThai === 'Đang thực hiện'; })[0] || r.the[0]; var m = menu(); S.man = t ? maMan(t) : m.length ? m[0].id : 'home'; if (man && m.some(function (x) { return x.id === man; })) S.man = man;
  if (dau && MAN[manHT().loai].viec === dau.viec && manHT().hk === dau.hk) datMan(S.man, dau.dl.tt || dau.dl.qt || dau.dl, dau.t);
  S.hoiLuc = Date.now(); ve(); }
/** Danh mục và quyền đọc lại ngầm sau khi hiện nội dung nhớ. Quyền thay đổi thì vẽ lại theo quyền mới và bỏ các màn hình không còn được xem. */
function kiemNgam() {
  var phien = S.phien; goiMay('trangChu', {}, '', false).then(function (r) {
    if (!S.trang || S.phien !== phien) return; var nhu = JSON.stringify(r) === JSON.stringify(S.trang); S.trang = r; if (nhu) return nhoTrang(); var co = {}; menu().forEach(function (m) { co[m.id] = 1; }); Object.keys(S.nho).forEach(function (k) { if (!co[k]) delete S.nho[k]; });
    if (!co[S.man] && S.man !== 'home') return vao(r); if (!dangBan()) ve(); else nhoTrang();
  }).catch(im);   // phiên hết hoặc bị thu hồi thì goiMay đã xóa nội dung và đưa về trang đăng nhập
}
/* Cổng được hỏi lại quyền mỗi 5 phút. Khi người dùng đang làm việc, trang hỏi trước từ phút thứ 3 rưỡi để không ai phải chờ việc này lúc bấm. */
var CHAM = Date.now(); ['click', 'keydown'].forEach(function (s) { document.addEventListener(s, function () { CHAM = Date.now(); }, true); });
setInterval(function () {
  var n = Date.now(); if (!S.trang || !S.phien || S.khongNhip || document.hidden || n - CHAM > 240000 || n - S.hoiLuc < 210000) return;
  S.hoiLuc = n; goiMay('nhip', {}, '', false).catch(function (x) { if (/không tồn tại/.test(x.message)) S.khongNhip = true; });   // máy chủ bản trước chưa có việc này
}, 30000);
/** Tra họ tên trên Cổng theo mã rồi đề nghị xác nhận; chỉ hỏi họ tên khi mã chưa có tài khoản. Trả họ tên để gửi khi cấp quyền. quyen: nội dung quyền, hiện trong bảng xác nhận. */
function xacNhanNS(loai, ma, quyen) {
  var sv = loai === 'SV', maH = sv ? 'MSSV' : 'Mã nhân sự', nq = '<p>Quyền được cấp: <b>' + e(quyen) + '</b></p>', oTen = o('ten', 'Họ tên', 'required minlength="4" maxlength="80" autocomplete="off"'); ma = String(ma || '').trim();
  return goiMay('traNS', { loai: loai, ma: ma }, '', 'Hệ thống đang tra cứu tài khoản trên Cổng.').catch(function (x) { if (/không tồn tại/.test(x.message)) return { ten: '', cu: true }; bao(x.message, 'loi'); throw x; }).then(function (r) {
    if (r.ten) return hoi('Cấp quyền cho ' + r.ten + '?', '<p>' + maH + ' ' + e(ma) + ' là tài khoản của <b>' + e(r.ten) + '</b> trên Cổng.</p>' + nq + (r.khoa ? '<div class="tin cho1">Tài khoản đang bị khóa trên Cổng. Người này chỉ sử dụng được quyền sau khi tài khoản được mở khóa.</div>' : ''), 'Cấp quyền').then(function () { return r.ten; });
    return hoi(r.cu ? 'Nhập họ tên' : 'Mã chưa có tài khoản trên Cổng', (r.cu ? '<p>Cổng chưa được cập nhật phiên bản mới nên chưa tra cứu được họ tên theo mã ' + e(ma) + '.</p>' : '<div class="tin cho1">' + maH + ' ' + e(ma) + ' chưa có tài khoản. Nếu tiếp tục, hệ thống sẽ <b>tạo tài khoản mới</b> trên Cổng với họ tên dưới đây. Vui lòng kiểm tra lại mã trước khi thực hiện.</div>') + nq + oTen, r.cu ? 'Cấp quyền' : 'Tạo tài khoản và cấp quyền').then(function (v) { return v.ten.trim(); });
  });
}
function khoiDong() {
  document.title = TEN_TRANG + ' · VTCKT'; var d = location.hash.slice(1), m = d.match(/^ve=([0-9a-f]{64})$/); if (m) history.replaceState(null, '', location.pathname);
  if (!NOI.may) return veDangNhap();
  var ky = null; try { ky = JSON.parse(trongTab('vtckt_ky_' + MA_PH)); } catch (x) {} trongTab('vtckt_ky_' + MA_PH, '');
  if (m) return goiMay('mo', { ve: m[1], ky: ky, dau: true }).then(function (r) { luuPhien(r.phien); vao(r.trang, r.dau); }).catch(function (x) { if (!S.trang) veDangNhap(x.message); });
  S.phien = giuKhoa(NOI_LUU.ten);
  if (!S.phien) return veDangNhap();
  var n = docNho(MA_PH); if (n) { Object.keys(n.ds || {}).forEach(function (k) { if (Date.now() - n.ds[k].t < NHO_MS) S.nho[k] = { t: 1, dl: n.ds[k].dl }; }); MO_LUC = n.mo; TRANG_LUC = { o: n.trang, luc: n.luc }; var moi = n.dau !== undefined && Date.now() - n.luc < TUOI.vao; vao(n.trang, n.dau, n.man); if (!moi) kiemNgam(); return; }   // vừa chuẩn bị ở Cổng hoặc mở lại trong cùng lần đăng nhập
  goiMay('trangChu', { dau: true }).then(function (r) { vao(r); }).catch(function (x) { if (!S.trang) veDangNhap(x.message); });
}

/** Tạo file .xlsx ngay trong trình duyệt. Ô: chuỗi, số, hoặc { v: giá trị, f: công thức, s: kiểu }. Kiểu: 1 tiêu đề, 2 đầu cột, 3 chữ, 4 số, 5 ô cần điền, 6 ô không sửa, 7 ghi chú, 8 tổng, 9 số có dấu phân cách hàng nghìn, 10 tổng có dấu phân cách, 11 chỗ ký tên. */
function taiXLSX(ten, trang) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([gopXLSX(trang)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })); a.download = ten; a.click(); }
function gopXLSX(trang) {
  var x = function (t) { return String(t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }, cot = function (i) { return String.fromCharCode(65 + i); }, dau = '<' + '?xml version="1.0" encoding="UTF-8" standalone="yes"?' + '>\n', NS = 'http://schemas.openxmlformats.org/', ns = ' xmlns="' + NS + 'spreadsheetml/2006/main"', R = NS + 'officeDocument/2006/relationships', lk = function (ds) { return dau + '<Relationships xmlns="' + NS + 'package/2006/relationships">' + ds.map(function (d, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="' + R + '/' + d[0] + '" Target="' + d[1] + '"/>'; }).join('') + '</Relationships>'; };
  var tep = trang.map(function (t, k) {
    var hang = t.dong.map(function (r, i) { return '<row r="' + (i + 1) + '">' + r.map(function (c, j) {
      var y = c && typeof c === 'object' ? c : { v: c }, so = typeof y.v === 'number', kieu = y.s || (so ? 4 : i < t.giu ? 0 : y.v === '' && r.length < 5 ? 0 : 3), o = '<c r="' + cot(j) + (i + 1) + '" s="' + kieu + '"';
      return y.f ? o + '><f>' + x(y.f) + '</f><v>' + y.v + '</v></c>' : so ? o + '><v>' + y.v + '</v></c>' : y.v === '' || y.v === undefined ? o + '/>' : o + ' t="inlineStr"><is><t xml:space="preserve">' + x(y.v) + '</t></is></c>';
    }).join('') + '</row>'; }).join('');
    return ['xl/worksheets/sheet' + (k + 1) + '.xml', dau + '<worksheet' + ns + '><sheetViews><sheetView showGridLines="0" workbookViewId="0"' + (k === 0 ? ' tabSelected="1"' : '') + '><pane ySplit="' + t.giu + '" topLeftCell="A' + (t.giu + 1) + '" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>' + t.rong.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>' + hang + '</sheetData>' + (t.loc ? '<autoFilter ref="' + t.loc + '"/>' : '') +
      (t.chon ? '<dataValidations count="1"><dataValidation type="list" allowBlank="1" showErrorMessage="1" errorTitle="Không hợp lệ" error="Vui lòng chọn giảng viên trong danh sách." sqref="' + t.chon.o + '"><formula1>' + x(t.chon.nguon) + '</formula1></dataValidation></dataValidations>' : '') + '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToHeight="0"/></worksheet>'];
  });
  tep = tep.map(function (t) { return [t[0], t[1].replace('<sheetViews>', '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews>')]; });
  var chu = function (c, th) { return '<font>' + (th || '') + '<sz val="' + (c === 'to' ? 14 : 11) + '"/><color rgb="FF' + ({ to: '21409A', trang: 'FFFFFF', mo: '5B6472' }[c] || '1F2937') + '"/><name val="Arial"/><family val="2"/></font>'; }, nen = function (m) { return '<fill><patternFill patternType="solid"><fgColor rgb="FF' + m + '"/><bgColor indexed="64"/></patternFill></fill>'; }, ke = ['left', 'right', 'top', 'bottom'].map(function (c) { return '<' + c + ' style="thin"><color rgb="FFC9D0DC"/></' + c + '>'; }).join('');
  var xf = function (f, n, v, can) { return '<xf numFmtId="0" fontId="' + f + '" fillId="' + n + '" borderId="' + v + '" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"' + (can || '') + '/></xf>'; }, xg = ' wrapText="1"';
  tep.push(['xl/styles.xml', dau + '<styleSheet' + ns + '><fonts count="5">' + chu('') + chu('to', '<b/>') + chu('trang', '<b/>') + chu('mo', '<i/>') + chu('', '<b/>') + '</fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' + nen('21409A') + nen('FFF6D6') + nen('EEF1F6') + '</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>' + ke + '<diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="13">' + xf(0, 0, 0) + xf(1, 0, 0) + xf(2, 2, 1, ' horizontal="center"' + xg) + xf(0, 0, 1, xg) + xf(0, 0, 1, ' horizontal="right"') + xf(0, 3, 1, xg) + xf(0, 4, 1, xg) + xf(3, 0, 0) + xf(4, 0, 1) + [0, 4].map(function (f) { return xf(f, 0, 1, ' horizontal="right"').replace('numFmtId="0"', 'numFmtId="3" applyNumberFormat="1"'); }).join('') + xf(4, 0, 0, ' horizontal="center"') + xf(0, 3, 1, ' horizontal="right"').replace('numFmtId="0"', 'numFmtId="3" applyNumberFormat="1"') + '</cellXfs></styleSheet>'],
    ['xl/workbook.xml', dau + '<workbook' + ns + ' xmlns:r="' + R + '"><sheets>' + trang.map(function (t, i) { return '<sheet name="' + x(t.ten) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets><definedNames>' + trang.map(function (t, i) { return t.loc ? '<definedName name="_xlnm._FilterDatabase" localSheetId="' + i + '" hidden="1">' + x("'" + t.ten + "'!" + t.loc.replace(/([A-Z])(\d+)/g, '$$$1$$$2')) + '</definedName>' : ''; }).join('') + '</definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>'],
    ['xl/_rels/workbook.xml.rels', lk(trang.map(function (t, i) { return ['worksheet', 'worksheets/sheet' + (i + 1) + '.xml']; }).concat([['styles', 'styles.xml']]))], ['_rels/.rels', lk([['officeDocument', 'xl/workbook.xml']])]);
  tep.unshift(['[Content_Types].xml', dau + '<Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + trang.map(function (t, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>']);
  return gopZip(tep);
}
/** Gói zip không nén: đủ cho file vài trăm dòng, không cần thư viện ngoài. */
function gopZip(tep) {
  var bang = [], ma = new TextEncoder(), khuc = [], muc = [], vt = 0, i, j, c; for (i = 0; i < 256; i++) { c = i; for (j = 0; j < 8; j++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; bang[i] = c >>> 0; }
  var so = function (ds) { var b = []; ds.forEach(function (y) { for (var k = 0; k < y[1]; k++) b.push((y[0] >>> (8 * k)) & 255); }); return new Uint8Array(b); };
  tep.forEach(function (t) {
    var ten = ma.encode(t[0]), nd = ma.encode(t[1]), crc = 0xFFFFFFFF; for (var k = 0; k < nd.length; k++) crc = bang[(crc ^ nd[k]) & 255] ^ (crc >>> 8); crc = (crc ^ 0xFFFFFFFF) >>> 0;
    var chung = [[20, 2], [0x0800, 2], [0, 2], [0, 2], [0x5C21, 2], [crc, 4], [nd.length, 4], [nd.length, 4], [ten.length, 2], [0, 2]], d = so([[0x04034b50, 4]].concat(chung));
    muc.push(so([[0x02014b50, 4], [20, 2]].concat(chung, [[0, 2], [0, 2], [0, 2], [0, 4], [vt, 4]])), ten); khuc.push(d, ten, nd); vt += d.length + ten.length + nd.length;
  });
  var dai = muc.reduce(function (n, y) { return n + y.length; }, 0), het = khuc.concat(muc, [so([[0x06054b50, 4], [0, 2], [0, 2], [tep.length, 2], [tep.length, 2], [dai, 4], [vt, 4], [0, 2]])]), ra = new Uint8Array(het.reduce(function (n, y) { return n + y.length; }, 0)), p = 0;
  het.forEach(function (y) { ra.set(y, p); p += y.length; }); return ra;
}

var CHEP_GHI = 'Danh sách giảng viên và hướng nghiên cứu được sao chép sang học kỳ mới; danh sách sinh viên được nhập mới.';
/* ===== KHÓA LUẬN ===== */
function nhanHP(t) { return nhan(t, t === 'Đã hoàn tất' || t === 'Đặt cọc' ? 'ok' : t === 'Bị từ chối' ? 'loi' : /Chờ/.test(t) ? 'cho1' : ''); }
function dongSV(x, phai) { return '<div class="nguoi"><div><b>' + e(x.ten) + '</b><div class="phu">' + e([x.mssv, x.lop, x.sdt].filter(Boolean).join(' · ')) + '</div>' + (x.huong ? '<div>Hướng: ' + e(x.huong) + '</div>' : '') + (x.gt ? '<div>' + e(x.gt) + '</div>' : '') + '</div><div class="hang">' + (phai || '') + '</div></div>'; }
var TEP_THUOC = 'type="file" accept="image/jpeg,image/png,application/pdf"', TEP_GHI = 'Ảnh JPG, PNG hoặc PDF, tối đa 5 MB.';

function sdtLK(s) { return s ? '<a href="tel:' + e(s) + '">' + e(s) + '</a>' : ''; }
function khoangNgay(a) { return a[0] && a[1] ? 'từ ' + a[0] + ' đến ' + a[1] : a[1] ? 'đến hết ' + a[1] : a[0] ? 'từ ' + a[0] : ''; }
/** Chuyển điểm ở trang sinh viên: xem kết quả NCKH của mình, chọn một, cam kết, tải đơn in sẵn, nộp bản PDF đã ký. */
function nhanDX(t) { return nhan(t, t === 'Đã xác nhận' ? 'ok' : t === 'Từ chối' ? 'loi' : 'cho1'); }
function lienHeCLB(t) { return !t ? 'câu lạc bộ nghiên cứu khoa học nơi tham dự' : /^https:\/\/[^\s"<>]+$/.test(t) ? 'câu lạc bộ tại <a href="' + e(t) + '" target="_blank" rel="noopener">' + e(t) + '</a>' : 'câu lạc bộ: <b>' + e(t) + '</b>'; }
var CD_RIENG = 'Mỗi sinh viên tự đăng ký và nộp đơn của mình, kể cả khi nhiều sinh viên cùng một đề tài. Sinh viên chuyển điểm <b>không lập nhóm, không cần nhóm trưởng</b>. Sau khi Viện xác nhận, hệ thống tự xếp các sinh viên cùng đề tài vào một nhóm.';
function ndKQ(x) { return '<b>' + e(x.ten) + '</b><div class="phu">' + e([x.cuocThi, x.kq, x.vt, x.dot].filter(Boolean).join(' · ')) + '</div>' + (x.gv ? '<div>Giảng viên hướng dẫn: ' + e(x.gv) + '</div>' : '') + '<div>Điểm chuyển: <b>' + e(x.diem || 'chưa có dữ liệu') + '</b></div>'; }
function klChuyenDiem(d, g) {
  var c = d.cd, k = c.dk, dau = '<section class="the" id="klCD"><h2>Chuyển điểm nghiên cứu khoa học</h2>';
  if (g && g.loai === 'Chuyển điểm') return '';
  if (k) {
    var nop = c.mo ? '<form data-f="klDon" class="hang"><label class="o">' + (k.don ? 'Nộp lại đơn (thay bản đã nộp)' : 'Đơn đã ký, tệp PDF') + '<input name="tep" type="file" accept="application/pdf,.pdf" required><small>Một tệp PDF, tối đa 5 MB. Vui lòng kiểm tra ảnh chụp rõ nét, đủ nội dung và chữ ký.</small></label><button class="nut">Nộp đơn</button></form>' : '<div class="tin cho1">Đã hết hạn nộp đơn. Trường hợp cần hỗ trợ, sinh viên liên hệ Viện.</div>';
    return dau + '<div class="nguoi"><div>' + ndKQ(k) + '</div><div class="hang">' + nhanDX(k.tt) + '</div></div>' + (k.tt === 'Từ chối' ? '<div class="tin loi">Viện chưa chấp thuận đơn. Lý do: ' + e(k.lyDo) + '. Sinh viên điều chỉnh và nộp lại đơn.</div>' : '') +
      (k.luc ? '<p class="phu">Đã cam kết lúc ' + e(gio(k.luc)) + '. Kết quả đã chọn không được thay đổi. Sinh viên không tham gia nhóm khóa luận trong học kỳ này.</p>' : '<p class="phu">Viện đã ghi nhận chuyển điểm.</p>') +
      (k.luc && k.tt !== 'Đã xác nhận' ? '<div class="tin">' + CD_RIENG + '</div><ol><li>Tải đơn đã in sẵn thông tin, kiểm tra và bổ sung phần còn trống.</li><li>In đơn, ghi ngày, ký và ghi rõ họ tên.</li><li>Chụp hoặc quét đơn, lưu thành một tệp PDF và nộp tại đây' + (c.han ? ' đến hết ngày ' + e(c.han) : '') + '.</li></ol><div class="hang">' + nut('klDonTai', 'Tải đơn xin chuyển điểm') + (k.don ? nut('klDonXem', 'Xem đơn đã nộp', 'phu2') : '') + '</div>' + (k.don ? '<p class="phu">Đã nộp đơn lúc ' + e(gio(k.don)) + '.</p>' : '') + nop : '') + '</section>';
  }
  if (c.da) return dau + '<p>Sinh viên đã chuyển điểm nghiên cứu khoa học ở học kỳ ' + e(c.da) + '.</p></section>';
  if (!c.ds.length) return g ? '' : dau + '<p>Viện chưa có dữ liệu kết quả nghiên cứu khoa học được chuyển điểm của sinh viên. Trường hợp đã tham dự và đủ điều kiện chuyển điểm, sinh viên liên hệ ' + lienHeCLB(d.clb) + ' để được kiểm tra, bổ sung.</p><p class="phu">Sinh viên không chuyển điểm không cần thực hiện mục này.</p></section>';
  var n = c.ds.length;
  return dau + '<p>' + (n > 1 ? 'Sinh viên có ' + n + ' kết quả nghiên cứu khoa học. Mỗi sinh viên chỉ được chọn <b>một</b> kết quả để chuyển điểm và không được thay đổi sau khi cam kết.' : 'Sinh viên có kết quả nghiên cứu khoa học dưới đây. Sau khi đăng ký và cam kết, sinh viên không được thay đổi.') + ' Sinh viên chuyển điểm không tham gia nhóm khóa luận.' + (c.han ? ' Hạn đăng ký và nộp đơn: hết ngày <b>' + e(c.han) + '</b>.' : '') + '</p><div class="tin">' + CD_RIENG + '</div>' +
    '<form data-f="klDK"><div>' + c.ds.map(function (x) { return '<label class="nguoi" style="justify-content:flex-start;align-items:flex-start;flex-wrap:nowrap;cursor:pointer"><input type="radio" name="ma" value="' + e(x.ma) + '" required' + (n === 1 ? ' checked' : '') + ' style="margin-top:4px;flex:none"><span>' + ndKQ(x).replace(/<(\/?)div/g, '<$1span').replace(/<span/g, '<span style="display:block"') + '</span></label>'; }).join('') + '</div>' +
    (g ? '<div class="tin cho1">Sinh viên đang thuộc nhóm ' + e(g.ma) + '. ' + (g.khoa ? 'Để chuyển điểm, sinh viên liên hệ Viện.' : 'Để chuyển điểm, sinh viên cần rời nhóm trước.') + '</div>' : c.mo ? '<div class="hang" style="margin-top:12px"><button class="nut">Đăng ký chuyển điểm</button></div>' : '<div class="tin cho1">Hiện không trong thời gian đăng ký chuyển điểm.</div>') + '</form><p class="phu">Trường hợp thông tin chưa chính xác, sinh viên liên hệ Viện trước khi đăng ký.</p></section>';
}
F.klDK = function (d) {
  var c = S.nho[S.man].dl.cd, r = document.querySelector('[data-f=klDK] [name=ma]:checked'), x = r && c.ds.filter(function (y) { return y.ma === r.value; })[0]; if (!x) return bao('Vui lòng chọn một kết quả.', 'loi');
  hoi('Cam kết chuyển điểm', '<div class="tin">' + ndKQ(x) + '</div><p>Sinh viên cam kết:</p><ul><li>Chỉ sử dụng một kết quả nghiên cứu khoa học nêu trên để chuyển điểm.</li><li>Không thay đổi kết quả đã chọn.</li><li>Không tham gia nhóm khóa luận trong học kỳ này.</li></ul><label class="tich"><input type="checkbox" name="camKet" required> Tôi đã đọc và cam kết thực hiện các nội dung trên</label>', 'Cam kết và đăng ký').then(function () { return lam('kltn.sv.dkCD', { ma: x.ma, camKet: true }); }).catch(im);
};
F.klDon = function (d, f) { if (!d.tep || !(d.tep.type === 'application/pdf' || /\.pdf$/i.test(d.tep.name))) return bao('Đơn phải là tệp PDF.', 'loi'); docTep(d.tep).then(function (t) { return lam('kltn.sv.nopDon', { tep: t }, f); }).catch(function (x) { if (x) bao(x.message, 'loi'); }); };
A.klDonXem = function () { xemTep('kltn.sv.xemDon', {}); };
A.klDonTai = function () { var d = S.nho[S.man].dl, k = d.cd.dk; taiTepWord('Don-xin-chuyen-diem_' + d.toi.mssv + '.docx', donChuyenDiem({ hk: d.cd.hk, ten: d.toi.ten, mssv: d.toi.mssv, lop: d.toi.lop, nganh: d.toi.nganh, sdt: d.toi.sdt, deTai: k.ten, cuocThi: k.cuocThi, kq: k.kq, vt: k.vt, gv: k.gv, diem: k.diem })); };
function taiTepWord(ten, du) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([du], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })); a.download = ten; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000); }
/** Đơn xin chuyển điểm (.docx). Không có d: biểu mẫu trống. Đổi nội dung đơn tại hàm này. */
function donChuyenDiem(d) {
  d = d || {}; var x = function (t) { return String(t === undefined || t === null ? '' : t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }, RONG = 9354;
  var chu = function (t, k) { k = k || ''; return '<w:r><w:rPr>' + (/b/.test(k) ? '<w:b/>' : '') + (/i/.test(k) ? '<w:i/>' : '') + (/u/.test(k) ? '<w:u w:val="single"/>' : '') + '</w:rPr><w:t xml:space="preserve">' + x(t) + '</w:t></w:r>'; };
  var doan = function (nd, pPr) { return '<w:p><w:pPr>' + (pPr || '') + '</w:pPr>' + nd + '</w:p>'; }, giua = '<w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/>', deu = '<w:spacing w:before="40" w:after="40" w:line="264" w:lineRule="auto"/><w:ind w:firstLine="567"/><w:jc w:val="both"/>';
  /* mỗi dòng có một hoặc hai mục; chưa có dữ liệu thì để dòng chấm */
  var dong = function () { var m = [].slice.call(arguments), vt = m.length === 2 ? [m[0][2] || 5400, RONG] : [RONG]; return doan(m.map(function (y, i) { return (i ? chu(' ') : '') + chu(y[0] + ': ') + (y[1] ? chu(y[1], 'b') + (i < m.length - 1 ? '<w:r><w:tab/></w:r>' : '') : '<w:r><w:tab/></w:r>'); }).join(''), '<w:tabs>' + vt.map(function (v, i) { return '<w:tab w:val="left" w:leader="' + (m[i][1] ? 'none' : 'dot') + '" w:pos="' + v + '"/>'; }).join('') + '</w:tabs><w:spacing w:before="40" w:after="40" w:line="264" w:lineRule="auto"/>'); };
  var than = doan(chu('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', 'b'), giua) + doan(chu('Độc lập - Tự do - Hạnh phúc', 'bu'), giua) + doan(chu('ĐƠN XIN CHUYỂN ĐIỂM', 'b').replace('<w:b/>', '<w:b/><w:sz w:val="32"/>'), '<w:spacing w:before="280" w:after="0"/><w:jc w:val="center"/>') + doan(chu('Kết quả nghiên cứu khoa học sang học phần Khóa luận tốt nghiệp', 'b'), giua) + doan(chu(d.hk ? 'Học kỳ: ' + d.hk : 'Học kỳ: ........ Năm học: 20..... - 20.....', 'i'), giua) +
    doan(chu('Kính gửi: ') + chu('Viện Tài chính - Kế toán,', 'b'), '<w:spacing w:before="180" w:after="0"/><w:jc w:val="center"/>') + doan(chu('Trường Đại học Công nghiệp Thành phố Hồ Chí Minh', 'b'), '<w:spacing w:before="0" w:after="120"/><w:jc w:val="center"/>') +
    dong(['Họ và tên sinh viên', d.ten]) + dong(['Mã số sinh viên', d.mssv, 4700], ['Lớp', d.lop]) + dong(['Ngành', d.nganh, 4700], ['Số điện thoại', d.sdt]) +
    doan(chu('Căn cứ kết quả tham gia nghiên cứu khoa học, tôi làm đơn này kính đề nghị Viện xem xét, chuyển điểm kết quả nghiên cứu khoa học dưới đây sang học phần Khóa luận tốt nghiệp:'), deu) +
    dong(['Tên đề tài', d.deTai]) + (d.deTai ? '' : doan('<w:r><w:tab/></w:r>', '<w:tabs><w:tab w:val="left" w:leader="dot" w:pos="' + RONG + '"/></w:tabs><w:spacing w:before="40" w:after="40"/>')) + dong(['Giảng viên hướng dẫn', d.gv]) + dong(['Cuộc thi, chương trình', d.cuocThi]) + dong(['Kết quả, giải thưởng', d.kq, 5400], ['Vai trò', d.vt]) + dong(['Điểm đề nghị chuyển', d.diem]) +
    doan(chu('Tôi xin cam kết:'), deu) + ['Các thông tin nêu trên là đúng sự thật; tôi chịu trách nhiệm về nội dung đã khai.', 'Tôi chỉ chọn một kết quả nghiên cứu khoa học nêu trên để chuyển điểm và không thay đổi sau khi đã đăng ký.', 'Kết quả này chưa được sử dụng để chuyển điểm cho học phần khác.', 'Tôi không tham gia nhóm khóa luận trong học kỳ đăng ký chuyển điểm.'].map(function (t, i) { return doan(chu((i + 1) + '. ' + t), deu); }).join('') + doan(chu('Kính mong Viện xem xét, chấp thuận. Tôi xin chân thành cảm ơn.'), deu);
  var o = function (r, nd) { return '<w:tc><w:tcPr><w:tcW w:w="' + r + '" w:type="dxa"/></w:tcPr>' + nd + '</w:tc>'; };
  than += '<w:tbl><w:tblPr><w:tblW w:w="' + RONG + '" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid><w:gridCol w:w="3054"/><w:gridCol w:w="6300"/></w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr>' + o(3054, doan('')) + o(6300, doan(chu('Thành phố Hồ Chí Minh, ngày ..... tháng ..... năm 20....', 'i'), '<w:keepNext/><w:spacing w:before="180" w:after="0"/><w:jc w:val="center"/>') + doan(chu('NGƯỜI LÀM ĐƠN', 'b'), '<w:keepNext/>' + giua) + doan(chu('(Ký và ghi rõ họ tên)', 'i'), '<w:keepNext/>' + giua) + doan('', '<w:spacing w:before="0" w:after="1100"/>') + doan('', giua)) + '</w:tr></w:tbl>' + doan('', '<w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>');
  var W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', DAU = '\x3c?xml version="1.0" encoding="UTF-8" standalone="yes"?>', G = 'http://schemas.openxmlformats.org/', OD = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
  return gopZip([['[Content_Types].xml', DAU + '<Types xmlns="' + G + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="' + OD + 'document.main+xml"/><Override PartName="/word/styles.xml" ContentType="' + OD + 'styles+xml"/></Types>'],
    ['_rels/.rels', DAU + '<Relationships xmlns="' + G + 'package/2006/relationships"><Relationship Id="rId1" Type="' + G + 'officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/_rels/document.xml.rels', DAU + '<Relationships xmlns="' + G + 'package/2006/relationships"><Relationship Id="rId1" Type="' + G + 'officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['word/styles.xml', DAU + '<w:styles ' + W + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="26"/><w:szCs w:val="26"/><w:lang w:val="vi-VN"/></w:rPr></w:rPrDefault><w:pPrDefault/></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>'],
    ['word/document.xml', DAU + '<w:document ' + W + '><w:body>' + than + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="851" w:bottom="851" w:left="1701" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>']]);
}

/* Hướng dẫn đăng ký nhóm: nội dung theo tình trạng của sinh viên, chỉ hiển thị khi còn thời gian đăng ký. */
var HD_MO = {};
function klHuongDan(d) {
  var g = d.nhom, dc = d.dot === '2', kg = khoangNgay(dc ? d.dot2 : d.dot1), vai, b;
  if (d.cd.dk || d.congBo || ['truoc', '1', '2'].indexOf(d.dot) < 0 || (g && (g.khoa || g.loai !== 'Khóa luận'))) return '';
  if (!g) { vai = 'moi'; b = ['Kiểm tra mục <b>Học phí</b>. Trường hợp học phí chưa được ghi nhận, gửi ảnh chụp biên lai. Cập nhật <b>Số điện thoại</b>.',
    'Lập nhóm: chọn hướng nghiên cứu tại mục <b>Lập nhóm mới</b>, sau đó mời thành viên. Sinh viên lập nhóm là nhóm trưởng.',
    'Hoặc tham gia nhóm: chọn <b>Đồng ý</b> tại lời mời đã nhận, hoặc nhập MSSV của nhóm trưởng tại mục <b>Đề nghị tham gia nhóm</b> và chờ nhóm trưởng chấp nhận.',
    'Trường hợp chưa tìm được nhóm: xem mục <b>Nhóm còn chỉ tiêu</b> hoặc đăng thông tin tại <b>Bảng tìm nhóm</b>.', 'Sinh viên chuyển điểm nghiên cứu khoa học không lập nhóm và không cần nhóm trưởng, chỉ thực hiện tại mục <b>Chuyển điểm nghiên cứu khoa học</b>.']; }
  else if (g.laTruong) { vai = 'truong'; b = ['Tìm sinh viên theo MSSV hoặc họ tên tại mục <b>Mời thành viên</b>, chọn <b>Mời</b>. Sinh viên được mời phải chọn <b>Đồng ý</b> mới trở thành thành viên.',
    'Xem xét các <b>Đề nghị tham gia nhóm</b>: chọn <b>Chấp nhận</b> hoặc <b>Từ chối</b>.',
    'Theo dõi danh sách điều kiện của nhóm đến khi trạng thái là <b>Đủ điều kiện, chờ phê duyệt</b>.']; }
  else { vai = 'vien'; b = ['Kiểm tra mục <b>Học phí</b> và cập nhật <b>Số điện thoại</b>.',
    'Theo dõi danh sách điều kiện của nhóm. Nhóm trưởng thực hiện việc mời và chấp nhận thành viên.',
    'Trường hợp chuyển sang nhóm khác: chọn <b>Rời nhóm</b>, sau đó gửi đề nghị đến nhóm mới.']; }
  return '<details class="the hd" data-hd="' + vai + '"' + ((vai in HD_MO ? HD_MO[vai] : !g) ? ' open' : '') + '><summary>Hướng dẫn đăng ký nhóm</summary><ol>' + b.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol><p class="phu">' +
    (kg ? (dc ? 'Thời gian điều chỉnh nhóm: ' : 'Thời gian đăng ký nhóm: ') + e(kg) + '. ' : '') + 'Sau khi kết thúc thời gian đăng ký, Viện rà soát, ghép nhóm và phân công giảng viên hướng dẫn.</p></details>';
}
document.addEventListener('toggle', function (x) { var k = x.target.getAttribute && x.target.getAttribute('data-hd'); if (k) HD_MO[k] = x.target.open; }, true);

MAN.klSV = { viec: 'kltn.sv.tai', ve: function (d) {
  var t = d.toi, g = d.nhom, h = dauMan('Khóa luận tốt nghiệp', t.ten + ' · ' + t.mssv + ' · ' + t.nganh);
  var DOI = 'Nhóm gồm 5 sinh viên cùng ngành, cùng hướng nghiên cứu. Viện phê duyệt nhóm sau khi kết thúc thời gian đăng ký; trong thời gian đăng ký, sinh viên được phép thay đổi nhóm.', d1 = khoangNgay(d.dot1), d2 = khoangNgay(d.dot2), hp = d.hanHP ? ' Hạn hoàn tất học phí: ' + d.hanHP + '.' : '';
  h += d.congBo ? '<div class="tin ok">Viện đã công bố kết quả phân nhóm.</div>' : d.cd.dk || (g && g.loai !== 'Khóa luận') ? '<div class="tin">Sinh viên thuộc diện chuyển điểm nghiên cứu khoa học, không tham gia nhóm khóa luận.' + e(hp) + '</div>' : '<div class="tin' + (d.mo ? ' cho1' : '') + '">' + e(d.dot === 'truoc' ? 'Thời gian đăng ký nhóm: ' + d1 + '.' + hp : d.dot === '1' ? (d1 ? 'Thời gian đăng ký nhóm: ' + d1 : 'Đang trong thời gian đăng ký nhóm') + '. ' + DOI + hp : d.dot === '2' ? 'Thời gian điều chỉnh nhóm: ' + d2 + '. ' + DOI + hp : d.dot === 'giua' ? 'Thời gian đăng ký nhóm đã kết thúc. Thông tin tiếp theo được Viện thông báo tại trang này.' + hp : 'Đăng ký nhóm đã đóng. Viện đang rà soát, ghép nhóm và phân công giảng viên hướng dẫn. Kết quả được hiển thị tại trang này.') + '</div>';
  h += klHuongDan(d);
  h += '<div class="luoi"><section class="the"><div class="hang cach"><h2>Học phí</h2>' + nhanHP(t.hp) + '</div>' + (t.hpLyDo ? '<div class="tin loi">Lý do từ chối: ' + e(t.hpLyDo) + '</div>' : '') +
    (t.hp === 'Đã hoàn tất' ? '<p>Viện đã ghi nhận học phí.</p>' : /Chờ/.test(t.hp) ? '<p>Viện đang kiểm tra minh chứng.</p>' : '<form data-f="klHP" class="hang">' + chonO('loai', 'Tình trạng', t.hp === 'Đặt cọc' ? [['xong', 'Đã nộp đủ']] : [['xong', 'Đã nộp đủ'], ['coc', 'Đặt cọc']]) + o('tep', 'Ảnh chụp biên lai', TEP_THUOC + ' required', TEP_GHI) + '<button class="nut">Gửi minh chứng</button></form>') +
    '</section><section class="the"><h2>Thông tin liên hệ</h2><form data-f="klLH" class="hang">' + o('sdt', 'Số điện thoại', 'required inputmode="tel" value="' + e(t.sdt) + '"') + '<button class="nut phu2">Lưu</button></form><p class="phu">Số điện thoại được hiển thị với thành viên trong nhóm và giảng viên hướng dẫn.</p></section></div>';
  if (g) {
    h += '<section class="the"><div class="hang cach"><h2>' + (g.maNhom ? 'Nhóm ' + e(g.maNhom) : g.loai === 'Khóa luận' ? 'Nhóm tạm ' + e(g.ma) : 'Nhóm chuyển điểm') + '</h2>' + nhan(g.loai !== 'Khóa luận' ? (g.khoa || g.du ? 'Đã hoàn tất' : 'Chờ hoàn tất học phí') : g.khoa ? 'Lập nhóm thành công' : g.du ? 'Đủ điều kiện, chờ phê duyệt' : 'Đang lập', g.khoa || g.du ? 'ok' : 'cho1') + '</div>' + (g.gvhd.length ? '<div class="tin ok">Giảng viên hướng dẫn: ' + g.gvhd.map(function (v) { return '<div><b>' + e(v.ten) + '</b>' + (v.sdt ? ' · Điện thoại: ' + sdtLK(v.sdt) : '') + '</div>'; }).join('') + '</div>' : '') + '<p>' + (g.loai === 'Khóa luận' ? 'Hướng nghiên cứu' : 'Chuyển điểm với đề tài') + ': <b>' + e(g.huong || 'chưa chọn') + '</b></p>' + (g.deTai ? khoiDeTai(g, '') : '');
    if (!g.maNhom && !g.khoa && g.loai === 'Khóa luận') h += '<p class="phu">Mã nhóm tạm là MSSV của nhóm trưởng. Mã chính thức được cấp khi Viện công bố kết quả.</p>';
    if (g.loai !== 'Khóa luận') g.dk = g.dk.filter(function (x) { return !x.ok; });
    if (g.dk.length) h += '<ul class="dk">' + g.dk.map(function (x) { return '<li class="' + (x.ok ? 'xong' : '') + '">' + e(x.t) + '</li>'; }).join('') + '</ul>';
    h += '<div>' + g.tv.map(function (x) { return dongSV(x, (x.mssv === g.truong ? nhan('Nhóm trưởng') : '') + nhanHP(x.hp) + (d.mo && g.laTruong && !g.khoa && x.mssv !== t.mssv && g.loai === 'Khóa luận' ? nut('klRa', 'Đưa ra khỏi nhóm', 'do nho', { m: x.mssv, t: x.ten }) : '')); }).join('') + '</div>';
    if (g.moi.length) h += '<h3>Lời mời đang chờ phản hồi</h3><div>' + g.moi.map(function (x) { return dongSV(x, d.mo && g.laTruong ? nut('klHuyMoi', 'Hủy lời mời', 'phu2 nho', { m: x.mssv }) : ''); }).join('') + '</div>';
    if (g.xin.length) h += '<h3>Đề nghị tham gia nhóm</h3><div>' + g.xin.map(function (x) { return dongSV(x, d.mo ? nut('klXin', 'Chấp nhận', 'nho', { m: x.mssv, y: 1 }) + nut('klXin', 'Từ chối', 'phu2 nho', { m: x.mssv }) : ''); }).join('') + '</div>';
    if (d.mo && !g.khoa && g.loai === 'Khóa luận') h += '<div class="hang">' + (g.laTruong ? nut('klDoiHuong', 'Đổi hướng nghiên cứu', 'phu2 nho') : '') + nut('klRoi', 'Rời nhóm', 'do nho') + '</div>';
    if (g.loai !== 'Khóa luận') h += '<p class="phu">Viện đã xác nhận chuyển điểm. Nhóm gồm các sinh viên cùng đề tài do hệ thống tự xếp, không có nhóm trưởng. Trường hợp cần thay đổi, sinh viên liên hệ Viện.</p>';
    h += '</section>' + klChuyenDiem(d, g);
    if (d.mo && g.laTruong && !g.khoa && g.loai === 'Khóa luận') h += '<section class="the"><h2>Mời thành viên</h2><form data-f="klTim" class="hang">' + o('q', 'Tìm theo MSSV hoặc họ tên', 'required minlength="3"') + '<button class="nut phu2">Tìm</button></form><div id="kqTim"></div>' + (d.bang.length ? '<h3>Sinh viên cùng hướng đang tìm nhóm</h3><div>' + d.bang.map(function (x) { return dongSV(x, nut('klMoi', 'Mời', 'nho', { m: x.mssv })); }).join('') + '</div>' : '<p class="phu">Chưa có sinh viên cùng hướng đăng thông tin tìm nhóm.</p>') + '</section>';
    return h;
  }
  if (d.loiMoi.length) h += '<section class="the"><h2>Lời mời tham gia nhóm</h2><div>' + d.loiMoi.map(function (x) { return '<div class="nguoi"><div><b>Nhóm ' + e(x.ma) + '</b><div>Hướng nghiên cứu: <b>' + e(x.huong) + '</b></div><div class="phu">' + e('Nhóm trưởng: ' + x.truong + ' · ' + x.so + '/5 sinh viên') + '</div></div><div class="hang">' + (d.mo ? nut('klTraLoi', 'Đồng ý', 'nho', { m: x.ma, y: 1 }) + nut('klTraLoi', 'Từ chối', 'phu2 nho', { m: x.ma }) : '') + '</div></div>'; }).join('') + '</div></section>';
  var coCD = d.cd.ds.length || d.cd.dk; if (coCD) h += klChuyenDiem(d); if (d.cd.dk) return h;
  if (d.mo) h += '<div class="luoi"><section class="the"><h2>Lập nhóm mới</h2><form data-f="klTao" class="hang">' + chonO('huong', 'Hướng nghiên cứu', [['', 'Chọn hướng…']].concat(d.huong), '', 'required') + '<button class="nut">Lập nhóm</button></form></section><section class="the"><h2>Đề nghị tham gia nhóm</h2><form data-f="klXinVao" class="hang">' + o('ma', 'Mã nhóm tạm (MSSV nhóm trưởng)', 'required inputmode="numeric"') + '<button class="nut">Xem nhóm</button></form>' +
    (d.daXin.length ? '<div>' + d.daXin.map(function (x) { return '<div class="nguoi"><div>Đã đề nghị tham gia nhóm <b>' + e(x.ma) + '</b><div class="phu">Nhóm trưởng: ' + e(x.truong) + '</div></div>' + nut('klHuyXin', 'Rút đề nghị', 'phu2 nho', { m: x.ma }) + '</div>'; }).join('') + '</div>' : '') + '</section></div>' +
    '<section class="the"><h2>Nhóm còn chỉ tiêu</h2>' + (d.nhomThieu.length ? '<div class="hang"><label class="o">Hướng nghiên cứu<select data-loc="nt"><option value="">Tất cả các hướng</option>' + d.huong.map(function (x) { return '<option' + (S.loc.nt === x ? ' selected' : '') + '>' + e(x) + '</option>'; }).join('') + '</select></label></div>' : '') + '<div>' + (d.nhomThieu.filter(function (x) { return !S.loc.nt || x.huong === S.loc.nt; }).map(function (x) { return '<div class="nguoi"><div><b>' + e(x.huong) + '</b><div class="phu">' + e('Nhóm ' + x.ma + ' · Nhóm trưởng: ' + x.truong + ' · ' + x.so + '/5 sinh viên') + '</div></div><div class="hang">' + (d.daXin.some(function (y) { return y.ma === x.ma; }) ? nhan('Đã đề nghị', 'cho1') : nut('klXinNhanh', 'Đề nghị tham gia', 'phu2 nho', { m: x.ma, h: x.huong, t: x.truong })) + '</div></div>'; }).join('') || '<p class="phu">' + (d.nhomThieu.length ? 'Chưa có nhóm thuộc hướng này còn chỉ tiêu.' : 'Chưa có nhóm cùng ngành còn chỉ tiêu.') + '</p>') + '</div>' + '</section>' +
    '<section class="the"><div class="hang cach"><h2>Bảng tìm nhóm</h2>' + (t.bang ? nhan('Đang đăng thông tin', 'ok') : '') + '</div><p class="phu">Đăng thông tin để các nhóm cùng ngành, cùng hướng gửi lời mời.</p><form data-f="klBang" class="hang">' + chonO('huong', 'Hướng đăng ký', [['', 'Chọn hướng…']].concat(d.huong), t.huong, 'required') + o('gt', 'Giới thiệu ngắn', 'maxlength="160" value="' + e(t.gt) + '" placeholder="Ví dụ: quan tâm lĩnh vực kiểm toán, có thể trao đổi buổi tối"') + '<button class="nut phu2">' + (t.bang ? 'Cập nhật' : 'Đăng thông tin') + '</button>' + (t.bang ? nut('klAnBang', 'Gỡ thông tin', 'phu2') : '') + '</form></section>';
  if (!coCD) h += klChuyenDiem(d);
  return h;
} };
F.klLH = function (d, f) { lam('kltn.sv.lienHe', d, f).catch(im); };
F.klHP = function (d, f) { docTep(d.tep).then(function (t) { return lam('kltn.sv.hocPhi', { loai: d.loai, tep: t }, f); }).catch(function (x) { if (!x.message || /Tệp|ảnh/.test(x.message)) bao(x.message, 'loi'); }); };
F.klTao = function (d, f) { lam('kltn.sv.taoNhom', d, f).catch(im); };
function hoiXin(x) { return hoi('Đề nghị tham gia nhóm ' + x.ma + '?', '<p>Nhóm trưởng: ' + e(x.truong) + '</p><p>Hướng nghiên cứu: <b>' + e(x.huong) + '</b></p><p class="phu">Các thành viên thực hiện cùng một hướng nghiên cứu. Sinh viên chỉ gửi đề nghị khi đồng ý với hướng này.</p>', 'Đồng ý và gửi đề nghị').then(function () { return lam('kltn.sv.xinVao', { ma: x.ma, huong: x.huong }); }).catch(im); }
F.klXinVao = function (d) { goiMay('kltn.sv.xemNhom', d, manHT().hk).then(hoiXin).catch(function (x) { bao(x.message, 'loi'); }); };
F.klBang = function (d, f) { lam('kltn.sv.timNhom', { hien: true, gt: d.gt, huong: d.huong }, f).catch(im); };
A.klAnBang = function (b) { lam('kltn.sv.timNhom', { hien: false }, b).catch(im); };
A.klXinNhanh = function (b, d) { hoiXin({ ma: d.m, huong: d.h, truong: d.t }); };
A.klHuyXin = function (b, d) { lam('kltn.sv.huyXin', { ma: d.m }, b).catch(im); };
A.klTraLoi = function (b, d) { lam('kltn.sv.traLoiMoi', { ma: d.m, dongY: !!d.y }, b).catch(im); };
A.klMoi = function (b, d) { lam('kltn.sv.moi', { mssv: d.m }, b).catch(im); };
A.klHuyMoi = function (b, d) { lam('kltn.sv.huyMoi', { mssv: d.m }, b).catch(im); };
A.klXin = function (b, d) { lam('kltn.sv.traLoiXin', { mssv: d.m, dongY: !!d.y }, b).catch(im); };
A.klRa = function (b, d) { hoi('Mời ' + d.t + ' ra khỏi nhóm?', '<p>Sinh viên này phải gửi đề nghị mới nếu có nhu cầu tham gia lại.</p>', 'Đưa ra khỏi nhóm', true).then(function () { return lam('kltn.sv.moiRa', { mssv: d.m }); }).catch(im); };
A.klRoi = function () { hoi('Rời nhóm?', '<p>Trường hợp nhóm trưởng rời nhóm, vai trò nhóm trưởng được chuyển cho thành viên kế tiếp và mã nhóm tạm thay đổi theo MSSV của thành viên đó. Nhóm không còn thành viên sẽ bị xóa.</p>', 'Rời nhóm', true).then(function () { return lam('kltn.sv.roiNhom', {}); }).catch(im); };
A.klDoiHuong = function () { hoi('Đổi hướng nghiên cứu', '<p>Hướng mới áp dụng cho toàn bộ nhóm. Lời mời và đề nghị đang chờ sẽ bị hủy.</p>' + chonO('huong', 'Hướng mới', S.nho[S.man].dl.huong), 'Lưu').then(function (d) { return lam('kltn.sv.doiHuong', d); }).catch(im); };
F.klTim = function (d) { goiMay('kltn.sv.tim', d, manHT().hk).then(function (r) { $('#kqTim').innerHTML = r.length ? r.map(function (x) { return dongSV(x, x.tt === 'Chưa có nhóm' ? nut('klMoi', 'Mời', 'nho', { m: x.mssv }) : nhan(x.tt)); }).join('') : '<p class="phu">Không tìm thấy sinh viên phù hợp.</p>'; }).catch(function (x) { bao(x.message, 'loi'); }); };
function maMan(t) { return (S.trang.toi.loai === 'SV' ? 'klSV' : t.vien ? 'klVien' : 'klGV') + ':' + t.hk; }
/** Sinh viên đã đăng nhập nhưng chưa có tên trong danh sách: chỉ có trang này. */
MAN.klNgoai = { ve: function () {
  var g = S.trang.ngoai || { hk: [] }, d = g.dn, cho = d && d.tt === 'Chờ duyệt';
  return '<h1>Đề nghị bổ sung vào khóa luận</h1>' + (d ? '<div class="tin' + (cho ? ' cho1' : d.tt === 'Từ chối' ? ' loi' : '') + '">' + (cho ? 'Đề nghị gửi ngày ' + e(gio(d.luc)) + ' đang chờ Viện duyệt. Sau khi được duyệt, phân hệ Khóa luận hiển thị tại trang chủ của Cổng.' : d.tt === 'Từ chối' ? 'Đề nghị gửi ngày ' + e(gio(d.luc)) + ' chưa được chấp nhận. Lý do: ' + e(d.lyDo) + '. Sinh viên có thể bổ sung và gửi lại.' : 'Đề nghị đã được duyệt. Vui lòng mở lại phân hệ từ Cổng.') + '</div>' : '') +
    (cho || S.trang.xem ? '' : '<form class="the" data-f="boSung"><p>Dành cho sinh viên đã đăng ký học phần khóa luận nhưng chưa có tên trong danh sách.</p><p>Sinh viên: <b>' + e(S.trang.toi.ten) + '</b> · ' + e(S.trang.toi.ma) + '</p>' + chonO('hk', 'Học kỳ', g.hk.map(function (x) { return [x.hk, x.ten]; })) + chonO('nganh', 'Ngành', [['', 'Chọn ngành…'], ['KT', 'Kế toán – Kiểm toán'], ['TC', 'Tài chính – Ngân hàng']], '', 'required') + o('lop', 'Lớp danh nghĩa', 'maxlength="40"') + o('lhp', 'Mã lớp học phần khóa luận', 'maxlength="40"') + o('sdt', 'Số điện thoại', 'required inputmode="tel"') + o('tepDK', 'Ảnh chụp đăng ký học phần', TEP_THUOC + ' required', TEP_GHI) + o('tepHP', 'Biên lai học phí (nếu có)', TEP_THUOC) + '<div><button class="nut">Gửi đề nghị</button></div></form>');
} };
F.boSung = function (d, f) { var b = $('button', f); b.disabled = true; Promise.all([docTep(d.tepDK), docTep(d.tepHP)]).then(function (t) { d.tepDK = t[0]; d.tepHP = t[1]; return goiMay('kltn.boSung', d); }).then(function (r) { S.trang = r.trang; bao(r.tb); ve(); }).catch(function (x) { bao(x.message, 'loi'); b.disabled = false; }); };

MAN.klGV = { viec: 'kltn.gv.tai', ve: function (d) {
  var h = dauMan('Khóa luận tốt nghiệp', 'Danh sách nhóm hướng dẫn') + tabHTML([['nhom', 'Nhóm, tên đề tài', d.lich && d.lich.mo ? d.nhom.filter(function (g) { return g.loai === 'Khóa luận' && !g.dt.ten; }).length : 0], ['cd', 'Đề tài chuyển điểm']], 'nhom');
  if (tabHT('nhom') === 'cd') return h + '<section class="the"><h2>Đề tài chuyển điểm đã hướng dẫn trong các học kỳ</h2><p class="phu">Mỗi đề tài chỉ tính giờ một lần. Số tiết tính theo số sinh viên được phân công trong từng học kỳ. Trường hợp thông tin chưa chính xác, đề nghị Thầy/Cô thông báo cho giáo vụ Viện.</p>' + (d.so.length ? '<div>' + d.so.map(function (x) { return '<div class="nguoi"><div style="flex:1 1 260px"><b>' + e(x.ten) + '</b>' + (x.cung ? '<div class="phu">Đồng hướng dẫn: ' + e(x.cung) + '</div>' : '') + (x.sv.length ? '<div class="phu">Sinh viên được tính tiết:</div>' + x.sv.map(function (s) { return '<div>Học kỳ ' + e(s.hk) + ': ' + e(s.ten || s.mssv) + '<span class="phu"> · ' + e(s.mssv + (s.lop ? ' · ' + s.lop : '')) + '</span></div>'; }).join('') : '<div class="phu">Chưa có sinh viên được tính tiết.</div>') + '</div>' + (x.tinh ? nhan('Đã tính giờ ở học kỳ ' + x.tinh, 'ok') : nhan('Chưa tính giờ', 'cho1')) + '</div>'; }).join('') + '</div>' : '<p>Chưa có đề tài chuyển điểm.</p>') + '</section>';
  if (!d.congBo) return h + '<div class="tin">Viện chưa công bố kết quả phân nhóm. Danh sách nhóm hướng dẫn được hiển thị tại trang này sau khi công bố.</div>'; if (!d.nhom.length) return h + '<div class="tin">Thầy/Cô chưa được phân công hướng dẫn nhóm nào trong học kỳ này.</div>';
  var kl = d.nhom.some(function (g) { return g.loai === 'Khóa luận'; }), mo = kl && d.lich.mo, cu = mo ? nhapDT() : {};
  return h + (d.lich && kl ? lichDeTai(d.lich) + demNoi(d.nhom) : '') + '<div class="hang">' + nut('klGVXuat', 'Tải danh sách (CSV)', 'phu2') + '</div>' + (mo ? '<p class="phu">' + GHI_NOI + '</p><form data-f="klDT" style="display:grid;gap:16px">' : '') + d.nhom.map(function (g) { return '<section class="the"><div class="hang cach"><h2>Nhóm ' + e(g.maNhom) + '</h2>' + nhan(g.loai) + '</div><p>' + (g.loai === 'Khóa luận' ? 'Hướng nghiên cứu' : 'Đề tài') + ': <b>' + e(g.huong) + '</b></p>' + (g.cung ? '<p>Đồng hướng dẫn: ' + e(g.cung) + '</p>' : '') + (mo && g.loai === 'Khóa luận' ? oDeTai(Object.assign({}, g.dt, cu[g.ma]), g.ma) + '<details style="margin-top:12px"><summary>Danh sách sinh viên (' + g.tv.length + ')</summary>' + bangHTML(['MSSV', 'Họ tên', 'Lớp', 'Điện thoại'], g.tv.map(function (x) { return [e(x.mssv), e(x.ten) + (x.mssv === g.truong ? ' ' + nhan('Nhóm trưởng') : ''), e(x.lop), sdtLK(x.sdt)]; })) + '</details>' : bangHTML(['MSSV', 'Họ tên', 'Lớp', 'Điện thoại'], g.tv.map(function (x) { return [e(x.mssv), e(x.ten) + (x.mssv === g.truong ? ' ' + nhan('Nhóm trưởng') : ''), e(x.lop), sdtLK(x.sdt)]; })) + (g.loai === 'Khóa luận' ? khoiDeTai(g, '') : '')) + '</section>'; }).join('') + (mo ? '<div class="the" style="position:sticky;bottom:0;padding:12px 16px"><button class="nut">Lưu đề tài của các nhóm</button></div></form>' : '');
} };
/* ---- tên đề tài: dùng chung cho giảng viên và Viện ---- */
/** Số liệu riêng của từng giảng viên, chỉ nêu số, không nhắc nhở. */
function demNoi(ds) { var a = ds.filter(function (g) { return g.loai === 'Khóa luận' && g.dt.ten; }); return a.length ? '<p class="phu">' + a.filter(function (g) { return g.dt.noi === 'CO' || g.dt.noi === 'KHONG'; }).length + '/' + a.length + ' nhóm đã có thông tin nơi thực hiện đề tài.</p>' : ''; }
function lichDeTai(l) {
  if (l.tt === 'mo') return '<div class="tin ok">Đang nhận đăng ký tên đề tài đến <b>' + e(l.den) + '</b>. Trong thời hạn này, Thầy/Cô được thay đổi nội dung đã đăng ký.</div>';
  return '<div class="tin cho1">' + (l.tt === 'truoc' ? 'Đăng ký tên đề tài mở từ ' + e(l.tu) + ' đến ' + e(l.den) + '.' : l.tt === 'het' ? 'Đã hết thời hạn đăng ký tên đề tài (' + e(l.den) + '). Trường hợp cần điều chỉnh, đề nghị Thầy/Cô liên hệ Viện.' : 'Viện chưa thông báo thời hạn đăng ký tên đề tài.') + '</div>';
}
var NOI_DT = [['CO', 'Đã có doanh nghiệp'], ['CHUA', 'Chưa xác định, sẽ bổ sung sau'], ['KHONG', 'Đề tài không thực hiện tại doanh nghiệp']];
function noiDT(x) { return x.noi === 'CO' ? [x.dn, x.dc].filter(String).join(', ') : x.noi === 'KHONG' ? NOI_DT[2][1] : 'Chưa xác định'; }
function khoiDeTai(g, viec) { var x = g.dt || g.deTai; return '<div class="hang cach" style="margin-top:12px"><div style="flex:1 1 260px"><div class="phu">Tên đề tài</div>' + (x.ten ? '<b>' + e(x.ten) + '</b><div class="phu" style="margin-top:6px">Nơi thực hiện đề tài</div><div>' + e(noiDT(x)) + '</div>' + '' : 'Chưa đăng ký') + '</div>' + (viec ? nut(viec, x.ten ? 'Cập nhật đề tài' : 'Đăng ký tên đề tài', x.ten ? 'phu2' : '', { m: g.ma }) : '') + '</div>'; }
var GHI_NOI = 'Thông tin về nơi thực hiện không bắt buộc. Kính đề nghị Thầy/Cô bổ sung khi nhóm đã xác định nơi thực hiện và cập nhật nếu có thay đổi.';
/** Các ô nhập của một nhóm; duoi là phần đuôi tên ô khi nhiều nhóm cùng một biểu mẫu. */
function oDeTai(x, duoi) {
  var noi = x.noi || x.goi;
  return '<div class="oDT" style="display:grid;gap:12px" data-dt="' + e(duoi) + '"><label class="o">Tên đề tài<textarea name="ten' + e(duoi) + '" maxlength="500" rows="3" style="min-height:84px;font-size:15px">' + e(x.ten) + '</textarea></label>' + chonO('noi' + duoi, 'Nơi thực hiện đề tài', NOI_DT, noi, 'data-noi="1"') +
    '<div class="hang noiDN"' + (noi === 'CO' ? '' : ' style="display:none"') + '>' + o('dn' + duoi, 'Tên doanh nghiệp', 'maxlength="300" value="' + e(x.dn) + '"') + o('dc' + duoi, 'Địa chỉ doanh nghiệp', 'maxlength="300" value="' + e(x.dc) + '"') + '</div></div>';
}
function hoiDeTai(g, x) { return hoi((x.ten ? 'Cập nhật' : 'Đăng ký') + ' tên đề tài, nhóm ' + (g.maNhom || g.ma), '<p>Hướng nghiên cứu: <b>' + e(g.huong) + '</b></p>' + oDeTai(x, '') + '<p class="phu">Tên đề tài từ 10 đến 500 ký tự. Thông tin về nơi thực hiện không bắt buộc.</p>', 'Lưu đề tài'); }
/** Nội dung đang nhập được giữ khi chuyển trang, đến khi lưu hoặc đổi tài khoản. */
function nhapDT() { var k = S.trang.toi.ma + ':' + S.man; if (!S.nhapDT || S.nhapDT.k !== k) S.nhapDT = { k: k, d: {} }; return S.nhapDT.d; }
function doiDT(x, v) { return v.ten.trim() !== x.ten || v.noi !== (x.noi || x.goi) || (v.noi === 'CO' && (v.dn.trim() !== x.dn || v.dc.trim() !== x.dc)); }
function giuDT(ev) { var k = ev.target.closest && ev.target.closest('form[data-f=klDT] .oDT'); if (!k) return; var m = k.dataset.dt, d = docForm(k); nhapDT()[m] = { ten: d['ten' + m], noi: d['noi' + m], dn: d['dn' + m], dc: d['dc' + m] }; }
document.addEventListener('input', giuDT); document.addEventListener('change', giuDT);
F.klDT = function (d, f) {
  var ds = S.nho[S.man].dl.nhom.filter(function (g) { return g.loai === 'Khóa luận'; }).map(function (g) { var m = g.ma; return { g: g, v: { ma: m, ten: d['ten' + m], noi: d['noi' + m], dn: d['dn' + m], dc: d['dc' + m] } }; }).filter(function (y) { return doiDT(y.g.dt, y.v); }).map(function (y) { return y.v; });
  if (!ds.length) return bao('Chưa có nội dung thay đổi.', 'loi'); lam('kltn.gv.deTai', { ds: ds }, f, true).then(function (r) { S.nhapDT = null; ve(); bao(r.tb); }).catch(im);
};
document.addEventListener('change', function (ev) { var b = ev.target; if (b && b.getAttribute && b.getAttribute('data-noi')) b.closest('.oDT').querySelector('.noiDN').style.display = b.value === 'CO' ? '' : 'none'; });
/** Lưu không thành công thì mở lại bảng với nội dung vừa nhập. */
function luuDeTai(viec, g, x) { return hoiDeTai(g, x).then(function (v) { return lam(viec, { ma: g.ma, ten: v.ten, noi: v.noi, dn: v.dn, dc: v.dc }).catch(function () { var chua = { ten: v.ten, dn: v.dn || '', dc: v.dc || '', noi: v.noi, goi: x.goi }, cho = function () { if ($('#thongbao[open]')) return setTimeout(cho, 150); luuDeTai(viec, g, chua); }; if (S.phien) setTimeout(cho, 150); }); }); }
A.qlDeTai = function (b, d) { var g = S.nho[S.man].dl.deTai.filter(function (y) { return y.ma === d.m; })[0]; luuDeTai('kltn.ql.deTai', g, g); };
F.qlHan = function (d, f) { d.buoc = f.dataset.b; lam('kltn.ql.thoiHan', d, f).catch(im); };
F.qlGiaHan = function (d, f) { d.buoc = f.dataset.b; lam('kltn.ql.giaHan', d, f).catch(im); };
A.qlThuGH = function (b, d) { hoi('Thu hồi gia hạn của ' + d.t + '?', '<p>Giảng viên áp dụng thời hạn chung.</p>', 'Thu hồi', true).then(function () { return lam('kltn.ql.giaHan', { buoc: d.b, ma: d.m, bo: true }); }).catch(im); };
/** Thời hạn từng bước và gia hạn riêng, chỉ có ở màn hình quản trị. */
function thoiHanHTML(d) {
  return '<div class="tin">Thời hạn đăng ký nhóm được đặt tại mục Tổng quan. Mục này gồm thời hạn của các bước sau khi công bố nhóm.</div>' + d.han.map(function (b) {
    return '<div class="luoi"><section class="the"><div class="hang cach"><h2>' + e(b.ten) + '</h2>' + ({ mo: nhan('Đang mở', 'ok'), truoc: nhan('Chưa đến thời gian mở', 'cho1'), het: nhan('Đã đóng'), chuaHan: nhan('Chưa có thời hạn', 'cho1'), chuaCB: nhan('Chờ công bố nhóm', 'cho1') })[b.chung.tt] + '</div><p class="phu">' + e(b.ghi) + '</p><form data-f="qlHan" data-b="' + e(b.ma) + '" style="display:grid;gap:12px">' + o('tu', 'Thời điểm mở', 'type="datetime-local" value="' + e(b.tu) + '"', 'Để trống: mở từ khi công bố nhóm.') + o('den', 'Thời điểm đóng', 'type="datetime-local" value="' + e(b.den) + '"', 'Để trống: chưa mở.') + '<div><button class="nut">Lưu thời hạn</button></div></form></section>' +
      '<section class="the"><h2>Gia hạn riêng cho giảng viên</h2><p class="phu">Chỉ quản trị thấy danh sách, lý do và nhật ký. Giảng viên được gia hạn chỉ thấy thời điểm đóng của mình; những người khác thấy thời hạn chung.</p>' + (b.gh.length ? '<div>' + b.gh.map(function (x) { return '<div class="nguoi"><div style="flex:1 1 180px"><b>' + e(x.ten) + '</b><div>Đến ' + e(x.den) + '</div><div class="phu">' + e(x.tt + (x.lyDo ? ' · Lý do: ' + x.lyDo : '')) + '</div></div>' + nut('qlThuGH', 'Thu hồi', 'phu2 nho', { b: b.ma, m: x.ma, t: x.ten }) + '</div>'; }).join('') + '</div>' : '') +
      '<form data-f="qlGiaHan" data-b="' + e(b.ma) + '" style="display:grid;gap:12px">' + chonO('ma', 'Giảng viên', [['', 'Chọn giảng viên…']].concat(d.gv.map(function (v) { return [v.ma, v.ten]; })), '', 'required') + o('den', 'Thời điểm đóng mới', 'type="datetime-local" required') + o('lyDo', 'Lý do (không bắt buộc)', 'maxlength="300"') + '<div><button class="nut phu2">Gia hạn</button></div></form></section></div>'; }).join('');
}
A.qlXuatDT = function () {
  var d = { ds: S.nho[S.man].dl.deTai }, hk = manHT().hk, dau = ['STT', 'Mã nhóm', 'Loại', 'GVHD', 'Hướng nghiên cứu', 'Tên đề tài', 'Nơi thực hiện', 'Doanh nghiệp', 'Địa chỉ doanh nghiệp', 'Sinh viên'].map(function (x) { return { v: x, s: 2 }; }), chu = function (x) { return { v: x || '', s: 3 }; };
  taiXLSX('ten-de-tai-kltn-' + hk + '.xlsx', [{ ten: 'Đề tài', giu: 3, loc: 'A3:J' + (d.ds.length + 3), rong: [6, 11, 13, 30, 34, 60, 34, 36, 44, 50], dong: [[{ v: 'Danh sách đề tài khóa luận tốt nghiệp, học kỳ ' + hk, s: 1 }], [{ v: d.ds.filter(function (x) { return x.ten; }).length + '/' + d.ds.length + ' nhóm đã có tên đề tài.', s: 7 }], dau].concat(d.ds.map(function (g, i) { return [i + 1, chu(g.maNhom || g.ma), chu(g.loai), chu(g.gv), chu(g.huong), chu(g.ten), chu(g.ten && g.loai === 'Khóa luận' ? NOI_DT.filter(function (y) { return y[0] === (g.noi || 'CHUA'); })[0][1] : ''), chu(g.dn), chu(g.dc), chu(g.tv.map(function (s) { return s[1] + ' (' + s[0] + ')'; }).join('; '))]; })) }]);
};
function deTaiHTML(d) {
  var kl = d.deTai.filter(function (g) { return g.loai === 'Khóa luận'; }), co = kl.filter(function (g) { return g.ten; }).length, k = S.loc.dtTT || '', q = (S.loc.dt || '').toLowerCase(), chua = {}; kl.forEach(function (g) { if (!g.ten) { var t = g.gv || 'Chưa có GVHD'; chua[t] = (chua[t] || 0) + 1; } });
  var ds = kl.filter(function (g) { return (!k || (k === '1' ? !g.ten : k === '2' ? !!g.ten : k === '4' ? !!g.ten && (!g.noi || g.noi === 'CHUA') : !!g.gan)) && (!q || [g.maNhom, g.ma, g.gv, g.huong, g.ten, g.dn, g.tv.join(' ')].join(' ').toLowerCase().indexOf(q) !== -1); });
  if (!d.ch.congBo) return '<div class="tin cho1">Kết quả phân nhóm chưa được công bố. Tên đề tài được nhập sau khi công bố; thời hạn đăng ký được đặt tại mục Thời hạn.</div>';
  return '<p class="phu">Thời hạn chung: ' + e(d.han[0].chung.den ? 'đến ' + d.han[0].chung.den : 'chưa đặt') + '. Thay đổi tại mục Thời hạn.</p>' + '<div class="luoi nho"><div class="oso"><b>' + co + '/' + kl.length + '</b>Nhóm đã đăng ký tên đề tài</div><div class="oso"><b>' + Object.keys(chua).length + '</b>Giảng viên còn nhóm chưa đăng ký</div><div class="oso"><b>' + kl.filter(function (g) { return g.ten && (g.noi === 'CO' || g.noi === 'KHONG'); }).length + '/' + co + '</b>Nhóm đã có thông tin nơi thực hiện</div></div>' + (Object.keys(chua).length ? '<details class="the"><summary>Giảng viên còn nhóm chưa đăng ký</summary><p>' + Object.keys(chua).sort().map(function (t) { return e(t) + ' (' + chua[t] + ' nhóm)'; }).join('; ') + '</p></details>' : '') +
    '<section class="the"><div class="hang cach"><h2>Đề tài theo nhóm</h2>' + nut('qlXuatDT', 'Tải tệp Excel', 'phu2') + '</div><div class="hang"><label class="o">Lọc<select data-loc="dtTT">' + [['', 'Tất cả các nhóm'], ['1', 'Chưa đăng ký'], ['2', 'Đã đăng ký'], ['4', 'Chưa xác định nơi thực hiện'], ['3', 'Tên đề tài gần giống nhau']].map(function (y) { return '<option value="' + y[0] + '"' + (y[0] === k ? ' selected' : '') + '>' + y[1] + '</option>'; }).join('') + '</select></label><label class="o">Tìm<input data-loc="dt" value="' + e(S.loc.dt || '') + '" placeholder="Mã nhóm, giảng viên, đề tài, sinh viên"></label></div><p class="phu">' + ds.length + ' nhóm. Nhóm chuyển điểm lấy tên đề tài theo Sổ đề tài, có trong tệp Excel.</p><div>' +
    ds.slice(0, 100).map(function (g) { return '<div class="nguoi"><div style="flex:1 1 260px"><b>Nhóm ' + e(g.maNhom || g.ma) + '</b> ' + (g.ten ? '' : nhan('Chưa đăng ký', 'cho1')) + (g.gan ? nhan('Gần giống đề tài nhóm ' + g.gan, 'cho1') : '') + (g.ten ? '<div>' + e(g.ten) + '</div>' : '') + (g.ten ? '<div class="phu">Nơi thực hiện: ' + e(noiDT(g)) + '</div>' : '') + '<div class="phu">' + e((g.gv || 'Chưa có GVHD') + ' · ' + g.huong) + '</div></div>' + nut('qlDeTai', g.ten ? 'Sửa' : 'Nhập thay', 'phu2 nho', { m: g.ma }) + '</div>'; }).join('') + '</div>' + (ds.length > 100 ? '<p class="phu">Hiển thị 100 nhóm đầu tiên. Vui lòng sử dụng ô Tìm hoặc tải tệp Excel.</p>' : '') + '</section>';
}
A.klGVXuat = function () { var r = [['Mã nhóm', 'Hướng', 'Tên đề tài', 'MSSV', 'Họ tên', 'Lớp', 'Điện thoại']]; S.nho[S.man].dl.nhom.forEach(function (g) { g.tv.forEach(function (x) { r.push([g.maNhom, g.huong, g.dt ? g.dt.ten : '', x.mssv, x.ten, x.lop, x.sdt]); }); }); taiCSV('nhom-huong-dan.csv', r); };

/* ---- Viện ---- */
MAN.klVien = { viec: 'kltn.ql.tai', ve: function (d) {
  var by = {}; d.sv.forEach(function (s) { by[s.mssv] = s; }); d.by = by;
  var hp = d.sv.filter(function (s) { return /Chờ/.test(s.hp); }), le = d.sv.filter(function (s) { return !s.nhom && !s.cd; }), khoa = d.nhom.filter(function (g) { return g.khoa; }), t = tabHT('tq'), xet = d.ch.xet, toiDa = xet ? 6 : 5, choChot = d.nhom.filter(function (g) { return g.du && !g.khoa; });
  var h = dauMan('Khóa luận tốt nghiệp', 'Viện · ' + (d.ch.congBo ? 'Đã công bố kết quả' : ({ dong: 'Đang đóng đăng ký nhóm', truoc: 'Chưa đến đợt 1', '1': 'Đang thực hiện đợt 1, sinh viên lập nhóm', giua: 'Đã kết thúc đợt 1', '2': 'Đang thực hiện đợt 2, sinh viên điều chỉnh nhóm', het: 'Đã kết thúc đợt 2, Viện rà soát' })[d.ch.dot])) + tabHTML([['tq', 'Tổng quan'], ['hp', 'Học phí', hp.length], ['cd', 'Chuyển điểm', d.nc.filter(function (x) { return x.tt === 'Chờ Viện xác nhận'; }).length], ['so', 'Sổ đề tài', d.gio.dt.filter(function (x) { return x.gan; }).length], ['bs', 'Bổ sung', d.bs.length], ['nhom', 'Nhóm'], ['ghep', 'Ghép nhóm'], ['pc', 'Phân công GVHD, công bố', d.nhom.filter(function (g) { return g.dx; }).length], ['gio', 'Số tiết GVHD', d.gio.sv.filter(function (x) { return !x.gvTen; }).length], ['sv', 'Danh sách SV'], ['gv', 'Giảng viên', d.gv.length ? 0 : '!'], ['nhap', 'Nhập danh sách']].concat(d.nguoiXem ? [['quyen', 'Phân quyền']] : [], d.han ? [['han', 'Thời hạn'], ['dt', 'Tên đề tài', d.han[0].chung.mo ? d.deTai.filter(function (g) { return g.loai === 'Khóa luận' && !g.ten; }).length : 0]] : []), 'tq');
  if (t === 'quyen') return h + klQuyen(d);
  if (t === 'tq') {
    var so = function (n, c) { return '<div class="oso"><b>' + n + '</b>' + e(c) + '</div>'; }, du = d.sv.filter(function (s) { return s.hp === 'Đã hoàn tất'; }).length, coc = d.sv.filter(function (s) { return s.hp === 'Đặt cọc'; }).length;
    return h + '<div class="luoi nho">' + so(d.sv.length, 'Sinh viên') + so(du, 'Đã nộp đủ học phí') + so(coc, 'Đặt cọc') + so(khoa.length, 'Nhóm đã phê duyệt') + so(choChot.length, 'Nhóm đủ điều kiện, chờ phê duyệt') + so(d.nhom.length - khoa.length - choChot.length, 'Nhóm đang lập') + so(le.length, 'SV chưa có nhóm') + '</div><section class="the"><h2>Thời hạn đăng ký nhóm</h2><form data-f="qlCH" style="display:grid;gap:14px"><h3>Đợt 1: sinh viên tự lập nhóm</h3><div class="hang">' + o('d1Tu', 'Từ ngày', 'type="date" value="' + e(d.ch.d1Tu) + '"') + o('hanDK', 'Đến hết ngày', 'type="date" value="' + e(d.ch.hanDK) + '"') + '</div><h3>Đợt 2: sinh viên điều chỉnh nhóm</h3><div class="hang">' + o('d2Tu', 'Từ ngày', 'type="date" value="' + e(d.ch.d2Tu) + '"') + o('d2Den', 'Đến hết ngày', 'type="date" value="' + e(d.ch.d2Den) + '"') + '</div><p class="phu">Trong cả hai đợt, nhóm đủ 5 sinh viên vẫn được phép thay đổi. Sau đợt 2, Viện thực hiện phê duyệt, ghép nhóm tại mục Nhóm và phân công GVHD.</p><div class="hang">' + o('hanHP', 'Hạn hoàn tất học phí', 'type="date" value="' + e(d.ch.hanHP) + '"', 'Chỉ dùng để thông báo cho sinh viên.') + '<label class="tich"><input type="checkbox" name="mo"' + (d.ch.dangKyMo ? ' checked' : '') + '> Cho đăng ký nhóm theo các đợt trên</label></div><div><button class="nut"' + (d.ch.congBo ? ' disabled' : '') + '>Lưu thời hạn</button></div></form></section>';
  }
  if (t === 'hp') {
    var ghiNhan = d.sv.filter(function (s) { return s.hp === 'Đã hoàn tất' || s.hp === 'Đặt cọc'; }).length, chua = d.sv.filter(function (s) { return s.hp === 'Chưa nộp minh chứng' || s.hp === 'Bị từ chối'; }), qh = (S.loc.hp || '').trim().toLowerCase(), tim = qh.length < 3 ? [] : d.sv.filter(function (s) { return (s.mssv + ' ' + s.ten).toLowerCase().indexOf(qh) !== -1; }).slice(0, 10);
    var dongHP = function (s) { var xong = s.hp === 'Đã hoàn tất', c = s.hp === 'Chưa nộp minh chứng' || s.hp === 'Bị từ chối'; return dongSV(s, nhanHP(s.hp) + (d.ch.congBo ? '' : xong ? nut('qlDanhHP', 'Ghi nhận chưa nộp', 'phu2 nho', { m: s.mssv }) : c ? nut('qlDanhHP', 'Ghi nhận đã nộp', 'nho', { m: s.mssv, y: 1 }) : '')); };
    return h + (hp.length ? '<section class="the"><div class="hang cach"><h2>Minh chứng chờ duyệt: ' + hp.length + '</h2>' + (hp.length > 1 ? nut('qlHPNhieu', 'Duyệt các dòng đã chọn') : '') + '</div><div>' + hp.map(function (s) { return dongSV(s, '<label class="tich"><input type="checkbox" class="chHP" value="' + e(s.mssv) + '"> Chọn</label>' + nhan(s.hpKhai) + nut('qlTep', 'Xem minh chứng', 'phu2 nho', { l: 'hp', m: s.mssv }) + nut('qlHP', 'Duyệt', 'nho', { m: s.mssv }) + nut('qlHPTu', 'Từ chối', 'do nho', { m: s.mssv })); }).join('') + '</div></section>' : '<div class="tin ok">Không còn minh chứng nào chờ duyệt.</div>') +
      '<section class="the"><h2>Tìm sinh viên</h2><p class="phu">Đã ghi nhận nộp học phí hoặc đặt cọc: ' + ghiNhan + '/' + d.sv.length + ' sinh viên. Chỉ cần ghi nhận các sinh viên chưa nộp.</p><label class="o">MSSV hoặc họ tên<input data-loc="hp" value="' + e(S.loc.hp || '') + '"></label><div>' + (tim.map(dongHP).join('') || (qh.length > 2 ? '<p class="phu">Không tìm thấy.</p>' : '')) + '</div></section>' +
      '<section class="the"><h2>Chưa nộp học phí: ' + chua.length + '</h2>' + (chua.length ? '<p class="phu">Các sinh viên này được tham gia nhóm; tuy nhiên, nhóm chỉ đủ điều kiện sau khi học phí được ghi nhận.</p><div>' + chua.slice(0, 200).map(dongHP).join('') + '</div>' + (chua.length > 200 ? '<p class="phu">Hiển thị 200 sinh viên đầu tiên.</p>' : '') : '<p class="phu">Không có sinh viên nào.</p>') + '</section>' +
      (d.ch.congBo ? '' : '<section class="the"><h2>Ghi nhận học phí theo danh sách</h2><form data-f="qlDanhHP" style="display:grid;gap:14px"><label class="o">Nhập danh sách MSSV hoặc sao chép toàn bộ bảng<textarea name="text" required spellcheck="false"></textarea></label><div class="hang">' + chonO('da', 'Ghi nhận', [['', 'Chưa nộp học phí'], ['1', 'Đã nộp học phí']]) + '<button class="nut">Ghi nhận</button></div></form></section>');
  }
  if (t === 'cd') {
    var qn = (S.loc.nc || '').toLowerCase(), hopNC = function (x) { return !qn || [x.mssv, x.ten, x.deTai, x.cuocThi, x.gv].join(' ').toLowerCase().indexOf(qn) !== -1; }, loc = function (tt) { return d.nc.filter(function (x) { return x.tt === tt; }); }, choDX = loc('Chờ Viện xác nhận'), choDon = loc('Chờ nộp đơn'), xong = d.nc.filter(function (x) { return x.tt === 'Đã xác nhận' || x.tt === 'Từ chối'; }), tk = d.tkCD;
    var luuY = function (x) { return (!x.coTen ? nhan('Không có trong danh sách khóa luận', 'loi') : '') + (x.tenDS ? nhan('Danh sách khóa luận ghi: ' + x.tenDS, 'loi') : '') + (x.nhom && !x.chon ? nhan('Đang ở nhóm ' + x.nhom, 'cho1') : '') + (x.daChuyen ? nhan('Đã chuyển điểm ở học kỳ ' + x.daChuyen, 'loi') : x.truoc ? nhan('Học kỳ đã giao: ' + x.truoc, 'cho1') : '') + (x.cho ? nhan('Đối chiếu ở Sổ đề tài', 'cho1') : '') + (x.thieuGV ? nhan(x.gv ? 'GVHD chưa khớp' : 'Chưa có GVHD', 'cho1') : '') + (x.diem ? '' : nhan('Chưa có điểm', 'cho1')); };
    var don = function (x) { return (x.don ? nut('qlTep', 'Xem đơn', 'phu2 nho', { l: 'don', m: x.ma }) + '<div class="phu">' + e(gio(x.don)) + '</div>' : x.camKet ? nhan('Chưa nộp đơn', 'cho1') : nhan('Đề xuất trước đây, không có đơn')) + (x.hs ? nut('khoHS', x.hs + ' hồ sơ', 'phu2 nho', { m: x.dt }) : ''); }, tenDT = function (x) { return '<div style="min-width:190px">' + e(x.deTai) + '</div><div class="phu">' + e([x.cuocThi, x.kq, x.vt].filter(Boolean).join(' · ')) + (x.gv ? (x.cuocThi || x.kq || x.vt ? '<br>' : '') + 'GVHD: ' + e(x.gv) : '') + '</div>'; }, ai = function (x) { return e(x.ten) + '<div class="phu">' + e(x.mssv) + '</div>'; }, duoc = function (x) { return x.coTen && !x.nhom && !x.cho && (x.don || !x.camKet); }, huy = function (x) { return x.camKet && !d.ch.congBo ? nut('qlHuyCD', 'Hủy đăng ký', 'phu2 nho', { m: x.ma, t: x.ten }) : ''; };
    return h + '<section class="the"><h2>Đăng ký chuyển điểm</h2><p>Có ' + tk.co + ' sinh viên trong danh sách khóa luận có kết quả NCKH, trong đó ' + tk.hai + ' sinh viên có từ hai kết quả. Đã đăng ký: ' + tk.dk + '.' + (tk.thieuDiem ? ' Chưa có điểm chuyển: ' + tk.thieuDiem + ' sinh viên.' : '') + '</p><p class="phu">Sinh viên xem kết quả của mình, chọn một kết quả, cam kết, tải đơn in sẵn thông tin, ký và nộp lại tệp PDF. Hiện áp dụng hạn: ' + (d.ch.hanCDHien ? 'hết ngày ' + e(d.ch.hanCDHien) : 'chưa đặt') + '.</p>' + (d.ch.congBo ? '' : '<form data-f="qlHanCD" class="hang">' + o('han', 'Hạn đăng ký và nộp đơn', 'type="date" value="' + e(d.ch.hanCD) + '"', 'Để trống: theo hạn đăng ký nhóm.') + '<button class="nut phu2">Lưu</button></form>') + '<div class="hang">' + nut('qlDonMau', 'Tải mẫu đơn (Word)', 'phu2') + '</div><form data-f="qlCLB" class="hang" style="margin-top:14px">' + o('clb', 'Liên hệ câu lạc bộ', 'maxlength="300" value="' + e(d.ch.clb) + '" placeholder="Địa chỉ trang, email hoặc số điện thoại"', 'Hiển thị cho sinh viên không có tên trong dữ liệu NCKH.') + '<button class="nut phu2">Lưu</button></form></section>' +
      '<section class="the"><div class="hang cach"><h2>Chờ xác nhận: ' + choDX.length + '</h2>' + (choDX.length && !d.ch.congBo ? nut('qlCDNhieu', 'Xác nhận các dòng đã chọn') : '') + '</div><p class="phu">Sau khi được xác nhận, sinh viên thuộc nhóm chuyển điểm của đề tài; hệ thống tự ghép các sinh viên cùng đề tài, nhóm không có nhóm trưởng. GVHD lấy theo Sổ đề tài. Trường hợp từ chối, sinh viên được nộp lại đơn.</p>' + bangHTML(['', 'Sinh viên', 'Đề tài', 'Điểm', 'Đơn', 'Cần lưu ý', ''], choDX.slice(0, 200).map(function (x) {
        return [duoc(x) && !x.tenDS && !x.daChuyen ? '<input type="checkbox" class="chCD" value="' + e(x.ma) + '" aria-label="Chọn ' + e(x.ten) + '">' : '', ai(x), tenDT(x), e(x.diem), don(x), luuY(x), d.ch.congBo ? '' : '<div class="hang">' + (duoc(x) ? nut('qlCD', 'Xác nhận', 'nho', { m: x.ma, t: x.ten, y: x.tenDS || x.daChuyen ? 1 : '' }) : '') + nut('qlCDTu', 'Từ chối', 'do nho', { m: x.ma }) + huy(x) + '</div>']; }), [], 'Không có đơn nào đang chờ.') + '</section>' +
      (choDon.length ? '<section class="the"><h2>Đã đăng ký, chưa nộp đơn: ' + choDon.length + '</h2>' + bangHTML(['Sinh viên', 'Đề tài', 'Điểm', 'Cần lưu ý', ''], choDon.slice(0, 200).map(function (x) { return [ai(x), tenDT(x), e(x.diem), luuY(x), huy(x)]; })) + '</section>' : '') +
      '<section class="the"><h2>Đã xử lý: ' + xong.length + '</h2><label class="o">Tìm<input data-loc="nc" value="' + e(S.loc.nc || '') + '" placeholder="MSSV, họ tên, đề tài, giảng viên"></label>' + bangHTML(['Sinh viên', 'Đề tài', 'Điểm', 'Đơn', 'Kết quả', ''], xong.filter(hopNC).slice(0, 200).map(function (x) { return [ai(x), tenDT(x), e(x.diem), don(x), x.chon ? nhan('Đã xác nhận, nhóm ' + x.nhom, 'ok') : nhan('Từ chối', 'loi') + '<div class="phu">' + e(x.lyDo) + '</div>', x.chon || d.ch.congBo ? '' : '<div class="hang">' + (duoc(x) ? nut('qlCD', 'Xác nhận lại', 'phu2 nho', { m: x.ma, t: x.ten, y: x.tenDS || x.daChuyen ? 1 : '' }) : '') + (x.camKet ? huy(x) : nut('qlXoaNC', 'Xóa', 'do nho', { m: x.ma, t: x.ten })) + '</div>']; }), [], 'Chưa có.') + '<p class="phu">Để hủy xác nhận, vui lòng rút sinh viên khỏi nhóm tại mục Nhóm.</p></section>' +
      khoiDan('dKQ', 'Nhập kết quả NCKH được chuyển điểm', 'Sử dụng bảng của Viện gồm các cột: TenDeTai, MSSV, HoTen, LopDN, DiemChuyen, GVHD, MaDot_DaGiao. Mỗi dòng là một sinh viên của một đề tài. Có thể nhập lại nhiều lần; dữ liệu trùng được cập nhật, không nhân đôi. Mỗi sinh viên chỉ xem được kết quả của mình.', 'kltn.ql.nhapKQ');
  }
  if (t === 'so') {
    var gan = d.gio.dt.filter(function (x) { return x.gan; }), qs = (S.loc.so || '').toLowerCase(), so1 = d.gio.dt.filter(function (x) { return !qs || [x.ma, x.ten, x.gv, x.cuocThi].join(' ').toLowerCase().indexOf(qs) !== -1; });
    return h + (gan.length ? '<section class="the"><h2>Đề tài cần xác nhận</h2><p class="phu">Các đề tài dưới đây có tên gần giống đề tài đã có. Trường hợp là cùng một đề tài, vui lòng gộp để tránh tính giờ cho GVHD hai lần. Đề xuất chuyển điểm của đề tài được xử lý sau khi hoàn tất đối chiếu.</p><div>' + gan.map(function (x) { return '<div class="nguoi"><div><b>' + e(x.ma + ' · ' + x.ten) + '</b><div>Gần giống: ' + e(x.gan + ' · ' + x.ganTen) + '</div><div class="phu">' + e(x.gv) + '</div></div><div class="hang">' + nut('qlGop', 'Cùng một đề tài, gộp', 'nho', { m: x.ma, y: 1 }) + nut('qlGop', 'Là đề tài khác', 'phu2 nho', { m: x.ma }) + '</div></div>'; }).join('') + '</div></section>' : '') +
      '<section class="the"><div class="hang cach"><h2>Sổ đề tài, dùng chung các học kỳ</h2>' + nut('klXuatDT', 'Tải đề tài chưa tính giờ (CSV)', 'phu2') + '</div><p class="phu">Sau khi nhập đề tài lên hệ thống của Trường, chọn Ghi nhận đã tính. Học kỳ tính giờ được lưu trong sổ để tránh nhập trùng. Giảng viên được xem thông tin đề tài đã hướng dẫn.</p><label class="o">Tìm<input data-loc="so" value="' + e(S.loc.so || '') + '" placeholder="Mã, tên đề tài, giảng viên"></label>' + bangHTML(['Mã', 'Đề tài', 'GVHD', 'SV các kỳ trước', 'SV kỳ này', 'Giờ của GVHD', ''], so1.slice(0, 200).map(function (x) { return [e(x.ma), '<div style="min-width:170px">' + e(x.ten) + '</div>' + (x.cuocThi ? '<div class="phu">' + e(x.cuocThi) + '</div>' : ''), e(x.gv) + (x.thieuGV ? ' ' + nhan(x.gv ? 'Chưa khớp mục Giảng viên' : 'Chưa có', 'cho1') : ''), e(x.truoc), x.chon ? String(x.chon) : '', x.tinh ? nhan('Đã tính giờ ở học kỳ ' + x.tinh, 'ok') : nhan('Chưa tính giờ', x.so ? 'cho1' : '') + (x.gan ? '' : '<div style="margin-top:8px">' + nut('qlDaTinh', 'Ghi nhận đã tính', 'nho', { m: x.ma }) + '</div>'), nut('qlSuaDT', 'Sửa', 'phu2 nho', { m: x.ma })]; }), [4], 'Sổ chưa có đề tài nào.') + (so1.length > 200 ? '<p class="phu">Hiển thị 200 đề tài đầu tiên. Vui lòng sử dụng chức năng Tìm để thu hẹp kết quả.</p>' : '') + '</section>' +
      khoiDan('dSo', 'Nhập bảng chuyển điểm các học kỳ trước', 'Sao chép nguyên bảng dữ liệu hiện có, gồm các cột: TenDeTai, MSSV, HoTen, LopDN, DiemChuyen, GVHD, MaDot_DaGiao. MaDot_DaGiao được ghi nhận là học kỳ đã tính giờ cho GVHD. Có thể nhập lại nhiều lần, hệ thống tự loại dữ liệu trùng.', 'kltn.ql.nhapSoDT', o('hkCu', 'Học kỳ, nếu bảng không có cột đợt', 'pattern="[0-9]{3}" inputmode="numeric" placeholder="261"'));
  }
  if (t === 'gio') {
    var m = d.gio.dm, sl = function (x) { return x === null ? '' : String(Math.round(x * 1000) / 1000).replace('.', ','); };
    return h + '<section class="the"><div class="hang cach"><h2>Sinh viên chuyển điểm kỳ này</h2><div class="hang">' + (d.gio.sv.some(function (x) { return x.ds.length > 1; }) ? nut('klChiaDeu', 'Đề xuất phân bổ đều', 'phu2') : '') + (d.gio.sv.some(function (x) { return x.ds.length > 1; }) ? nut('qlGanSV', 'Lưu') : '') + '</div></div><p class="phu">Đối với đề tài có 2 GVHD, cần ấn định giảng viên phụ trách từng sinh viên. Đối với đề tài có 1 GVHD, hệ thống điền tự động. Danh sách chỉ gồm nhóm đã được duyệt học phí. Có thể điều chỉnh sau khi công bố. Điểm chuyển được giữ nguyên theo bảng kết quả của Viện và chỉ để xem; trường hợp cần điều chỉnh, đề nghị nhập lại bảng tại mục Chuyển điểm.</p>' + bangHTML(['MSSV', 'Họ tên', 'Đề tài', 'GVHD được tính tiết', 'Điểm chuyển'], d.gio.sv.map(function (x) { return [e(x.mssv), e(x.ten), e(x.dt + ' · ' + x.deTai), x.ds.length > 1 ? '<select class="don svGV" data-m="' + e(x.ma) + '" data-d="' + e(x.dt) + '" aria-label="GVHD của ' + e(x.ten) + '"><option value="">Chọn…</option>' + x.ds.filter(function (v) { return v[0]; }).map(function (v) { return '<option value="' + e(v[0]) + '"' + (v[0] === x.gv ? ' selected' : '') + '>' + e(v[1]) + '</option>'; }).join('') + '</select>' : x.gvTen ? e(x.gvTen) : nhan('Đề tài chưa có GVHD', 'cho1'), e(x.diem.replace('.', ',')) || 'Chưa có']; }), [], 'Chưa có sinh viên chuyển điểm nào đủ điều kiện.') + '</section>' +
      '<section class="the"><div class="hang cach"><h2>Số tiết theo giảng viên' + (d.ch.congBo ? '' : ' (tạm tính)') + '</h2>' + nut('klXuatGio', 'Tải bảng này (CSV)', 'phu2') + '</div><p class="phu">Giờ NCKH do hệ thống của Trường tính, không thuộc phạm vi bảng này.</p>' + bangHTML(['Giảng viên', 'SV chuyển điểm', 'SV khóa luận', 'Số tiết'], d.gio.gv.map(function (x) { return [e(x.ten) + (x.ma ? '' : ' ' + nhan('Chưa khớp mục Giảng viên', 'cho1')), String(x.cd), String(x.kl), sl(x.tiet)]; }), [1, 2, 3], 'Chưa có dữ liệu.') + '<form data-f="qlDM" class="hang">' + o('cd', 'Số tiết một SV chuyển điểm', 'inputmode="decimal" value="' + e(sl(m.cd)) + '"') + o('kl', 'Số tiết một SV khóa luận', 'inputmode="decimal" value="' + e(sl(m.kl)) + '"', 'Mặc định 6 tiết.') + o('lap', 'Người lập bảng', 'maxlength="80" value="' + e((d.gio.ky || {}).lap) + '"', 'Để trống: người tải tệp Excel.') + o('chuc', 'Chức danh người ký', 'maxlength="80" value="' + e((d.gio.ky || {}).chuc) + '"') + o('ky', 'Họ tên người ký', 'maxlength="80" value="' + e((d.gio.ky || {}).ky) + '"') + '<button class="nut phu2">Lưu</button></form></section>';
  }
  if (t === 'bs') return h + '<section class="the"><h2>Đề nghị bổ sung vào danh sách</h2>' + bangHTML(['MSSV', 'Họ tên', 'Ngành', 'Lớp HP', 'Điện thoại', 'Minh chứng', ''], d.bs.map(function (b) { return [e(b.mssv), e(b.ten), e(b.nganh), e(b.lhp), e(b.sdt), '<div class="hang">' + nut('qlTep', 'Đăng ký HP', 'phu2 nho', { l: 'bs', m: b.ma }) + (b.hp ? nut('qlTep', 'Học phí', 'phu2 nho', { l: 'bsHP', m: b.ma }) : '') + '</div>', '<div class="hang">' + nut('qlBS', 'Thêm vào danh sách', 'nho', { m: b.ma }) + nut('qlBSTu', 'Từ chối', 'do nho', { m: b.ma }) + '</div>']; }), [], 'Không có đề nghị nào chờ duyệt.') + '</section>';
  if (t === 'nhom') return h + (d.ch.congBo || !d.nhom.length ? '' : xet ? '<section class="the"><div class="hang cach"><h2>Phê duyệt nhóm</h2>' + (d.ch.chot ? nhan('Đã phê duyệt các nhóm đủ điều kiện', 'ok') : nut('qlChotDu', choChot.length ? 'Phê duyệt ' + choChot.length + ' nhóm đủ điều kiện' : 'Phê duyệt nhóm đủ điều kiện', '', { n: choChot.length })) + '</div><p class="phu">' + (d.ch.chot ? 'Các nhóm được ghép đủ sau thời điểm này được phê duyệt tự động. Nhóm có 4 hoặc 6 sinh viên được phê duyệt riêng tại từng nhóm.' : 'Việc phân công GVHD chỉ thực hiện với nhóm đã phê duyệt. Đối với nhóm chưa đủ thành viên, vui lòng ghép thêm sinh viên, gộp với nhóm cùng hướng hoặc phê duyệt riêng nếu nhóm có 4 hoặc 6 sinh viên.') + '</p></section>' : '<div class="tin">Thời hạn điều chỉnh nhóm của sinh viên chưa kết thúc. Sau khi kết thúc các đợt, việc phê duyệt, gộp nhóm và phân công GVHD được thực hiện tại đây.</div>') + d.nhom.map(function (g) { return '<section class="the"><div class="hang cach"><h3>' + e((g.loai === 'Khóa luận' ? g.ma : 'Chuyển điểm ' + g.ma) + (g.maNhom ? ' → ' + g.maNhom : '') + ' · ' + d.nganh[g.nganh]) + '</h3><div class="hang">' + nhan(g.loai) + nhan(g.khoa ? 'Đã phê duyệt' : g.du ? 'Đủ điều kiện, chờ phê duyệt' : 'Đang lập', g.khoa || g.du ? 'ok' : 'cho1') + '</div></div><p>' + e(g.huong || 'Chưa có hướng nghiên cứu') + '</p>' + (g.thieu.length ? '<p class="phu">Còn thiếu: ' + e(g.thieu.join('; ')) + '</p>' : '') + '<div>' + g.tv.map(function (m) { var s = by[m]; return dongSV(s, (m === g.truong ? nhan('Nhóm trưởng') : '') + nhanHP(s.hp) + (d.ch.congBo ? '' : nut('qlRut', 'Rút khỏi nhóm', 'do nho', { m: m, t: s.ten }))); }).join('') + '</div>' + (d.ch.congBo ? '' : '<div class="hang">' + (g.loai === 'Khóa luận' ? nut('qlHuong', 'Đặt hướng', 'phu2 nho', { m: g.ma, n: g.nganh }) : '') + (g.loai === 'Khóa luận' && !g.khoa && xet && (g.tv.length === 4 || g.tv.length === 6) ? nut('qlChot', 'Phê duyệt nhóm ' + g.tv.length + ' người', 'nho', { m: g.ma, n: g.tv.length }) : '') + (xet && g.loai === 'Khóa luận' && !g.khoa && g.tv.length < 5 ? nut('qlGopN', 'Gộp vào nhóm khác', 'phu2 nho', { m: g.ma }) : '') + (g.khoa ? nut('qlMoKhoa', 'Mở khóa', 'phu2 nho', { m: g.ma }) : '') + '</div>') + '</section>'; }).join('') + (d.nhom.length ? '' : '<div class="tin">Chưa có nhóm nào.</div>');
  if (t === 'ghep') { var coNC = {}; d.nc.forEach(function (x) { coNC[x.mssv] = 1; }); var dl = d.nhom.filter(function (g) { return g.loai === 'Khóa luận' && g.tv.length < toiDa && (xet || !g.khoa); }); return h + '<section class="the"><h2>Sinh viên chưa có nhóm (' + le.length + ')</h2><p class="phu">Chọn các sinh viên cùng ngành để ghép thành nhóm mới hoặc bổ sung vào nhóm đã có. ' + (xet ? 'Nhóm tiêu chuẩn gồm 5 sinh viên, tối đa 6 sinh viên. Nhóm 4 sinh viên được phê duyệt tại mục Nhóm.' : 'Thời hạn đăng ký nhóm của sinh viên chưa kết thúc; việc ghép nhóm nên thực hiện sau khi kết thúc các đợt. Hiện mỗi nhóm có tối đa 5 sinh viên.') + '</p><div class="hang">' + chonO('vao', 'Ghép vào', [['', 'Nhóm mới']].concat(dl.map(function (g) { return [g.ma, g.ma + ' · ' + g.nganh + ' · ' + g.tv.length + '/5 · ' + (g.huong || 'chưa có hướng')]; })), '', 'id="ghepVao"') + nut('qlGhep', 'Ghép các sinh viên đã chọn') + '</div>' + bangHTML(['', 'MSSV', 'Họ tên', 'Lớp', 'Ngành', 'Hướng đăng ký', 'Học phí'], le.map(function (s) { return ['<input type="checkbox" class="chG" value="' + e(s.mssv) + '" aria-label="Chọn ' + e(s.ten) + '">', e(s.mssv), e(s.ten), e(s.lop), e(s.nganh), e(s.huong), nhanHP(s.hp) + (coNC[s.mssv] ? ' ' + nhan('Có tên trong danh sách NCKH', 'cho1') : '')]; }), [], 'Tất cả sinh viên đã thuộc nhóm.') + '</section>'; }
  if (t === 'dt') return h + deTaiHTML(d);
  if (t === 'han') return h + thoiHanHTML(d);
  if (t === 'pc') return h + (xet ? d.ch.congBo || !choChot.length ? '' : '<div class="tin cho1">Còn ' + choChot.length + ' nhóm đủ điều kiện nhưng chưa được phê duyệt. Nhóm được hiển thị tại đây sau khi phê duyệt ở mục Nhóm.</div>' : '<div class="tin cho1">Thời hạn điều chỉnh nhóm của sinh viên chưa kết thúc. Việc phân công GVHD và công bố được thực hiện sau khi kết thúc các đợt đăng ký.</div>') + pcLanhDao(d, xet) + '<section class="the"><div class="hang cach"><h2>Mã nhóm chính thức và GVHD</h2><div class="hang">' + (d.ch.congBo ? nut('qlThuHoi', 'Thu hồi công bố', 'do') : xet ? nut('qlGoiY', 'Đề xuất mã nhóm', 'phu2') + nut('qlLuuPC', 'Lưu phân công', 'phu2') + nut('qlCB', 'Công bố') : '') + '</div></div><p class="phu">Nhập bảng phân công của lãnh đạo ở phần trên, hoặc chọn giảng viên cho từng nhóm tại đây, chọn Đề xuất mã nhóm để điền mã theo số giảng viên (ví dụ 017.1) và lưu trước khi công bố. Giảng viên của nhóm chuyển điểm lấy từ Sổ đề tài; mã nhóm đề xuất theo giảng viên thứ nhất.</p>' + bangHTML(['Nhóm', 'Ngành', 'Hướng', 'Số SV', 'GVHD', 'Mã nhóm'], khoa.map(function (g) { return [e(g.ma) + (g.loai === 'Khóa luận' ? '' : ' ' + nhan('Chuyển điểm')), e(g.nganh), e(g.huong), g.tv.length, g.loai !== 'Khóa luận' ? '<select class="don pcGV" data-m="' + e(g.ma) + '" disabled aria-label="GVHD nhóm ' + e(g.ma) + ', theo Sổ đề tài"><option value="' + e(g.gvhd) + '">' + e(g.gvTen || 'Chưa có, bổ sung tại Sổ đề tài') + '</option></select>' : '<select class="don pcGV" data-m="' + e(g.ma) + '" aria-label="GVHD nhóm ' + e(g.ma) + '"' + (d.ch.congBo ? ' disabled' : '') + '><option value="">Chọn…</option>' + d.gv.map(function (v) { return '<option value="' + e(v.ma) + '"' + (v.ma === g.gvhd ? ' selected' : '') + '>' + e(v.ten) + '</option>'; }).join('') + '</select>', '<input class="don pcMa" data-m="' + e(g.ma) + '" value="' + e(g.maNhom) + '" aria-label="Mã nhóm chính thức ' + e(g.ma) + '" style="width:96px"' + (d.ch.congBo ? ' disabled' : '') + '>']; }), [3], 'Chưa có nhóm nào được phê duyệt.') + '</section>';
  if (t === 'gv') return h + '<section class="the"><h2>Giảng viên hướng dẫn học kỳ này</h2>' + bangHTML(['Mã NS', 'Họ tên', 'Điện thoại', 'Bộ môn', 'Email', 'Số GV'], d.gv.map(function (g) { return [e(g.ma), e(g.ten), g.sdt ? sdtLK(g.sdt) : nhan('Chưa có', 'cho1'), e(g.bm), e(g.email), e(g.so)]; }), [], 'Chưa có giảng viên. Vui lòng nhập danh sách bên dưới trước khi phân công GVHD.') + '</section>' + khoiDan('dGV', 'Nhập giảng viên', 'Cột bắt buộc: Mã NS, Họ tên. Cột khuyến nghị: Số điện thoại để sinh viên liên hệ, Số GV để đặt mã nhóm (17 thành 017.1), Bộ môn, Email. Có thể nhập lại chỉ với các cột cần bổ sung. Hệ thống tạo tài khoản cho người chưa có. Danh sách được sao chép sang học kỳ sau.', 'kltn.ql.nhapGV');
  if (t === 'nhap') return h + khoiDan('dKL', 'Nhập danh sách lớp khóa luận', 'Nhận trực tiếp mẫu “Danh sách sinh viên dự thi cuối kỳ” của Trường. Cột bắt buộc: Mã số (hoặc Mã SV), Họ đệm và Tên (hoặc Họ tên). Có thể nhập lại nhiều lần: hệ thống chỉ bổ sung sinh viên mới và cập nhật thông tin, không thay đổi học phí, nhóm và mật khẩu.', 'kltn.ql.nhap', chonO('nganh', 'Ngành, nếu danh sách không ghi', [['', 'Lấy theo danh sách'], ['LOP', 'Xác định theo mã lớp (DHKT…, DHTN…)'], ['KT', 'Kế toán – Kiểm toán'], ['TC', 'Tài chính – Ngân hàng']]) + '<label class="tich"><input type="checkbox" name="daDong" checked> Ghi nhận các sinh viên mới bổ sung là đã nộp học phí</label><p class="phu">Sau đó, tại mục Học phí, chỉ ghi nhận các sinh viên chưa nộp.</p>');
  var q = (S.loc.kl || '').toLowerCase(), loc = d.sv.filter(function (s) { return !q || (s.mssv + ' ' + s.ten + ' ' + s.lop + ' ' + s.nhom + ' ' + s.hp).toLowerCase().indexOf(q) !== -1; });
  return h + '<section class="the"><div class="hang">' + '<label class="o">Tìm trong danh sách<input data-loc="kl" value="' + e(S.loc.kl || '') + '" placeholder="MSSV, họ tên, lớp, nhóm, tình trạng học phí"></label>' + nut('klXuat', 'Tải danh sách (CSV)', 'phu2') + '</div><p class="phu">' + loc.length + ' sinh viên' + (loc.length > 200 ? ', hiển thị 200 dòng đầu tiên' : '') + '</p>' + bangHTML(['MSSV', 'Họ tên', 'Lớp', 'Ngành', 'Điện thoại', 'Học phí', 'Nhóm'], loc.slice(0, 200).map(function (s) { return [e(s.mssv), e(s.ten), e(s.lop), e(s.nganh), e(s.sdt), nhanHP(s.hp), e(s.nhom)]; })) + '</section>';
} };
F.qlCH = function (d, f) { var g = function () { lam('kltn.ql.cauHinh', d, f).catch(im); }; if (d.mo) g(); else hoi('Đóng đăng ký nhóm?', '<p>Các lời mời và đề nghị tham gia nhóm đang chờ sẽ bị xóa. Có thể mở lại đăng ký; khi đó sinh viên phải gửi lại lời mời.</p>', 'Đóng đăng ký', true).then(g); };
A.qlTep = function (b, d) { xemTep('kltn.ql.tep', { loai: d.l, ma: d.m }); };
A.qlHP = function (b, d) { lam('kltn.ql.duyetHP', { mssv: d.m, dongY: true }, b).catch(im); };
A.qlHPNhieu = function (b) { var ds = $$('.chHP:checked').map(function (x) { return x.value; }); if (!ds.length) return bao('Chưa chọn dòng nào.', 'loi'); lam('kltn.ql.duyetHP', { ds: ds, dongY: true }, b).catch(im); };
A.qlDanhHP = function (b, d) { lam('kltn.ql.danhHP', { text: d.m, da: !!d.y }, b).catch(im); };
F.qlDanhHP = function (d, f) { lam('kltn.ql.danhHP', { text: d.text, da: !!d.da }, f).catch(im); };
A.qlHPTu = function (b, d) { hoiLyDo('Từ chối minh chứng', 'Từ chối').then(function (x) { return lam('kltn.ql.duyetHP', { mssv: d.m, lyDo: x.lyDo }); }).catch(im); };
A.qlCD = function (b, d) { var g = function () { return lam('kltn.ql.duyetCD', { ma: d.m, dongY: true }, b); }; if (!d.y) return g().catch(im); hoi('Vẫn xác nhận cho ' + d.t + '?', '<p>Dòng này có nội dung cần lưu ý. Đề nghị kiểm tra đơn và thông tin trước khi xác nhận.</p>', 'Xác nhận').then(g).catch(im); };
A.qlCDNhieu = function (b) { var ds = $$('.chCD:checked').map(function (x) { return x.value; }); if (!ds.length) return bao('Chưa chọn dòng nào.', 'loi'); lam('kltn.ql.duyetCD', { ds: ds, dongY: true }, b).catch(im); };
A.qlCDTu = function (b, d) { hoiLyDo('Từ chối đơn xin chuyển điểm', 'Từ chối').then(function (x) { return lam('kltn.ql.duyetCD', { ma: d.m, lyDo: x.lyDo }); }).catch(im); };
F.qlCLB = function (d, f) { lam('kltn.ql.lienHeCLB', d, f).catch(im); };
F.qlHanCD = function (d, f) { lam('kltn.ql.hanCD', d, f).catch(im); };
A.qlHuyCD = function (b, d) { hoiLyDo('Hủy đăng ký chuyển điểm của ' + d.t, 'Hủy đăng ký').then(function (x) { return lam('kltn.ql.huyCD', { ma: d.m, lyDo: x.lyDo }); }).catch(im); };
A.qlDonMau = function () { taiTepWord('Mau-don-xin-chuyen-diem.docx', donChuyenDiem()); };
A.qlXoaNC = function (b, d) { hoi('Xóa đề xuất của ' + d.t + '?', '<p>Dữ liệu trong kho đề tài NCKH không thay đổi.</p>', 'Xóa', true).then(function () { return lam('kltn.ql.xoaNC', { ma: d.m }); }).catch(im); };
A.qlGop = function (b, d) { var x = S.nho[S.man].dl.gio.dt.filter(function (t) { return t.ma === d.m; })[0], g = !!d.y; hoi(g ? 'Gộp ' + x.ma + ' vào ' + x.gan + '?' : 'Giữ ' + x.ma + ' là đề tài riêng?', '<p><b>' + e(x.ten) + '</b></p><p>' + (g ? 'và' : 'khác với') + ' <b>' + e(x.ganTen) + '</b></p>' + (g ? '<p>Thao tác gộp không thể hoàn tác.</p>' : ''), g ? 'Gộp' : 'Là đề tài khác').then(function () { return lam('kltn.ql.gopDT', { ma: d.m, gop: g }); }).catch(im); };
A.qlSuaDT = function (b, d) { var D = S.nho[S.man].dl, x = D.gio.dt.filter(function (t) { return t.ma === d.m; })[0], ds = [['', 'Không có']].concat(D.gv.map(function (v) { return [v.ma, v.ten]; })); hoi('Sửa đề tài ' + x.ma, o('ten', 'Tên đề tài', 'required minlength="5" maxlength="300" value="' + e(x.ten) + '"') + (x.thieuGV && x.gv ? '<p class="phu">Danh sách ghi: ' + e(x.gv) + '</p>' : '') + chonO('gv1', 'GVHD', ds, x.gv1) + chonO('gv2', 'GVHD 2, nếu có', ds, x.gv2) + o('tinh', 'Đã tính giờ cho GVHD ở học kỳ', 'pattern="[0-9]{3}" inputmode="numeric" value="' + e(x.tinh) + '"', 'Để trống nếu chưa tính.'), 'Lưu').then(function (r) { r.ma = d.m; return lam('kltn.ql.suaDT', r); }).catch(im); };
F.qlDM = function (d, f) { lam('kltn.ql.dinhMuc', d, f).catch(im); };
A.qlDaTinh = function (b, d) { lam('kltn.ql.daTinh', { ma: d.m }, b).catch(im); };
A.klChiaDeu = function () { var dem = {}; $$('.svGV').forEach(function (s) { if (s.value) { var k = s.dataset.d + '|' + s.value; dem[k] = (dem[k] || 0) + 1; } }); $$('.svGV').forEach(function (s) { if (s.value) return; var c = $$('option', s).map(function (x) { return x.value; }).filter(Boolean).sort(function (a, b) { return (dem[s.dataset.d + '|' + a] || 0) - (dem[s.dataset.d + '|' + b] || 0); })[0]; if (c) { s.value = c; var k = s.dataset.d + '|' + c; dem[k] = (dem[k] || 0) + 1; } }); bao('Đã điền giá trị đề xuất. Vui lòng kiểm tra trước khi lưu.'); };
A.qlGanSV = function (b) { lam('kltn.ql.ganSV', { ds: $$('.svGV').map(function (s) { return { ma: s.dataset.m, gv: s.value }; }) }, b).catch(im); };
A.klXuatGio = function () { var g = S.nho[S.man].dl.gio; taiCSV('so-tiet-huong-dan.csv', [['Mã NS', 'Giảng viên', 'SV chuyển điểm', 'SV khóa luận', 'Số tiết']].concat(g.gv.map(function (x) { return [x.ma, x.ten, x.cd, x.kl, x.tiet === null ? '' : String(x.tiet).replace('.', ',')]; }))); };
A.klXuatDT = function () { taiCSV('de-tai-chua-tinh-gio.csv', [['Mã', 'Tên đề tài', 'Cuộc thi', 'GVHD', 'SV học kỳ trước', 'SV kỳ này']].concat(S.nho[S.man].dl.gio.dt.filter(function (x) { return !x.tinh && (x.so || x.truoc); }).map(function (x) { return [x.ma, x.ten, x.cuocThi, x.gv, x.truoc, x.so]; }))); };
A.qlChot = function (b, d) { hoi('Phê duyệt nhóm ' + d.m + ' với ' + d.n + ' người?', '<p>Nhóm được công nhận đủ thành viên dù không có đúng 5 sinh viên.</p>', 'Phê duyệt nhóm').then(function () { return lam('kltn.ql.chotSo', { ma: d.m }); }).catch(im); };
A.qlChotDu = function (b, d) { hoi('Phê duyệt ' + d.n + ' nhóm đủ điều kiện?', '<p>Các nhóm này được khóa để phân công GVHD. Nhóm được mở khóa nếu mở lại đợt đăng ký.</p>', 'Phê duyệt nhóm').then(function () { return lam('kltn.ql.chotDu', {}); }).catch(im); };
A.qlGopN = function (b, d) { var ds = S.nho[S.man].dl.nhom, a = ds.filter(function (g) { return g.ma === d.m; })[0], c = ds.filter(function (g) { return g !== a && g.loai === a.loai && g.nganh === a.nganh && (!g.huong || !a.huong || g.huong === a.huong) && g.tv.length + a.tv.length <= 6; }); if (!c.length) return bao('Không có nhóm nào cùng ngành, cùng hướng để gộp với tối đa 6 sinh viên.', 'loi'); hoi('Gộp nhóm ' + a.ma + ' vào nhóm khác', '<p>Nhóm này có ' + a.tv.length + ' sinh viên, hướng ' + e(a.huong || 'chưa chọn') + '. Nhóm tiếp nhận giữ nguyên nhóm trưởng.</p>' + chonO('vao', 'Gộp vào', c.map(function (g) { return [g.ma, g.ma + ' · hiện có ' + g.tv.length + ' sinh viên']; })), 'Gộp nhóm').then(function (x) { return lam('kltn.ql.gopNhom', { ma: d.m, vao: x.vao }); }).catch(im); };
A.qlBS = function (b, d) { lam('kltn.ql.duyetBS', { ma: d.m, dongY: true }, b).catch(im); };
A.qlBSTu = function (b, d) { hoiLyDo('Từ chối đề nghị bổ sung', 'Từ chối').then(function (x) { return lam('kltn.ql.duyetBS', { ma: d.m, lyDo: x.lyDo }); }).catch(im); };
A.qlRut = function (b, d) { hoi('Rút ' + d.t + ' khỏi nhóm?', '<p>Nhóm được mở khóa và phải đáp ứng lại các điều kiện.</p>', 'Rút khỏi nhóm', true).then(function () { return lam('kltn.ql.rutSV', { mssv: d.m }); }).catch(im); };
A.qlHuong = function (b, d) { hoi('Đặt hướng cho nhóm ' + d.m, chonO('huong', 'Hướng nghiên cứu', S.nho[S.man].dl.huong[d.n]), 'Lưu').then(function (x) { return lam('kltn.ql.datHuong', { ma: d.m, huong: x.huong }); }).catch(im); };
A.qlMoKhoa = function (b, d) { lam('kltn.ql.moKhoa', { ma: d.m }, b).catch(im); };
A.qlGhep = function (b) { lam('kltn.ql.ghep', { ds: $$('.chG:checked').map(function (x) { return x.value; }), vao: $('#ghepVao').value }, b).catch(im); };
function docPC() { var ma = {}; $$('.pcMa').forEach(function (i) { ma[i.dataset.m] = i.value.trim(); }); return $$('.pcGV').map(function (s) { return { ma: s.dataset.m, gvhd: s.value, maNhom: ma[s.dataset.m] }; }); }
A.qlGoiY = function () { var gv = {}, dung = {}, thieu = 0; S.nho[S.man].dl.gv.forEach(function (g) { gv[g.ma] = g; }); docPC().forEach(function (x) { if (x.maNhom) dung[x.maNhom] = 1; }); $$('.pcGV').forEach(function (s) { var i = $('.pcMa[data-m="' + s.dataset.m + '"]'), g = gv[s.value]; if (!g || i.value.trim()) return; if (!g.so) { thieu++; return; } var n = 1; while (dung[g.so + '.' + n]) n++; i.value = g.so + '.' + n; dung[i.value] = 1; }); bao(thieu ? thieu + ' nhóm có giảng viên chưa có Số GV (mục Giảng viên), vui lòng nhập mã thủ công.' : 'Đã điền mã đề xuất. Vui lòng chọn Lưu phân công để hoàn tất.', thieu ? 'loi' : 'ok'); };
A.qlLuuPC = function (b) { lam('kltn.ql.phanCong', { ds: docPC() }, b).catch(im); };
A.qlCB = function () { hoi('Công bố kết quả phân nhóm?', '<p>Mã nhóm và kết quả phân công được hiển thị với sinh viên và giảng viên hướng dẫn. Đăng ký nhóm được đóng. Nội dung chưa lưu không được công bố.</p>', 'Công bố').then(function () { return lam('kltn.ql.congBo', {}); }).catch(im); };
A.qlThuHoi = function () { hoi('Thu hồi công bố?', '<p>Kết quả tạm thời không hiển thị với sinh viên và giảng viên.</p>', 'Thu hồi', true).then(function () { return lam('kltn.ql.congBo', { thuHoi: true }); }).catch(im); };
A.klXuat = function () { var d = S.nho[S.man].dl, n = {}; d.nhom.forEach(function (g) { n[g.ma] = g; }); taiCSV('danh-sach-kltn.csv', [['MSSV', 'Họ tên', 'Lớp', 'Ngành', 'Điện thoại', 'Học phí', 'Nhóm tạm', 'Loại nhóm', 'Mã nhóm', 'Hướng hoặc đề tài', 'Mã NS GVHD', 'GVHD']].concat(d.sv.map(function (s) { var g = n[s.nhom] || {}; return [s.mssv, s.ten, s.lop, s.nganh, s.sdt, s.hp, s.nhom, g.loai, g.maNhom, g.huong, g.gvhd, g.gvTen]; }))); };

/* ---- Kho NCKH ---- */
function menuRieng() {
  if (S.trang.ngoai) return [{ id: 'klNgoai', ten: 'Đề nghị bổ sung' }]; var r = S.trang.rieng; if (!r) return [];
  return r.ld.map(function (t) { return { id: 'klLD:' + t.hk, ten: 'Phân công GVHD', phu: t.ten }; }).concat((r.nv || []).map(function (t) { return { id: 'klNV:' + t.hk, ten: 'Số liệu nhóm, số tiết', phu: t.ten }; }), S.trang.vien ? [{ id: 'klKho', ten: 'Kho đề tài NCKH' }] : []);
}
var COT_CLB = ['MSSV', 'Họ tên', 'Lớp', 'Tên đề tài', 'Cuộc thi', 'Kết quả', 'Vai trò', 'GVHD', 'GVHD 2', 'Link hồ sơ'];
function nutHS(ma, ds) { return ds.map(function (x) { return '<div class="nguoi"><div>' + (x.link ? '<a href="' + e(x.link) + '" target="_blank" rel="noopener noreferrer">' + e(x.ten) + '</a><div class="phu">' + e(x.link.split('/')[2]) + '</div>' : e(x.ten)) + '</div><div class="hang">' + (x.link ? '' : nut('khoTep', 'Mở', 'phu2 nho', { m: x.ma })) + nut('khoHSBo', 'Xóa', 'do nho', { m: x.ma, t: x.ten }) + '</div></div>'; }).join('') || '<p class="phu">Chưa có hồ sơ.</p>'; }
MAN.klKho = { viec: 'kltn.kho.tai', ve: function (d) {
  var h = dauMan('Kho đề tài NCKH', 'Dữ liệu dùng chung mọi học kỳ') + tabHTML([['kho', 'Đề tài đã nhập'], ['nap', 'Nhập kết quả một đợt']], d.dt.length ? 'kho' : 'nap');
  if (tabHT(d.dt.length ? 'kho' : 'nap') === 'nap') return h + '<section class="the"><h2>Biểu mẫu của Viện</h2><p>Mỗi dòng là một sinh viên của một đề tài. Đề tài có 4 sinh viên được ghi thành 4 dòng với cùng tên đề tài. Cột Link hồ sơ có thể để trống và bổ sung tệp cho từng đề tài sau.</p><div>' + nut('khoMau', 'Tải biểu mẫu (CSV)', 'phu2') + '</div></section>' + khoiDan('dKho', 'Nhập kết quả', 'Sao chép bảng theo biểu mẫu vào ô bên dưới. Cột bắt buộc: MSSV, Họ tên, Tên đề tài. Có thể nhập lại nhiều lần, hệ thống tự loại dữ liệu trùng.', 'kltn.kho.nhap', o('dot', 'Đợt NCKH', 'required minlength="3" maxlength="60" placeholder="Eureka 2026"'));
  var q = (S.loc.kho || '').toLowerCase(), ds = d.dt.filter(function (x) { return !q || [x.ten, x.dot, x.cuocThi, x.gv, x.clb].concat(x.sv.map(function (s) { return s.mssv + ' ' + s.ten; })).join(' ').toLowerCase().indexOf(q) !== -1; }), thieu = d.dt.filter(function (x) { return !x.hs.length; }).length;
  return h + (thieu ? '<div class="tin cho1">' + thieu + ' đề tài chưa có hồ sơ, bài thi.</div>' : '') + '<section class="the"><label class="o">Tìm<input data-loc="kho" value="' + e(S.loc.kho || '') + '" placeholder="Đề tài, MSSV, họ tên, đợt, giảng viên"></label><p class="phu">' + ds.length + ' đề tài' + (ds.length > 60 ? ', hiển thị 60 đề tài đầu tiên' : '') + '</p></section>' + ds.slice(0, 60).map(function (x) {
    return '<section class="the"><div class="hang cach"><h2>' + e(x.ten) + '</h2>' + nhan(x.dot) + '</div><p>' + e([x.cuocThi, x.kq].filter(Boolean).join(' · ')) + (x.gv ? '<br>GVHD: ' + e(x.gv) : '') + (d.vien && x.clb ? '<br>' + e(x.clb) : '') + '</p>' + (x.cho ? '<div class="tin cho1">Tên gần giống một đề tài đã có, Viện đang đối chiếu.</div>' : '') +
      '<div>' + x.sv.map(function (s) { return '<div class="nguoi"><div>' + e(s.ten) + '<div class="phu">' + e([s.mssv, s.lop, s.vt].filter(Boolean).join(' · ')) + '</div></div>' + (d.vien || x.clb ? nut('khoXoa', 'Xóa', 'do nho', { m: s.ma, t: s.ten }) : '') + '</div>'; }).join('') + '</div><h3>Hồ sơ, bài thi</h3><div>' + nutHS(x.ma, x.hs) + '</div><div class="hang">' + nut('khoChon', 'Thêm tệp', 'phu2 nho') + '<input type="file" multiple hidden data-hsdt="' + e(x.ma) + '" accept=".pdf,.jpg,.jpeg,.png,.docx,.pptx,.xlsx">' + nut('khoLink', 'Thêm liên kết', 'phu2 nho', { m: x.ma }) + '<span class="phu">PDF, ảnh, docx, pptx, xlsx, mỗi tệp tối đa 10 MB.</span></div></section>'; }).join('');
} };
A.khoChon = function (b) { b.nextElementSibling.click(); };
A.khoMau = function () { taiCSV('form-ket-qua-nckh.csv', [COT_CLB]); };
A.khoTep = function (b, d) { xemTep('kltn.kho.tep', { ma: d.m }); };
A.khoXoa = function (b, d) { hoi('Xóa ' + d.t + ' khỏi đề tài?', '', 'Xóa', true).then(function () { return lam('kltn.kho.xoa', { ma: d.m }); }).catch(im); };
A.khoHSBo = function (b, d) { hoi('Xóa “' + d.t + '”?', '', 'Xóa', true).then(function () { return lam('kltn.kho.xoaHS', { ma: d.m }); }).catch(im); };
A.khoLink = function (b, d) { hoi('Thêm liên kết hồ sơ', o('link', 'Liên kết', 'required type="url" pattern="https://.+" placeholder="https://drive.google.com/…"', 'Đề nghị cấp quyền xem cho Viện.') + o('ten', 'Tên hồ sơ', 'maxlength="120" placeholder="Bài thi, giấy chứng nhận…"'), 'Thêm').then(function (r) { r.dt = d.m; return lam('kltn.kho.themHS', r); }).catch(im); };
/** Nhiều tệp thì gửi lần lượt, tệp nào lỗi báo tên tệp đó rồi đi tiếp. */
document.addEventListener('change', function (v) {
  var i = v.target, ma = i.dataset.hsdt; if (!ma) return; var ds = Array.prototype.slice.call(i.files), n = 0, loi = [], man = S.man; if (!ds.length) return;
  ds.reduce(function (p, f, k) { return p.then(function () { return docTep(f, 10); }).then(function (t) { t.ten = f.name; return goiMay('kltn.kho.themHS', { dt: ma, tep: t, ten: f.name }, '', 'Hệ thống đang gửi tệp ' + (k + 1) + '/' + ds.length + '.'); }).then(function (r) { n++; datMan(man, r.tt); }).catch(function (x) { loi.push(f.name + ': ' + x.message); }); }, Promise.resolve()).then(function () { if (S.trang && S.man === man) ve(); bao((n ? 'Đã lưu ' + n + ' tệp. ' : '') + loi.join(' '), loi.length ? 'loi' : 'ok'); });
});
/** Giáo vụ xem hồ sơ ngay tại đề xuất. */
A.khoHS = function (b, d) { goiMay('kltn.kho.tai').then(function (r) { var x = r.tt.dt.filter(function (t) { return t.ma === d.m; })[0]; hopTin('Hồ sơ, bài thi', '<div>' + (x ? x.hs : []).map(function (y) { return '<div class="nguoi"><div>' + e(y.ten) + '</div>' + (y.link ? '<a class="nut phu2 nho" href="' + e(y.link) + '" target="_blank" rel="noopener noreferrer">Mở</a>' : nut('khoTep', 'Mở', 'phu2 nho', { m: y.ma })) + '</div>'; }).join('') + '</div>'); }).catch(function (x) { bao(x.message, 'loi'); }); };
/* ---- Lãnh đạo phân công GVHD ---- */
/** Phần của Viện ở mục Phân GVHD: xác nhận đề xuất, tải và nhập Excel, cấp quyền lãnh đạo. */
function pcLanhDao(d, xet) {
  var dx = d.nhom.filter(function (g) { return g.dx; });
  return (dx.length ? '<section class="the"><h2>Lãnh đạo đề xuất đổi GVHD: ' + dx.length + '</h2><div>' + dx.map(function (g) { return '<div class="nguoi"><div><b>Nhóm ' + e(g.maNhom || g.ma) + '</b><div>' + e(g.gvTen || 'Chưa có GVHD') + ' → <b>' + e(g.dx.ten) + '</b></div><div class="phu">' + e([g.huong, g.dx.boiTen + ', ' + g.dx.luc, g.dx.lyDo].filter(Boolean).join(' · ')) + '</div></div><div class="hang">' + nut('qlDuyetGV', 'Xác nhận', 'nho', { m: g.ma, g: g.dx.gv, y: 1 }) + nut('qlDuyetGV', 'Từ chối đề xuất', 'phu2 nho', { m: g.ma, g: g.dx.gv }) + '</div></div>'; }).join('') + '</div><p class="phu">Khi được xác nhận, mã nhóm thay đổi theo giảng viên mới.</p></section>' : '') +
    (xet && !d.ch.congBo ? '<section class="the"><h2>Tệp Excel phục vụ phân công</h2><p>Tệp gồm thống kê theo hướng nghiên cứu, danh sách nhóm để chọn GVHD và số nhóm của từng giảng viên được tính tự động. Vui lòng tải tệp sau khi hoàn tất phê duyệt nhóm.</p><div>' + nut('ldTai', 'Tải tệp Excel') + '</div></section>' + khoiDan('dPC', 'Nhập bảng phân công của lãnh đạo', 'Sao chép toàn bộ nội dung trang “Phân công” của tệp Excel vào ô bên dưới. Hệ thống đọc cột Mã nhóm tạm và GVHD, sau đó tự động cấp mã nhóm. Dòng để trống ô GVHD giữ nguyên phân công hiện có.', 'kltn.ql.nhapPC') : '') +
    '<section class="the"><h2>Lãnh đạo có quyền phân công</h2><p class="phu">Lãnh đạo đăng nhập tại Cổng bằng mã nhân sự, chọn Khóa luận › Phân công GVHD để xem thống kê và điều chỉnh GVHD; không truy cập học phí và các mục khác. Sau khi công bố, các thay đổi cần được Viện xác nhận.</p>' + (d.lanhDao.length ? '<div>' + d.lanhDao.map(function (x) { return '<div class="nguoi"><div><b>' + e(x.ten) + '</b><div class="phu">' + e(x.ma) + '</div></div>' + nut('qlLDBo', 'Thu hồi quyền', 'phu2 nho', { m: x.ma, t: x.ten }) + '</div>'; }).join('') + '</div>' : '') + '<form data-f="qlLD" class="hang">' + o('ma', 'Mã nhân sự', 'required autocomplete="off"', 'Hệ thống tra cứu họ tên theo tài khoản trên Cổng để xác nhận.') + '<button class="nut phu2">Cấp quyền</button></form></section>';
}
A.qlDuyetGV = function (b, d) { lam('kltn.ql.duyetGV', { ma: d.m, gv: d.g, dongY: !!d.y }, b).catch(im); };
F.qlLD = function (d, f) { xacNhanNS('GV', d.ma, 'Phân công GVHD').then(function (ten) { return lam('kltn.ql.lanhDao', { ma: d.ma, ten: ten }, f); }).catch(im); };
A.qlLDBo = function (b, d) { hoi('Thu hồi quyền phân công của ' + d.t + '?', '<p>Các phân công đã thực hiện được giữ nguyên.</p>', 'Thu hồi quyền', true).then(function () { return lam('kltn.ql.lanhDao', { ma: d.m, bo: true }); }).catch(im); };

/* ---- Phân quyền xem số liệu: chỉ xem và tải, không thay đổi dữ liệu ---- */
function klQuyen(d) {
  return '<section class="the"><h2>Phân quyền theo từng người</h2><p class="phu">Người được cấp quyền đăng nhập tại Cổng bằng mã nhân sự, chọn Khóa luận › Số liệu nhóm, số tiết để xem và tải tệp Excel. Tài khoản này không thay đổi được dữ liệu, không truy cập học phí, số điện thoại, minh chứng và các mục khác. Vai Giáo vụ tại Cổng không mở quyền trong phân hệ Khóa luận.</p>' + (d.nguoiXem.length ? '<div>' + d.nguoiXem.map(function (x) { return '<div class="nguoi"><div><b>' + e(x.ten) + '</b> ' + (x.quyen || []).map(function (k) { return nhan((d.quyenKL.filter(function (y) { return y[0] === k; })[0] || [k, k])[1], 'ok'); }).join(' ') + '<div class="phu">Được cấp quyền từ ngày ' + e(x.tu.split('-').reverse().join('/')) + '</div></div>' + nut('qlNXBo', 'Thu hồi quyền', 'phu2 nho', { m: x.ma, t: x.ten }) + '</div>'; }).join('') + '</div>' : '<p>Chưa cấp quyền cho tài khoản nào.</p>') + '<form data-f="qlNX" class="hang">' + o('ma', 'Mã nhân sự', 'required autocomplete="off"', 'Hệ thống tra cứu họ tên theo tài khoản trên Cổng để xác nhận.') + (d.quyenKL && d.quyenKL.length > 1 ? '<fieldset class="oQuyen"><legend>Quyền được cấp</legend>' + d.quyenKL.map(function (x) { return '<label class="tich"><input type="checkbox" data-q="' + x[0] + '"><span><b>' + e(x[1]) + '</b><small>' + e(x[2]) + '</small></span></label>'; }).join('') + '</fieldset>' : '') + '<button class="nut">Cấp quyền</button></form></section>' +
    '<section class="the"><h2>Lãnh đạo phân công GVHD</h2><p>Quyền của lãnh đạo được cấp tại mục Phân công GVHD, công bố.</p></section>';
}
F.qlNX = function (d, f) {
  var ds = S.nho[S.man].dl.quyenKL || [['XEMSL', 'Số liệu nhóm, số tiết']], q = ds.length > 1 ? $$('[data-q]', f).filter(function (i) { return i.checked; }).map(function (i) { return i.dataset.q; }) : [ds[0][0]]; if (!q.length) return bao('Vui lòng chọn ít nhất một quyền.', 'loi');
  xacNhanNS('GV', d.ma, ds.filter(function (x) { return q.indexOf(x[0]) !== -1; }).map(function (x) { return x[1]; }).join('; ')).then(function (ten) { return lam('kltn.ql.nguoiXem', { ma: d.ma, ten: ten, quyen: q }, f); }).catch(im);
};
A.qlNXBo = function (b, d) { hoi('Thu hồi quyền của ' + d.t + '?', '<p>Tài khoản tại Cổng được giữ nguyên.</p>', 'Thu hồi quyền', true).then(function () { return lam('kltn.ql.nguoiXem', { ma: d.m, bo: true }); }).catch(im); };
function slTiet(x) { return x === null ? '' : String(Math.round(x * 1000) / 1000).replace('.', ','); }
/* ---- bảng số tiết theo mẫu của giáo vụ học kỳ 1: mỗi dòng một giảng viên và một lớp học phần ---- */
function soSanhVi(a, b) { return String(a).localeCompare(String(b), 'vi'); }
function soSanhGV(a, b) { var c = function (t) { return String(t).trim().split(/\s+/).pop(); }; return soSanhVi(c(a.gv), c(b.gv)) || soSanhVi(a.gv, b.gv) || soSanhVi(a.ns, b.ns); }
function svTinhTiet(d) { var a = []; d.nhom.forEach(function (g) { g.tv.forEach(function (s) { if (s.gv) a.push({ mssv: s.mssv, ho: s.ho, t: s.t, ten: s.ten, lop: s.lop, lhp: s.lhp || '', gv: s.gv, ns: s.ns || '', deTai: s.deTai, cd: g.loai !== 'Khóa luận' }); }); }); return a.sort(function (x, y) { return soSanhVi(x.lhp, y.lhp) || soSanhGV(x, y) || soSanhVi(x.mssv, y.mssv); }); }
function gopTiet(sv, dm, khoa) { var o = {}, a = []; sv.forEach(function (s) { var k = khoa(s), x = o[k]; if (!x) a.push(x = o[k] = { ns: s.ns, gv: s.gv, lhp: s.lhp, cd: 0, kl: 0, so: 0, lop: {} }); x.so++; x[s.cd ? 'cd' : 'kl']++; x.lop[s.lhp] = 1; }); a.forEach(function (x) { x.tiet = (x.cd && dm.cd === null) || (x.kl && dm.kl === null) ? null : x.cd * (dm.cd || 0) + x.kl * (dm.kl || 0); }); return a.sort(function (x, y) { return soSanhGV(x, y) || soSanhVi(x.lhp, y.lhp); }); }
function tietTheoLop(sv, dm) { return gopTiet(sv, dm, function (s) { return s.ns + '|' + s.gv + '|' + s.lhp; }); }
function tietTheoGV(sv, dm) { return gopTiet(sv, dm, function (s) { return s.ns + '|' + s.gv; }); }
function cong(a, k) { return a.reduce(function (n, x) { return n + (x[k] || 0); }, 0); }
MAN.klNV = { viec: 'kltn.nv.tai', ve: function (d) {
  var t = tabHT('th'), sv = svTinhTiet(d), n = d.nhom.reduce(function (a, g) { return a + g.tv.length; }, 0), h = dauMan('Số liệu nhóm, số tiết', d.nhom.length + ' nhóm đã phê duyệt, ' + n + ' sinh viên'), dam = function (x) { return '<b>' + x + '</b>'; }, trongLop = nhan('Chưa có lớp học phần', 'cho1');
  h += (d.congBo ? '<div class="tin">Kết quả phân nhóm đã công bố.</div>' : '<div class="tin cho1">Kết quả chưa được công bố. Số liệu dưới đây là tạm tính, đề nghị chỉ nhập trên hệ thống của Trường sau khi Viện công bố kết quả.</div>') +
    (d.chua.length ? '<div class="tin cho1">Còn ' + d.chua.length + ' sinh viên chưa được tính số tiết. Danh sách và lý do tại mục Chưa có GVHD.</div>' : '') +
    (sv.some(function (s) { return !s.ns; }) ? '<div class="tin cho1">Giảng viên chưa có mã nhân sự: ' + e(tietTheoGV(sv, d.dm).filter(function (x) { return !x.ns; }).map(function (x) { return x.gv; }).join('; ')) + '.</div>' : '') +
    (sv.some(function (s) { return !s.lhp; }) ? '<div class="tin cho1">Còn ' + sv.filter(function (s) { return !s.lhp; }).length + ' sinh viên chưa có mã lớp học phần trong danh sách. Quản trị bổ sung bằng cách nhập lại danh sách của Trường có mã lớp học phần.</div>' : '') +
    '<div class="hang">' + nut('nvTai', 'Tải tệp Excel') + '</div>' + tabHTML([['th', 'Tổng hợp số tiết'], ['gv', 'Theo giảng viên'], ['lop', 'Danh sách theo lớp học phần'], ['chua', 'Chưa có GVHD', d.chua.length], ['nhom', 'Nhóm']], 'th');
  var q = (S.loc.nv || '').toLowerCase(), L = S.loc.nvLop || '', lops = Object.keys(sv.reduce(function (o, s) { o[s.lhp] = 1; return o; }, {})).filter(Boolean).sort(soSanhVi); if (lops.indexOf(L) === -1) L = '';
  var co = function (a) { return !q || a.join(' ').toLowerCase().indexOf(q) !== -1; }, loc = function (goi, coLop) { return '<div class="hang"><label class="o">Tìm<input data-loc="nv" value="' + e(S.loc.nv || '') + '" placeholder="' + goi + '"></label>' + (coLop ? '<label class="o">Lớp học phần<select data-loc="nvLop"><option value="">Tất cả lớp học phần</option>' + lops.map(function (x) { return '<option' + (x === L ? ' selected' : '') + '>' + e(x) + '</option>'; }).join('') + '</select></label>' : '') + '</div>'; };
  var dm = '<p class="phu">Định mức: ' + e([d.dm.kl === null ? '' : slTiet(d.dm.kl) + ' tiết mỗi sinh viên khóa luận', d.dm.cd === null ? '' : slTiet(d.dm.cd) + ' tiết mỗi sinh viên chuyển điểm'].filter(Boolean).join('; ') || 'chưa có') + '. Giờ NCKH do hệ thống của Trường tính.</p>', tiet = function (x) { return x === null ? nhan('Chưa có định mức', 'cho1') : slTiet(x); };
  if (t === 'th') {
    var r = tietTheoLop(sv, d.dm).filter(function (x) { return (!L || x.lhp === L) && co([x.gv, x.ns]); }), b = r.map(function (x, i) { return [i + 1, e(x.ns) || nhan('Chưa có', 'cho1'), e(x.gv), e(x.lhp) || trongLop, x.so, tiet(x.tiet), x.cd ? x.cd + ' sinh viên chuyển điểm' : '']; });
    if (b.length) b.push(['', '', dam('Tổng'), '', dam(cong(r, 'so')), dam(slTiet(cong(r, 'tiet'))), '']);
    return h + '<section class="the"><h2>Tổng hợp giảng viên hướng dẫn' + (d.congBo ? '' : ' (tạm tính)') + '</h2>' + dm + loc('Họ tên hoặc mã nhân sự', true) + bangHTML(['STT', 'Mã NS', 'Giảng viên hướng dẫn', 'Lớp học phần', 'Sĩ số', 'Số tiết được chấm giảng', 'Ghi chú'], b, [4, 5], 'Không có dữ liệu phù hợp.') + '</section>';
  }
  if (t === 'gv') { var v = tietTheoGV(sv, d.dm).filter(function (x) { return co([x.gv, x.ns]); }); return h + '<section class="the"><h2>Tổng theo giảng viên</h2>' + dm + loc('Họ tên hoặc mã nhân sự') + bangHTML(['STT', 'Mã NS', 'Giảng viên hướng dẫn', 'Số lớp học phần', 'Sĩ số', 'Tổng số tiết'], v.map(function (x, i) { return [i + 1, e(x.ns) || nhan('Chưa có', 'cho1'), e(x.gv), Object.keys(x.lop).length, x.so, dam(tiet(x.tiet))]; }), [3, 4, 5], 'Không có dữ liệu phù hợp.') + '</section>'; }
  if (t === 'lop') { var m = sv.filter(function (s) { return (!L || s.lhp === L) && co([s.mssv, s.ten, s.gv, s.ns]); }); return h + '<section class="the"><h2>Danh sách sinh viên theo lớp học phần</h2>' + loc('MSSV, họ tên, giảng viên', true) + '<p class="phu">' + m.length + ' sinh viên' + (m.length > 300 ? ', hiển thị 300 sinh viên đầu tiên. Vui lòng chọn lớp học phần hoặc tải tệp Excel' : '') + '.</p>' + bangHTML(['STT', 'MSSV', 'Họ tên', 'Mã lớp', 'Lớp học phần', 'Mã NS', 'Giảng viên hướng dẫn'], m.slice(0, 300).map(function (s, i) { return [i + 1, e(s.mssv), e(s.ten) + (s.cd ? ' ' + nhan('Chuyển điểm') : ''), e(s.lop), e(s.lhp) || trongLop, e(s.ns), e(s.gv)]; }), [], 'Không có dữ liệu phù hợp.') + '</section>'; }
  if (t === 'chua') return h + '<section class="the"><h2>Sinh viên chưa được tính số tiết</h2>' + bangHTML(['STT', 'MSSV', 'Họ tên', 'Lớp học phần', 'Lý do'], d.chua.slice(0, 300).map(function (s, i) { return [i + 1, e(s.mssv), e(s.ten), e(s.lhp), e(s.ly)]; }), [], 'Tất cả sinh viên đã có giảng viên hướng dẫn.') + (d.chua.length > 300 ? '<p class="phu">Hiển thị 300 sinh viên đầu tiên. Danh sách đầy đủ trong tệp Excel.</p>' : '') + '</section>';
  var ds = d.nhom.filter(function (g) { return co([g.ma, g.huong, g.gv, g.tv.map(function (s) { return s.mssv + ' ' + s.ten; }).join(' ')]); });
  return h + '<section class="the">' + loc('Mã nhóm, MSSV, họ tên, giảng viên') + '<p class="phu">' + ds.length + ' nhóm</p></section>' + ds.slice(0, 60).map(function (g) {
    return '<section class="the"><div class="hang cach"><h3>Nhóm ' + e(g.ma) + '</h3><div class="hang">' + nhan(g.loai) + (g.chinh ? '' : nhan('Mã tạm', 'cho1')) + '</div></div><p>' + e(g.nganh + ' · ' + g.huong) + '</p><p>GVHD: ' + (g.gv ? '<b>' + e(g.gv) + '</b>' : nhan('Chưa có', 'cho1')) + '</p>' + bangHTML(['MSSV', 'Họ tên', 'Lớp'], g.tv.map(function (s) { return [e(s.mssv), e(s.ten) + (s.truong ? ' ' + nhan('Nhóm trưởng') : ''), e(s.lop || s.lhp)]; })) + '</section>';
  }).join('') + (ds.length > 60 ? '<p class="phu">Hiển thị 60 nhóm đầu tiên. Vui lòng sử dụng ô Tìm hoặc tải tệp Excel.</p>' : '');
} };
/** Tải lại số liệu mới nhất trước khi xuất tệp. */
A.nvTai = function (b) { b.disabled = true; goiMay('kltn.nv.tai', {}, manHT().hk).then(function (r) { if (!r.tt.nhom.length) throw new Error('Chưa có nhóm nào được phê duyệt.'); taiXLSX('so-tiet-huong-dan-kltn-' + manHT().hk + '.xlsx', bangSoLieu(r.tt, manHT().hk)); bao('Đã tải tệp Excel.'); }).catch(function (x) { bao(x.message, 'loi'); }).finally(function () { b.disabled = false; }); };
function bangSoLieu(d, hk) {
  var the = S.trang.the.filter(function (x) { return x.hk === hk; })[0], ky = the ? the.tenHK : 'Học kỳ ' + hk, dau = function (a) { return a.map(function (x) { return { v: x, s: 2 }; }); }, C = function (v, f) { return { v: v, f: f, s: 4 }; }, T = function (v, f) { return { v: v, f: f, s: 8 }; }, tt = d.congBo ? 'Kết quả đã công bố.' : 'SỐ LIỆU TẠM TÍNH, kết quả chưa công bố.';
  var sv = svTinhTiet(d), r = tietTheoLop(sv, d.dm), g = tietTheoGV(sv, d.dm), D0 = 7, cuoi = D0 + r.length - 1, nay = new Date(), hai = function (n) { return ('0' + n).slice(-2); }, a = [], trong = { v: '', s: 7 }, KL = '$D$4', CD = '$D$5', dmO = function (x) { return { v: x === null ? '' : x, s: 5 }; };
  a.push([{ v: 'THỐNG KÊ TỔNG HỢP GIẢNG VIÊN HƯỚNG DẪN KHÓA LUẬN TỐT NGHIỆP', s: 1 }], [{ v: 'Đợt: ' + ky, s: 7 }], [{ v: tt + ' Thay đổi định mức tại hai ô nền vàng, số tiết được tính lại. Giờ NCKH do hệ thống của Trường tính.', s: 7 }]);
  a.push([{ v: 'Số tiết một sinh viên khóa luận', s: 7 }, trong, trong, dmO(d.dm.kl)], [{ v: 'Số tiết một sinh viên chuyển điểm', s: 7 }, trong, trong, dmO(d.dm.cd)], dau(['STT', 'Mã NS', 'Giảng viên hướng dẫn', 'Lớp học phần', 'Sĩ số', 'Số tiết được chấm giảng', 'Ghi chú']));
  r.forEach(function (x, i) { var h = D0 + i, f = !x.cd ? 'E' + h + '*' + KL : !x.kl ? 'E' + h + '*' + CD : '(E' + h + '-' + x.cd + ')*' + KL + '+' + x.cd + '*' + CD; a.push([i + 1, { v: x.ns, s: 3 }, x.gv, { v: x.lhp, s: 3 }, x.so, C(x.tiet || 0, f), { v: x.cd ? x.cd + ' sinh viên chuyển điểm' : '', s: 3 }]); });
  if (r.length) a.push([{ v: '', s: 8 }, { v: '', s: 8 }, { v: 'Tổng', s: 8 }, { v: '', s: 8 }, T(cong(r, 'so'), 'SUM(E' + D0 + ':E' + cuoi + ')'), T(cong(r, 'tiet'), 'SUM(F' + D0 + ':F' + cuoi + ')'), { v: '', s: 8 }]);
  var k = d.ky || {}, hangKy = function (x, y) { return [trong, trong, { v: x, s: x ? 11 : 7 }, trong, trong, { v: y, s: y ? 11 : 7 }, trong]; };
  a.push([trong], [trong, trong, trong, trong, trong, { v: 'TP. Hồ Chí Minh, ngày ' + hai(nay.getDate()) + ' tháng ' + hai(nay.getMonth() + 1) + ' năm ' + nay.getFullYear(), s: 11 }, trong], hangKy('Người lập', k.chuc || 'P. Trưởng Khoa'), [trong], [trong], [trong], hangKy(k.lap || S.trang.toi.ten, k.ky || ''));
  var tong = "'Tổng hợp'!", vung = function (c) { return tong + '$' + c + '$' + D0 + ':$' + c + '$' + Math.max(cuoi, D0); }, dk = function (h, ns) { return vung('C') + ',C' + h + (ns ? ',' + vung('B') + ',B' + h : ''); };
  var b = g.map(function (x, i) { var h = i + 4; return [i + 1, { v: x.ns, s: 3 }, x.gv, C(Object.keys(x.lop).length, 'COUNTIFS(' + dk(h, x.ns) + ')'), C(x.so, 'SUMIFS(' + vung('E') + ',' + dk(h, x.ns) + ')'), C(x.tiet || 0, 'SUMIFS(' + vung('F') + ',' + dk(h, x.ns) + ')')]; }); if (b.length) b.push([{ v: '', s: 8 }, { v: '', s: 8 }, { v: 'Tổng', s: 8 }, { v: '', s: 8 }, T(cong(g, 'so'), 'SUM(E4:E' + (g.length + 3) + ')'), T(cong(g, 'tiet'), 'SUM(F4:F' + (g.length + 3) + ')')]);
  var ma = []; d.nhom.forEach(function (n) { n.tv.forEach(function (s, i) { ma.push([n.ma, n.loai, n.nganh, n.huong, i + 1, s.mssv, s.ten, { v: s.lop, s: 3 }, { v: s.lhp, s: 3 }, { v: s.truong ? 'Nhóm trưởng' : '', s: 3 }, { v: s.gv, s: 3 }]); }); });
  return [{ ten: 'Tổng hợp', giu: 6, rong: [6, 13, 36, 30, 9, 16, 28], dong: a },
    { ten: 'Theo giảng viên', giu: 3, rong: [6, 13, 36, 14, 9, 14], dong: [[{ v: 'Tổng theo giảng viên, ' + ky, s: 1 }], [{ v: tt, s: 7 }], dau(['STT', 'Mã NS', 'Giảng viên hướng dẫn', 'Số lớp học phần', 'Sĩ số', 'Tổng số tiết'])].concat(b) },
    { ten: 'Danh sách lớp học phần', giu: 3, loc: 'A3:J' + (sv.length + 3), rong: [6, 30, 13, 22, 12, 16, 13, 32, 40, 14], dong: [[{ v: 'Danh sách sinh viên theo lớp học phần, ' + ky, s: 1 }], [{ v: tt, s: 7 }], dau(['STT', 'Lớp học phần', 'Mã SV', 'Họ đệm', 'Tên', 'Mã lớp', 'Mã NS', 'Giảng viên hướng dẫn', 'Tên đề tài', 'Loại'])].concat(sv.map(function (s, i) { return [i + 1, s.lhp, s.mssv, s.ho, s.t, s.lop, s.ns, s.gv, s.deTai, s.cd ? 'Chuyển điểm' : 'Khóa luận']; })) },
    { ten: 'Chưa có GVHD', giu: 3, rong: [6, 13, 28, 16, 30, 36], dong: [[{ v: 'Sinh viên chưa được tính số tiết, ' + ky, s: 1 }], [{ v: d.chua.length + ' sinh viên.', s: 7 }], dau(['STT', 'Mã SV', 'Họ tên', 'Mã lớp', 'Lớp học phần', 'Lý do'])].concat(d.chua.map(function (s, i) { return [i + 1, s.mssv, s.ten, s.lop, s.lhp, s.ly]; })) },
    { ten: 'Nhóm', giu: 3, loc: 'A3:K' + (ma.length + 3), rong: [14, 14, 24, 44, 6, 13, 26, 16, 26, 14, 34], dong: [[{ v: 'Danh sách nhóm khóa luận, ' + ky, s: 1 }], [{ v: tt, s: 7 }], dau(['Mã nhóm', 'Loại', 'Ngành', 'Hướng hoặc đề tài', 'STT', 'MSSV', 'Họ tên', 'Lớp', 'Lớp học phần', 'Vai trò', 'GVHD được tính tiết'])].concat(ma) }];
}
MAN.klLD = { viec: 'kltn.ld.tai', ve: function (d) {
  var kl = d.nhom.filter(function (g) { return g.loai === 'Khóa luận'; }), chua = kl.filter(function (g) { return !g.gvhd; }).length, dang = d.tk.reduce(function (n, x) { return n + x.chua; }, 0), le = d.le.reduce(function (n, x) { return n + x.so; }, 0), t = tabHT('nhom');
  var h = dauMan('Phân công GVHD', kl.length + ' nhóm khóa luận đã phê duyệt, ' + (chua ? chua + ' nhóm chưa có GVHD' : 'tất cả đã có GVHD'));
  if (!d.xet) return h + '<div class="tin cho1">Thời hạn điều chỉnh nhóm của sinh viên chưa kết thúc. Việc phân công được thực hiện sau khi kết thúc các đợt đăng ký và Viện phê duyệt nhóm.</div>';
  h += (d.congBo ? '<div class="tin' + (d.vien ? '' : ' cho1') + '">' + (d.vien ? 'Kết quả đã công bố. Thay đổi GVHD tại đây được hiển thị ngay với sinh viên và mã nhóm thay đổi tương ứng.' : 'Kết quả đã công bố. Thay đổi của Thầy/Cô được gửi cho Viện xác nhận trước khi sinh viên thấy.') + '</div>' : '') + (dang || le ? '<div class="tin cho1">Chưa tính trong danh sách: ' + e([dang ? dang + ' nhóm Viện chưa phê duyệt' : '', le ? le + ' sinh viên chưa có nhóm' : ''].filter(Boolean).join(', ')) + '.</div>' : '') +
    tabHTML([['nhom', 'Các nhóm', chua], ['gv', 'Theo giảng viên'], ['huong', 'Theo hướng']], 'nhom');
  if (t === 'gv') return h + '<section class="the"><div class="hang cach"><h2>Số nhóm từng giảng viên</h2>' + nut('ldTai', 'Tải tệp Excel', 'phu2') + '</div>' + bangHTML(['Giảng viên', 'Nhóm', 'SV khóa luận', 'SV chuyển điểm', 'Tổng SV'], d.gv.slice().sort(function (a, b) { return b.kl + b.cd - a.kl - a.cd; }).map(function (v) { return [e(v.ten) + (v.bm ? '<div class="phu">' + e(v.bm) + '</div>' : ''), v.nhom, v.kl, v.cd, '<b>' + (v.kl + v.cd) + '</b>']; }), [1, 2, 3, 4], 'Học kỳ này chưa có danh sách giảng viên.') + '</section>';
  if (t === 'huong') return h + '<section class="the"><h2>Nhóm theo hướng nghiên cứu</h2>' + bangHTML(['Hướng', 'Nhóm', 'Sinh viên', 'Đã phân công', 'Còn lại', 'Chưa phê duyệt'], d.tk.map(function (x) { return [e(x.huong) + '<div class="phu">' + e(x.nganh) + '</div>', x.nhom, x.sv, x.da, '<b>' + (x.nhom - x.da) + '</b>', x.chua]; }), [1, 2, 3, 4, 5], 'Chưa có nhóm nào.') + '<p class="phu">' + e(d.le.map(function (x) { return x.nganh + ': ' + x.so + ' sinh viên chưa có nhóm'; }).join('. ')) + '.</p></section>';
  var q = (S.loc.ld || '').toLowerCase(), k = S.loc.ldTT || '', ds = d.nhom.filter(function (g) { return (!k || (k === '1' ? g.loai === 'Khóa luận' && !g.gvhd : k === '2' ? !!g.dx : g.huong === k)) && (!q || [g.ma, g.maNhom, g.huong, g.gvTen, g.tv.join(' ')].join(' ').toLowerCase().indexOf(q) !== -1); });
  h += '<section class="the"><div class="hang"><label class="o">Lọc<select data-loc="ldTT">' + [['', 'Tất cả các nhóm'], ['1', 'Chưa có GVHD']].concat(d.nhom.some(function (g) { return g.dx; }) ? [['2', 'Đang chờ Viện xác nhận']] : [], d.tk.map(function (x) { return x.huong; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).map(function (x) { return [x, x]; })).map(function (x) { return '<option value="' + e(x[0]) + '"' + (x[0] === k ? ' selected' : '') + '>' + e(x[1]) + '</option>'; }).join('') + '</select></label><label class="o">Tìm<input data-loc="ld" value="' + e(S.loc.ld || '') + '" placeholder="Mã nhóm, sinh viên, giảng viên"></label></div><p class="phu">' + ds.length + ' nhóm</p><div>';
  return h + ds.slice(0, 150).map(function (g) {
    var cd = g.loai !== 'Khóa luận';
    return '<div class="nguoi"><div style="flex:1 1 260px"><b>Nhóm ' + e(g.maNhom || g.ma) + '</b> ' + (cd ? nhan('Chuyển điểm') : '') + '<div>' + e(g.huong) + '</div><div class="phu">' + e(g.nganh + ' · ' + g.tv.length + ' sinh viên: ' + g.tv.join(', ')) + '</div><div>GVHD: ' + (g.gvTen ? '<b>' + e(g.gvTen) + '</b>' : nhan('Chưa có', 'cho1')) + '</div>' + (g.dx ? '<div>' + nhan('Chờ Viện xác nhận', 'cho1') + ' đổi sang <b>' + e(g.dx.ten) + '</b></div>' : '') + '</div><div class="hang">' +
      (cd ? '<span class="phu">Theo đề tài NCKH</span>' : (g.dx && (g.dx.boi === d.toi || d.vien) ? nut('ldRut', 'Rút đề xuất', 'phu2 nho', { m: g.ma }) : '') + nut('ldDoi', g.gvhd ? 'Đổi GVHD' : 'Chọn GVHD', g.gvhd ? 'phu2 nho' : 'nho', { m: g.ma })) + '</div></div>';
  }).join('') + '</div>' + (ds.length > 150 ? '<p class="phu">Hiển thị 150 nhóm đầu tiên. Vui lòng sử dụng ô Tìm để thu hẹp kết quả.</p>' : '') + '</section>';
} };
A.ldDoi = function (b, d) {
  var D = S.nho[S.man].dl, g = D.nhom.filter(function (x) { return x.ma === d.m; })[0], cho = D.congBo && !D.vien;
  hoi('GVHD cho nhóm ' + (g.maNhom || g.ma), '<p>' + e(g.huong) + ' · ' + g.tv.length + ' sinh viên</p>' + chonO('gv', 'Giảng viên (kèm số nhóm hiện phụ trách)', [['', 'Chọn giảng viên…']].concat(D.gv.map(function (v) { return [v.ma, v.ten + ' · ' + v.nhom + ' nhóm, ' + (v.kl + v.cd) + ' SV']; })), g.gvhd, 'required') + o('lyDo', 'Lý do (nếu cần)', 'maxlength="200"'), cho ? 'Gửi Viện xác nhận' : 'Lưu').then(function (x) { return lam('kltn.ld.doiGV', { ma: d.m, gv: x.gv, lyDo: x.lyDo }); }).catch(im);
};
A.ldRut = function (b, d) { lam('kltn.ld.rutDX', { ma: d.m }, b).catch(im); };
A.ldTai = function (b) { b.disabled = true; goiMay('kltn.ld.tai', {}, manHT().hk).then(function (r) { if (!r.tt.nhom.length) throw new Error('Chưa có nhóm nào được phê duyệt. Vui lòng phê duyệt nhóm trước tại mục Nhóm.'); taiXLSX('phan-cong-gvhd-' + manHT().hk + '.xlsx', bangLanhDao(r.tt, manHT().hk)); bao('Đã tải tệp Excel.'); }).catch(function (x) { bao(x.message, 'loi'); }).finally(function () { b.disabled = false; }); };

/** Ba trang của file: Tổng quan, Phân công, Giảng viên. Số liệu ở Tổng quan và Giảng viên là công thức, tự cộng khi chọn GVHD. */
function bangLanhDao(d, hk) {
  var nh = function (v) { return v.ten + ' (' + v.ma + ')'; }, tenGV = {}, n = d.nhom.length + 3, m = d.gv.length + 3, c = function (x) { return "'Phân công'!$" + x + '$4:$' + x + '$' + n; }; d.gv.forEach(function (v) { tenGV[v.ma] = nh(v); });
  var ds = d.nhom.slice().sort(function (a, b) { var x = [a.loai === 'Khóa luận' ? 0 : 1, a.nganh, a.huong, a.ma].join('|'), y = [b.loai === 'Khóa luận' ? 0 : 1, b.nganh, b.huong, b.ma].join('|'); return x < y ? -1 : 1; }), kl = ds.filter(function (g) { return g.loai === 'Khóa luận'; });
  var dem = function (g) { return kl.filter(g); }, sv = function (a) { return a.reduce(function (t, g) { return t + g.tv.length; }, 0); };
  var pc = [[{ v: 'Phân công giảng viên hướng dẫn, học kỳ ' + hk, s: 1 }], [{ v: 'Chọn GVHD tại cột màu vàng, mỗi nhóm một giảng viên. Nhóm chuyển điểm đã có giảng viên theo đề tài NCKH, không cần chọn. Không chỉnh sửa cột Mã nhóm tạm.', s: 7 }], ['Mã nhóm tạm', 'Ngành', 'Hướng nghiên cứu hoặc đề tài', 'Loại', 'Nhóm trưởng', 'Số SV', 'Thành viên', 'GVHD', 'Ghi chú'].map(function (x) { return { v: x, s: 2 }; })].concat(ds.map(function (g) {
    var x = g.loai === 'Khóa luận'; return [g.ma, g.nganh, g.huong, g.loai, g.truong, g.tv.length, g.tv.join(', '), x ? { v: tenGV[g.gvhd] || '', s: 5 } : { v: g.gvTen, s: 6 }, ''];
  }));
  var gv = [[{ v: 'Số nhóm và sinh viên từng giảng viên', s: 1 }], [{ v: 'Số liệu được tính tự động theo trang Phân công. Tổng SV gồm cả sinh viên chuyển điểm NCKH.', s: 7 }], ['Giảng viên', 'Bộ môn', 'Số nhóm', 'SV khóa luận', 'SV chuyển điểm', 'Tổng SV'].map(function (x) { return { v: x, s: 2 }; })].concat(d.gv.map(function (v, i) {
    var r = i + 4; return [nh(v), v.bm || '', { f: 'COUNTIFS(' + c('H') + ',$A' + r + ',' + c('D') + ',"Khóa luận")', v: v.nhom }, { f: 'SUMIFS(' + c('F') + ',' + c('H') + ',$A' + r + ',' + c('D') + ',"Khóa luận")', v: v.kl }, v.cd, { f: 'D' + r + '+E' + r, v: v.kl + v.cd, s: 8 }];
  }));
  var tk = d.tk, cuoi = tk.length + 4, tq = [[{ v: 'Thống kê nhóm khóa luận, học kỳ ' + hk, s: 1 }], [{ v: 'Cột Đã phân công GVHD và Còn lại được cập nhật tự động theo trang Phân công.', s: 7 }], [], ['Ngành', 'Hướng nghiên cứu', 'Số nhóm', 'Số SV', 'Đã phân công GVHD', 'Còn lại', 'Nhóm chưa phê duyệt'].map(function (x) { return { v: x, s: 2 }; })].concat(tk.map(function (x, i) {
    var r = i + 5, dk = c('B') + ',$A' + r + ',' + c('C') + ',$B' + r + ',' + c('D') + ',"Khóa luận"', a = dem(function (g) { return g.nganh === x.nganh && g.huong === x.huong; }), da = a.filter(function (g) { return g.gvhd; }).length;
    return [x.nganh, x.huong, { f: 'COUNTIFS(' + dk + ')', v: a.length }, { f: 'SUMIFS(' + c('F') + ',' + dk + ')', v: sv(a) }, { f: 'COUNTIFS(' + dk + ',' + c('H') + ',"?*")', v: da }, { f: 'C' + r + '-E' + r, v: a.length - da, s: 8 }, x.chua];
  }));
  var tong = function (x, v) { return { f: tk.length ? 'SUM(' + x + '5:' + x + cuoi + ')' : '0', v: v, s: 8 }; }, da = dem(function (g) { return g.gvhd; }).length, cd = d.nhom.filter(function (g) { return g.loai !== 'Khóa luận'; });
  tq.push([{ v: 'Tổng', s: 8 }, { v: '', s: 8 }, tong('C', kl.length), tong('D', sv(kl)), tong('E', da), tong('F', kl.length - da), tong('G', tk.reduce(function (t, x) { return t + x.chua; }, 0))], [], ['Nhóm chuyển điểm NCKH', '', cd.length, sv(cd)]);
  d.le.forEach(function (x) { tq.push(['SV chưa có nhóm: ' + x.nganh, '', '', x.so]); });
  return [{ ten: 'Tổng quan', rong: [34, 36, 10, 10, 15, 10, 16], dong: tq, giu: 4 }, { ten: 'Phân công', rong: [14, 22, 36, 13, 22, 8, 46, 38, 24], dong: pc, giu: 3, loc: 'A3:I' + n, chon: kl.length && d.gv.length ? { o: 'H4:H' + (kl.length + 3), nguon: "'Giảng viên'!$A$4:$A$" + m } : null }, { ten: 'Giảng viên', rong: [40, 24, 10, 14, 16, 10], dong: gv, giu: 3, loc: 'A3:F' + m }];
}

if (window.top !== window.self) document.body.textContent = 'Vui lòng truy cập trực tiếp trang Cổng.'; else khoiDong();

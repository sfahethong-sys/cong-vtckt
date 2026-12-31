'use strict'; var WEB_MA = 'd9b66367eb850e03';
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

/* TRANG CỔNG (GitHub Pages): đăng nhập, chọn phân hệ, tài khoản, quản trị. Trang này công khai nên không chứa dữ liệu hay khóa bí mật nào. */
var LA_APP = document.body.dataset.app === 'quan-tri';   // trang quan-tri.html dùng chung mã này, xem JS_App
var TEN_TRANG = LA_APP ? 'Ứng dụng quản trị' : 'Cổng hệ thống quản lý nội bộ';
function guiMay(yc) { return guiWeb(CAU_HINH.CONG_EXEC, yc); }
/** Đăng nhập, đăng xuất, xem theo tài khoản: xóa mọi nội dung nhớ và phiên phân hệ của người trước trong tab này. */
function khiDoiPhien(t) { CB = {}; xoaNho(!t); }
function nhoTrang() { if (S.trang && S.phien && !LA_APP) ghiNho('CONG', { trang: S.trang }, trangLuc()); }
/* ---- chuẩn bị sẵn phân hệ trong lúc người dùng còn ở Cổng ----
   Mở trước phiên của một phân hệ (phân hệ duy nhất, hoặc phân hệ mở gần nhất trên thiết bị này) để khi bấm Mở là vào ngay. Không chuẩn bị khi xem theo tài khoản và trong ứng dụng quản trị.
   Địa chỉ máy chủ phân hệ do Cổng trả về, vẫn kiểm đúng dạng /exec như khi mở. */
var CB = {}, CB_LOI = {};
function sanPH(ph) { var r = !LA_APP && !S.trang.xem && docNho(ph); return r && trongTab('vtckt_' + ph) && trongTab('vtckt_ph_' + ph) && Date.now() - r.mo < 5 * 3600000; }
function hayMo(ph) { try { if (ph) localStorage.setItem('vtckt_hay', ph); else return localStorage.getItem('vtckt_hay') || ''; } catch (x) {} return ''; }
function tenPH(ph) { var t = S.trang && S.trang.the.filter(function (x) { return x.phanHe === ph; })[0]; return t ? t.ten : ''; }
function chuanBi() {
  if (!S.trang || S.trang.xem || LA_APP || S.man !== 'home' || document.hidden) return; var ds = S.trang.the.filter(function (t) { return t.sanSang && TRANG_PH[t.phanHe]; }), hay = hayMo(), t = ds.length === 1 ? ds[0] : ds.filter(function (x) { return x.phanHe === hay; })[0], phien = S.phien; if (!t || CB[t.phanHe] || Date.now() - (CB_LOI[t.phanHe] || 0) < 600000 || sanPH(t.phanHe)) return;
  var ph = t.phanHe; fetch(TRANG_PH[ph].replace('.html', '.js')).catch(im);   // tải trước mã giao diện vào bộ nhớ của trình duyệt
  CB[ph] = goiMay('moPhanHe', { phanHe: ph, san: true }, '', false).then(function (r) {
    if (!LA_EXEC.test(r.diaChi)) throw new Error('dia chi'); var tu = Date.now();
    return guiWeb(r.diaChi, { viec: 'mo', phien: '', hk: '', dl: { ve: r.ve, ky: r.ky, dau: { chi: Object.keys(GIU_LAI) } } }).then(function (x) {
      x = JSON.parse(x); ghiDo({ v: 'mo', ms: Date.now() - tu, may: x.ms, cong: x.msCong, ngam: 1, loi: x.ok ? 0 : 1 }); if (!x.ok) throw new Error(x.loi); if (S.phien !== phien || !S.trang) throw new Error('doi phien');
      if (x.dl.dau) x.dl.dau.t = Date.now(); trongTab('vtckt_ph_' + ph, JSON.stringify({ may: r.diaChi, ten: tenPH(ph) })); trongTab('vtckt_' + ph, x.dl.phien); ghiNho(ph, { mo: Date.now(), trang: x.dl.trang, dau: x.dl.dau || null, ds: {} }, Date.now());
    });
  }).catch(function () { CB_LOI[ph] = Date.now(); }).then(function () { delete CB[ph]; });   // không chuẩn bị được thì mở theo cách thường, 10 phút sau mới thử lại
}
setTimeout(function lap() { chuanBi(); setTimeout(lap, 1000); }, 1000);
function nutDau() { return S.trang.xem ? '' : '<button type="button" data-a="doiMK">Đổi mật khẩu</button><button type="button" data-a="ra">Đăng xuất</button>'; }
function menu() {
  var T = S.trang, ds = [{ id: 'home', ten: 'Chọn phân hệ' }];
  if (T.quanTri && !T.nenDoiMK) ds.push({ id: 'taikhoan', ten: 'Tài khoản' }, { id: 'denghi', ten: 'Đề nghị, tài khoản mới', phu: T.soDN ? T.soDN + ' đề nghị chờ duyệt' : '' }, { id: 'quantri', ten: 'Quản trị' }, { id: 'dotocdo', ten: 'Đo tốc độ' });
  return ds;
}
/* Mở phân hệ: xin vé dùng một lần rồi chuyển sang trang của phân hệ. Vé nằm sau dấu # nên không gửi lên máy chủ theo địa chỉ.
   Địa chỉ máy chủ của phân hệ chuyển qua sessionStorage, không đặt trên liên kết, để không ai gửi được liên kết trỏ sang máy chủ khác. */
function sang(ph, r, duoi) {
  if (!LA_EXEC.test(r.diaChi)) return bao('Địa chỉ phân hệ không hợp lệ. Vui lòng thông báo cho quản trị hệ thống.', 'loi');
  if (!TRANG_PH[ph]) return bao('Phân hệ chưa có trang giao diện trên Cổng. Vui lòng thông báo cho quản trị hệ thống.', 'loi');
  var t = S.trang && S.trang.the.filter(function (x) { return x.phanHe === ph; })[0];
  try { sessionStorage.setItem('vtckt_ph_' + ph, JSON.stringify({ may: r.diaChi, ten: t ? t.ten : '' })); if (LA_APP) sessionStorage.setItem('vtckt_app', '1'); } catch (x) { return bao('Trình duyệt đang chặn lưu trữ dữ liệu. Vui lòng cho phép lưu trữ hoặc sử dụng trình duyệt khác.', 'loi'); }
  trongTab('vtckt_nho_' + ph, ''); trongTab('vtckt_ky_' + ph, r.ky ? JSON.stringify(r.ky) : '');
  choChuyen('Hệ thống đang chuyển giao diện.'); location.assign(TRANG_PH[ph] + '#' + duoi);
}
A.moPH = function (b, d) {
  var ph = d.p, dangCB = CB[ph], phien = S.phien; if (!TRANG_PH[ph]) return bao('Phân hệ chưa có trang giao diện trên Cổng. Vui lòng thông báo cho quản trị hệ thống.', 'loi');
  trongTab('vtckt_bam', String(Date.now())); if (!LA_APP && !S.trang.xem) hayMo(ph);
  if (dangCB) moCho('Hệ thống đang mở phân hệ.');
  (dangCB || Promise.resolve()).then(function () {
    if (dangCB) dongCho(); if (S.phien !== phien || !S.trang) return;
    if (sanPH(ph)) { guiWeb(CAU_HINH.CONG_EXEC, { viec: 'ghiMo', phien: S.phien, hk: '', dl: { phanHe: ph } }, true).catch(im); choChuyen('Hệ thống đang chuyển giao diện.'); return location.assign(TRANG_PH[ph]); }
    return goiMay('moPhanHe', { phanHe: ph }).then(function (r) { sang(ph, r, 've=' + r.ve); });
  }).catch(function (x) { bao(x.message, 'loi'); });
};
MAN.home = { ve: function () {
  var T = S.trang, vt = T.quanTri ? ['Quản trị'] : T.giaoVu.map(function (g) { return 'Giáo vụ: ' + g; });
  return '<div><h1>Xin chào, ' + e(T.toi.ten) + '</h1>' + (vt.length ? '<div class="hang" style="margin-top:10px"><span class="phu">Vai trò:</span>' + vt.map(function (v) { return nhan(v); }).join('') + '</div>' : '') + '</div>' + (T.nenDoiMK ? '<div class="tin cho1 hang cach"><span>Tài khoản đang sử dụng mật khẩu mặc định, không bảo đảm an toàn. ' + (T.quanTri ? 'Tài khoản quản trị phải đổi mật khẩu trước khi sử dụng các chức năng quản trị.' : 'Khuyến nghị đổi mật khẩu.') + '</span>' + nut('doiMK', 'Đổi mật khẩu', 'phu2') + '</div>' : '') + nhacDN() + '<h2>Chọn phân hệ</h2>' + (T.the.length ? '<div class="luoi">' + T.the.map(function (t) {
    return '<div class="the"><h3>' + e(t.ten) + '</h3>' + (t.an ? '<div>' + nhan('Tạm ẩn, chỉ hiển thị với giáo vụ và quản trị') + '</div>' : '') + '<div>' + (t.sanSang ? nut('moPH', 'Mở', '', { p: t.phanHe }) : '<p class="phu">Chưa kết nối với Cổng.</p>') + '</div></div>'; }).join('') + '</div>' : '<div class="tin">Tài khoản chưa được cấp quyền truy cập phân hệ nào. Phân hệ được hiển thị sau khi giáo vụ cập nhật danh sách. Vui lòng liên hệ Viện khi cần hỗ trợ.</div>') +
    (T.boSung || []).filter(function (t) { return t.sanSang; }).map(function (t) { return '<div class="tin hang cach"><span>Sinh viên chưa có tên trong danh sách ' + e(t.ten) + '. Trường hợp đã đăng ký học phần, sinh viên gửi đề nghị bổ sung.</span>' + nut('moPH', 'Đề nghị bổ sung', 'phu2', { p: t.phanHe }) + '</div>'; }).join('');
} };
function nhacDN() { var n = S.trang.nenDoiMK ? 0 : S.trang.soDN; return n ? '<div class="tin cho1 hang cach"><span>Có ' + n + ' đề nghị cấp tài khoản đang chờ duyệt.</span>' + nut('man', 'Xem đề nghị', 'phu2', { id: 'denghi' }) + '</div>' : ''; }

/* ---- đăng nhập, mật khẩu ---- */
var VAI = { SV: ['Sinh viên, học viên, NCS', 'Mã sinh viên, mã học viên', ''], GV: ['Giảng viên, giáo vụ', 'Mã nhân sự', ''], CG: ['Chuyên gia mời', 'Email hoặc mã chuyên gia', '', ' placeholder="Ví dụ: CG001"'] };
function veDangNhap(tin) {
  bao(tin, 'nhac');
  var V = VAI[S.vai];
  // Khung giữ cùng bề rộng và vị trí ở cả ba loại tài khoản; phần đề nghị cấp tài khoản nằm dưới, chỉ có ở thẻ sinh viên.
  var ten = { SV: ['Sinh viên', 'Dành cho sinh viên, học viên cao học và nghiên cứu sinh.'], GV: ['Giảng viên', 'Dành cho giảng viên, giáo vụ và viên chức của Viện.'], CG: ['Chuyên gia', 'Dành cho chuyên gia, thành viên hội đồng được Viện mời.'] };
  $('#app').innerHTML = dauTrang() + '<div class="vao" style="max-width:508px;gap:20px"><div style="text-align:center"><h1>Cổng hệ thống quản lý đào tạo</h1><p class="phu" style="margin-top:8px">Đăng nhập một lần để truy cập các phân hệ.</p></div><form class="the" style="padding:24px" data-f="vao"><div class="chonvai" style="grid-template-columns:repeat(3,1fr)">' + Object.keys(VAI).map(function (v) { return '<button type="button" data-a="vai" style="padding:0;font-size:15px;white-space:nowrap" data-v="' + v + '" class="' + (v === S.vai ? 'chon' : '') + '" aria-pressed="' + (v === S.vai) + '">' + e(ten[v][0]) + '</button>'; }).join('') + '</div><p class="phu" style="text-align:center">' + e(ten[S.vai][1]) + '</p>' +
    o('ma', V[1], 'required autocomplete="username"' + (V[3] || '')) + o('matKhau', 'Mật khẩu', 'type="password" required autocomplete="current-password"') + '<button class="nut" style="width:100%">Đăng nhập</button><p class="phu">' + (S.vai === 'CG' ? 'Lần đầu đăng nhập, Quý vị vui lòng mở liên kết kích hoạt trong email của Viện.' : 'Lần đầu đăng nhập, sử dụng mật khẩu do Viện thông báo.') + '</p><div style="text-align:center;border-top:1px solid var(--vien);padding-top:12px">' + nut('quenMK', 'Quên mật khẩu', '" style="background:none;border:0;color:var(--xanh);text-decoration:underline') + '</div></form>' +
    (S.vai === 'SV' ? '<div class="the" style="padding:16px 24px;gap:10px;text-align:center"><p><b>Sinh viên chưa có tài khoản</b></p><p class="phu">Tài khoản được tạo sau khi Viện duyệt đề nghị.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px">' + nut('dnMo', 'Đề nghị cấp tài khoản', 'phu2') + nut('dnTim', 'Tra cứu kết quả', 'phu2') + '</div></div>' : '') + '</div>';
}
A.vai = function (b, d) { S.vai = d.v; veDangNhap(); };
F.vao = function (d, f) { $$('button', f).forEach(function (b) { b.disabled = true; }); goiMay('dangNhap', { loai: S.vai, ma: d.ma.trim(), matKhau: d.matKhau }).then(function (r) { luuPhien(r.phien); S.trang = r.trang; S.nho = {}; S.tab = {}; S.man = 'home'; ve(); }).catch(function (x) { bao(x.message, 'loi'); $$('button', f).forEach(function (b) { b.disabled = false; }); }); };
A.ra = function () { goiMay('dangXuat').catch(im).then(function () { luuPhien(''); S.trang = null; S.nho = {}; veDangNhap('Tài khoản đã đăng xuất khỏi hệ thống.'); }); };
A.doiMK = function () { veDoiMK(); };
/* ---- xem như người dùng: giữ phiên quản trị ở vtckt_goc để quay lại ---- */
function nutThoatXem() { return nut('thoatXem', 'Thoát chế độ xem', 'nho'); }
function phienGoc(t) { return giuKhoa(NOI_LUU.ten + '_goc', t); }
function veQuanTri() { var g = phienGoc(); if (!g) return false; phienGoc(''); luuPhien(g); S.nho = {}; S.trang = null; S.man = 'home'; khoiDong(); return true; }
function hetXem() { return veQuanTri(); }
A.thoatXem = function () { goiMay('dangXuat').catch(im).then(function () { if (!veQuanTri()) A.ra(); }); };
A.tkXem = function (b, d) { goiMay('qt.xemNhu', { ma: d.m, loai: d.l }).then(function (r) { phienGoc(S.phien); luuPhien(r.phien); S.trang = r.trang; S.nho = {}; S.tab = {}; S.man = 'home'; ve(); window.scrollTo(0, 0); }).catch(function (x) { bao(x.message, 'loi'); }); };
/* ---- kích hoạt chuyên gia từ liên kết trong email ---- */
var DAU_TRANG = dauTrang(TEN_TRANG) + '<div class="vao" style="max-width:520px">';
function haiO() { return o('moi', 'Mật khẩu mới', 'type="password" required minlength="8" maxlength="64" autocomplete="new-password"', 'Tối thiểu 8 ký tự, không chứa mã tài khoản, không trùng ngày sinh.') + o('lai', 'Nhập lại mật khẩu mới', 'type="password" required autocomplete="new-password"'); }
/* ---- quên mật khẩu ---- */
A.quenMK = function () { veQuen($('[name=ma]').value.trim()); };
function veQuen(ma) {
  var V = S.vai, than = V === 'GV' ? '<p>Giảng viên, giáo vụ vui lòng liên hệ quản trị hệ thống để được cấp lại mật khẩu.</p>' :
    '<p>' + (V === 'SV' ? 'Nhập mã đăng nhập và ngày sinh. Hệ thống đặt lại mật khẩu về mặc định.' : 'Hệ thống gửi email kèm liên kết để Quý vị đặt mật khẩu mới.') + '</p>' + o('ma', VAI[V][1], 'required autocomplete="username" value="' + e(ma) + '"') + (V === 'SV' ? o('ns', 'Ngày sinh', 'required inputmode="numeric" placeholder="25/01/2004"', 'Ngày/tháng/năm.') : '');
  $('#app').innerHTML = DAU_TRANG + '<form class="the" data-f="quenMK"><h1>Quên mật khẩu</h1>' + than + '<div class="hang">' + (V === 'GV' ? '' : '<button class="nut">' + (V === 'SV' ? 'Đặt lại mật khẩu mặc định' : 'Gửi email') + '</button>') + nut('veDN', 'Quay lại', 'phu2') + '</div></form></div>';
}
A.veDN = function () { veDangNhap(); };
F.quenMK = function (d, f) { var b = $('button', f); b.disabled = true; goiMay('quenMK', { loai: S.vai, ma: d.ma.trim(), ns: d.ns }).then(function (r) { veDangNhap(); $('[name=ma]').value = d.ma.trim(); hopTin('Hoàn tất', '<p>' + e(r.tb) + '</p>'); }).catch(function (x) { bao(x.message, 'loi'); b.disabled = false; }); };
/* ---- đề nghị cấp tài khoản, trước khi đăng nhập ---- */
A.dnMo = function () {
  $('#app').innerHTML = DAU_TRANG + '<form class="the" data-f="dnGui"><h1>Đề nghị cấp tài khoản</h1><p>Dành cho sinh viên đang học chưa có tài khoản trên Cổng. Sinh viên đã có tài khoản nhưng quên mật khẩu, vui lòng chọn Quên mật khẩu.</p>' + chonO('dt', 'Đối tượng', ['Sinh viên', 'Học viên cao học', 'Nghiên cứu sinh']) + o('ma', 'Mã sinh viên', 'required minlength="6" maxlength="15" autocomplete="off"') + o('ten', 'Họ và tên', 'required minlength="4" maxlength="80"') + o('ns', 'Ngày sinh', 'required inputmode="numeric" placeholder="25/01/2004"', 'Ngày/tháng/năm.') +
    o('tep', 'Ảnh trang thông tin sinh viên', 'type="file" accept="image/png,image/jpeg" required', 'Đăng nhập sv.iuh.edu.vn, mở trang thông tin sinh viên và chụp màn hình. Ảnh phải hiển thị rõ mã sinh viên, họ tên, ngày sinh và trạng thái đang học.') + '<p class="phu">Ảnh chỉ dùng để Viện đối chiếu và được xóa sau khi xử lý đề nghị.</p><div class="hang"><button class="nut">Gửi đề nghị</button>' + nut('veDN', 'Quay lại', 'phu2') + '</div></form></div>'; window.scrollTo(0, 0);
};
F.dnGui = function (d, f) { var b = $('button', f); b.disabled = true; docTep(d.tep).then(function (t) { d.tep = t; return goiMay('dn.gui', d); }).then(function (r) { veDangNhap(); hopTin('Đã tiếp nhận đề nghị', '<p>' + e(r.tb) + '</p>'); }).catch(function (x) { bao(x.message, 'loi'); b.disabled = false; }); };
A.dnTim = function () { hoi('Tra cứu kết quả đề nghị', o('ma', 'Mã sinh viên', 'required') + o('ns', 'Ngày sinh', 'required inputmode="numeric" placeholder="25/01/2004"', 'Ngày/tháng/năm.'), 'Tra cứu').then(function (d) { return goiMay('dn.traCuu', d); }).then(function (r) { hopTin('Kết quả đề nghị', '<p>Đề nghị gửi ngày ' + e(gio(r.luc)) + ': <b>' + e(r.tt) + '</b>.</p><p>' + (r.tt === 'Từ chối' ? 'Lý do: ' + e(r.lyDo) : r.tt === 'Chờ duyệt' ? 'Tài khoản được tạo sau khi Viện duyệt.' : 'Sinh viên đăng nhập bằng mã sinh viên. Mật khẩu mặc định là ngày sinh viết liền dạng ddmmyyyy.') + '</p>'); }).catch(function (x) { bao(x.message, 'loi'); }); };
function veKichHoat(ma) { S.maKH = ma; $('#app').innerHTML = DAU_TRANG + '<form class="the" data-f="kichHoat"><h1>Kích hoạt tài khoản</h1><p>Quý vị đặt mật khẩu để hoàn tất. Lần sau đăng nhập bằng email và mật khẩu này.</p>' + haiO() + '<div><button class="nut">Đặt mật khẩu</button></div></form></div>'; }
F.kichHoat = function (d, f) { if (d.moi !== d.lai) return bao('Mật khẩu mới và mật khẩu nhập lại không trùng khớp.', 'loi'); var b = $('button', f); b.disabled = true; goiMay('kichHoat', { ma: S.maKH, moi: d.moi }).then(function (r) { S.maKH = ''; S.vai = 'CG'; veDangNhap(); $('[name=ma]').value = r.email; bao('Tài khoản đã được kích hoạt. Kính mời Quý vị đăng nhập.'); }).catch(function (x) { bao(x.message, 'loi'); b.disabled = false; }); };
function veDoiMK() { $('#app').innerHTML = DAU_TRANG + '<form class="the" data-f="doiMK"><h1>Đổi mật khẩu</h1>' + o('cu', 'Mật khẩu hiện tại', 'type="password" required autocomplete="current-password"') + haiO() + '<div class="hang"><button class="nut">Lưu mật khẩu</button>' + nut('man', 'Đóng', 'phu2', { id: 'home' }) + '</div></form></div>'; }
F.doiMK = function (d, f) { if (d.moi !== d.lai) return bao('Mật khẩu mới và mật khẩu nhập lại không trùng khớp.', 'loi'); goiMay('doiMatKhau', { cu: d.cu, moi: d.moi }).then(function (r) { S.trang = r; S.man = 'home'; bao('Đã đổi mật khẩu.'); ve(); }).catch(function (x) { bao(x.message, 'loi'); }); };
function khoiDong() { var m = location.hash.match(/^#kichhoat=([0-9a-f]{64})$/); if (m) { history.replaceState(null, '', location.pathname); return veKichHoat(m[1]); } S.phien = giuKhoa(NOI_LUU.ten);
  if (!LA_APP && !S.phien) try { if (sessionStorage.getItem('vtckt_app')) { sessionStorage.removeItem('vtckt_app'); return location.replace('quan-tri.html'); } } catch (x) {}   // vừa từ ứng dụng quản trị xem một phân hệ rồi bấm Về Cổng
  if (!S.phien) return veDangNhap(); var n = !LA_APP && docNho('CONG');
  if (n) {   // trở về Cổng trong cùng lần đăng nhập: hiện ngay, kiểm phiên và cập nhật ngầm
    S.trang = n.trang; TRANG_LUC = { o: n.trang, luc: n.luc }; ve(); var phien = S.phien;
    return goiMay('trangChu', {}, '', false).then(function (r) { if (S.phien !== phien || !S.trang) return; var nhu = JSON.stringify(r) === JSON.stringify(S.trang); S.trang = r; if (!nhu && S.man === 'home' && !dangBan()) ve(); else nhoTrang(); }).catch(im);   // phiên hết thì goiMay đã đưa về trang đăng nhập
  }
  goiMay('trangChu').then(function (r) { S.trang = r; ve(); }).catch(function (x) { if (S.phien) veDangNhap(x.message); }); }


/* ===== TÀI KHOẢN, QUẢN TRỊ ===== */
var MK_NHAN = { 'Đã đổi': 'ok', 'Đã kích hoạt': 'ok', 'Thiếu ngày sinh': 'loi' };
MAN.taikhoan = { ve: function () {
  return '<h1>Tài khoản</h1><section class="the"><h2>Tìm người dùng</h2><form data-f="tkTim" class="hang">' + o('q', 'Mã, họ tên hoặc email', 'required minlength="3"') + '<button class="nut">Tìm</button></form><div id="tkKQ"></div></section>' +
    '<p class="phu">Xem theo tài khoản: hiển thị hệ thống theo tài khoản được chọn để kiểm tra lỗi; không cần mật khẩu, không được thay đổi dữ liệu, có ghi nhật ký.</p><p class="phu">Cấp lại mật khẩu: mật khẩu của giảng viên trở về mã nhân sự, của sinh viên trở về ngày sinh; chuyên gia nhận email kích hoạt mới. Sinh viên và chuyên gia có thể tự thực hiện bằng chức năng Quên mật khẩu tại trang đăng nhập.</p>';
} };
F.tkTim = function (d) { S.timTK = d.q; goiMay('qt.timNguoi', d).then(function (r) { if (LA_APP) return veTheTK(r); $('#tkKQ').innerHTML = bangHTML(['Mã', 'Họ tên', 'Loại', 'Ngày sinh, đơn vị, email', 'Phân hệ', 'Mật khẩu', ''], r.map(function (x) { var k = { m: x.ma, l: x.loai, t: x.ten }; return [e(x.ma), e(x.ten) + (x.ghi ? '<div class="phu">' + e(x.ghi) + '</div>' : ''), e(x.dt), e(x.them), e(x.ph), nhan(x.mk, MK_NHAN[x.mk]) + (x.khoa ? ' ' + nhan('Đã khóa', 'loi') : ''), '<div class="hang">' + nut('tkXem', 'Xem theo tài khoản', 'nho', k) + nut('tkDat', x.loai === 'CG' ? 'Gửi email kích hoạt' : 'Cấp lại mật khẩu', 'phu2 nho', k) + nut('tkKhoa', x.khoa ? 'Mở khóa tài khoản' : 'Khóa', 'do nho', { m: x.ma, l: x.loai, k: x.khoa ? '' : '1' }) + nut('tkXoa', 'Xóa', 'do nho', k) + '</div>']; }), [], 'Không tìm thấy kết quả phù hợp.'); }).catch(function (x) { bao(x.message, 'loi'); }); };
A.tkDat = function (b, d) { var cg = d.l === 'CG'; hoi(cg ? 'Gửi email kích hoạt cho ' + d.t + '?' : 'Cấp lại mật khẩu cho ' + d.t + '?', '<p>' + (cg ? 'Người dùng đặt mật khẩu mới theo liên kết trong email. ' : '') + 'Mật khẩu cũ hết hiệu lực và tài khoản được đăng xuất trên mọi thiết bị.</p>', cg ? 'Gửi email' : 'Cấp lại').then(function () { return goiMay('qt.datLaiMK', { ma: d.m, loai: d.l }); }).then(function (r) { hopTin('Đã cấp lại mật khẩu cho ' + d.t, r.matKhau ? '<p>Tài khoản chưa có ngày sinh trên hệ thống nên được cấp mật khẩu tạm thời:</p><div class="makh">' + e(r.matKhau) + '</div><p>Mật khẩu chỉ hiển thị một lần.</p>' : '<p>' + e(r.tb) + '</p>'); var f = $('form[data-f=tkTim]'); if (f) f.requestSubmit(); }).catch(function (x) { bao(x.message, 'loi'); }); };
A.tkKhoa = function (b, d) { (d.k ? hoi('Khóa tài khoản ' + d.m + '?', '<p>Tài khoản được đăng xuất và không thể đăng nhập cho đến khi được mở khóa.</p>', 'Khóa', true) : Promise.resolve()).then(function () { return goiMay('qt.khoaTK', { ma: d.m, loai: d.l, khoa: !!d.k }); }).then(function (r) { bao(r.tb); $('form[data-f=tkTim]').requestSubmit(); }).catch(function (x) { bao(x.message, 'loi'); }); };
A.tkXoa = function (b, d) { hoi('Xóa tài khoản của ' + d.t + '?', '<p>Tài khoản không thể đăng nhập sau khi xóa. Dữ liệu trong các phân hệ được giữ nguyên.</p>', 'Xóa tài khoản', true).then(function () { return goiMay('qt.xoaTK', { ma: d.m, loai: d.l }); }).then(function (r) { bao(r.tb); $('form[data-f=tkTim]').requestSubmit(); }).catch(function (x) { bao(x.message, 'loi'); }); };
/* ---- đề nghị cấp tài khoản; tài khoản mới cần đối chiếu LMS ---- */
MAN.denghi = { viec: 'qt.dn.tai', ve: function (d) {
  S.trang.soDN = d.cho.length; var t = tabHT('cho'), h = (LA_APP ? '<div>' + nut('man', 'Quay lại', 'phu2 nho', { id: 'home' }) + '</div>' : '') + dauMan('Đề nghị, tài khoản mới', 'Duyệt đề nghị cấp tài khoản và đối chiếu tài khoản mới với LMS') + tabHTML([['cho', 'Chờ duyệt', d.cho.length], ['lms', 'Tài khoản mới, đối chiếu LMS', d.soMoi], ['xong', 'Đã xử lý']], 'cho');
  if (t === 'xong') return h + '<section class="the"><h2>50 đề nghị xử lý gần nhất</h2>' + bangHTML(['Mã SV', 'Họ tên', 'Kết quả', 'Thời điểm'], d.xong.map(function (x) { return [e(x.mssv), e(x.ten), nhan(x.tt, x.tt === 'Từ chối' ? 'loi' : 'ok') + (x.lyDo ? '<div class="phu">' + e(x.lyDo) + '</div>' : ''), e(gio(x.luc))]; }), [], 'Chưa có đề nghị nào được xử lý.') + '</section>';
  if (t === 'lms') return h + '<section class="the"><h2>Tài khoản mới chưa đối chiếu LMS (' + d.soMoi + ')</h2><p class="phu">Kiểm tra từng mã trên LMS. Sau khi xác nhận sinh viên đã có tài khoản LMS hoặc đã tạo mới trên LMS, chọn tài khoản và ghi nhận. Ghi chú được lưu tại trang SinhVien của Sheet VTCKT_Cong.</p>' + (d.moi.length ? '<div class="hang">' + nut('lmsGhi', 'Ghi nhận mục đã chọn') + nut('lmsTat', 'Ghi nhận tất cả', 'phu2') + nut('lmsSao', 'Sao chép danh sách mã', 'phu2') + nut('lmsTai', 'Tải danh sách (CSV)', 'phu2') + '</div>' : '') +
    bangHTML(['', 'Mã SV', 'Họ tên', 'Ngày sinh', 'Ghi chú'], d.moi.slice(0, 200).map(function (x) { return ['<input type="checkbox" class="chLMS" value="' + e(x.ma) + '" aria-label="Chọn ' + e(x.ten) + '">', e(x.ma), e(x.ten), e(x.ns), e(x.ghi)]; }), [], 'Không có tài khoản nào chờ đối chiếu.') + (d.soMoi > 200 ? '<p class="phu">Hiển thị 200 tài khoản mới nhất. Tệp tải về và danh sách sao chép gồm đầy đủ.</p>' : '') + '</section>';
  return h + (d.cho.length ? d.cho.map(function (x) {
    return '<section class="the"><div class="hang cach"><h2>' + e(x.ten) + '</h2>' + nhan('Gửi ' + gio(x.luc)) + '</div><p>' + e(x.mssv + ' · ' + x.dt) + ' · Ngày sinh: <b>' + e(x.ns) + '</b></p>' + (x.co === 'khac' ? '<div class="tin loi">Mã này đã có tài khoản (' + e(x.tenCu) + ') với ngày sinh khác. Đề nghị kiểm tra tại mục Tài khoản trước khi trả lời.</div>' : x.co ? '<div class="tin cho1">Mã này đã có tài khoản (' + e(x.tenCu) + ') nhưng thiếu ngày sinh. Khi duyệt, hệ thống bổ sung ngày sinh.</div>' : '') +
      '<div class="dnAnh" data-m="' + e(x.ma) + '">' + nut('dnAnh', 'Xem ảnh minh chứng', 'phu2', { m: x.ma }) + '</div><div class="hang">' + (x.co === 'khac' ? '' : nut('dnDuyet', 'Duyệt, tạo tài khoản', '', { m: x.ma }) + nut('dnSua', 'Điều chỉnh và duyệt', 'phu2', { m: x.ma, t: x.ten, n: x.ns })) + nut('dnTu', 'Từ chối', 'do', { m: x.ma }) + '</div></section>'; }).join('') : '<div class="tin">Không có đề nghị nào chờ duyệt.</div>');
} };
A.dnAnh = function (b, d) { goiMay('qt.dn.tep', { ma: d.m }).then(function (t) { var g = b.parentNode, a = document.createElement('img'); a.alt = 'Ảnh minh chứng'; a.style.cssText = 'display:block;max-width:100%;height:auto;border:1px solid #D5DDE9;border-radius:8px'; a.src = 'data:' + (t.loai === 'image/png' ? 'image/png' : 'image/jpeg') + ';base64,' + t.b64; g.innerHTML = ''; g.appendChild(a); }).catch(function (x) { bao(x.message, 'loi'); }); };
A.dnDuyet = function (b, d) { lam('qt.dn.duyet', { ma: d.m, dongY: true }, b).catch(im); };
A.dnSua = function (b, d) { hoi('Điều chỉnh thông tin theo ảnh', o('ten', 'Họ và tên', 'required minlength="4" maxlength="80" value="' + e(d.t) + '"') + o('ns', 'Ngày sinh', 'required inputmode="numeric" value="' + e(d.n) + '"', 'Ngày/tháng/năm.'), 'Duyệt, tạo tài khoản').then(function (x) { return lam('qt.dn.duyet', { ma: d.m, dongY: true, ten: x.ten, ns: x.ns }); }).catch(im); };
A.dnTu = function (b, d) { hoiLyDo('Từ chối đề nghị cấp tài khoản', 'Từ chối').then(function (x) { return lam('qt.dn.duyet', { ma: d.m, lyDo: x.lyDo }); }).catch(im); };
A.lmsGhi = function (b) { lam('qt.lms.danhDau', { ds: $$('.chLMS:checked').map(function (x) { return x.value; }) }, b).catch(im); };
A.lmsTat = function () { var n = S.nho[S.man].dl.soMoi; hoi('Ghi nhận ' + n + ' tài khoản đã có trên LMS?', '<p>Toàn bộ tài khoản trong danh sách được ghi nhận đã đối chiếu.</p>', 'Ghi nhận tất cả').then(function () { return lam('qt.lms.danhDau', { tatCa: true, so: n }); }).catch(im); };
A.lmsSao = function () { var t = S.nho[S.man].dl.moi.map(function (x) { return x.ma; }).join('\n'); Promise.resolve().then(function () { return navigator.clipboard.writeText(t); }).then(function () { bao('Đã sao chép danh sách mã sinh viên.'); }).catch(function () { hopTin('Danh sách mã sinh viên', '<textarea readonly rows="10">' + e(t) + '</textarea>'); }); };
A.lmsTai = function () { taiCSV('tai-khoan-moi-doi-chieu-lms.csv', [['Mã SV', 'Họ tên', 'Ngày sinh', 'Đối tượng', 'Ghi chú']].concat(S.nho[S.man].dl.moi.map(function (x) { return [x.ma, x.ten, x.ns, x.dt, x.ghi]; }))); };
MAN.quantri = { viec: 'qt.tai', ve: function (d) {
  var h = dauMan('Quản trị', 'Tài khoản, vai trò và kết nối phân hệ') + '<section class="the"><h2>Tài khoản</h2>' + bangHTML(['Loại', 'Trang tính', 'Số người', 'Đang dùng mật khẩu mặc định', 'Chưa thể đăng nhập'], [['Giảng viên, giáo vụ', 'GiangVien', d.dem.GV.tong, d.dem.GV.macDinh, ''], ['Sinh viên, học viên, NCS', 'SinhVien', d.dem.SV.tong, d.dem.SV.macDinh, d.dem.SV.thieu ? d.dem.SV.thieu + ' thiếu ngày sinh' : ''], ['Chuyên gia mời', 'ChuyenGia', d.dem.CG.tong, '', d.dem.CG.chua ? d.dem.CG.chua + ' chưa kích hoạt' : '']], [2, 3]) + '</section>';
  S.dsPH = d.phanHe; S.dsNhom = d.dsNhom; S.dsSV = d.dsSV || [];
  h += '<section class="the"><h2>Phân hệ</h2>' + bangHTML(['Mã', 'Tên', 'Đối tượng truy cập', 'Trạng thái', 'Kết nối', ''], d.phanHe.map(function (k) { return [e(k.ma), e(k.ten), e(k.nhom.join(', ')) + (k.nhom.length ? '; ' : '') + (k.nhom.length ? 'và người trong danh sách của phân hệ' : 'Người trong danh sách của phân hệ'), k.mo ? nhan('Đang mở', 'ok') : nhan('Tạm ẩn'), k.ok ? 'Đã kết nối ' + gio(k.luc) : nhan('Chưa kết nối', 'loi'), '<div class="hang">' + nut('phSua', 'Sửa', 'phu2 nho', { m: k.ma }) + (k.luc ? '' : nut('phXoa', 'Xóa', 'do nho', { m: k.ma, t: k.ten })) + '</div>']; }), [], 'Chưa khai báo phân hệ nào.') + '<div>' + nut('phSua', 'Khai báo phân hệ mới', 'phu2') + '</div><p class="phu">Lấy mã kết nối tại Sheet VTCKT_Cong, menu VTCKT › 3, sau đó nhập vào Sheet của phân hệ.</p></section>';
  h += '<section class="the"><h2>Vai trò</h2>' + bangHTML(['Mã NS', 'Họ tên', 'Vai trò', 'Từ ngày', ''], d.vaiTro.map(function (v) { return [e(v.ma), e(v.ten) + (v.macDinh ? ' ' + nhan('Chưa đổi mật khẩu mặc định', 'loi') : ''), v.vt === 'QUANTRI' ? 'Quản trị' : 'Giáo vụ: ' + e(v.tenPH), gio(v.tu), nut('qtBo', 'Thu hồi vai trò', 'do nho', { m: v.ma, v: v.vt, p: v.ph, t: v.ten })]; })) + '<form data-f="qtVT" class="hang">' + chonO('ma', 'Người', d.gv.map(function (g) { return [g.ma, g.ten + ' (' + g.ma + ')']; })) + chonO('vt', 'Vai trò', d.phanHe.map(function (k) { return [k.ma, 'Giáo vụ: ' + k.ten]; }).concat([['QUANTRI', 'Quản trị']])) + '<button class="nut">Cấp vai trò</button></form></section>';
  h += khoiDan('dSV', 'Nhập sinh viên, học viên, NCS đầu học kỳ', 'Sao chép bốn cột Mã sinh viên, Họ đệm, Tên, Ngày sinh (dd/mm/yyyy) vào ô bên dưới. Mật khẩu mặc định là ngày sinh viết liền. Mật khẩu đã được người dùng thay đổi vẫn giữ nguyên. Danh sách khoảng 16.000 dòng có thể nhập một lần; thời gian lưu từ 1 đến 2 phút.', 'qt.nhapSV', chonO('dt', 'Đối tượng', d.dsDT)) +
    '<form class="the" data-f="xoaCu"><h2>Xóa tài khoản cũ</h2><p>Cần nhập đủ danh sách học kỳ mới trước khi thực hiện. Chọn ngày bắt đầu nhập danh sách; các tài khoản không có tên trong danh sách từ ngày đó được liệt kê để xóa. Dữ liệu và điểm trong các phân hệ được giữ nguyên.</p><div class="hang">' + o('tu', 'Không có tên kể từ ngày', 'type="date" required max="' + e(d.hom) + '"') + '<button class="nut phu2">Xem trước</button></div></form>' +
    khoiDan('dCG', 'Nhập chuyên gia mời ngoài trường', 'Cột bắt buộc: Họ tên, Email. Cột khuyến nghị: Học hàm, Học vị, Đơn vị. Hệ thống tự động cấp mã theo dạng CG001. Sau khi lưu, mỗi chuyên gia mới nhận email có liên kết đặt mật khẩu, hiệu lực 7 ngày.', 'qt.nhapCG') + (d.dem.CG.chua ? '<div class="hang">' + nut('qtGuiKH', 'Gửi email kích hoạt', 'phu2') + '<span class="phu">Gửi cho chuyên gia chưa nhận email hoặc có liên kết đã hết hạn, mỗi lượt tối đa 20 người.</span></div>' : '');
  return h + khoiDan('dGV', 'Nhập giảng viên, giáo vụ', 'Chức năng này tạo tài khoản đăng nhập. Cột bắt buộc: Mã NS, Họ tên. Cột khuyến nghị: Học hàm, Học vị (hoặc ghi trước họ tên, ví dụ PGS.TS. Nguyễn A), Tổ bộ môn. Có thể nhập lại danh sách chỉ gồm Mã NS, Họ tên, Tổ bộ môn để cập nhật tổ; ô để trống giữ nguyên thông tin cũ. Mật khẩu mặc định là mã nhân sự. Giảng viên hướng dẫn khóa luận được nhập tại phân hệ Khóa luận, tài khoản được tạo đồng thời.', 'qt.nhapGV');
} };
F.xoaCu = function (d) { goiMay('qt.xoaCu', { tu: d.tu }).then(function (r) {
  if (!r.so) return hopTin('Không có tài khoản cũ', '<p>Tất cả sinh viên, học viên, NCS đều có tên trong danh sách từ ngày đã chọn.</p>');
  return hoi('Xóa ' + r.so + ' tài khoản?', '<p>' + e(r.nhom.map(function (x) { return x[0] + ': ' + x[1]; }).join(' · ')) + '. Còn lại ' + r.con + ' tài khoản. Thao tác này không thể hoàn tác.</p><div style="max-height:220px;overflow:auto">' + bangHTML(['Mã', 'Họ tên', 'Đối tượng', 'Có tên gần nhất'], r.ds.map(function (x) { return x.map(e); })) + '</div>' + (r.so > r.ds.length ? '<p class="phu">Hiển thị ' + r.ds.length + ' người đầu tiên.</p>' : '') + o('so', 'Nhập số ' + r.so + ' để xác nhận', 'required inputmode="numeric" autocomplete="off"'), 'Xóa', true).then(function (x) { return lam('qt.xoaCu', { tu: d.tu, luu: true, so: x.so }); });
}).catch(function (x) { bao(x.message, 'loi'); }); };
F.qtVT = function (d, f) { lam('qt.vaiTro', d.vt === 'QUANTRI' ? { ma: d.ma, vt: 'QUANTRI' } : { ma: d.ma, vt: 'GIAOVU', ph: d.vt }, f).catch(im); };
function phXong(r) { S.trang = r.trang; }   // để thẻ ở trang Chọn phân hệ đúng ngay
A.phSua = function (b, d) {
  var x = S.dsPH.filter(function (k) { return k.ma === d.m; })[0], y = x || { ma: '', ten: '', nhom: [] }, gt = function (v) { return ' value="' + e(v) + '"'; };
  hoi(x ? 'Sửa phân hệ ' + x.ma : 'Khai báo phân hệ mới', (x ? '' : o('ma', 'Mã phân hệ', 'required minlength="2" maxlength="15" pattern="[A-Za-z][A-Za-z0-9]+" autocapitalize="characters" placeholder="TTDN"', 'Gồm chữ không dấu hoặc số, trùng với mã khai báo trong phân hệ. Không thể thay đổi sau khi lưu.')) +
    o('ten', 'Tên hiển thị', 'required minlength="3" maxlength="60"' + gt(y.ten)) +
    '<fieldset class="nhom"><legend>Mở cho toàn bộ nhóm đối tượng</legend>' + S.dsNhom.map(function (n, i) { return (!x || x.theoDS) && S.dsSV.indexOf(n) !== -1 ? '' : '<label><input type="checkbox" name="n' + i + '"' + (y.nhom.indexOf(n) !== -1 ? ' checked' : '') + '> ' + e(n) + '</label>'; }).join('') + '<small>Trường hợp không chọn nhóm, phân hệ chỉ hiển thị với người có trong danh sách của phân hệ.' + (!x || x.theoDS ? ' Đối với sinh viên, phân hệ luôn chỉ mở cho người có tên trong danh sách.' : '') + '</small></fieldset>' +
    (x ? (x.ok ? chonO('mo', 'Trạng thái', [['1', 'Đang mở'], ['', 'Tạm ẩn, chỉ hiển thị với giáo vụ và quản trị']], x.mo ? '1' : '') : '<p class="phu">Phân hệ chưa được kết nối nên chưa thể thay đổi trạng thái hiển thị.</p>') : '<p class="phu">Phân hệ mới ở trạng thái Tạm ẩn để kiểm tra trước khi mở.</p>'), x ? 'Lưu' : 'Khai báo phân hệ')
    .then(function (r) { return lam('qt.luuPH', { moi: !x, ma: x ? x.ma : r.ma, ten: r.ten, mo: !!r.mo, nhom: S.dsNhom.filter(function (n, i) { return r['n' + i]; }) }); }).then(phXong).catch(im);
};
A.phXoa = function (b, d) { hoi('Xóa phân hệ ' + d.t + '?', '<p>Chỉ xóa thông tin khai báo tại Cổng.</p>', 'Xóa', true).then(function () { return lam('qt.xoaPH', { ma: d.m }); }).then(phXong).catch(im); };
A.qtGuiKH = function (b) { lam('qt.guiKichHoat', {}, b).catch(im); };
A.qtBo = function (b, d) { hoi('Thu hồi vai trò của ' + d.t + '?', '', 'Thu hồi vai trò', true).then(function () { return lam('qt.vaiTro', { ma: d.m, vt: d.v, ph: d.p, bo: true }); }).catch(im); };

/* ===== ĐO TỐC ĐỘ (quản trị) =====
   Số liệu của chính thiết bị và tab đang dùng: tên việc, thời gian chờ, thời gian máy chủ xử lý. Không có dữ liệu người dùng. */
var DO_TEN = { dangNhap: 'Đăng nhập', trangChu: 'Đọc trang chủ, danh mục', moPhanHe: 'Xin mở phân hệ', mo: 'Mở phiên phân hệ', ghiMo: 'Ghi nhật ký mở phân hệ', nhip: 'Yêu cầu rỗng, giữ phiên', dangXuat: 'Đăng xuất', 'mo:KLTN': 'Từ lúc chọn Mở đến khi có nội dung: Khóa luận', 'mo:GIAOTRINH': 'Từ lúc chọn Mở đến khi có nội dung: Giáo trình',
  'kltn.sv.tai': 'Khóa luận, màn hình sinh viên', 'kltn.gv.tai': 'Khóa luận, màn hình giảng viên', 'kltn.ql.tai': 'Khóa luận, màn hình quản lý', 'gt.sv.tai': 'Giáo trình, đặt mua', 'gt.ban.tai': 'Giáo trình, quầy bán sách', 'gt.ql.tai': 'Giáo trình, màn hình quản lý', 'gt.xem.tai': 'Giáo trình, tình hình', 'qt.tai': 'Quản trị Cổng' };
function doDS() { try { return JSON.parse(trongTab('vtckt_do') || '[]'); } catch (x) { return []; } }
function giua(a) { a = a.filter(function (x) { return typeof x === 'number'; }).sort(function (x, y) { return x - y; }); return a.length ? a[Math.floor((a.length - 1) / 2)] : null; }
function giay(n) { return n === null ? 'Chưa có' : (n / 1000).toFixed(1).replace('.', ',') + ' giây'; }
function doBang() {
  var n = {}; doDS().forEach(function (x) { var k = x.v + (x.ngam ? '|1' : ''); (n[k] = n[k] || []).push(x); });
  return Object.keys(n).map(function (k) { var a = n[k], ms = a.map(function (x) { return x.ms; }), may = giua(a.map(function (x) { return x.may; })), g = giua(ms), v = a[0].v; return { ten: DO_TEN[v] || v, ngam: !!a[0].ngam, mo: v.indexOf('mo:') === 0, so: a.length, giua: g, max: Math.max.apply(null, ms), may: may, cong: giua(a.map(function (x) { return x.cong; })), mang: may === null ? null : g - may }; })
    .sort(function (a, b) { return b.mo - a.mo || a.ngam - b.ngam || b.giua - a.giua; });
}
MAN.dotocdo = { ve: function () {
  var ds = doBang();
  return '<div><h1>Đo tốc độ</h1><p class="phu">Số liệu của thiết bị này, trong thẻ trình duyệt đang mở, 200 lượt gần nhất. Vui lòng sử dụng hệ thống như bình thường, sau đó trở lại mục này để xem.</p></div><section class="the"><div class="hang">' + nut('doThu', 'Đo thử 5 lượt') + nut('doSao', 'Sao chép số liệu', 'phu2') + nut('doXoa', 'Xóa số liệu, đo lại', 'phu2') + '</div>' +
    bangHTML(['Thao tác', 'Người dùng chờ', 'Số lượt', 'Thường gặp', 'Lâu nhất', 'Máy chủ xử lý', 'Google và đường truyền'], ds.map(function (x) { return [e(x.ten), x.ngam ? 'Không, chạy phía sau' : 'Có', x.so, giay(x.giua), giay(x.max), giay(x.may), giay(x.mang)]; }), [2, 3, 4, 5, 6], 'Chưa có số liệu.') +
    '<p class="phu">Thường gặp: một nửa số lượt nhanh hơn mức này. Máy chủ xử lý: thời gian đọc và ghi Google Sheet, chỉ có khi máy chủ đã cài bản 12.36. Google và đường truyền: phần còn lại, hệ thống không rút ngắn được.</p></section>';
} };
A.doThu = function (b) { b.disabled = true; var i = 0; moCho('Hệ thống đang đo tốc độ.'); (function lap() { return i++ < 5 ? goiMay('nhip', {}, '', false).catch(im).then(lap) : Promise.resolve(); })().then(function () { dongCho(); if (S.trang && S.man === 'dotocdo') ve(); }); };
A.doXoa = function () { trongTab('vtckt_do', ''); ve(); };
A.doSao = function () {
  var t = ['Thao tác\tNgười dùng chờ\tSố lượt\tThường gặp (giây)\tLâu nhất\tMáy chủ xử lý\tTrong đó hỏi Cổng'].concat(doBang().map(function (x) { var s = function (n) { return n === null ? '' : (n / 1000).toFixed(1); }; return [x.ten, x.ngam ? 'Không' : 'Có', x.so, s(x.giua), s(x.max), s(x.may), s(x.cong)].join('\t'); })).join('\n');
  Promise.resolve().then(function () { return navigator.clipboard.writeText(t); }).then(function () { bao('Đã sao chép số liệu.'); }).catch(function () { hopTin('Số liệu đo tốc độ', '<textarea readonly rows="10">' + e(t) + '</textarea>'); });
};

/* ===== ỨNG DỤNG QUẢN TRỊ TRÊN ĐIỆN THOẠI (quan-tri.html) =====
   Cùng mã, cùng cửa máy chủ và cùng kiểm quyền với trang Cổng; chỉ khác màn hình. Người không phải quản trị không dùng được. */
if (LA_APP) {
  NOI_LUU = { kho: 'localStorage', ten: 'vtckt_qt' }; S.vai = 'GV';
  var homeCong = MAN.home.ve, veCong0 = ve;
  veDangNhap = function (tin) {
    S.vai = 'GV'; bao(tin, 'nhac');
    $('#app').innerHTML = DAU_TRANG + '<form class="the" data-f="vao"><h1>Quản trị VTCKT</h1><p>Chỉ dành cho quản trị hệ thống.</p>' + o('ma', 'Mã nhân sự', 'required autocomplete="username" autocapitalize="characters"') + o('matKhau', 'Mật khẩu', 'type="password" required autocomplete="current-password"') + '<div><button class="nut">Đăng nhập</button></div></form></div>';
  };
  ve = function (moi) {
    if (S.trang && !S.trang.xem && !S.trang.quanTri) { goiMay('dangXuat').catch(im); luuPhien(''); S.trang = null; return veDangNhap('Tài khoản không có quyền quản trị. Vui lòng sử dụng trang Cổng.'); }
    veCong0(moi);
  };
  menu = function () { return S.trang.xem ? [{ id: 'home', ten: 'Chọn phân hệ' }] : []; };
  MAN.home.ve = function () {
    if (S.trang.xem) return homeCong();
    if (S.trang.nenDoiMK) return '<h1>Yêu cầu đổi mật khẩu</h1><div class="tin cho1">Tài khoản đang sử dụng mật khẩu mặc định, không bảo đảm an toàn. Các chức năng quản trị được mở sau khi đổi mật khẩu.</div><div>' + nut('doiMK', 'Đổi mật khẩu') + '</div>';
    if (S.timTK) setTimeout(function () { var f = $('form[data-f=tkTim]'); if (f) f.requestSubmit(); }, 0);
    return nhacDN() + '<form data-f="tkTim" class="the"><h1>Tìm người dùng</h1>' + o('q', 'Tên, mã hoặc email', 'type="search" required minlength="3" enterkeyhint="search" autocomplete="off" value="' + e(S.timTK || '') + '"') + '<div><button class="nut">Tìm</button></div></form><div id="tkKQ"></div><div>' + nut('man', 'Đề nghị cấp tài khoản, tài khoản mới', 'phu2', { id: 'denghi' }) + '</div>';
  };
}
function veTheTK(r) {
  $('#tkKQ').innerHTML = r.length ? r.map(function (x) { var k = { m: x.ma, l: x.loai, t: x.ten };
    return '<section class="the thetk"><h2>' + e(x.ten) + '</h2><p class="phu">' + [x.ma, x.dt, x.them].filter(Boolean).map(e).join(' · ') + '</p>' + (x.ghi ? '<p class="phu">' + e(x.ghi) + '</p>' : '') + '<p>Mật khẩu: ' + nhan(x.mk, MK_NHAN[x.mk]) + (x.khoa ? ' ' + nhan('Đã khóa', 'loi') : '') + '</p><div class="hang">' + nut('tkDat', x.loai === 'CG' ? 'Gửi email kích hoạt' : 'Đặt lại mật khẩu', '', k) + nut('tkXem', 'Xem theo tài khoản', 'phu2', k) + nut('tkKhoa', x.khoa ? 'Mở khóa tài khoản' : 'Khóa', 'do', { m: x.ma, l: x.loai, k: x.khoa ? '' : '1' }) + '</div></section>'; }).join('') + (r.length === 30 ? '<p class="phu">Hiển thị 30 kết quả đầu tiên. Vui lòng nhập thông tin cụ thể hơn để thu hẹp kết quả.</p>' : '') : '<div class="tin">Không tìm thấy kết quả phù hợp.</div>';
}

if (window.top !== window.self) document.body.textContent = 'Vui lòng truy cập trực tiếp trang Cổng.'; else if (!LA_EXEC.test(CAU_HINH.CONG_EXEC)) veDangNhap('Trang Cổng chưa được khai báo địa chỉ máy chủ (cau-hinh.js).'); else khoiDong();

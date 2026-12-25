'use strict';
/* Phần giao diện dùng chung cho trang Cổng và mọi phân hệ. Mọi dữ liệu đưa vào HTML đều phải qua e().
   Mỗi nơi tự khai: guiMay(), hetPhien(), menu(), nutDau(), veDangNhap(), MAN.home. */
var S = { phien: '', trang: null, man: 'home', nho: {}, tab: {}, vai: 'SV', loc: {} }, A = {}, F = {}, MAN = {}, SONG_NHO = 5 * 60 * 1000;
/* Nhận diện của Viện: khai ở thuong-hieu/, chèn vào khi đóng gói. Mọi màn hình dùng dauTrang(), không tự viết đầu trang. */
var TH = { logo: 'logo-nen-dam.png', moTa: 'Đại học Công nghiệp TP. Hồ Chí Minh – Viện Tài chính – Kế toán' };
function dauTrang(ten, phai) { return '<header class="dau"><img src="' + TH.logo + '" width="1504" height="240" alt="' + e(TH.moTa) + '">' + (ten ? '<div class="tent">' + e(ten) + '</div>' : '') + (phai ? '<div class="phai">' + phai + '</div>' : '') + '</header>'; }
function e(v) { return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function $(q, g) { return (g || document).querySelector(q); }
function $$(q, g) { return Array.prototype.slice.call((g || document).querySelectorAll(q)); }
function tien(n) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' đ'; }
function gio(t) { var m = String(t || '').match(/^(\d{4})-(\d\d)-(\d\d)(?: (\d\d:\d\d))?/); return m ? m[3] + '/' + m[2] + '/' + m[1] + (m[4] ? ' ' + m[4] : '') : ''; }
function bao(t, loai) { if (!t) return; var d = document.createElement('div'); d.className = loai || 'ok'; d.textContent = t; $('#bao').replaceChildren(d); setTimeout(function () { d.remove(); }, loai === 'loi' ? 9000 : 5500); }
function nhan(t, loai) { return '<span class="nhan ' + (loai || '') + '">' + e(t) + '</span>'; }
function nut(viec, chu, kieu, dl) { var t = ''; for (var k in (dl || {})) t += ' data-' + k + '="' + e(dl[k]) + '"'; return '<button type="button" class="nut ' + (kieu || '') + '" data-a="' + viec + '"' + t + '>' + e(chu) + '</button>'; }
function o(ten, nhanO, thuoc, ghi) { return '<label class="o">' + e(nhanO) + '<input name="' + ten + '" ' + (thuoc || '') + '>' + (ghi ? '<small>' + e(ghi) + '</small>' : '') + '</label>'; }
function chonO(ten, nhanO, ds, chon, thuoc) { return '<label class="o">' + e(nhanO) + '<select name="' + ten + '" ' + (thuoc || '') + '>' + ds.map(function (x) { var v = Array.isArray(x) ? x : [x, x]; return '<option value="' + e(v[0]) + '"' + (v[0] === chon ? ' selected' : '') + '>' + e(v[1]) + '</option>'; }).join('') + '</select></label>'; }
function bangHTML(dau, dong, so, trong) { so = so || []; if (!dong.length) return '<p class="phu">' + e(trong || 'Chưa có dữ liệu.') + '</p>'; return '<div class="bang"><table><thead><tr>' + dau.map(function (x, i) { return '<th' + (so.indexOf(i) !== -1 ? ' class="so"' : '') + '>' + e(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + dong.map(function (r) { return '<tr>' + r.map(function (x, i) { return '<td' + (so.indexOf(i) !== -1 ? ' class="so"' : '') + '>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }

/* Nơi giữ mã phiên: trong tab; riêng ứng dụng quản trị đổi sang localStorage để mở lại không phải đăng nhập (phiên vẫn hết sau 6 giờ). */
var NOI_LUU = { kho: 'sessionStorage', ten: 'vtckt' };
function giuKhoa(ten, t) { try { var k = window[NOI_LUU.kho]; if (t === undefined) return k.getItem(ten) || ''; t ? k.setItem(ten, t) : k.removeItem(ten); } catch (x) {} return ''; }
function luuPhien(t) { S.phien = t; giuKhoa(NOI_LUU.ten, t); }
var dangGoi = 0;
function goiMay(viec, dl, hk) {
  dangGoi++; document.body.classList.add('ban');
  return guiMay({ viec: viec, phien: S.phien, hk: hk || '', dl: dl || {} }).then(function (r) {
    try { r = JSON.parse(r); } catch (x) { r = { ok: false, loi: 'Không đọc được phản hồi từ máy chủ. Vui lòng thử lại.' }; }
    if (r.ok) return r.dl;
    if (r.hetPhien && viec !== 'dangXuat') { if (window.hetXem && hetXem()) throw new Error(r.loi); luuPhien(''); S.trang = null; S.nho = {}; veDangNhap(r.loi); }
    throw new Error(r.loi);
  }, function () { throw new Error('Không kết nối được máy chủ. Vui lòng kiểm tra mạng rồi thử lại.'); }).finally(function () { if (!--dangGoi) document.body.classList.remove('ban'); });
}
/** Dữ liệu màn hình giữ 5 phút; mỗi lần lưu thì thay bằng dữ liệu mới, bấm Tải lại thì đọc lại. */
function layMan(khoa, viec, hk, moi) { var n = S.nho[khoa]; if (n && !moi && Date.now() - n.t < SONG_NHO) return Promise.resolve(n.dl); return goiMay(viec, {}, hk).then(function (r) { return datMan(khoa, r.tt || r.qt || r); }); }
function datMan(khoa, dl) { S.nho[khoa] = { t: Date.now(), dl: dl }; return dl; }
/** Gọi việc có ghi dữ liệu: khóa nút, báo kết quả, vẽ lại màn hình hiện tại. */
function lam(viec, dl, nutBam) {
  var man = manHT(), n = nutBam && nutBam.tagName === 'BUTTON' ? [nutBam] : nutBam ? $$('button', nutBam) : []; n.forEach(function (b) { b.disabled = true; });
  return goiMay(viec, dl, man.hk).then(function (r) { if (r && (r.tt || r.qt)) datMan(S.man, r.tt || r.qt); bao(r && r.tb); if (r && (r.tt || r.qt)) ve(); return r; })
    .catch(function (x) { bao(x.message, 'loi'); throw x; }).finally(function () { n.forEach(function (b) { b.disabled = false; }); });
}
function im() {}
function docForm(f) { var d = {}; $$('input[name],select[name],textarea[name]', f).forEach(function (i) { d[i.name] = i.type === 'checkbox' ? i.checked : i.type === 'file' ? i.files[0] || null : i.value; }); return d; }

/** Ảnh lớn được thu nhỏ trên máy người dùng trước khi gửi. */
function docTep(f) {
  if (!f) return Promise.resolve(null);
  var doc = function (b) { return new Promise(function (ok, hong) { var r = new FileReader(); r.onload = function () { ok({ b64: String(r.result).split(',')[1] }); }; r.onerror = function () { hong(new Error('Không đọc được tệp.')); }; r.readAsDataURL(b); }); };
  if (!/^image\//.test(f.type) || f.size < 1200000) { if (f.size > 5 * 1024 * 1024) return Promise.reject(new Error('Tệp vượt quá 5 MB.')); return doc(f); }
  return new Promise(function (ok, hong) { var u = URL.createObjectURL(f), a = new Image(); a.onload = function () { var t = Math.min(1, 2000 / Math.max(a.width, a.height)), c = document.createElement('canvas'); c.width = a.width * t; c.height = a.height * t; c.getContext('2d').drawImage(a, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (b) { ok(doc(b)); }, 'image/jpeg', .85); }; a.onerror = function () { hong(new Error('Không mở được ảnh. Hãy chụp màn hình hoặc lưu dạng JPG.')); }; a.src = u; });
}
function xemTep(viec, dl) { var w = window.open('', '_blank'); goiMay(viec, dl, manHT().hk).then(function (t) { var s = atob(t.b64), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); var u = URL.createObjectURL(new Blob([a], { type: t.loai })); if (w) w.location = u; else hopTin('Minh chứng', '<p><a href="' + u + '" target="_blank">Mở minh chứng</a></p>'); }).catch(function (x) { if (w) w.close(); bao(x.message, 'loi'); }); }
function taiCSV(ten, dong) { var t = '\ufeff' + dong.map(function (r) { return r.map(function (x) { x = String(x === null || x === undefined ? '' : x); if (/^[=+\-@]/.test(x) && !/^-?\d+$/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv;charset=utf-8' })); a.download = ten; a.click(); }

/* ---- hộp thoại ---- */
function hopTin(tieu, html) { var h = $('#hop'); h.innerHTML = '<form method="dialog"><h2>' + e(tieu) + '</h2>' + html + '<div class="hang"><button class="nut">Đóng</button></div></form>'; h.showModal(); }
/** Hỏi xác nhận; than là HTML các ô nhập. Trả Promise dữ liệu form, bấm Thôi thì không làm gì. */
function hoi(tieu, than, chuNut, do1) { return new Promise(function (ok) { var h = $('#hop'); h.innerHTML = '<form><h2>' + e(tieu) + '</h2>' + than + '<div class="hang"><button class="nut ' + (do1 ? 'do' : '') + '">' + e(chuNut) + '</button><button type="button" class="nut phu2" data-dong>Thôi</button></div></form>'; $('form', h).onsubmit = function (v) { v.preventDefault(); var d = docForm(v.target); h.close(); ok(d); }; $('[data-dong]', h).onclick = function () { h.close(); }; h.showModal(); }); }
function hoiLyDo(tieu, chu) { return hoi(tieu, o('lyDo', 'Lý do', 'required minlength="3" maxlength="300"', 'Sinh viên đọc được nội dung này.'), chu, true); }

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

function khung(than) {
  var T = S.trang.toi;
  $('#app').innerHTML = dauTrang(TEN_TRANG, '<span>' + e(T.ten) + ' · ' + e(T.ma) + '</span>' + nutDau()) + (S.trang.xem ? '<div class="dangxem" role="status"><span>Đang xem như <b>' + e(T.ten) + '</b> (' + e(T.ma) + '). Chỉ xem, không sửa được.</span>' + (window.nutThoatXem ? nutThoatXem() : '') + '</div>' : '') + '<div class="khung"><nav class="trai" aria-label="Danh mục">' +
    menu().map(function (m) { return '<button type="button" data-a="man" data-id="' + m.id + '" class="' + (m.id === S.man ? 'chon' : '') + '"' + (m.id === S.man ? ' aria-current="page"' : '') + '>' + e(m.ten) + (m.phu ? '<small>' + e(m.phu) + '</small>' : '') + '</button>'; }).join('') + '</nav><main>' + than + '</main></div>';
}
function ve(moi) {
  if (!S.trang) return veDangNhap();
  var m = manHT(), M = MAN[m.loai], id = S.man; if (!M) { S.man = 'home'; return ve(); }
  if (!M.viec) return khung(M.ve());
  if (!S.nho[id] || moi) khung('<p class="cho">Đang tải dữ liệu…</p>');
  layMan(id, M.viec, m.hk, moi).then(function (d) { if (S.man === id) khung(M.ve(d, m.hk)); }).catch(function (x) { if (S.trang && S.man === id) khung('<div class="tin loi">' + e(x.message) + '</div><div>' + nut('taiLai', 'Thử lại') + '</div>'); });
}
/* ---- dán bảng: xem trước rồi mới lưu ---- */
function khoiDan(id, tieu, ghi, viec, them) { return '<form class="the" data-f="dan" data-viec="' + viec + '" id="' + id + '"><h2>' + e(tieu) + '</h2><p class="phu">' + e(ghi) + '</p>' + (them || '') + '<label class="o">Dán bảng từ Excel (kèm dòng tiêu đề)<textarea name="text" required spellcheck="false"></textarea></label><div class="xem"></div><div class="hang"><button class="nut phu2">Kiểm tra trước</button><button type="button" class="nut" data-a="danLuu" hidden>Lưu danh sách</button></div></form>'; }
F.dan = function (d, f) { goiMay(f.dataset.viec, d, manHT().hk || d.maHK).then(function (r) {
  var ct = ['Đọc được ' + r.so + ' dòng hợp lệ']; if (r.moi !== undefined) ct.push(r.moi + ' sinh viên mới'); if (r.nhac) ct = ct.concat(r.nhac); if (r.chuaNganh) ct.push(r.chuaNganh + ' người chưa rõ ngành, hãy chọn ngành ở trên');
  $('.xem', f).innerHTML = '<div class="tin ' + (r.loi.length ? 'cho1' : 'ok') + '">' + e(ct.join('. ')) + '.' + (r.loi.length ? '<br>Bỏ qua: ' + r.loi.map(e).join('; ') : '') + '</div>' + (r.mau.length ? '<p class="phu" style="margin:10px 0 6px">Vài dòng đầu:</p>' + bangHTML(r.mau[0].map(function () { return ''; }), r.mau.map(function (x) { return x.map(e); })) : ''); $('[data-a=danLuu]', f).hidden = !r.so;
}).catch(function (x) { bao(x.message, 'loi'); }); };
A.danLuu = function (b) { var f = b.closest('form'), d = docForm(f); d.luu = true; var ma = manHT().hk || d.maHK, man = S.man; b.disabled = true; goiMay(f.dataset.viec, d, ma).then(function (r) { if (r.tt || r.qt) datMan(man, r.tt || r.qt); bao(r.tb); ve(); }).catch(function (x) { bao(x.message, 'loi'); b.disabled = false; }); };

/* TRANG CỔNG (GitHub Pages): đăng nhập, chọn phân hệ, tài khoản, quản trị. Trang này công khai nên không chứa dữ liệu hay khóa bí mật nào. */
var LA_APP = document.body.dataset.app === 'quan-tri';   // trang quan-tri.html dùng chung mã này, xem JS_App
var TEN_TRANG = LA_APP ? 'Ứng dụng quản trị' : 'Cổng hệ thống quản lý nội bộ';
var LA_EXEC = /^https:\/\/script\.google\.com\/(a\/macros\/[A-Za-z0-9.-]+|macros)\/s\/[A-Za-z0-9_-]+\/exec$/;
/* Gửi dạng text/plain để trình duyệt không hỏi trước (Apps Script không trả lời OPTIONS); không gửi cookie Google. */
function guiMay(yc) { return fetch(CAU_HINH.CONG_EXEC, { method: 'POST', credentials: 'omit', redirect: 'follow', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(yc) }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }); }
function nutDau() { return S.trang.xem ? '' : '<button type="button" data-a="doiMK">Đổi mật khẩu</button><button type="button" data-a="ra">Đăng xuất</button>'; }
function menu() {
  var T = S.trang, ds = [{ id: 'home', ten: 'Chọn phân hệ' }];
  if (T.quanTri && !T.nenDoiMK) ds.push({ id: 'taikhoan', ten: 'Tài khoản' }, { id: 'quantri', ten: 'Quản trị' });
  return ds;
}
/* Mở phân hệ: xin vé dùng một lần rồi chuyển trang. Vé nằm sau dấu # nên không gửi lên máy chủ theo địa chỉ. */
function sang(diaChi, duoi) { if (!LA_EXEC.test(diaChi)) return bao('Địa chỉ phân hệ chưa đúng. Vui lòng báo quản trị.', 'loi'); if (LA_APP) try { sessionStorage.setItem('vtckt_app', '1'); } catch (x) {} location.assign(diaChi + '#' + duoi); }
A.moPH = function (b, d) { b.disabled = true; b.textContent = 'Đang mở…'; goiMay('moPhanHe', { phanHe: d.p }).then(function (r) { sang(r.diaChi, 've=' + r.ve); }).catch(function (x) { bao(x.message, 'loi'); }).finally(function () { setTimeout(function () { b.disabled = false; b.textContent = 'Mở'; }, 4000); }); };
A.boSung = function (b) { b.disabled = true; goiMay('linkBoSung').then(function (r) { sang(r.diaChi, 'bosung'); }).catch(function (x) { bao(x.message, 'loi'); }).finally(function () { b.disabled = false; }); };
MAN.home = { ve: function () {
  var T = S.trang, vt = T.quanTri ? ['Quản trị'] : T.giaoVu.map(function (g) { return 'Giáo vụ: ' + g; });
  return '<div><h1>Xin chào, ' + e(T.toi.ten) + '</h1>' + (vt.length ? '<div class="hang" style="margin-top:10px"><span class="phu">Vai trò:</span>' + vt.map(function (v) { return nhan(v); }).join('') + '</div>' : '') + '</div>' + (T.nenDoiMK ? '<div class="tin cho1 hang cach"><span>Bạn đang dùng mật khẩu ban đầu, người khác có thể đoán được. ' + (T.quanTri ? 'Tài khoản quản trị cần đổi mật khẩu trước khi dùng các chức năng quản trị.' : 'Nên đổi sang mật khẩu riêng.') + '</span>' + nut('doiMK', 'Đổi mật khẩu', 'phu2') + '</div>' : '') + '<h2>Chọn phân hệ</h2>' + (T.the.length ? '<div class="luoi">' + T.the.map(function (t) {
    return '<div class="the"><h3>' + e(t.ten) + '</h3>' + (t.an ? '<div>' + nhan('Tạm ẩn, chỉ giáo vụ và quản trị thấy') + '</div>' : '') + '<div>' + (t.sanSang ? nut('moPH', 'Mở', '', { p: t.phanHe }) : '<p class="phu">Chưa kết nối với Cổng.</p>') + '</div></div>'; }).join('') + '</div>' : '<div class="tin">Hiện chưa có phân hệ nào mở cho bạn. Phân hệ hiện ra khi giáo vụ đưa bạn vào danh sách; nếu cần, hãy liên hệ Viện.</div>');
} };

/* ---- đăng nhập, mật khẩu ---- */
var VAI = { SV: ['Sinh viên, học viên, NCS', 'Mã sinh viên, mã học viên', ''], GV: ['Giảng viên, giáo vụ', 'Mã nhân sự', ''], CG: ['Chuyên gia mời', 'Email hoặc mã chuyên gia', '', ' placeholder="Ví dụ: CG001"'] };
function veDangNhap(tin) {
  var V = VAI[S.vai];
  $('#app').innerHTML = dauTrang() + '<div class="vao"><div><h1>Cổng hệ thống quản lý đào tạo</h1><p class="phu" style="margin-top:8px">Đăng nhập một lần, sau đó chọn phân hệ bạn cần dùng.</p></div>' + (tin ? '<div class="tin cho1">' + e(tin) + '</div>' : '') + '<div class="doi"><form class="the" data-f="vao"><div class="chonvai">' + Object.keys(VAI).map(function (v) { return '<button type="button" data-a="vai" data-v="' + v + '" class="' + (v === S.vai ? 'chon' : '') + '" aria-pressed="' + (v === S.vai) + '">' + e(VAI[v][0]) + '</button>'; }).join('') + '</div>' +
    o('ma', V[1], 'required autocomplete="username"' + (V[3] || '')) + o('matKhau', 'Mật khẩu', 'type="password" required autocomplete="current-password"') + '<button class="nut">Đăng nhập</button><p class="phu">' + (S.vai === 'CG' ? 'Lần đầu, hãy mở liên kết kích hoạt trong email Viện gửi.' : 'Lần đầu, dùng mật khẩu Viện thông báo.') + '</p><div>' + nut('quenMK', 'Quên mật khẩu', 'phu2 nho') + '</div></form>' +
    '<div class="the"><h2>Chưa có tên trong danh sách khóa luận?</h2><p>Nếu em đã đăng ký học phần khóa luận nhưng chưa có tài khoản, hãy gửi yêu cầu bổ sung kèm ảnh chụp màn hình đăng ký học phần.</p><div>' + nut('boSung', 'Gửi yêu cầu bổ sung', 'phu2') + '</div></div></div></div>';
}
A.vai = function (b, d) { S.vai = d.v; veDangNhap(); };
F.vao = function (d, f) { $$('button', f).forEach(function (b) { b.disabled = true; }); goiMay('dangNhap', { loai: S.vai, ma: d.ma.trim(), matKhau: d.matKhau }).then(function (r) { luuPhien(r.phien); S.trang = r.trang; S.nho = {}; S.tab = {}; S.man = 'home'; ve(); }).catch(function (x) { bao(x.message, 'loi'); $$('button', f).forEach(function (b) { b.disabled = false; }); }); };
A.ra = function () { goiMay('dangXuat').catch(im); luuPhien(''); S.trang = null; S.nho = {}; veDangNhap(); };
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
function haiO() { return o('moi', 'Mật khẩu mới', 'type="password" required minlength="8" maxlength="64" autocomplete="new-password"', 'Từ 8 ký tự, không chứa mã tài khoản, không phải ngày sinh.') + o('lai', 'Nhập lại mật khẩu mới', 'type="password" required autocomplete="new-password"'); }
/* ---- quên mật khẩu ---- */
A.quenMK = function () { veQuen($('[name=ma]').value.trim()); };
function veQuen(ma) {
  var V = S.vai, than = V === 'GV' ? '<p>Giảng viên, giáo vụ vui lòng liên hệ quản trị hệ thống để được cấp lại mật khẩu.</p>' :
    '<p>' + (V === 'SV' ? 'Nhập mã và ngày sinh. Hệ thống đưa mật khẩu về ban đầu.' : 'Hệ thống gửi email kèm liên kết để Quý vị đặt mật khẩu mới.') + '</p>' + o('ma', VAI[V][1], 'required autocomplete="username" value="' + e(ma) + '"') + (V === 'SV' ? o('ns', 'Ngày sinh', 'required inputmode="numeric" placeholder="25/01/2004"', 'Ngày/tháng/năm.') : '');
  $('#app').innerHTML = DAU_TRANG + '<form class="the" data-f="quenMK"><h1>Quên mật khẩu</h1>' + than + '<div class="hang">' + (V === 'GV' ? '' : '<button class="nut">' + (V === 'SV' ? 'Đưa về mật khẩu ban đầu' : 'Gửi email') + '</button>') + nut('veDN', 'Quay lại', 'phu2') + '</div></form></div>';
}
A.veDN = function () { veDangNhap(); };
F.quenMK = function (d, f) { var b = $('button', f); b.disabled = true; goiMay('quenMK', { loai: S.vai, ma: d.ma.trim(), ns: d.ns }).then(function (r) { veDangNhap(); $('[name=ma]').value = d.ma.trim(); hopTin('Đã xong', '<p>' + e(r.tb) + '</p>'); }).catch(function (x) { bao(x.message, 'loi'); b.disabled = false; }); };
function veKichHoat(ma) { S.maKH = ma; $('#app').innerHTML = DAU_TRANG + '<form class="the" data-f="kichHoat"><h1>Kích hoạt tài khoản</h1><p>Quý vị đặt mật khẩu để hoàn tất. Lần sau đăng nhập bằng email và mật khẩu này.</p>' + haiO() + '<div><button class="nut">Đặt mật khẩu</button></div></form></div>'; }
F.kichHoat = function (d, f) { if (d.moi !== d.lai) return bao('Hai lần nhập mật khẩu mới chưa giống nhau.', 'loi'); var b = $('button', f); b.disabled = true; goiMay('kichHoat', { ma: S.maKH, moi: d.moi }).then(function (r) { S.maKH = ''; S.vai = 'CG'; veDangNhap(); $('[name=ma]').value = r.email; bao('Đã kích hoạt. Mời Quý vị đăng nhập.'); }).catch(function (x) { bao(x.message, 'loi'); b.disabled = false; }); };
function veDoiMK() { $('#app').innerHTML = DAU_TRANG + '<form class="the" data-f="doiMK"><h1>Đổi mật khẩu</h1>' + o('cu', 'Mật khẩu hiện tại', 'type="password" required autocomplete="current-password"') + haiO() + '<div class="hang"><button class="nut">Lưu mật khẩu</button>' + nut('man', 'Thôi', 'phu2', { id: 'home' }) + '</div></form></div>'; }
F.doiMK = function (d, f) { if (d.moi !== d.lai) return bao('Hai lần nhập mật khẩu mới chưa giống nhau.', 'loi'); goiMay('doiMatKhau', { cu: d.cu, moi: d.moi }).then(function (r) { S.trang = r; S.man = 'home'; bao('Đã đổi mật khẩu.'); ve(); }).catch(function (x) { bao(x.message, 'loi'); }); };
function khoiDong() { var m = location.hash.match(/^#kichhoat=([0-9a-f]{64})$/); if (m) { history.replaceState(null, '', location.pathname); return veKichHoat(m[1]); } S.phien = giuKhoa(NOI_LUU.ten);
  if (!LA_APP && !S.phien) try { if (sessionStorage.getItem('vtckt_app')) { sessionStorage.removeItem('vtckt_app'); return location.replace('quan-tri.html'); } } catch (x) {}   // vừa từ ứng dụng quản trị xem một phân hệ rồi bấm Về Cổng
  if (!S.phien) return veDangNhap(); goiMay('trangChu').then(function (r) { S.trang = r; ve(); }).catch(function (x) { if (S.phien) veDangNhap(x.message); }); }


/* ===== TÀI KHOẢN, QUẢN TRỊ ===== */
var MK_NHAN = { 'Đã đổi': 'ok', 'Đã kích hoạt': 'ok', 'Thiếu ngày sinh': 'loi' };
MAN.taikhoan = { ve: function () {
  return '<h1>Tài khoản</h1><section class="the"><h2>Tìm người dùng</h2><form data-f="tkTim" class="hang">' + o('q', 'Mã, họ tên hoặc email', 'required minlength="3"') + '<button class="nut">Tìm</button></form><div id="tkKQ"></div></section>' +
    '<p class="phu">Xem như: mở hệ thống dưới tên người đó để kiểm tra lỗi, chỉ xem, không cần mật khẩu, có ghi nhật ký.</p><p class="phu">Cấp lại mật khẩu: giảng viên trở về mã nhân sự, sinh viên trở về ngày sinh, chuyên gia nhận email kích hoạt mới. Sinh viên và chuyên gia tự làm được bằng nút Quên mật khẩu ở trang đăng nhập.</p>';
} };
F.tkTim = function (d) { S.timTK = d.q; goiMay('qt.timNguoi', d).then(function (r) { if (LA_APP) return veTheTK(r); $('#tkKQ').innerHTML = bangHTML(['Mã', 'Họ tên', 'Loại', 'Ngày sinh, đơn vị, email', 'Phân hệ', 'Mật khẩu', ''], r.map(function (x) { var k = { m: x.ma, l: x.loai, t: x.ten }; return [e(x.ma), e(x.ten), e(x.dt), e(x.them), e(x.ph), nhan(x.mk, MK_NHAN[x.mk]) + (x.khoa ? ' ' + nhan('Đã khóa', 'loi') : ''), '<div class="hang">' + nut('tkXem', 'Xem như', 'nho', k) + nut('tkDat', x.loai === 'CG' ? 'Gửi email kích hoạt' : 'Cấp lại mật khẩu', 'phu2 nho', k) + nut('tkKhoa', x.khoa ? 'Mở tài khoản' : 'Khóa', 'do nho', { m: x.ma, l: x.loai, k: x.khoa ? '' : '1' }) + nut('tkXoa', 'Xóa', 'do nho', k) + '</div>']; }), [], 'Không tìm thấy ai.'); }).catch(function (x) { bao(x.message, 'loi'); }); };
A.tkDat = function (b, d) { var cg = d.l === 'CG'; hoi(cg ? 'Gửi email kích hoạt cho ' + d.t + '?' : 'Cấp lại mật khẩu cho ' + d.t + '?', '<p>' + (cg ? 'Người này đặt mật khẩu mới từ liên kết trong email. ' : '') + 'Mật khẩu cũ ngừng dùng và người này bị đăng xuất ở mọi thiết bị.</p>', cg ? 'Gửi email' : 'Cấp lại').then(function () { return goiMay('qt.datLaiMK', { ma: d.m, loai: d.l }); }).then(function (r) { hopTin('Đã xong cho ' + d.t, r.matKhau ? '<p>Người này chưa có ngày sinh trên hệ thống nên dùng mật khẩu tạm:</p><div class="makh">' + e(r.matKhau) + '</div><p>Chỉ hiện một lần.</p>' : '<p>' + e(r.tb) + '</p>'); var f = $('form[data-f=tkTim]'); if (f) f.requestSubmit(); }).catch(function (x) { bao(x.message, 'loi'); }); };
A.tkKhoa = function (b, d) { (d.k ? hoi('Khóa tài khoản ' + d.m + '?', '<p>Người này bị đăng xuất và không đăng nhập được cho đến khi bạn mở lại.</p>', 'Khóa', true) : Promise.resolve()).then(function () { return goiMay('qt.khoaTK', { ma: d.m, loai: d.l, khoa: !!d.k }); }).then(function (r) { bao(r.tb); $('form[data-f=tkTim]').requestSubmit(); }).catch(function (x) { bao(x.message, 'loi'); }); };
A.tkXoa = function (b, d) { hoi('Xóa tài khoản của ' + d.t + '?', '<p>Người này không đăng nhập được nữa. Dữ liệu trong các phân hệ giữ nguyên.</p>', 'Xóa tài khoản', true).then(function () { return goiMay('qt.xoaTK', { ma: d.m, loai: d.l }); }).then(function (r) { bao(r.tb); $('form[data-f=tkTim]').requestSubmit(); }).catch(function (x) { bao(x.message, 'loi'); }); };
MAN.quantri = { viec: 'qt.tai', ve: function (d) {
  var h = dauMan('Quản trị', 'Tài khoản, vai trò và kết nối phân hệ') + '<section class="the"><h2>Tài khoản</h2>' + bangHTML(['Loại', 'Trang tính', 'Số người', 'Còn mật khẩu mặc định', 'Chưa đăng nhập được'], [['Giảng viên, giáo vụ', 'GiangVien', d.dem.GV.tong, d.dem.GV.macDinh, ''], ['Sinh viên, học viên, NCS', 'SinhVien', d.dem.SV.tong, d.dem.SV.macDinh, d.dem.SV.thieu ? d.dem.SV.thieu + ' thiếu ngày sinh' : ''], ['Chuyên gia mời', 'ChuyenGia', d.dem.CG.tong, '', d.dem.CG.chua ? d.dem.CG.chua + ' chưa kích hoạt' : '']], [2, 3]) + '</section>';
  S.dsPH = d.phanHe; S.dsNhom = d.dsNhom;
  h += '<section class="the"><h2>Phân hệ</h2>' + bangHTML(['Mã', 'Tên', 'Ai thấy khi mở', 'Trạng thái', 'Kết nối', ''], d.phanHe.map(function (k) { return [e(k.ma), e(k.ten), e(k.nhom.join(', ')) + (k.nhom.length ? '; ' : '') + (k.nhom.length ? 'và người trong danh sách của phân hệ' : 'Người trong danh sách của phân hệ'), k.mo ? nhan('Đang mở', 'ok') : nhan('Tạm ẩn'), k.ok ? 'Đã kết nối ' + gio(k.luc) : nhan('Chưa kết nối', 'loi'), '<div class="hang">' + nut('phSua', 'Sửa', 'phu2 nho', { m: k.ma }) + (k.luc ? '' : nut('phXoa', 'Xóa', 'do nho', { m: k.ma, t: k.ten })) + '</div>']; }), [], 'Chưa khai phân hệ nào.') + '<div>' + nut('phSua', 'Khai phân hệ mới', 'phu2') + '</div><p class="phu">Lấy mã kết nối ở Sheet VTCKT_Cong, menu VTCKT › 3, rồi dán vào Sheet của phân hệ.</p></section>';
  h += '<section class="the"><h2>Vai trò</h2>' + bangHTML(['Mã NS', 'Họ tên', 'Vai trò', 'Từ ngày', ''], d.vaiTro.map(function (v) { return [e(v.ma), e(v.ten) + (v.macDinh ? ' ' + nhan('Chưa đổi mật khẩu mặc định', 'loi') : ''), v.vt === 'QUANTRI' ? 'Quản trị' : 'Giáo vụ: ' + e(v.tenPH), gio(v.tu), nut('qtBo', 'Thu vai trò', 'do nho', { m: v.ma, v: v.vt, p: v.ph, t: v.ten })]; })) + '<form data-f="qtVT" class="hang">' + chonO('ma', 'Người', d.gv.map(function (g) { return [g.ma, g.ten + ' (' + g.ma + ')']; })) + chonO('vt', 'Vai trò', d.phanHe.map(function (k) { return [k.ma, 'Giáo vụ: ' + k.ten]; }).concat([['QUANTRI', 'Quản trị']])) + '<button class="nut">Cấp vai trò</button></form></section>';
  h += khoiDan('dSV', 'Nhập sinh viên, học viên, NCS đầu học kỳ', 'Dán bốn cột Mã sinh viên, Họ đệm, Tên, Ngày sinh (dd/mm/yyyy). Mật khẩu ban đầu là ngày sinh viết liền. Ai đã đổi mật khẩu thì giữ nguyên. Dán được cả file khoảng 16.000 dòng; việc lưu có thể mất một hai phút.', 'qt.nhapSV', chonO('dt', 'Đối tượng', d.dsDT)) +
    '<form class="the" data-f="xoaCu"><h2>Xóa tài khoản cũ</h2><p>Nhập đủ danh sách học kỳ mới trước. Sau đó chọn ngày bắt đầu nhập; ai không có tên trong danh sách nào từ ngày đó sẽ được liệt kê để xóa. Dữ liệu và điểm trong các phân hệ giữ nguyên.</p><div class="hang">' + o('tu', 'Không có tên kể từ ngày', 'type="date" required max="' + e(d.hom) + '"') + '<button class="nut phu2">Xem trước</button></div></form>' +
    khoiDan('dCG', 'Nhập chuyên gia mời ngoài trường', 'Cần cột Họ tên và Email, nên có Học hàm, Học vị, Đơn vị. Hệ thống tự cấp mã dạng CG001. Khi bấm Lưu, mỗi người mới nhận một email có liên kết đặt mật khẩu, hạn 7 ngày.', 'qt.nhapCG') + (d.dem.CG.chua ? '<div class="hang">' + nut('qtGuiKH', 'Gửi email kích hoạt', 'phu2') + '<span class="phu">Gửi cho người chưa nhận email hoặc liên kết đã hết hạn, mỗi lượt tối đa 20 người.</span></div>' : '');
  return h + khoiDan('dGV', 'Nhập giảng viên, giáo vụ', 'Tạo tài khoản đăng nhập. Cần cột Mã NS và Họ tên, nên có Học hàm, Học vị (hoặc ghi trước tên, ví dụ PGS.TS. Nguyễn A). Mật khẩu ban đầu là mã nhân sự. Giảng viên hướng dẫn khóa luận nhập ở phân hệ khóa luận, tài khoản được tạo cùng lúc.', 'qt.nhapGV');
} };
F.xoaCu = function (d) { goiMay('qt.xoaCu', { tu: d.tu }).then(function (r) {
  if (!r.so) return hopTin('Không có tài khoản cũ', '<p>Mọi sinh viên, học viên, NCS đều có tên từ ngày đã chọn.</p>');
  return hoi('Xóa ' + r.so + ' tài khoản?', '<p>' + e(r.nhom.map(function (x) { return x[0] + ': ' + x[1]; }).join(' · ')) + '. Còn lại ' + r.con + ' tài khoản. Việc này không hoàn tác được.</p><div style="max-height:220px;overflow:auto">' + bangHTML(['Mã', 'Họ tên', 'Đối tượng', 'Có tên gần nhất'], r.ds.map(function (x) { return x.map(e); })) + '</div>' + (r.so > r.ds.length ? '<p class="phu">Chỉ hiện ' + r.ds.length + ' người đầu.</p>' : '') + o('so', 'Gõ số ' + r.so + ' để xác nhận', 'required inputmode="numeric" autocomplete="off"'), 'Xóa', true).then(function (x) { return lam('qt.xoaCu', { tu: d.tu, luu: true, so: x.so }); });
}).catch(function (x) { bao(x.message, 'loi'); }); };
F.qtVT = function (d, f) { lam('qt.vaiTro', d.vt === 'QUANTRI' ? { ma: d.ma, vt: 'QUANTRI' } : { ma: d.ma, vt: 'GIAOVU', ph: d.vt }, f).catch(im); };
function phXong(r) { S.trang = r.trang; }   // để thẻ ở trang Chọn phân hệ đúng ngay
A.phSua = function (b, d) {
  var x = S.dsPH.filter(function (k) { return k.ma === d.m; })[0], y = x || { ma: '', ten: '', nhom: [] }, gt = function (v) { return ' value="' + e(v) + '"'; };
  hoi(x ? 'Sửa phân hệ ' + x.ma : 'Khai phân hệ mới', (x ? '' : o('ma', 'Mã phân hệ', 'required minlength="2" maxlength="15" pattern="[A-Za-z][A-Za-z0-9]+" autocapitalize="characters" placeholder="TTDN"', 'Chữ không dấu hoặc số, đúng mã ghi trong phân hệ. Không đổi được về sau.')) +
    o('ten', 'Tên hiện trên thẻ', 'required minlength="3" maxlength="60"' + gt(y.ten)) +
    '<fieldset class="nhom"><legend>Luôn mở cho cả nhóm</legend>' + S.dsNhom.map(function (n, i) { return '<label><input type="checkbox" name="n' + i + '"' + (y.nhom.indexOf(n) !== -1 ? ' checked' : '') + '> ' + e(n) + '</label>'; }).join('') + '<small>Không chọn nhóm nào thì chỉ người có trong danh sách của phân hệ mới thấy.</small></fieldset>' +
    (x ? (x.ok ? chonO('mo', 'Trạng thái', [['1', 'Đang mở'], ['', 'Tạm ẩn, chỉ giáo vụ và quản trị thấy']], x.mo ? '1' : '') : '<p class="phu">Chưa kết nối nên chưa đổi được trạng thái mở hay ẩn.</p>') : '<p class="phu">Phân hệ mới ở trạng thái tạm ẩn để bạn kiểm tra trước khi mở.</p>'), x ? 'Lưu' : 'Khai phân hệ')
    .then(function (r) { return lam('qt.luuPH', { moi: !x, ma: x ? x.ma : r.ma, ten: r.ten, mo: !!r.mo, nhom: S.dsNhom.filter(function (n, i) { return r['n' + i]; }) }); }).then(phXong).catch(im);
};
A.phXoa = function (b, d) { hoi('Xóa phân hệ ' + d.t + '?', '<p>Chỉ xóa phần khai báo ở Cổng.</p>', 'Xóa', true).then(function () { return lam('qt.xoaPH', { ma: d.m }); }).then(phXong).catch(im); };
A.qtGuiKH = function (b) { lam('qt.guiKichHoat', {}, b).catch(im); };
A.qtBo = function (b, d) { hoi('Thu vai trò của ' + d.t + '?', '', 'Thu vai trò', true).then(function () { return lam('qt.vaiTro', { ma: d.m, vt: d.v, ph: d.p, bo: true }); }).catch(im); };

/* ===== ỨNG DỤNG QUẢN TRỊ TRÊN ĐIỆN THOẠI (quan-tri.html) =====
   Cùng mã, cùng cửa máy chủ và cùng kiểm quyền với trang Cổng; chỉ khác màn hình. Người không phải quản trị không dùng được. */
if (LA_APP) {
  NOI_LUU = { kho: 'localStorage', ten: 'vtckt_qt' }; S.vai = 'GV';
  var homeCong = MAN.home.ve, veCong0 = ve;
  veDangNhap = function (tin) {
    S.vai = 'GV';
    $('#app').innerHTML = DAU_TRANG + (tin ? '<div class="tin cho1">' + e(tin) + '</div>' : '') + '<form class="the" data-f="vao"><h1>Quản trị VTCKT</h1><p>Chỉ dành cho quản trị hệ thống.</p>' + o('ma', 'Mã nhân sự', 'required autocomplete="username" autocapitalize="characters"') + o('matKhau', 'Mật khẩu', 'type="password" required autocomplete="current-password"') + '<div><button class="nut">Đăng nhập</button></div></form></div>';
  };
  ve = function (moi) {
    if (S.trang && !S.trang.xem && !S.trang.quanTri) { goiMay('dangXuat').catch(im); luuPhien(''); S.trang = null; return veDangNhap('Tài khoản này không phải quản trị. Vui lòng dùng trang Cổng.'); }
    veCong0(moi);
  };
  menu = function () { return S.trang.xem ? [{ id: 'home', ten: 'Chọn phân hệ' }] : []; };
  MAN.home.ve = function () {
    if (S.trang.xem) return homeCong();
    if (S.trang.nenDoiMK) return '<h1>Đổi mật khẩu trước</h1><div class="tin cho1">Bạn đang dùng mật khẩu ban đầu, ai biết mã nhân sự cũng đoán được. Các chức năng quản trị mở sau khi bạn đổi.</div><div>' + nut('doiMK', 'Đổi mật khẩu') + '</div>';
    if (S.timTK) setTimeout(function () { var f = $('form[data-f=tkTim]'); if (f) f.requestSubmit(); }, 0);
    return '<form data-f="tkTim" class="the"><h1>Tìm người dùng</h1>' + o('q', 'Tên, mã hoặc email', 'type="search" required minlength="3" enterkeyhint="search" autocomplete="off" value="' + e(S.timTK || '') + '"') + '<div><button class="nut">Tìm</button></div></form><div id="tkKQ"></div>';
  };
}
function veTheTK(r) {
  $('#tkKQ').innerHTML = r.length ? r.map(function (x) { var k = { m: x.ma, l: x.loai, t: x.ten };
    return '<section class="the thetk"><h2>' + e(x.ten) + '</h2><p class="phu">' + [x.ma, x.dt, x.them].filter(Boolean).map(e).join(' · ') + '</p><p>Mật khẩu: ' + nhan(x.mk, MK_NHAN[x.mk]) + (x.khoa ? ' ' + nhan('Đã khóa', 'loi') : '') + '</p><div class="hang">' + nut('tkDat', x.loai === 'CG' ? 'Gửi email kích hoạt' : 'Đặt lại mật khẩu', '', k) + nut('tkXem', 'Xem như', 'phu2', k) + nut('tkKhoa', x.khoa ? 'Mở tài khoản' : 'Khóa', 'do', { m: x.ma, l: x.loai, k: x.khoa ? '' : '1' }) + '</div></section>'; }).join('') + (r.length === 30 ? '<p class="phu">Chỉ hiện 30 người đầu. Gõ rõ hơn để thu hẹp.</p>' : '') : '<div class="tin">Không tìm thấy ai.</div>';
}

if (window.top !== window.self) document.body.textContent = 'Vui lòng mở trang Cổng trực tiếp.'; else if (!LA_EXEC.test(CAU_HINH.CONG_EXEC)) veDangNhap('Trang Cổng chưa được khai địa chỉ máy chủ (cau-hinh.js).'); else khoiDong();

/* assets/js/shell.js - dibuat dari tools/gabungan/shell_loader.js */
/* ==========================================================================
   Dashboard MMJ 2026 - loader halaman gabungan (index.html)
   --------------------------------------------------------------------------
   Markup tiap dashboard disimpan sebagai <template id="mmjT_*"> di index.html.
   CSS, data dan logika tiap dashboard ada di folder assets/ dan hanya dimuat
   saat tab itu dibuka:

     <link data-mmj-head rel="stylesheet" href="assets/css/<tab>.css">
     <script type="text/x-mmj-data" src="assets/data/<tab>.js"></script>
     <script type="text/x-mmj-app"  src="assets/js/tab/<tab>.js"></script>

   - script data  : mengisi window.MMJ_DATA[<tab>] (dibaca juga oleh Dashboard
                    Eksekutif lewat window.mmjData)
   - script app   : logika dashboard; dibungkus IIFE oleh generator sehingga
                    aman dijalankan ulang setiap kali tab dibuka
   ========================================================================== */
(function () {
  "use strict";

  /* CATATAN AKSES: seluruh dashboard (Monitoring, HE, Coal Hauling, Batu Split,
     Loss Time, Rainfall) terbuka untuk semua orang - tanpa login.
     Login dipakai untuk menu TAMBAHAN (mis. Cost Control) yang berlabel
     data-mmj-auth="<izin>" dan hanya ditunjukkan bila user punya izin. */

  /* alamat dasar halaman ini: "" untuk halaman utama, "../" untuk halaman
     di subfolder (Heavy-Equipment/, Coal-Hauling/, ...). Dipakai supaya
     tautan login.html / index.html tetap benar dari halaman mana pun. */
  var BASE = (function () {
    var s = document.currentScript;
    if (!s || !s.src) return "";
    return s.src.replace(/assets\/js\/shell\.js.*$/, "");
  })();

  /* kotak "Dashboard belum tampil?" itu untuk pengguna TANPA JavaScript.
     Begitu JS jalan, sembunyikan supaya tidak sempat berkedip. */
  var nojsBox = document.getElementById("mmjNojs");
  if (nojsBox) nojsBox.hidden = true;

  /* HP: tombol garis tiga di bar atas membuka/menutup sidebar (menu halaman).
     Status disimpan di <html> supaya tetap berlaku walau markup tab diganti. */
  (function () {
    if (!document.querySelector(".app")) return;
    var root = document.documentElement;

    /* bar tipis di atas halaman: satu-satunya jalan ke menu saat sidebar
       tertutup. #mmjNav sendiri tinggal DI DALAM sidebar (dipindah shell.js),
       jadi tombolnya tidak boleh ikut menumpang di sana. */
    var bar = document.createElement("div");
    bar.className = "mmj-mobilebar";
    var burger = document.createElement("button");
    burger.type = "button";
    burger.className = "mmj-burger";
    burger.setAttribute("aria-label", "Buka menu halaman");
    burger.setAttribute("aria-expanded", "false");
    burger.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    bar.appendChild(burger);
    document.body.insertBefore(bar, document.body.firstChild);

    var scrim = document.createElement("div");
    scrim.className = "mmj-scrim";
    document.body.appendChild(scrim);

    function set(open) {
      root.classList.toggle("mmj-side-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      if (!open) return;
      var side = document.querySelector(".app > .side");
      if (side && !side.querySelector(".mmj-drawer-x")) {
        var x = document.createElement("button");
        x.type = "button";
        x.className = "mmj-drawer-x";
        x.setAttribute("aria-label", "Tutup menu");
        x.innerHTML = "&times;";
        x.addEventListener("click", function () { set(false); });
        side.insertBefore(x, side.firstChild);
      }
    }

    burger.addEventListener("click", function () {
      set(!root.classList.contains("mmj-side-open"));
    });
    scrim.addEventListener("click", function () { set(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") set(false);
    });
    /* menu halaman berupa tautan bagian (#...) - tutup setelah dipilih */
    document.addEventListener("click", function (e) {
      if (!root.classList.contains("mmj-side-open")) return;
      if (e.target && e.target.closest && e.target.closest(".app > .side a")) set(false);
    });
  })();

  var KEYS = ["exec", "haul", "batu", "lt", "he"];

  /* alamat halaman tiap dashboard (dipakai tombol "Buka ..." di halaman
     terpisah). Halaman utama = Dashboard Eksekutif di root. */
  var PAGE_URL = { exec: "", he: "Heavy-Equipment/", haul: "Coal-Hauling/",
                   batu: "Batu-Split/", lt: "Loss-Time/", rf: "Rainfall/",
                   cmp: "Coal-Achievement-vs-Loss-Time/",
                   dhp: "Daily-Hauling-Performance/",
                   peta: "Peta-Sebaran-Batu-Split/",
                   petalt: "Peta-Loss-Time/", petarf: "Peta-Loss-Time/",
                   cost: "Cost-Control/", simper: "Data-Simper/", dt: "Data-DT/",
                   csr: "CSR/" };

  var asFrag = function (t) {
    if (!t) return null;
    if (t.content) return t.content;
    var d = document.createElement("div");
    d.innerHTML = t.innerHTML;
    var f = document.createDocumentFragment();
    while (d.firstChild) f.appendChild(d.firstChild);
    return f;
  };

  var T = {};
  for (var i = 0; i < KEYS.length; i++) T[KEYS[i]] = asFrag(document.getElementById("mmjT_" + KEYS[i]));

  /* ---------------------------------------------------------------- data --- */
  window.MMJ_DATA = window.MMJ_DATA || {};

  window.mmjData = function (k) {
    if (window.MMJ_DATA && Object.prototype.hasOwnProperty.call(window.MMJ_DATA, k)) {
      return window.MMJ_DATA[k];
    }
    /* cadangan: format lama (data masih menempel di dalam <template>) */
    var f = T[k];
    if (!f) return null;
    var ss = f.querySelectorAll("script");
    for (var i = 0; i < ss.length; i++) {
      var m = /const DATA\s*=\s*(\{[\s\S]*?\});\s*\n/.exec(ss[i].text || ss[i].textContent || "");
      if (m) {
        try { return (window.MMJ_DATA[k] = JSON.parse(m[1])); } catch (e) { }
        break;
      }
    }
    return null;
  };

  /* Halaman terpisah (Heavy-Equipment/, Coal-Hauling/, ...) tidak memakai
     <template>: markupnya sudah ada di body dan ditandai data-mmj-page. */
  var pageTab = document.documentElement.getAttribute("data-mmj-page");

  if (!KEYS.some(function (k) { return T[k]; }) && !pageTab) {
    var nb = document.getElementById("mmjNojs");
    if (nb) {
      nb.hidden = false;
      nb.innerHTML = "<b>Dashboard belum berhasil dibuat.</b>Jalankan ulang Update Dashboard Gabungan.bat.";
    }
    return;
  }

  /* ------------------------------------------------- listener per tab ----- */
  /* catat listener window/document milik dashboard aktif, supaya bisa
     dilepas saat pindah dashboard */
  var L = [], orig = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, fn, opt) {
    if (this === window || this === document) L.push([this, type, fn, opt]);
    return orig.call(this, type, fn, opt);
  };

  /* ------------------------------------------- menu dashboard di sidebar --- */
  /* Menu "Overview / Monitoring" (id=mmjNav) ada di dalam <template> tiap
     dashboard. Menu itu harus dipindah ke sidebar. Kalau ditunda (menunggu
     tab-nav.js termuat), selama jeda itu menu terlihat melayang di paling atas
     halaman -> terlihat "dobel" lalu hilang. Karena itu dipindah LANGSUNG di
     sini, sinkron begitu tab dipasang. */
  var LT_TABS = { lt: 1, rf: 1 };

  function placeNav() {
    var nav = document.getElementById("mmjNav");
    if (!nav) return null;
    var side = document.querySelector(".side");
    if (side) {
      /* buang menu dashboard lain yang masih nyangkut (cegah menu dobel) */
      var dup = document.querySelectorAll(".mmjnav");
      for (var d = dup.length - 1; d >= 0; d--) {
        if (dup[d] !== nav && dup[d].parentNode) dup[d].parentNode.removeChild(dup[d]);
      }
      var logo = side.querySelector(".logo");
      if (logo && logo.nextSibling) side.insertBefore(nav, logo.nextSibling);
      else side.insertBefore(nav, side.firstChild);
    }
    return nav;
  }

  function markNav() {
    document.querySelectorAll("[data-mmjtab]").forEach(function (a) {
      if (a.dataset.mmjtab === window.__MMJ_TAB) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }
  window.mmjMarkNav = markNav;

  /* ------------------------------------------------- kaki sidebar --------- */
  /* Menu user (Masuk/Keluar) + tombol Tema dikumpulkan di satu wadah sticky
     di dasar sidebar, jadi keduanya selalu terlihat & tidak tertutup. */
  function sideFoot(side) {
    var foot = side.querySelector(".side-foot");
    if (!foot) {
      foot = document.createElement("div");
      foot.className = "side-foot";
      side.appendChild(foot);
    }
    return foot;
  }

  /* ------------------------------------------------- menu user di sidebar --- */
  /* Disuntik tiap tab. Belum login -> tombol "Masuk"; sudah login -> avatar,
     nama, role, dan tombol "Keluar". */
  function mountUserMenu() {
    var side = document.querySelector(".side");
    if (!side) return;
    var u = window.MMJ_AUTH && window.MMJ_AUTH.current();
    var old = side.querySelector(".mmj-user");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var box = document.createElement("div");
    box.className = "mmj-user";

    if (!u) {
      /* belum login -> hanya tombol Masuk */
      box.innerHTML = '<button type="button" class="mmj-user-in">Masuk</button>';
      box.querySelector(".mmj-user-in").addEventListener("click", function () {
        location.replace(BASE + "login.html");
      });
    } else {
      box.innerHTML =
        '<span class="mmj-user-av"></span>' +
        '<span class="mmj-user-tx"><b></b><span></span></span>' +
        '<button type="button" class="mmj-user-out">Keluar</button>';
      box.querySelector(".mmj-user-av").textContent = String(u.name || "?").trim().charAt(0).toUpperCase();
      box.querySelector(".mmj-user-tx b").textContent = u.name || "";
      box.querySelector(".mmj-user-tx span").textContent =
        (window.MMJ_AUTH && window.MMJ_AUTH.roleLabel) ? window.MMJ_AUTH.roleLabel(u.role) : (u.role || "");
      box.querySelector(".mmj-user-out").addEventListener("click", function () {
        try { window.MMJ_AUTH.logout(); } catch (e) { }
        /* keluar -> langsung ke halaman utama (dashboardnya publik) */
        location.replace(BASE + "index.html");
      });
    }
    sideFoot(side).appendChild(box);
  }

  /* --------------------------------- menu tambahan berlabel (per izin/role) --- */
  /* Dua cara menandai menu:
       data-mmj-auth="<izin>"  -> tampil hanya untuk role yang punya izin
       data-mmj-cap="<cap>"    -> seperti di atas, kecuali "public": menu itu
                                  juga tampil untuk tamu (belum login), dan
                                  disembunyikan untuk role lain (mis. HSE/ECC). */
  function applyAuthMenus() {
    var u = (window.MMJ_AUTH && window.MMJ_AUTH.current) ? window.MMJ_AUTH.current() : null;
    var can = (window.MMJ_AUTH && window.MMJ_AUTH.can) ? window.MMJ_AUTH.can : function () { return false; };

    document.querySelectorAll("[data-mmj-auth]").forEach(function (el) {
      var ok = can(el.getAttribute("data-mmj-auth"));
      if (ok) el.removeAttribute("hidden");
      else el.setAttribute("hidden", "");
    });

    document.querySelectorAll("[data-mmj-cap]").forEach(function (el) {
      var cap = el.getAttribute("data-mmj-cap");
      var ok = can(cap) || (cap === "public" && !u);
      if (ok) el.removeAttribute("hidden");
      else el.setAttribute("hidden", "");
    });
  }

  /* ------------------------------------------- halaman khusus login -------- */
  /* Halaman bertanda data-mmj-auth-page="<izin>" (mis. Cost Control) hanya
     terbuka untuk user yang sudah login dan punya izin itu. Tanpa izin, isi
     halaman tidak ditampilkan dan diganti panel "Perlu masuk". */
  function authOk(perm) {
    if (!perm) return true;
    var can = (window.MMJ_AUTH && window.MMJ_AUTH.can) ? window.MMJ_AUTH.can : null;
    return !!(can && can(perm));
  }

  /* alamat halaman ini (tanpa index.html) untuk parameter ?next= di login */
  function pagePath() {
    return location.pathname.replace(/index\.html$/, "") || "/";
  }

  function loginWall(perm) {
    var main = document.querySelector("main");
    if (!main) return;
    var u = (window.MMJ_AUTH && window.MMJ_AUTH.current) ? window.MMJ_AUTH.current() : null;
    var box = document.createElement("div");
    box.className = "mmj-wall";
    if (u) {
      /* sudah login tapi role-nya tidak berhak -> arahkan ke halaman role itu */
      var label = window.MMJ_AUTH.roleLabel ? window.MMJ_AUTH.roleLabel(u.role) : u.role;
      var home = window.MMJ_AUTH.homeOf ? window.MMJ_AUTH.homeOf(u.role) : "index.html";
      box.innerHTML =
        '<div class="mmj-wall-card">' +
        '<h2>Tidak punya akses</h2>' +
        '<p>Akun Anda (' + label + ') tidak punya akses ke halaman ini.</p>' +
        '<a class="mmj-wall-in" href="' + BASE + home + '">Buka halaman saya</a>' +
        '</div>';
    } else {
      box.innerHTML =
        '<div class="mmj-wall-card">' +
        '<h2>Perlu masuk</h2>' +
        '<p>Halaman ini hanya bisa dibuka setelah login.</p>' +
        '<a class="mmj-wall-in" href="' + BASE + 'login.html?next=' +
        encodeURIComponent(pagePath()) + '">Masuk</a>' +
        '</div>';
    }
    main.innerHTML = "";
    main.appendChild(box);
    /* <main> disembunyikan CSS selama izin belum dipastikan; panel ini justru
       harus terlihat, jadi tandai halaman sudah selesai diperiksa. */
    document.documentElement.setAttribute("data-mmj-auth-ok", "");
    document.title = (u ? "Tidak punya akses" : "Perlu masuk") + " - MMJ";
  }

  function bindNav() {
    var nav = document.getElementById("mmjNav");
    if (!nav || nav.__mmjBound) return;
    nav.__mmjBound = true;
    nav.querySelectorAll("[data-mmjtab]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var t = a.dataset.mmjtab;
        if (t === window.__MMJ_TAB) return;
        try { localStorage.setItem("mmjTab", t); } catch (x) { }
        /* Loss Time & Rainfall satu dashboard: ganti view, jangan muat ulang */
        if (LT_TABS[t] && LT_TABS[window.__MMJ_TAB] && typeof window.setView === "function") {
          window.__MMJ_TAB = t; window.setView(t); markNav(); return;
        }
        window.mmjSwitch(t);
      });
    });
  }

  /* ------------------------------------------------- tema (terang/gelap) --- */
  /* Satu implementasi untuk semua tab: tombol "Tema" + penyimpanan lokal,
     tetap berlaku saat pindah tab. */
  var THEME_KEY = "mmjTheme";

  function currentTheme() {
    try {
      var t = localStorage.getItem(THEME_KEY);
      if (!t) t = localStorage.getItem("mmjTheme") || localStorage.getItem("heTheme");  /* data lama */
      return t === "dark" ? "dark" : "light";
    } catch (e) { return "light"; }
  }

  function applyTheme(t) {
    var dark = (t === "dark");
    if (dark) document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
    var b = document.querySelector(".side .theme");
    if (b) b.textContent = "Tema: " + (dark ? "gelap" : "terang");
    return dark;
  }

  function mountTheme() {
    applyTheme(currentTheme());
    var side = document.querySelector(".side");
    if (!side) return;
    var b = side.querySelector(".theme");
    if (!b) {                       /* tab tanpa tombol tema -> buat seragam */
      b = document.createElement("button");
      b.className = "theme";
      b.type = "button";
    }
    /* tema diletakkan di kaki sidebar, DI BAWAH menu user (Masuk/Keluar) */
    sideFoot(side).appendChild(b);
    if (b.__mmjBound) return;
    b.__mmjBound = true;
    b.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { }
      applyTheme(next);
      /* grafik perlu digambar ulang supaya warna tema ikut */
      try { if (typeof window.setView === "function") window.setView(window.__MMJ_TAB); } catch (e) { }
    });
  }

  var seq = 0;

  /* ------------------------------------------------- pemilih bulan (HE) --- */
  /* Tab Heavy Equipment bisa menampilkan bulan lain: #tab=he&m=10 memuat
     assets/data/he-10.js (+ wt-10.js). Data tiap bulan dibuat saat build. */
  function bulanAktif() {
    var m = /[?&#]m=(\d{1,2})/.exec(location.hash || "")
      || /[?&#]m=(\d{1,2})/.exec(location.search || "");
    return m ? parseInt(m[1], 10) : 0;
  }

  /* ------------------------------------------------- pilihan tahun data --- */
  /* window.MMJ_TAHUN = [tahun utama, tahun lain ...] (ditulis build). Tahun
     utama terbuka pertama; tahun lain dipilih lewat tombol atau ?y=2026 dan
     diingat selama tab browser ini terbuka (sessionStorage). */
  var TAHUN = window.MMJ_TAHUN || [];
  var TAHUN_TAB = { exec: 1, haul: 1, dhp: 1, cmp: 1, batu: 1, peta: 1, lt: 1, rf: 1, petalt: 1 };
  var tahunAktif = (function () {
    var m = /[?&]y=(20\d\d)/.exec(location.search || ""), y = m ? +m[1] : 0;
    if (!y) { try { y = +(sessionStorage.getItem("mmjTahun") || 0); } catch (e) { } }
    if (TAHUN.indexOf(y) < 0) y = TAHUN[0] || 0;
    try { sessionStorage.setItem("mmjTahun", String(y)); } catch (e) { }
    return y;
  })();

  function srcTahun(src) {
    if (!src || !tahunAktif || tahunAktif === TAHUN[0]) return src;
    return src
      .replace(/(assets\/data\/(?:haul|batu|lt))\.js/, "$1-" + tahunAktif + ".js")
      .replace(/(assets\/js\/tab\/(?:peta|petalt))\.js/, "$1-" + tahunAktif + ".js");
  }

  function buatTahun() {
    var box = document.createElement("div");
    box.className = "mmj-tahun";
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "Tahun data");
    TAHUN.slice().sort().forEach(function (y) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = y;
      b.setAttribute("aria-pressed", y === tahunAktif ? "true" : "false");
      b.addEventListener("click", function () {
        if (y === tahunAktif) return;
        try { sessionStorage.setItem("mmjTahun", String(y)); } catch (e) { }
        location.search = "?y=" + y;
      });
      box.appendChild(b);
    });
    return box;
  }

  function mountTahun(tab) {
    var old = document.querySelectorAll(".mmj-tahun");
    for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);
    if (TAHUN.length < 2 || !TAHUN_TAB[tab]) return;
    var nav = document.getElementById("mmjNav"), bar = document.querySelector(".mmj-mobilebar");
    if (nav && nav.parentNode) nav.parentNode.insertBefore(buatTahun(), nav);
    if (bar) bar.appendChild(buatTahun());
  }

  function srcData(src) {
    src = srcTahun(src);
    var mb = bulanAktif();
    if (!mb && pageTab === "he") {
      var list = window.MMJ_BULAN || [];
      mb = list.length ? list[list.length - 1] : 0;
    }
    if (!mb || !src) return src;
    var kode = (mb < 10 ? "0" : "") + mb;
    return src
      .replace("assets/data/he.js", "assets/data/he-" + kode + ".js")
      .replace("assets/data/wt.js", "assets/data/wt-" + kode + ".js");
  }

  var BULAN_NAMA = ["Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

  function mountBulan(tab) {
    var old = document.querySelector(".mmj-bulan");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var list = window.MMJ_BULAN || [];
    if (tab !== "he" || !list.length) {
      var chip0 = document.querySelector("#he .header-text .chip-period, .header-text .chip-period");
      if (chip0) chip0.style.display = "";
      return;
    }
    /* diletakkan di bawah judul "Dashboard Timesheet HE / MMJ"
       (menggantikan chip periode statis di baris .sub) */
    var host = document.querySelector("#he .header-text .sub")
      || document.querySelector(".header-text .sub");
    if (!host) return;
    var chip = host.querySelector(".chip-period");
    if (chip) chip.style.display = "none";
    var cur = bulanAktif() || list[list.length - 1];
    var wrap = document.createElement("label");
    wrap.className = "mmj-bulan";
    wrap.innerHTML = "<span>Bulan</span><select></select>";
    var sel = wrap.querySelector("select");
    for (var i = 0; i < list.length; i++) {
      var o = document.createElement("option");
      o.value = list[i];
      o.textContent = BULAN_NAMA[list[i] - 1] + " 2026";
      if (list[i] === cur) o.selected = true;
      sel.appendChild(o);
    }
    sel.addEventListener("change", function () {
      if (pageTab) {
        /* halaman terpisah: muat ulang halaman dengan bulan pilihan */
        location.search = "?m=" + sel.value;
        return;
      }
      location.hash = "tab=he&m=" + sel.value;
      try { window.mmjSwitch("he"); } catch (e) { }
    });
    host.insertBefore(wrap, chip || host.firstChild);
  }

  function runQueue(queue, tab, token, i) {
    if (token !== seq || i >= queue.length) return;
    var item = queue[i];
    var next = function () { if (token === seq) runQueue(queue, tab, token, i + 1); };

    if (item.src) {
      var s = document.createElement("script");
      s.src = item.src;
      s.async = false;
      s.onload = next;
      s.onerror = next;
      document.body.appendChild(s);
      return;
    }
    /* script inline (cadangan) - dibungkus fungsi seperti versi lama */
    var ns = document.createElement("script");
    ns.text = "(function(){\n" + String(item.code).replace(/__MMJ_TAB__/g, tab) +
      "\n;try{ if(typeof setView===\"function\") window.setView=setView; }catch(e){}\n})();";
    document.body.appendChild(ns);
    next();
  }

  function mount(tab) {
    var key = (tab === "batu" || tab === "haul" || tab === "exec" || tab === "he") ? tab : "lt";
    if (!T[key]) {
      key = KEYS.filter(function (k) { return T[k]; })[0];
      tab = key;
    }
    if (!key) return;
    try { localStorage.setItem("mmjTab", tab); } catch (e) { }

    var token = ++seq;

    /* bersihkan dashboard sebelumnya */
    for (var i = 0; i < L.length; i++) {
      try { L[i][0].removeEventListener(L[i][1], L[i][2], L[i][3]); } catch (e) { }
    }
    L = [];
    /* CSS tab lama TIDAK langsung dibuang: CSS tab baru dimuat async. Kalau CSS
       lama dibuang dulu, halaman sempat tanpa style -> logo meloncat (muncul
       besar) lalu mengecil saat CSS baru masuk. CSS lama ditahan sampai CSS baru
       siap. */
    var oldStyles = [];
    var own = document.querySelectorAll("[data-mmj-own], #mmjBootCss");
    for (var k = 0; k < own.length; k++) {
      if (own[k].tagName === "LINK" && own[k].rel === "stylesheet") oldStyles.push(own[k]);
      else own[k].parentNode.removeChild(own[k]);
    }
    var dropOldStyles = function () {
      for (var s = 0; s < oldStyles.length; s++) {
        if (oldStyles[s].parentNode) oldStyles[s].parentNode.removeChild(oldStyles[s]);
      }
      oldStyles = [];
    };
    while (document.body.firstChild) document.body.removeChild(document.body.firstChild);
    while (document.body.attributes.length) document.body.removeAttribute(document.body.attributes[0].name);
    try { delete window.setView; } catch (e) { window.setView = undefined; }

    /* pasang dashboard terpilih */
    var frag = T[key].cloneNode(true);

    /* <title> / <link> / <style> bertanda data-mmj-head dipindah ke <head> */
    var heads = frag.querySelectorAll("[data-mmj-head]");
    var newStyle = null;
    for (var h = 0; h < heads.length; h++) {
      var el = heads[h];
      el.removeAttribute("data-mmj-head");
      if (el.tagName === "TITLE") {
        document.title = el.textContent;
        el.parentNode.removeChild(el);
      } else {
        el.setAttribute("data-mmj-own", "");
        document.head.appendChild(el);
        if (el.tagName === "LINK" && el.rel === "stylesheet") newStyle = el;
      }
    }

    /* CSS tab lama dibuang begitu CSS tab baru siap (biar tidak ada halaman
       tanpa style -> logo meloncat) */
    if (oldStyles.length) {
      if (newStyle) {
        if (newStyle.sheet) setTimeout(dropOldStyles, 0);
        else {
          newStyle.addEventListener("load", dropOldStyles);
          newStyle.addEventListener("error", dropOldStyles);
        }
        setTimeout(dropOldStyles, 5000);   /* jaring pengaman */
      } else {
        dropOldStyles();
      }
    }

    /* kumpulkan script (data + app) sesuai urutan di template */
    var queue = [], ss = frag.querySelectorAll("script");
    for (var r = 0; r < ss.length; r++) {
      var o = ss[r];
      if (o.src) queue.push({ src: srcData(o.getAttribute("src")) });
      else queue.push({ code: o.text || o.textContent });
      o.parentNode.removeChild(o);
    }

    document.body.appendChild(frag);
    window.__MMJ_TAB = tab;
    window.scrollTo(0, 0);

    /* menu dashboard langsung ditaruh ke sidebar (bukan menunggu tab-nav.js) */
    placeNav();
    bindNav();
    markNav();
    mountUserMenu();
    mountTheme();
    mountBulan(tab);
    mountTahun(tab);
    applyAuthMenus();

    runQueue(queue, tab, token, 0);
  }

  /* dipanggil dari bar tab di atas dashboard */
  window.mmjSwitch = function (tab) { setTimeout(function () { mount(tab); }, 0); };

  /* ------------------------------------------------------- halaman sendiri --- */
  /* Halaman terpisah (Heavy-Equipment/, Coal-Hauling/, Batu-Split/, Loss-Time/,
     Rainfall/): markup dashboard sudah ada di body, jadi tidak ada yang perlu
     dipasang. Cukup siapkan sidebar lalu muat data + logika dashboard itu. */
  function mountPage(tab) {
    window.__MMJ_TAB = tab;
    try { localStorage.setItem("mmjTab", tab); } catch (e) { }

    placeNav();
    markNav();
    mountUserMenu();
    mountTheme();
    applyAuthMenus();

    /* halaman ber-izin (mis. Cost Control): jangan muat isi/data kalau belum
       login atau tidak punya izinnya */
    var need = document.documentElement.getAttribute("data-mmj-auth-page");
    if (!authOk(need)) { loginWall(need); return; }
    document.documentElement.setAttribute("data-mmj-auth-ok", "");

    var queue = [], ss = document.querySelectorAll('script[type^="text/x-mmj-"]');
    for (var r = 0; r < ss.length; r++) {
      var o = ss[r];
      if (o.src) queue.push({ src: srcData(o.getAttribute("src")) });
      o.parentNode.removeChild(o);
    }

    mountBulan(tab === "rf" ? "lt" : tab);
    mountTahun(tab);

    runQueue(queue, tab, ++seq, 0);
  }

  if (pageTab) {
    /* tombol "Buka <dashboard>" (data-go) -> pindah ke halaman dashboard itu */
    window.mmjSwitch = function (tab) {
      if (Object.prototype.hasOwnProperty.call(PAGE_URL, tab)) {
        location.href = BASE + PAGE_URL[tab];
      }
    };
    /* script data/app ada di AKHIR body, sedangkan shell.js dimuat lebih dulu.
       Tunggu DOM selesai diparse supaya semua tag itu sudah ada. */
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () { mountPage(pageTab); });
    } else {
      mountPage(pageTab);
    }
    return;
  }

  var tab = "", m = /tab=(exec|haul|batu|lt|rf|he)/.exec(location.hash || "");
  if (m) tab = m[1];
  if (!tab) { try { tab = localStorage.getItem("mmjTab") || ""; } catch (e) { } }
  if (["exec", "haul", "batu", "lt", "rf", "he"].indexOf(tab) < 0) tab = "exec";
  mount(tab);
})();

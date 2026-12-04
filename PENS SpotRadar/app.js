// Fitur: filter katalog, simulator "Cek Situasi", modal detail lokasi.
$(function () {
  "use strict";

  const WAKTU = { pagi: "pagi hari", siang: "jam makan siang", sore: "sore hari" };
  const AKTIVITAS = {
    nugas: "mengerjakan tugas",
    diskusi: "diskusi kelompok",
    santai: "istirahat santai"
  };

  const SPOT = {
    "perpus-cws-ps2": {
      ringkas: "Ber-AC, tenang, colokan lengkap.",
      lokasi: "Gedung PS, Lantai 2",
      ac: "Tersedia",
      colokan: "Lengkap",
      etika: "Ruang tenang untuk fokus. Jaga volume suara agar tidak mengganggu pengguna lain.",
      aktivitas: { nugas: 3, diskusi: 1, santai: 0 },
      waktu: { pagi: 0, siang: 0, sore: 0 },
      catatanWaktu: {}
    },
    "perpus-d3": {
      ringkas: "Perpustakaan kondusif untuk belajar lama.",
      lokasi: "Gedung D3",
      ac: null,
      colokan: null,
      etika: "Lingkungan belajar yang kondusif. Jaga ketenangan selama berada di dalam.",
      aktivitas: { nugas: 3, diskusi: 1, santai: 0 },
      waktu: { pagi: 0, siang: 0, sore: 0 },
      catatanWaktu: {}
    },
    "cws-ps1": {
      ringkas: "Fleksibel untuk diskusi kelompok.",
      lokasi: "Gedung PS, Lantai 1 (lantai dasar)",
      ac: null,
      colokan: null,
      etika: "Boleh dipakai berdiskusi atau menunggu jam kuliah. Tetap jaga volume suara.",
      aktivitas: { nugas: 2, diskusi: 3, santai: 2 },
      waktu: { pagi: 0, siang: 0, sore: 0 },
      catatanWaktu: {}
    },
    "selasar-ps-saw": {
      ringkas: "Luas untuk santai, tapi colokan terbatas.",
      lokasi: "Gedung PS & SAW (sekitar 11 lantai, saling tersambung)",
      ac: null,
      colokan: "Terbatas",
      etika: "Selasar dipakai bersama. Bawa power bank dan jangan menguasai colokan terlalu lama.",
      aktivitas: { nugas: 1, diskusi: 2, santai: 3 },
      waktu: { pagi: 0, siang: 0, sore: 0 },
      catatanWaktu: {}
    },
    "kantin": {
      ringkas: "Cocok untuk santai saat lengang.",
      lokasi: "Area Kantin PENS",
      ac: null,
      colokan: null,
      etika: "Saat jam ramai makan siang, tidak dianjurkan membuka laptop atau nugas. Saat lengang masih ditoleransi.",
      aktivitas: { nugas: 1, diskusi: 2, santai: 3 },
      waktu: { pagi: 1, siang: -3, sore: 1 },
      catatanWaktu: {
        pagi: "Sedang lengang, laptop masih ditoleransi.",
        siang: "Jam makan siang ramai, membuka laptop untuk nugas kurang pantas.",
        sore: "Sedang lengang, laptop masih ditoleransi."
      }
    },
    "taman-parkir": {
      ringkas: "Ruang terbuka untuk bersantai sebentar.",
      lokasi: "Taman terbuka & area parkir",
      ac: "Tidak ada (ruang terbuka)",
      colokan: null,
      etika: "Cuaca Surabaya panas terik di siang hari, jadi kurang cocok untuk beraktivitas lama.",
      aktivitas: { nugas: 0, diskusi: 1, santai: 2 },
      waktu: { pagi: 0, siang: -3, sore: 1 },
      catatanWaktu: {
        siang: "Panas terik, tidak nyaman untuk lama.",
        sore: "Lebih nyaman karena matahari tidak lagi terik."
      }
    }
  };

  const $kartu = $(".kartu");
  const $grid = $(".grid");
  const $modal = $("#modal-spot");
  const modal = $modal[0];
  const WARNA = ["hijau", "kuning", "merah"];

  function ambilKartu(id) {
    return $kartu.filter('[data-id="' + id + '"]');
  }

  function warnaKartu($k) {
    return WARNA.find(function (w) { return $k.hasClass("kartu--" + w); });
  }

  /* 1. Filter katalog */
  function perbaruiJumlah() {
    const tampil = $kartu.filter(":not([hidden])").length;
    $("#jumlah-spot").text("Menampilkan " + tampil + " dari " + $kartu.length + " spot");
  }

  $(".filter").on("click", ".filter__btn", function () {
    const $btn = $(this);
    const filter = $btn.data("filter");

    $(".filter__btn").removeClass("filter__btn--aktif").attr("aria-pressed", "false");
    $btn.addClass("filter__btn--aktif").attr("aria-pressed", "true");

    $kartu.each(function () {
      const cocok = filter === "semua" || $(this).data("kategori") === filter;
      $(this).prop("hidden", !cocok);
    });
    perbaruiJumlah();
  });

  $(".filter__btn").attr("aria-pressed", "false");
  $(".filter__btn--aktif").attr("aria-pressed", "true");
  perbaruiJumlah();

  /* 2. Modal detail lokasi */
  $kartu.attr({ tabindex: 0, role: "button", "aria-haspopup": "dialog" });

  function bukaModal(id) {
    const $k = ambilKartu(id);
    const info = SPOT[id];
    if (!$k.length || !info || typeof modal.showModal !== "function") return;

    const $badge = $k.find(".badge").first();
    $modal.removeClass("modal--hijau modal--kuning modal--merah")
          .addClass("modal--" + warnaKartu($k));

    $("#modal-badge").attr("class", $badge.attr("class")).text($badge.text());
    $("#modal-judul").text($k.find("h3").text());
    $("#modal-deskripsi").text($k.find("p").first().text());

    const baris = [
      ["Lokasi", info.lokasi],
      ["Pendingin ruangan", info.ac],
      ["Stopkontak", info.colokan]
    ].filter(function (r) { return r[1]; });

    $("#modal-detail").empty().append(baris.map(function (r) {
      return $("<div>").append($("<dt>").text(r[0]), $("<dd>").text(r[1]));
    }));
    $("#modal-etika").text(info.etika);

    $modal.data("id", id);
    renderModalLaporan(id);
    modal.showModal();
  }

  // Event delegation
  $grid.on("click", ".kartu", function () {
    bukaModal($(this).data("id"));
  });
  $grid.on("keydown", ".kartu", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      bukaModal($(this).data("id"));
    }
  });

  $("dialog.modal").on("click", ".modal__tutup", function () {
    $(this).closest("dialog")[0].close();
  });
  $("dialog.modal").on("click", function (e) {
    if (e.target === this) this.close();
  });

  /* 3. Simulator Cek Situasi & Etika Kampus */
  function buatItemHasil(id, waktu) {
    const $k = ambilKartu(id);
    const info = SPOT[id];
    const $badge = $k.find(".badge").first();

    const $item = $("<button>", { type: "button", "class": "hasil__item", "data-id": id });
    $item.append(
      $("<span>", { "class": "hasil__nama" }).text($k.find("h3").text()),
      $("<span>", { "class": $badge.attr("class") }).text($badge.text()),
      $("<span>", { "class": "hasil__ringkas" }).text(info.ringkas)
    );
    if (info.catatanWaktu[waktu]) {
      $item.append($("<span>", { "class": "hasil__catatan" }).text(info.catatanWaktu[waktu]));
    }
    return $item;
  }

  function tampilkanRekomendasi() {
    const waktu = $("#waktu").val();
    const aktivitas = $("#aktivitas").val();
    const $hasil = $("#hasil-rekomendasi");

    const cocok = Object.keys(SPOT)
      .map(function (id) {
        return { id: id, skor: SPOT[id].aktivitas[aktivitas] + SPOT[id].waktu[waktu] };
      })
      .filter(function (x) { return x.skor >= 2; })
      .sort(function (a, b) { return b.skor - a.skor; })
      .slice(0, 3);

    const hindari = Object.keys(SPOT).filter(function (id) {
      return SPOT[id].waktu[waktu] <= -2;
    });

    $hasil.addClass("hasil--isi").empty();
    $hasil.append($("<p>", { "class": "hasil__judul" })
      .text("Untuk " + AKTIVITAS[aktivitas] + " saat " + WAKTU[waktu] + ":"));

    if (cocok.length === 0) {
      $hasil.append($("<p>").text("Belum ada spot yang cocok untuk kombinasi ini. Coba ganti waktu atau kegiatan."));
    } else {
      const $daftar = $("<div>", { "class": "hasil__daftar" });
      cocok.forEach(function (x) { $daftar.append(buatItemHasil(x.id, waktu)); });
      $hasil.append($daftar);
    }

    if (hindari.length) {
      const teks = hindari.map(function (id) {
        return ambilKartu(id).find("h3").text() + " (" + SPOT[id].catatanWaktu[waktu] + ")";
      }).join("; ");
      $hasil.append($("<p>", { "class": "hasil__hindari" })
        .append($("<strong>").text("Sebaiknya dihindari: "), document.createTextNode(teks)));
    }
  }

  $(".simulator").on("submit", function (e) {
    e.preventDefault();
    tampilkanRekomendasi();
  });

  $("#etika").on("click", ".etika__detail", function () {
    bukaModal($(this).data("id"));
  });

  $("#hasil-rekomendasi").on("click", ".hasil__item", function () {
    bukaModal($(this).data("id"));
  });

  /* 4. Laporan kondisi dari pengguna (localStorage) */
  const KUNCI = "spotradar:laporan";
  const MASA_TAMPIL = 6 * 60 * 60 * 1000;   
  const MASA_SIMPAN = 24 * 60 * 60 * 1000;  
  const JEDA = 60 * 1000;                  
  const MAKS_CATATAN = 80;

  const KONDISI = {
    sepi: { label: "Sepi", warna: "hijau" },
    ramai: { label: "Ramai", warna: "kuning" },
    colokan: { label: "Colokan penuh", warna: "merah" }
  };

  const $modalLapor = $("#modal-lapor");
  const modalLapor = $modalLapor[0];
  const $formLapor = $("#form-lapor");

  function bacaLaporan() {
    try {
      const data = JSON.parse(localStorage.getItem(KUNCI));
      return data && typeof data === "object" ? data : {};
    } catch (err) {
      return {};
    }
  }

  function simpanLaporan(data) {
    try {
      localStorage.setItem(KUNCI, JSON.stringify(data));
      return true;
    } catch (err) {
      return false;
    }
  }

  // Laporan terbaru sebuah spot
  function laporanSpot(id) {
    const semua = bacaLaporan()[id];
    const sekarang = Date.now();
    if (!Array.isArray(semua)) return [];
    return semua
      .filter(function (l) {
        return l && KONDISI[l.k] && typeof l.t === "number" && sekarang - l.t <= MASA_TAMPIL;
      })
      .sort(function (a, b) { return b.t - a.t; });
  }

  function waktuLalu(t) {
    const menit = Math.floor((Date.now() - t) / 60000);
    if (menit < 1) return "baru saja";
    if (menit < 60) return menit + " menit lalu";
    return Math.floor(menit / 60) + " jam lalu";
  }

  function tambahLaporan(id, kondisi, catatan) {
    const data = bacaLaporan();
    const sekarang = Date.now();

    // Pembuangan laporan yang sudah lewat 24 jam di semua spot
    Object.keys(data).forEach(function (kunci) {
      data[kunci] = (Array.isArray(data[kunci]) ? data[kunci] : []).filter(function (l) {
        return l && typeof l.t === "number" && sekarang - l.t <= MASA_SIMPAN;
      });
    });

    data[id] = (data[id] || []).concat({ k: kondisi, c: catatan, t: sekarang }).slice(-10);
    return simpanLaporan(data);
  }

  function lencana(kondisi) {
    return $("<span>", { "class": "badge badge--" + KONDISI[kondisi].warna })
      .text(KONDISI[kondisi].label);
  }

  // Baris status pada tiap kartu
  function renderKartu() {
    $kartu.each(function () {
      const $k = $(this);
      let $baris = $k.find(".kartu__laporan");
      if (!$baris.length) $baris = $("<p>", { "class": "kartu__laporan" }).appendTo($k);

      const daftar = laporanSpot($k.data("id"));
      $baris.empty();
      if (!daftar.length) {
        $baris.text("Belum ada laporan terbaru");
        return;
      }
      const terbaru = daftar[0];
      const info = waktuLalu(terbaru.t) + (daftar.length > 1 ? " \u00B7 " + daftar.length + " laporan" : "");
      $baris.append(lencana(terbaru.k), $("<span>").text(info));
    });
  }

  // Ringkasan & 3 laporan terbaru di dalam modal detail
  function renderModalLaporan(id) {
    const daftar = laporanSpot(id);
    const $ringkas = $("#modal-ringkasan");
    const $daftar = $("#modal-laporan").empty();

    if (!daftar.length) {
      $ringkas.text("Belum ada laporan dalam 6 jam terakhir. Jadi yang pertama melapor.");
      return;
    }

    const hitung = {};
    daftar.forEach(function (l) { hitung[l.k] = (hitung[l.k] || 0) + 1; });
    const teks = Object.keys(KONDISI)
      .filter(function (k) { return hitung[k]; })
      .map(function (k) { return KONDISI[k].label + " " + hitung[k]; })
      .join(", ");
    $ringkas.text(daftar.length + " laporan dalam 6 jam terakhir: " + teks + ".");

    daftar.slice(0, 3).forEach(function (l) {
      const $li = $("<li>").append(lencana(l.k), $("<span>", { "class": "laporan__waktu" }).text(waktuLalu(l.t)));
      if (l.c) $li.append($("<span>", { "class": "laporan__catatan" }).text(l.c));
      $daftar.append($li);
    });
  }

  function tampilkanGalat(pesan, $fokus) {
    $("#lapor-galat").text(pesan);
    if ($fokus) $fokus.trigger("focus");
  }

  function bukaLapor(id) {
    if (typeof modalLapor.showModal !== "function") return;
    $formLapor[0].reset();
    $("#lapor-galat").text("");
    $("#catatan-hitung").text("0/" + MAKS_CATATAN);
    $("#lapor-spot").text(ambilKartu(id).find("h3").text());
    $modalLapor.data("id", id);
    modalLapor.showModal();
  }

  // Modal detail ke form laporan
  $modal.on("click", "#btn-lapor", function () {
    const id = $modal.data("id");
    modal.close();
    bukaLapor(id);
  });

  $("#catatan").on("input", function () {
    $("#catatan-hitung").text(this.value.length + "/" + MAKS_CATATAN);
  });

  // Validasi dan simpan laporan
  $formLapor.on("submit", function (e) {
    e.preventDefault();
    const id = $modalLapor.data("id");
    const kondisi = $formLapor.find('input[name="kondisi"]:checked').val();
    const catatan = $("#catatan").val().trim();

    if (!kondisi || !KONDISI[kondisi]) {
      tampilkanGalat("Pilih salah satu kondisi terlebih dahulu.", $formLapor.find('input[name="kondisi"]').first());
      return;
    }
    if (catatan.length > MAKS_CATATAN) {
      tampilkanGalat("Catatan maksimal " + MAKS_CATATAN + " karakter.", $("#catatan"));
      return;
    }

    const sebelumnya = bacaLaporan()[id];
    const terakhir = Array.isArray(sebelumnya) && sebelumnya.length ? sebelumnya[sebelumnya.length - 1].t : 0;
    if (Date.now() - terakhir < JEDA) {
      tampilkanGalat("Kamu baru saja melapor untuk spot ini. Coba lagi satu menit lagi.");
      return;
    }

    if (!tambahLaporan(id, kondisi, catatan)) {
      tampilkanGalat("Laporan tidak bisa disimpan. Pastikan penyimpanan browser tidak diblokir.");
      return;
    }

    modalLapor.close();
    renderKartu();
    bukaModal(id); 
  });

  // Update tulisan "x menit lalu" dan sinkronkan antar tab
  setInterval(renderKartu, 60000);
  $(window).on("storage", function (e) {
    if (e.originalEvent.key === KUNCI) renderKartu();
  });
  renderKartu();


});
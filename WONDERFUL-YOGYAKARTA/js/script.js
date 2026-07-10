

document.addEventListener('DOMContentLoaded', function () { 

  const navbar = document.querySelector('.navbar-wonderjogja');
  if (navbar) {
    const handleNavbarScroll = () => { 
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    };
    window.addEventListener('scroll', handleNavbarScroll, { passive: true });
    handleNavbarScroll();
  }

  const backToTopBtn = document.getElementById('backToTop');
  if (backToTopBtn) {
    window.addEventListener('scroll', () => { 
      if (window.scrollY > 300) {
        backToTopBtn.classList.add('show');
      } else {
        backToTopBtn.classList.remove('show');
      }
    }, { passive: true });

    backToTopBtn.addEventListener('click', () => { 
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }


  initLiveSearch();
  initKalkulatorBiaya();
  initValidasiKontak();
  initCounterAnimation();

  const tooltipElems = document.querySelectorAll('[data-bs-toggle="tooltip"]');
  tooltipElems.forEach(el => new bootstrap.Tooltip(el)); 

function initLiveSearch() { 
  const searchInput = document.getElementById('searchDestinasiInput');
  const filterBtns  = document.querySelectorAll('.filter-btn[data-filter]');
  const cards       = document.querySelectorAll('.destinasi-card-item');
  const noResultMsg = document.getElementById('noResultMsg');
  const resultCount = document.getElementById('resultCount');

  if (!searchInput || cards.length === 0) return;

  let activeFilter = 'semua';

  function filterCards() { 
    const keyword = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach(cardWrapper => {
      const judul     = cardWrapper.dataset.judul    ? cardWrapper.dataset.judul.toLowerCase()    : '';
      const deskripsi = cardWrapper.dataset.desc     ? cardWrapper.dataset.desc.toLowerCase()     : '';
      const kategori  = cardWrapper.dataset.kategori ? cardWrapper.dataset.kategori.toLowerCase() : '';
      const wilayah   = cardWrapper.dataset.wilayah  ? cardWrapper.dataset.wilayah.toLowerCase()  : '';

      const matchKeyword = keyword === ''
        || judul.includes(keyword)
        || deskripsi.includes(keyword)
        || wilayah.includes(keyword);

      const matchFilter = activeFilter === 'semua' || kategori === activeFilter || wilayah === activeFilter;

      if (matchKeyword && matchFilter) {
        cardWrapper.style.display = '';
        cardWrapper.style.animation = 'none';
        void cardWrapper.offsetHeight; 
        cardWrapper.style.animation = 'fadeInUp 0.4s ease both';
        visibleCount++;
      } else {
        cardWrapper.style.display = 'none';
      }
    });

    if (noResultMsg) noResultMsg.style.display = visibleCount === 0 ? 'block' : 'none';
    if (resultCount) resultCount.textContent = visibleCount + ' Destinasi ditemukan';
  }

  searchInput.addEventListener('input', filterCards); 

  filterBtns.forEach(btn => {
    btn.addEventListener('click', function () { 
      filterBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      activeFilter = this.dataset.filter;
      filterCards();
    });
  });

  filterCards();
}

function initKalkulatorBiaya() { 
  const selectPaket  = document.getElementById('calcPaket');
  const inputPeserta = document.getElementById('calcPeserta');
  const btnHitung    = document.getElementById('btnHitung');
  const resultBox    = document.getElementById('calcResult');
  const resultTotal  = document.getElementById('calcResultTotal');
  const resultDetail = document.getElementById('calcResultDetail');
  const resultPerOrg = document.getElementById('calcResultPerOrg');

  if (!selectPaket || !inputPeserta || !btnHitung) return;

  const hargaPaket = { 
    heritage:         450000,
    nature_adventure: 650000,
    family:           550000,
    culinary:         350000,
    custom_premium:   850000,
  };

  const namaPaket = {
    heritage:         'Paket Heritage Keraton',
    nature_adventure: 'Paket Nature Adventure',
    family:           'Paket Family Fun',
    culinary:         'Paket Culinary Tour',
    custom_premium:   'Paket Custom Premium',
  };

  function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(angka);
  }

  function hitungBiaya() { 
    const paketKey  = selectPaket.value;
    const jumlahOrg = parseInt(inputPeserta.value, 10);

    let errorMsg = '';
    if (!paketKey) {
      errorMsg = 'Silakan pilih paket wisata terlebih dahulu.';
    } else if (!jumlahOrg || jumlahOrg < 1) {
      errorMsg = 'Jumlah peserta minimal 1 orang.';
    } else if (jumlahOrg > 100) {
      errorMsg = 'Untuk peserta lebih dari 100 orang, hubungi kami langsung.';
    }

    if (errorMsg) {
      showCalcError(errorMsg);
      if (resultBox) resultBox.classList.remove('show');
      return;
    }

    const hargaPerOrg = hargaPaket[paketKey];
    const subtotal    = hargaPerOrg * jumlahOrg;

    let diskon = 0;
    let diskonNote = '';
    if (jumlahOrg >= 10 && jumlahOrg < 20) {
      diskon = subtotal * 0.10;
      diskonNote = '🎉 Diskon grup 10% diterapkan!';
    } else if (jumlahOrg >= 20) {
      diskon = subtotal * 0.15;
      diskonNote = '🎉 Diskon grup 15% diterapkan!';
    }

    const totalAkhir = subtotal - diskon;

    if (resultTotal)  resultTotal.textContent  = formatRupiah(totalAkhir);
    if (resultPerOrg) resultPerOrg.textContent = formatRupiah(hargaPerOrg) + '/orang';
    if (resultDetail) {
      resultDetail.innerHTML = `
        <div style="font-size:0.8rem; color:rgba(255,255,255,0.75); margin-top:0.8rem; line-height:1.8;">
          <div>📋 ${namaPaket[paketKey]}</div>
          <div>👥 ${jumlahOrg} peserta × ${formatRupiah(hargaPerOrg)}</div>
          <div>💰 Subtotal: ${formatRupiah(subtotal)}</div>
          ${diskon > 0 ? `<div style="color:var(--gold-light);">🏷️ Diskon: -${formatRupiah(diskon)}</div>` : ''}
          ${diskonNote ? `<div style="color:var(--gold-light); font-weight:600;">${diskonNote}</div>` : ''}
        </div>
      `;
    }

    hideCalcError();
    if (resultBox) {
      resultBox.classList.add('show');
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function showCalcError(msg) { 
    let errEl = document.getElementById('calcError');
    if (!errEl) {
      errEl = document.createElement('div');
      errEl.id = 'calcError';
      errEl.className = 'alert-jogja-error mt-2';
      btnHitung.parentNode.insertBefore(errEl, btnHitung.nextSibling);
    }
    errEl.textContent = '⚠️ ' + msg;
    errEl.style.display = 'block';
  }

  function hideCalcError() { 
    const errEl = document.getElementById('calcError');
    if (errEl) errEl.style.display = 'none';
  }

  btnHitung.addEventListener('click', hitungBiaya);

  selectPaket.addEventListener('change', function () {
    if (resultBox && resultBox.classList.contains('show')) hitungBiaya();
  });
  inputPeserta.addEventListener('input', function () {
    if (resultBox && resultBox.classList.contains('show')) hitungBiaya();
  });
  inputPeserta.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') hitungBiaya();
  });
}

function initValidasiKontak() { 
  const form     = document.getElementById('formKontak');
  const alertBox = document.getElementById('formAlertBox');

  if (!form || !alertBox) return;

  const NOMOR_WA = '6285709490675'; 

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    event.stopPropagation();

    const namaNilai     = document.getElementById('inputNama')     ? document.getElementById('inputNama').value.trim()     : '';
    const emailNilai    = document.getElementById('inputEmail')    ? document.getElementById('inputEmail').value.trim()    : '';
    const kategoriNilai = document.getElementById('inputKategori') ? document.getElementById('inputKategori').value         : '';
    const pesanNilai    = document.getElementById('inputPesan')    ? document.getElementById('inputPesan').value.trim()    : '';
    const whatsappNilai = document.getElementById('inputWhatsapp') ? document.getElementById('inputWhatsapp').value.trim() : '-';
    const kotaNilai     = document.getElementById('inputKota')     ? document.getElementById('inputKota').value.trim()     : '-';

    clearAllErrors();
    alertBox.innerHTML = '';
    alertBox.style.display = 'none';

    let isValid = true;

    if (namaNilai.length < 2) {
      showFieldError('inputNama', 'Nama lengkap wajib diisi (minimal 2 karakter).');
      isValid = false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailNilai) {
      showFieldError('inputEmail', 'Alamat email wajib diisi.');
      isValid = false;
    } else if (!emailRegex.test(emailNilai)) {
      showFieldError('inputEmail', 'Format email tidak valid (contoh: nama@domain.com).');
      isValid = false;
    }
    if (!kategoriNilai) {
      showFieldError('inputKategori', 'Silakan pilih kategori pertanyaan.');
      isValid = false;
    }
    if (pesanNilai.length < 20) {
      showFieldError('inputPesan', 'Isi pesan terlalu pendek (minimal 20 karakter).');
      isValid = false;
    }

    if (!isValid) {
      showAlert('error', '⚠️ Mohon periksa kembali formulir Anda. Beberapa kolom belum terisi dengan benar.');
      alertBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Mengirim...';
    }

    const pesanWA =
      `*Pesan Baru dari Formulir Buku Tamu*\n\n` +
      `*Nama:* ${namaNilai}\n` +
      `*Email:* ${emailNilai}\n` +
      `*WhatsApp:* ${whatsappNilai || '-'}\n` +
      `*Kota:* ${kotaNilai || '-'}\n` +
      `*Kategori:* ${kategoriNilai}\n` +
      `*Pesan:*\n${pesanNilai}`;

    const sapaanNama = namaNilai.split(' ')[0];
    showAlert(
      'success',
      `✅ Terima kasih, <strong>${sapaanNama}</strong>! Pesan Anda telah berhasil terkirim. Tim Wonderful Yogyakarta akan menghubungi Anda melalui email <strong>${emailNilai}</strong> dalam 1×24 jam kerja. Selamat berwisata! 🏛️`
    );

    setTimeout(() => { 
      const urlWA = `https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(pesanWA)}`;
      window.open(urlWA, '_blank');
    }, 1000);

    form.reset();
    form.classList.remove('was-validated');
    clearAllErrors();

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }

    alertBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });


  function showFieldError(fieldId, message) { 
    const field = document.getElementById(fieldId);
    if (!field) return;
    field.classList.add('is-invalid');
    let feedback = field.parentNode.querySelector('.invalid-feedback');
    if (!feedback) {
      feedback = document.createElement('div');
      feedback.className = 'invalid-feedback';
      field.parentNode.appendChild(feedback);
    }
    feedback.textContent = message;
    feedback.style.display = 'block';
  }

  function clearAllErrors() { 
    form.querySelectorAll('.is-invalid').forEach(f => {
      f.classList.remove('is-invalid');
      f.classList.remove('is-valid');
    });
    form.querySelectorAll('.invalid-feedback').forEach(f => {
      f.style.display = 'none';
    });
  }

  function showAlert(type, messageHTML) { 
    alertBox.style.display = 'block';
    alertBox.className = type === 'success' ? 'alert-jogja-success mb-3' : 'alert-jogja-error mb-3';
    alertBox.innerHTML = messageHTML;
    alertBox.style.opacity = '0';
    alertBox.style.transform = 'translateY(-8px)';
    alertBox.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        alertBox.style.opacity = '1';
        alertBox.style.transform = 'translateY(0)';
      });
    });
  }

  form.querySelectorAll('input, textarea, select').forEach(input => {
    input.addEventListener('input', function () { 
      if (this.classList.contains('is-invalid')) {
        this.classList.remove('is-invalid');
        const fb = this.parentNode.querySelector('.invalid-feedback');
        if (fb) fb.style.display = 'none';
      }
    });
  });
}


function initCounterAnimation() { 
  if (counterEls.length === 0) return;

  function animateCounter(el, start, end, duration) { 
    const range     = end - start;
    const startTime = performance.now();
    const suffix    = el.dataset.suffix || '';
    const prefix    = el.dataset.prefix || '';

    function step(currentTime) {
      const elapsed   = currentTime - startTime;
      const progress  = Math.min(elapsed / duration, 1);
      const easedProg = 1 - Math.pow(1 - progress, 3);
      const current   = Math.floor(start + range * easedProg);
      el.textContent  = prefix + current.toLocaleString('id-ID') + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = prefix + end.toLocaleString('id-ID') + suffix;
      }
    }

    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver((entries) => { 
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el     = entry.target;
        const target = parseInt(el.dataset.target, 10);
        animateCounter(el, 0, target, 2000);
        observer.unobserve(el); 
      }
    });
  }, { threshold: 0.3 });

  counterEls.forEach(el => observer.observe(el));
}
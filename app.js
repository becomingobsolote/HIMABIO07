(() => {
  'use strict';

  /**
   * Daftar nama kandidat yang diterima (Periode 2027).
   * Pencocokan bersifat case-insensitive (tidak membedakan huruf besar/kecil).
   * Tambahkan atau ubah daftar nama di bawah ini sesuai data resmi.
   */
  const acceptedNames = [
    'Ghina Hasnah Luthfiyyah',
    'Havina Nazwatun Amini',
    'Tri Mustika',
    'Kania Putri Andrianto',
    'Roland Alberthus Sanjaya',
    'Meita Alina Rafano',
    'Susan Angelin Roberta',
    'Bella Natasya',
    'Bella Rafifah Khumaira',
    'Akbar Satria Zunar',
    'Manda Amelia Hasanah',
    'Siti Hodijah',
    'Ade Riri Pebriana',
    'Egidhia Jamila Fakhrezi'
  ];

  // DOM Elements
  const statusForm = document.getElementById('statusForm');
  const nameInput = document.getElementById('nameInput');
  const inputShell = document.getElementById('inputShell');
  const inputError = document.getElementById('inputError');

  const acceptedModal = document.getElementById('acceptedModal');
  const passengerNameEl = document.getElementById('passengerName');
  const passSerialEl = document.getElementById('passSerial');
  const closeAcceptedBtn = document.getElementById('closeAcceptedBtn');

  const notFoundModal = document.getElementById('notFoundModal');
  const notFoundTextEl = document.getElementById('notFoundText');
  const retryBtn = document.getElementById('retryBtn');

  const confettiCanvas = document.getElementById('confettiCanvas');
  const ctx = confettiCanvas.getContext('2d');

  let activeModal = null;
  let confettiAnimId = null;

  const SIMILARITY_THRESHOLD = 0.8;

  /**
   * Menormalisasi string untuk perbandingan nama secara case-insensitive
   * dan mengabaikan spasi berlebih.
   */
  function normalizeName(name) {
    return name.trim().replace(/\s+/g, ' ').toLowerCase();
  }

  /**
   * Menghitung Levenshtein edit distance antara dua string.
   */
  function levenshteinDistance(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;

    const prevRow = new Array(b.length + 1);
    const currRow = new Array(b.length + 1);

    for (let j = 0; j <= b.length; j++) {
      prevRow[j] = j;
    }

    for (let i = 1; i <= a.length; i++) {
      currRow[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        currRow[j] = Math.min(
          currRow[j - 1] + 1,     // sisip
          prevRow[j] + 1,         // hapus
          prevRow[j - 1] + cost   // ganti
        );
      }
      for (let j = 0; j <= b.length; j++) {
        prevRow[j] = currRow[j];
      }
    }

    return prevRow[b.length];
  }

  /**
   * Menghitung tingkat kemiripan (0.0 - 1.0) berbasis Levenshtein distance.
   */
  function calculateSimilarity(a, b) {
    const maxLen = Math.max(a.length, b.length);
    if (maxLen === 0) return 1;
    return 1 - levenshteinDistance(a, b) / maxLen;
  }

  const candidateEntries = acceptedNames.map((name, index) => ({
    original: name,
    normalized: normalizeName(name),
    index
  }));

  const normalizedAcceptedMap = new Map(
    candidateEntries.map((entry) => [entry.normalized, entry])
  );

  /**
   * Mencari kandidat yang cocok secara persis atau memiliki kemiripan >= 80%.
   */
  function findCandidateMatch(rawName) {
    const normalizedInput = normalizeName(rawName);
    const exactMatch = normalizedAcceptedMap.get(normalizedInput);
    if (exactMatch) {
      return exactMatch;
    }

    let bestMatch = null;
    let bestScore = 0;

    for (const entry of candidateEntries) {
      const score = calculateSimilarity(normalizedInput, entry.normalized);
      if (score >= SIMILARITY_THRESHOLD && score > bestScore) {
        bestScore = score;
        bestMatch = entry;
      }
    }

    return bestMatch;
  }

  /**
   * Menampilkan pesan validasi input jika field masih kosong.
   */
  function showInputError(message) {
    inputError.textContent = message;
    inputShell.classList.remove('is-invalid');
    void inputShell.offsetWidth;
    inputShell.classList.add('is-invalid');
  }

  function clearInputError() {
    inputError.textContent = '';
    inputShell.classList.remove('is-invalid');
  }

  /**
   * Membuka modal dengan animasi fade-in yang halus.
   */
  function openModal(modalEl, focusTarget) {
    if (activeModal && activeModal !== modalEl) {
      closeModal(activeModal, false);
    }

    activeModal = modalEl;
    modalEl.hidden = false;
    modalEl.scrollTop = 0;
    void modalEl.offsetWidth;
    modalEl.classList.add('is-visible');
    document.body.style.overflow = 'hidden';

    if (focusTarget) {
      setTimeout(() => focusTarget.focus(), 80);
    }
  }

  /**
   * Menutup modal dengan animasi fade-out.
   */
  function closeModal(modalEl, restoreInputFocus = true) {
    if (!modalEl || modalEl.hidden) return;

    modalEl.classList.remove('is-visible');
    if (activeModal === modalEl) {
      activeModal = null;
      document.body.style.overflow = '';
    }

    const finalizeClose = () => {
      modalEl.hidden = true;
      modalEl.removeEventListener('transitionend', onTransitionEnd);
      if (restoreInputFocus) {
        nameInput.focus();
      }
    };

    const onTransitionEnd = (event) => {
      if (event.target === modalEl) {
        finalizeClose();
      }
    };

    modalEl.addEventListener('transitionend', onTransitionEnd);
    setTimeout(finalizeClose, 380);
  }

  /**
   * Menampilkan state diterima: VIP Boarding Pass + efek confetti.
   */
  function showAcceptedState(typedName) {
    passengerNameEl.textContent = typedName;
    passSerialEl.textContent = '2027.HIMA-BIO07';

    openModal(acceptedModal, closeAcceptedBtn);
    launchConfetti();
  }

  /**
   * Menampilkan state tidak ditemukan dengan aman (tanpa innerHTML mentah).
   */
  function showNotFoundState(typedName) {
    notFoundTextEl.replaceChildren(
      document.createTextNode('Maaf, data untuk nama '),
      (() => {
        const strong = document.createElement('strong');
        strong.textContent = typedName;
        return strong;
      })(),
      document.createTextNode(
        ' tidak ditemukan. Pastikan kamu mengetik ejaan nama dengan benar sesuai data pendaftaran.'
      )
    );

    openModal(notFoundModal, retryBtn);
  }

  /**
   * Efek perayaan Confetti menggunakan HTML5 Canvas.
   */
  function launchConfetti() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    if (confettiAnimId) {
      cancelAnimationFrame(confettiAnimId);
      confettiAnimId = null;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    confettiCanvas.width = width * dpr;
    confettiCanvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#F7DF87', '#D4AF37', '#FFF4C8', '#2E7D4E', '#6BE39B', '#B8891E'];
    const particles = [];

    function createBurst(originX, originY, angleMin, angleMax, count) {
      for (let i = 0; i < count; i++) {
        const angle = angleMin + Math.random() * (angleMax - angleMin);
        const speed = 6 + Math.random() * 11;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          sizeW: 6 + Math.random() * 6,
          sizeH: 4 + Math.random() * 5,
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.24,
          tilt: Math.random() * Math.PI,
          tiltSpeed: 0.08 + Math.random() * 0.1,
          gravity: 0.24 + Math.random() * 0.08,
          drag: 0.985,
          alpha: 1
        });
      }
    }

    // Burst dari kiri, kanan, dan tengah atas untuk efek meriah di desktop & mobile
    createBurst(width * 0.15, height * 0.72, -Math.PI * 0.45, -Math.PI * 0.15, 55);
    createBurst(width * 0.85, height * 0.72, -Math.PI * 0.85, -Math.PI * 0.55, 55);
    createBurst(width * 0.5, height * 0.22, 0, Math.PI * 2, 50);

    const startTime = performance.now();
    const maxDuration = 4200;

    function render(now) {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);

      let aliveCount = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.tilt += p.tiltSpeed;

        if (elapsed > maxDuration - 1100) {
          p.alpha = Math.max(0, p.alpha - 0.025);
        }

        if (p.alpha > 0.01 && p.y < height + 40) {
          aliveCount++;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.scale(1, Math.cos(p.tilt));
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.sizeW / 2, -p.sizeH / 2, p.sizeW, p.sizeH);
          ctx.restore();
        }
      }

      if (aliveCount > 0 && elapsed < maxDuration) {
        confettiAnimId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
        confettiAnimId = null;
      }
    }

    confettiAnimId = requestAnimationFrame(render);
  }

  function stopConfetti() {
    if (confettiAnimId) {
      cancelAnimationFrame(confettiAnimId);
      confettiAnimId = null;
    }
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }

  // Event Listeners
  nameInput.addEventListener('input', () => {
    if (inputError.textContent) {
      clearInputError();
    }
  });

  statusForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const rawTyped = nameInput.value;
    const trimmedTyped = rawTyped.trim();

    if (!trimmedTyped) {
      showInputError('Silakan masukkan nama lengkapmu terlebih dahulu.');
      nameInput.focus();
      return;
    }

    clearInputError();
    const matched = findCandidateMatch(trimmedTyped);

    if (matched) {
      showAcceptedState(trimmedTyped);
    } else {
      showNotFoundState(trimmedTyped);
    }
  });

  closeAcceptedBtn.addEventListener('click', () => {
    stopConfetti();
    closeModal(acceptedModal);
  });

  retryBtn.addEventListener('click', () => {
    closeModal(notFoundModal);
    nameInput.select();
  });

  [acceptedModal, notFoundModal].forEach((modal) => {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) {
        if (modal === acceptedModal) stopConfetti();
        closeModal(modal);
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activeModal) {
      if (activeModal === acceptedModal) stopConfetti();
      closeModal(activeModal);
    }
  });
})();

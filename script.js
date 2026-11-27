const MUSIC_PATH = 'assets/audio/birthday-song.mp3';
const CELEBRATION_MUSIC_PATH = 'SONAG1.mpeg';

// Add or replace gallery items here; use paths relative to this page.
const memories = [
  { type: 'photo', src: 'assets/images/memory-01.jpeg', alt: 'A favorite birthday memory', caption: 'A moment worth keeping' },
  { type: 'photo', src: 'assets/images/memory-02.jpeg', alt: 'A lovely memory with Sreeja', caption: 'A little bit of lovely' },
  { type: 'photo', src: 'assets/images/memory-03.jpeg', alt: 'A sweet memory with Sreeja', caption: 'The days that make us smile' },
  { type: 'video', src: 'assets/videos/birthday-memory.mp4', fallbackSrc: 'assets/videos/birthday-memory-vp8.webm', caption: 'A memory in motion' },
  { type: 'video', src: 'assets/videos/dance.mp4', caption: 'A little dance moment' },
  { type: 'video', src: 'v1.mp4', caption: 'A favorite video memory' },
  { type: 'video', src: 'v2.mp4', caption: 'Another moment to keep' },
  { type: 'photo', src: 'assets/images/memory-04.jpeg', alt: 'A special memory with Sreeja', caption: 'One for the heart' },
  { type: 'photo', src: 'assets/images/memory-05.jpeg', alt: 'A favorite moment with Sreeja', caption: 'Little things, big feelings' },
  { type: 'photo', src: 'assets/images/memory-06.jpeg', alt: 'A bright memory with Sreeja', caption: 'A day to remember' },
  { type: 'photo', src: 'assets/images/memory-07.jpeg', alt: 'Another lovely memory with Sreeja', caption: 'More memories to come' }
];

const sections = Array.from(document.querySelectorAll('.page-section'));
const navLinks = Array.from(document.querySelectorAll('.site-nav__link'));
const sectionCount = document.querySelector('.section-controls__count');
const toast = document.querySelector('.toast');
const audio = document.querySelector('#birthday-audio');
const musicToggle = document.querySelector('.music-toggle');
const entryScreen = document.querySelector('.entry-screen');
const entryOpenButton = document.querySelector('.entry-button');
const entryConfetti = document.querySelector('.entry-confetti');
const replayButton = document.querySelector('.replay-surprise');
const bloomScreen = document.querySelector('.bloom-screen');
const bloomTree = document.querySelector('.bloom-tree');
const bloomBranches = Array.from(bloomTree.querySelectorAll('.bloom-branch'));
const bloomFlowerField = document.querySelector('.bloom-flower-field');
const bloomPetals = document.querySelector('.bloom-petals');
const siteHeader = document.querySelector('.site-header');
const siteMain = document.querySelector('main');
const sectionControls = document.querySelector('.section-controls');
const heroTitle = document.querySelector('#hero-title');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const photoViewer = document.querySelector('.photo-viewer');
const photoViewerImage = document.querySelector('.photo-viewer__image');
const photoViewerCaption = document.querySelector('.photo-viewer__caption');
const videoViewer = document.querySelector('.video-viewer');
const videoViewerPlayer = document.querySelector('.video-viewer__player');
const videoViewerCaption = document.querySelector('.video-viewer__caption');
const birthdayCelebration = document.querySelector('.birthday-celebration');
const birthdayStepElements = Array.from(birthdayCelebration.querySelectorAll('[data-birthday-step]'));
const birthdayCountdown = birthdayCelebration.querySelector('.celebration-countdown');
const birthdayCountdownNumber = birthdayCelebration.querySelector('.celebration-countdown__number');
const birthdayMicrophoneButton = birthdayCelebration.querySelector('[data-enable-microphone]');
const birthdayMicrophoneStatus = birthdayCelebration.querySelector('[data-microphone-status]');
const birthdayMusicButton = birthdayCelebration.querySelector('.celebration-music');
const birthdayConfetti = birthdayCelebration.querySelector('.celebration-confetti');
const birthdayCakeKnife = birthdayCelebration.querySelector('.cake-knife');
let toastTimer;
let autoplayBlocked = false;
let entryTimers = [];
let resumeMusicAfterVideo = false;
let birthdayTimer;
let birthdayStarted = false;
let microphoneStream;
let microphoneContext;
let microphoneSource;
let microphoneFrame;
let microphoneRequestId = 0;
let knifeDragStart;
let celebrationMusicActive = false;

function updateBloomViewBox() {
  bloomTree.setAttribute('viewBox', window.innerWidth <= 600 ? '210 0 580 820' : '0 0 1000 820');
}

function prepareBloomBranches() {
  bloomBranches.forEach((branch) => {
    const length = branch.getTotalLength();
    branch.style.strokeDasharray = `${length}`;
    branch.style.strokeDashoffset = `${length}`;
    branch.style.setProperty('--branch-delay', `${branch.dataset.delay}s`);
    branch.style.setProperty('--branch-duration', branch.classList.contains('bloom-trunk') ? '2.2s' : '1.25s');
  });
}

function createBloomFlowers() {
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const outline = Array.from({ length: 360 }, (_, index) => {
    const angle = (index / 360) * Math.PI * 2;
    const x = 16 * Math.sin(angle) ** 3;
    const y = 13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle);
    return { x: x / 16, y: y / 17 };
  });
  const isInsideHeart = (x, y) => {
    let inside = false;
    for (let index = 0, previous = outline.length - 1; index < outline.length; previous = index, index += 1) {
      const currentPoint = outline[index];
      const previousPoint = outline[previous];
      const crossesRay = (currentPoint.y > y) !== (previousPoint.y > y);
      const crossingX = ((previousPoint.x - currentPoint.x) * (y - currentPoint.y)) / (previousPoint.y - currentPoint.y) + currentPoint.x;
      if (crossesRay && x < crossingX) inside = !inside;
    }
    return inside;
  };
  const interiorCount = window.innerWidth <= 600 ? 240 : 320;
  const edgeCount = window.innerWidth <= 600 ? 112 : 144;
  const flowers = [];

  for (let index = 0; index < edgeCount; index += 1) {
    const point = outline[Math.floor((index / edgeCount) * outline.length)];
    flowers.push({ x: point.x, y: point.y });
  }

  let attempts = 0;
  while (flowers.length < interiorCount + edgeCount && attempts < interiorCount * 30) {
    attempts += 1;
    const x = Math.random() * 2.2 - 1.1;
    const y = Math.random() * 1.55 - 1.08;
    if (isInsideHeart(x, y)) flowers.push({ x, y });
  }

  flowers.sort((first, second) => Math.hypot(first.x, first.y + 1) - Math.hypot(second.x, second.y + 1));
  const colors = ['#e88eaa', '#d97594', '#f1b6c6', '#f6d2d5', '#c96f88', '#f0a7b9'];
  const fragment = document.createDocumentFragment();

  flowers.forEach((point, index) => {
    const flower = document.createElementNS(svgNamespace, 'g');
    const petals = document.createElementNS(svgNamespace, 'g');
    const scale = 0.72 + Math.random() * 0.42;
    const rotation = Math.random() * 360;
    const x = 500 + point.x * 290;
    const y = 335 - point.y * 310;
    flower.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rotation.toFixed(1)}) scale(${scale.toFixed(2)})`);
    petals.setAttribute('class', 'bloom-flower__petals');
    petals.style.setProperty('--flower-delay', `${(0.18 + (index / flowers.length) * 3.8).toFixed(2)}s`);
    petals.style.setProperty('--flower-color', colors[Math.floor(Math.random() * colors.length)]);

    for (let petalIndex = 0; petalIndex < 5; petalIndex += 1) {
      const angle = (petalIndex / 5) * Math.PI * 2;
      const petal = document.createElementNS(svgNamespace, 'circle');
      petal.setAttribute('class', 'bloom-flower__petal');
      petal.setAttribute('cx', (Math.cos(angle) * 2.8).toFixed(2));
      petal.setAttribute('cy', (Math.sin(angle) * 2.8).toFixed(2));
      petal.setAttribute('r', '2.3');
      petals.append(petal);
    }

    const center = document.createElementNS(svgNamespace, 'circle');
    center.setAttribute('class', 'bloom-flower__center');
    center.setAttribute('r', '1.45');
    petals.append(center);
    flower.append(petals);
    fragment.append(flower);
  });

  bloomFlowerField.replaceChildren(fragment);
}

function createBloomPetals() {
  const count = window.innerWidth <= 600 ? 14 : 22;
  const petals = [];

  for (let index = 0; index < count; index += 1) {
    const petal = document.createElement('span');
    petal.className = 'bloom-petal';
    petal.style.setProperty('--left', `${Math.random() * 100}%`);
    petal.style.setProperty('--width', `${7 + Math.random() * 7}px`);
    petal.style.setProperty('--angle', `${Math.random() * 360}deg`);
    petal.style.setProperty('--drift', `${Math.random() * 150 - 75}px`);
    petal.style.setProperty('--delay', `${Math.random() * 1.8}s`);
    petal.style.setProperty('--duration', `${5.4 + Math.random() * 1.3}s`);
    petals.push(petal);
  }

  bloomPetals.replaceChildren(...petals);
}

function startBloomAnimation() {
  bloomScreen.classList.remove('is-active', 'is-exiting', 'is-growing', 'is-dismissed');
  bloomScreen.setAttribute('aria-hidden', 'false');
  prepareBloomBranches();
  createBloomFlowers();
  createBloomPetals();
  bloomScreen.classList.add('is-active', 'is-growing');
  window.requestAnimationFrame(() => bloomScreen.focus({ preventScroll: true }));

  const bloomDuration = prefersReducedMotion ? 2400 : 8600;
  const fadeDuration = prefersReducedMotion ? 0 : 1150;
  entryTimers.push(window.setTimeout(() => {
    bloomScreen.classList.add('is-exiting');
    bloomScreen.setAttribute('aria-hidden', 'true');
    setWebsiteLocked(false);
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#home`);
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    document.body.classList.add('website-revealing');
    heroTitle.focus({ preventScroll: true });
  }, bloomDuration));
  entryTimers.push(window.setTimeout(() => {
    bloomScreen.classList.remove('is-active', 'is-exiting', 'is-growing');
    bloomScreen.classList.add('is-dismissed');
    bloomFlowerField.replaceChildren();
    bloomPetals.replaceChildren();
    document.body.classList.remove('website-revealing');
    entryOpenButton.disabled = false;
    entryTimers = [];
  }, bloomDuration + fadeDuration));
}

updateBloomViewBox();
prepareBloomBranches();
window.addEventListener('resize', updateBloomViewBox);

function addVideoSources(video, memory) {
  [
    { src: memory.src, type: 'video/mp4' },
    { src: memory.fallbackSrc, type: 'video/webm' }
  ].filter((source) => source.src).forEach((source) => {
    const sourceElement = document.createElement('source');
    sourceElement.src = source.src;
    sourceElement.type = source.type;
    video.append(sourceElement);
  });
}

function openPhoto(image) {
  photoViewerImage.src = image.currentSrc || image.src;
  photoViewerImage.alt = image.alt;
  photoViewerCaption.textContent = image.closest('.memory-card')?.querySelector('.memory-card__caption')?.textContent || image.alt;
  photoViewer.showModal();
}

function openVideo(memory) {
  resumeMusicAfterVideo = !audio.paused;
  if (resumeMusicAfterVideo) audio.pause();

  videoViewerPlayer.pause();
  videoViewerPlayer.replaceChildren();
  videoViewerPlayer.muted = false;
  videoViewerPlayer.volume = 1;
  videoViewerPlayer.poster = 'assets/images/memory-03.jpeg';
  videoViewerCaption.textContent = memory.caption;
  addVideoSources(videoViewerPlayer, memory);
  videoViewerPlayer.load();
  videoViewer.showModal();
  videoViewerPlayer.play().catch(() => {
    showToast('If playback does not start, tap Play in the open video player.');
    resumeBackgroundMusic();
  });
}

function resumeBackgroundMusic() {
  if (!resumeMusicAfterVideo) return;
  resumeMusicAfterVideo = false;
  audio.play().catch(() => {
    autoplayBlocked = true;
    showToast('Background music could not resume. Tap Play music to continue.');
  });
}

function drawEnvelopeCover(canvas, memoryNumber, label = 'Our Memory') {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;
  const width = Math.max(1, canvas.offsetWidth || bounds.width);
  const height = Math.max(1, canvas.offsetHeight || bounds.height);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  canvas.dataset.renderWidth = String(width);
  canvas.dataset.renderHeight = String(height);

  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const palettes = [
    ['#f8dce2', '#f4cbd7', '#fff1e9'],
    ['#f4e3df', '#f6d2d3', '#fff4ea'],
    ['#e9e1f1', '#dcd2eb', '#fbf2f5'],
    ['#fae7d8', '#f3d9d4', '#fff4e9']
  ];
  const [paper, flap, highlight] = palettes[(memoryNumber - 1) % palettes.length];
  const gradient = context.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, paper);
  gradient.addColorStop(1, highlight);
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  context.strokeStyle = 'rgba(255, 255, 255, .76)';
  context.lineWidth = 1;
  context.strokeRect(9, 9, width - 18, height - 18);

  context.fillStyle = flap;
  context.beginPath();
  context.moveTo(0, 0);
  context.lineTo(width, 0);
  context.lineTo(width / 2, height * .63);
  context.closePath();
  context.fill();

  context.fillStyle = 'rgba(255, 248, 243, .46)';
  context.beginPath();
  context.moveTo(0, height);
  context.lineTo(width * .5, height * .54);
  context.lineTo(width, height);
  context.closePath();
  context.fill();

  context.strokeStyle = 'rgba(172, 105, 127, .22)';
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(0, height);
  context.lineTo(width * .5, height * .54);
  context.lineTo(width, height);
  context.moveTo(0, 0);
  context.lineTo(width * .5, height * .63);
  context.lineTo(width, 0);
  context.stroke();

  context.textAlign = 'center';
  context.fillStyle = '#9b6276';
  context.font = `italic ${Math.max(14, width * .063)}px Georgia, serif`;
  context.fillText(`${label} ${String(memoryNumber).padStart(2, '0')}`, width / 2, height * .3);
  context.fillStyle = 'rgba(172, 105, 127, .72)';
  context.font = `${Math.max(13, width * .06)}px Georgia, serif`;
  context.fillText('✿   ♥   ✿', width / 2, height * .42);

  const sealY = height * .68;
  const sealRadius = Math.min(23, width * .09);
  const seal = context.createRadialGradient(width / 2 - 5, sealY - 6, 2, width / 2, sealY, sealRadius);
  seal.addColorStop(0, '#d98598');
  seal.addColorStop(1, '#a84e6b');
  context.fillStyle = seal;
  context.beginPath();
  context.arc(width / 2, sealY, sealRadius, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#fff2f1';
  context.font = `${sealRadius * 1.15}px Georgia, serif`;
  context.fillText('♥', width / 2, sealY + sealRadius * .37);

  context.fillStyle = 'rgba(111, 73, 89, .78)';
  context.font = `italic ${Math.max(8, Math.min(12, width * .042))}px Georgia, serif`;
  context.fillText('Scratch it on the envelope', width / 2, height * .91);
  return context;
}

function enableEnvelopeScratch(canvas, memoryNumber, onReveal, label = 'Our Memory') {
  const context = drawEnvelopeCover(canvas, memoryNumber, label);
  let isScratching = false;
  let isRevealed = false;

  const scratchAt = (event) => {
    const bounds = canvas.getBoundingClientRect();
    const scaleX = Number(canvas.dataset.renderWidth) / bounds.width;
    const scaleY = Number(canvas.dataset.renderHeight) / bounds.height;
    const x = (event.clientX - bounds.left) * scaleX;
    const y = (event.clientY - bounds.top) * scaleY;
    const brushSize = 42 * ((scaleX + scaleY) / 2);
    context.globalCompositeOperation = 'destination-out';
    context.lineWidth = brushSize;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.lineTo(x, y);
    context.stroke();
    context.beginPath();
    context.arc(x, y, brushSize / 2, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(x, y);
  };

  const revealMemory = () => {
    if (isRevealed) return;
    isRevealed = true;
    canvas.closest('.scratch-envelope').classList.add('is-revealed');
    canvas.closest('.memory-card')?.classList.add('is-revealed');
    canvas.setAttribute('aria-label', `${label} ${String(memoryNumber).padStart(2, '0')} revealed`);
    canvas.tabIndex = -1;
    onReveal();
    canvas.addEventListener('transitionend', (event) => {
      if (event.propertyName === 'opacity') canvas.hidden = true;
    }, { once: true });
  };

  const checkRevealProgress = () => {
    const { width, height } = canvas;
    const pixels = context.getImageData(0, 0, width, height).data;
    const sampleStep = 12;
    let transparentPixels = 0;
    let sampledPixels = 0;

    for (let y = 3; y < height; y += sampleStep) {
      for (let x = 3; x < width; x += sampleStep) {
        sampledPixels += 1;
        if (pixels[(y * width + x) * 4 + 3] < 32) transparentPixels += 1;
      }
    }

    if (transparentPixels / sampledPixels >= .65) revealMemory();
  };

  canvas.addEventListener('pointerdown', (event) => {
    if (isRevealed || (event.pointerType === 'mouse' && event.button !== 0)) return;
    isScratching = true;
    canvas.setPointerCapture(event.pointerId);
    context.beginPath();
    scratchAt(event);
    event.preventDefault();
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!isScratching || isRevealed) return;
    scratchAt(event);
    checkRevealProgress();
    event.preventDefault();
  });
  const stopScratching = (event) => {
    if (!isScratching) return;
    isScratching = false;
    context.beginPath();
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    checkRevealProgress();
  };
  canvas.addEventListener('pointerup', stopScratching);
  canvas.addEventListener('pointercancel', stopScratching);
  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      revealMemory();
    }
  });
}

function enablePhotoViewer(image) {
  image.tabIndex = 0;
  image.setAttribute('role', 'button');
  image.setAttribute('aria-label', `Open photo: ${image.alt}`);
  image.addEventListener('click', () => openPhoto(image));
  image.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openPhoto(image);
    }
  });
}

enablePhotoViewer(document.querySelector('.hero-photo'));
enablePhotoViewer(document.querySelector('.calendar-memory__image'));

document.querySelector('.photo-viewer__close').addEventListener('click', () => photoViewer.close());
photoViewer.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') photoViewer.close();
});
photoViewer.addEventListener('click', (event) => {
  if (event.target === photoViewer) photoViewer.close();
});

document.querySelector('.video-viewer__close').addEventListener('click', () => videoViewer.close());
videoViewer.addEventListener('click', (event) => {
  if (event.target === videoViewer) videoViewer.close();
});
videoViewer.addEventListener('close', () => {
  videoViewerPlayer.pause();
  resumeBackgroundMusic();
});
videoViewerPlayer.addEventListener('play', () => {
  if (!resumeMusicAfterVideo) resumeMusicAfterVideo = !audio.paused;
  if (!audio.paused) audio.pause();
});
videoViewerPlayer.addEventListener('ended', resumeBackgroundMusic);
videoViewerPlayer.addEventListener('error', () => {
  showToast('The video could not load. Open the site with Live Server and try again.');
  resumeBackgroundMusic();
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3600);
}

function setWebsiteLocked(locked) {
  [siteHeader, siteMain, sectionControls].forEach((element) => {
    element.inert = locked;
    if (locked) element.setAttribute('aria-hidden', 'true');
    else element.removeAttribute('aria-hidden');
  });
  document.body.classList.toggle('entry-locked', locked);
}

function setBirthdayStep(step) {
  birthdayStepElements.forEach((element) => {
    element.hidden = element.dataset.birthdayStep !== step;
  });
}

function startBirthdayCelebration() {
  if (birthdayStarted) return;
  birthdayStarted = true;
  birthdayCelebration.dataset.scene = 'entrance';
  birthdayCelebration.classList.remove('is-blown', 'is-cut');
  setBirthdayStep('entrance');
  birthdayTimer = window.setTimeout(() => {
    let remaining = 3;
    birthdayCelebration.dataset.scene = 'countdown';
    setBirthdayStep('countdown');

    const showNextNumber = () => {
      if (remaining === 0) {
        birthdayCelebration.dataset.scene = 'blow';
        setBirthdayStep('blow');
        return;
      }

      birthdayCountdownNumber.textContent = String(remaining);
      birthdayCountdown.classList.remove('is-ticking');
      void birthdayCountdown.offsetWidth;
      birthdayCountdown.classList.add('is-ticking');
      remaining -= 1;
      birthdayTimer = window.setTimeout(showNextNumber, 1000);
    };

    showNextNumber();
  }, prefersReducedMotion ? 500 : 1800);
}

function createBirthdayConfetti() {
  const colors = ['#f5d58b', '#e7a4b8', '#f7d8c6', '#fff5dd', '#bca8d8'];
  const pieces = Array.from({ length: 38 }, (_, index) => {
    const piece = document.createElement('span');
    const isHeart = index % 8 === 0;
    piece.className = isHeart ? 'celebration-confetti-piece celebration-confetti-piece--heart' : 'celebration-confetti-piece';
    piece.style.setProperty('--confetti-x', `${Math.random() * 100}%`);
    piece.style.setProperty('--confetti-size', `${isHeart ? 12 + Math.random() * 8 : 5 + Math.random() * 7}px`);
    piece.style.setProperty('--confetti-color', colors[Math.floor(Math.random() * colors.length)]);
    piece.style.setProperty('--confetti-delay', `${Math.random() * .65}s`);
    piece.style.setProperty('--confetti-duration', `${2.8 + Math.random() * 1.6}s`);
    piece.style.setProperty('--confetti-drift', `${Math.random() * 160 - 80}px`);
    piece.style.setProperty('--confetti-turn', `${Math.random() * 720 - 360}deg`);
    if (isHeart) piece.textContent = '♥';
    return piece;
  });
  birthdayConfetti.replaceChildren(...pieces);
}

function stopCandleMicrophone() {
  microphoneRequestId += 1;
  if (microphoneFrame) window.cancelAnimationFrame(microphoneFrame);
  microphoneFrame = undefined;
  if (microphoneSource) microphoneSource.disconnect();
  microphoneSource = undefined;
  if (microphoneStream) microphoneStream.getTracks().forEach((track) => track.stop());
  microphoneStream = undefined;
  const context = microphoneContext;
  microphoneContext = undefined;
  if (context && context.state !== 'closed') {
    context.close().catch((error) => {
      showToast(`Microphone audio could not close cleanly: ${error.message}`);
    });
  }
  birthdayMicrophoneButton.setAttribute('aria-pressed', 'false');
  birthdayMicrophoneButton.disabled = false;
  birthdayMicrophoneButton.textContent = 'Enable microphone';
}

async function enableCandleMicrophone() {
  if (microphoneStream) {
    stopCandleMicrophone();
    birthdayMicrophoneStatus.textContent = 'Microphone off — use the Blow Candle button, or enable it again.';
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    birthdayMicrophoneStatus.textContent = 'Microphone input is not available here — use the Blow Candle button.';
    showToast('Microphone input is unavailable. The Blow Candle button is ready to use.');
    return;
  }

  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    birthdayMicrophoneStatus.textContent = 'Microphone detection is not supported here — use the Blow Candle button.';
    showToast('Microphone detection is not supported in this browser.');
    return;
  }

  birthdayMicrophoneButton.disabled = true;
  birthdayMicrophoneStatus.textContent = 'Waiting for microphone permission…';
  const requestId = ++microphoneRequestId;

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (requestId !== microphoneRequestId || birthdayCelebration.dataset.scene !== 'blow') {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    microphoneStream = stream;
    microphoneContext = new AudioContextConstructor();
    if (microphoneContext.state === 'suspended') await microphoneContext.resume();
    microphoneSource = microphoneContext.createMediaStreamSource(microphoneStream);
    const analyser = microphoneContext.createAnalyser();
    analyser.fftSize = 1024;
    microphoneSource.connect(analyser);
    const samples = new Uint8Array(analyser.fftSize);
    let consecutiveLoudFrames = 0;
    birthdayMicrophoneButton.disabled = false;
    birthdayMicrophoneButton.textContent = 'Stop microphone';
    birthdayMicrophoneButton.setAttribute('aria-pressed', 'true');
    birthdayMicrophoneStatus.textContent = 'Give a gentle, steady blow toward your microphone.';

    const detectBlow = () => {
      if (!microphoneContext || !microphoneStream) return;
      analyser.getByteTimeDomainData(samples);
      let total = 0;
      for (let index = 0; index < samples.length; index += 1) {
        const sample = (samples[index] - 128) / 128;
        total += sample * sample;
      }
      const volume = Math.sqrt(total / samples.length);
      consecutiveLoudFrames = volume > .075 ? consecutiveLoudFrames + 1 : 0;
      if (consecutiveLoudFrames >= 4) {
        blowOutCandle();
        return;
      }
      microphoneFrame = window.requestAnimationFrame(detectBlow);
    };

    microphoneFrame = window.requestAnimationFrame(detectBlow);
  } catch (error) {
    stopCandleMicrophone();
    birthdayMicrophoneStatus.textContent = 'Microphone permission was not available — use the Blow Candle button instead.';
    showToast('Microphone access was not available. The Blow Candle button will still work.');
  }
}

function blowOutCandle() {
  if (birthdayCelebration.dataset.scene !== 'blow') return;
  window.clearTimeout(birthdayTimer);
  stopCandleMicrophone();
  birthdayCelebration.classList.add('is-blown');
  birthdayCelebration.dataset.scene = 'greeting';
  setBirthdayStep('greeting');
  createBirthdayConfetti();
  birthdayTimer = window.setTimeout(startCakeCutting, prefersReducedMotion ? 2800 : 4300);
}

function startCakeCutting() {
  birthdayCelebration.dataset.scene = 'cutting';
  setBirthdayStep('cut');
  birthdayCakeKnife.style.transform = '';
}

function cutBirthdayCake() {
  if (birthdayCelebration.dataset.scene !== 'cutting' || birthdayCelebration.classList.contains('is-cutting')) return;
  window.clearTimeout(birthdayTimer);
  birthdayCakeKnife.style.transform = '';
  birthdayCelebration.classList.add('is-cutting');
  birthdayTimer = window.setTimeout(finishBirthdayCakeCut, prefersReducedMotion ? 0 : 650);
}

function finishBirthdayCakeCut() {
  birthdayCelebration.classList.remove('is-cutting');
  birthdayCelebration.classList.add('is-cut');
  birthdayCelebration.dataset.scene = 'slice';
  setBirthdayStep('slice');
  createBirthdayConfetti();
  birthdayTimer = window.setTimeout(() => {
    birthdayCelebration.dataset.scene = 'final';
    setBirthdayStep('final');
  }, prefersReducedMotion ? 1200 : 3100);
}

function updateCelebrationMusicButton() {
  const label = birthdayMusicButton.querySelector('.celebration-music__label');
  const isMuted = audio.muted;
  const action = isMuted ? 'Unmute music' : audio.paused ? 'Play music' : 'Mute music';
  label.textContent = action;
  birthdayMusicButton.setAttribute('aria-label', `${action === 'Play music' ? 'Play' : action === 'Mute music' ? 'Mute' : 'Unmute'} birthday music`);
  birthdayMusicButton.setAttribute('aria-pressed', String(isMuted));
}

function startCelebrationMusic() {
  if (celebrationMusicActive) return;
  celebrationMusicActive = true;
  audio.pause();
  audio.src = CELEBRATION_MUSIC_PATH;
  audio.load();
  audio.play().catch(() => {
    autoplayBlocked = true;
    updateCelebrationMusicButton();
    showToast('Song 1 could not start automatically. Tap Play music to hear it.');
  });
}

function restorePreviousMusic() {
  if (!celebrationMusicActive) return;
  celebrationMusicActive = false;
  const page6Section = document.querySelector('#page6');
  if (page6Section && page6Section.dataset.musicActive === 'true') return;
  audio.pause();
  audio.src = MUSIC_PATH;
  audio.load();
  audio.play().catch(() => {
    autoplayBlocked = true;
    updateCelebrationMusicButton();
    showToast('The previous background music could not start. Tap Play music to resume it.');
  });
}

function resetBirthdayCelebration() {
  window.clearTimeout(birthdayTimer);
  birthdayTimer = undefined;
  stopCandleMicrophone();
  restorePreviousMusic();
  birthdayStarted = false;
  birthdayCelebration.dataset.scene = 'idle';
  birthdayCelebration.classList.remove('is-blown', 'is-cut', 'is-cutting');
  setBirthdayStep('entrance');
  birthdayCountdownNumber.textContent = '3';
  birthdayCountdown.classList.remove('is-ticking');
  birthdayMicrophoneStatus.textContent = 'Or use your microphone to blow it out.';
  birthdayConfetti.replaceChildren();
  birthdayCakeKnife.style.transform = '';
  birthdayCakeKnife.style.transition = '';
  knifeDragStart = undefined;
}

async function toggleCelebrationMusic() {
  if (!audio.paused && !audio.muted) {
    audio.muted = true;
    updateCelebrationMusicButton();
    return;
  }

  audio.muted = false;
  try {
    await audio.play();
  } catch (error) {
    updateCelebrationMusicButton();
    showToast(celebrationMusicActive
      ? 'Song 1 could not start. Check SONAG1.mpeg and try again.'
      : 'Birthday music could not start. Check birthday-song.mp3 and try again.');
  }
}

function continueExistingWebsite() {
  stopCandleMicrophone();
  restorePreviousMusic();
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#home`);
  goToSection(0);
}

function createEntryConfetti() {
  const colors = ['#c5a255', '#e3b4c3', '#f4d988', '#fffdf8', '#d9829d'];
  const pieces = [];

  for (let index = 0; index < 58; index += 1) {
    const isHeart = index % 5 === 0;
    const piece = document.createElement('span');
    piece.className = isHeart ? 'entry-confetti-piece entry-confetti-piece--heart' : 'entry-confetti-piece';
    piece.style.setProperty('--x', `${Math.random() * 100}%`);
    piece.style.setProperty('--color', colors[Math.floor(Math.random() * colors.length)]);
    piece.style.setProperty('--size', `${isHeart ? 12 + Math.random() * 10 : 4 + Math.random() * 7}px`);
    piece.style.setProperty('--delay', `${Math.random() * 0.65}s`);
    piece.style.setProperty('--duration', `${1.6 + Math.random() * 1.4}s`);
    piece.style.setProperty('--drift', `${Math.random() * 150 - 75}px`);
    piece.style.setProperty('--turn', `${Math.random() * 720 - 360}deg`);
    piece.style.setProperty('--radius', Math.random() > 0.5 ? '50%' : '1px');
    piece.style.setProperty('--start-y', `${45 + Math.random() * 35}%`);
    if (isHeart) piece.textContent = '♥';
    pieces.push(piece);
  }

  entryConfetti.replaceChildren(...pieces);
}

function openSurprise() {
  if (entryScreen.classList.contains('is-opening')) return;

  entryOpenButton.disabled = true;
  entryScreen.classList.add('is-opening');
  createEntryConfetti();
  if (audio.paused && autoplayBlocked) toggleMusic();

  const revealDelay = prefersReducedMotion ? 0 : 1100;
  const finishDelay = prefersReducedMotion ? 0 : 2050;
  entryTimers.push(window.setTimeout(() => {
    entryScreen.classList.add('is-exiting');
  }, revealDelay));
  entryTimers.push(window.setTimeout(() => {
    entryScreen.classList.remove('is-opening', 'is-exiting');
    entryScreen.classList.add('is-dismissed');
    entryScreen.setAttribute('aria-hidden', 'true');
    entryConfetti.replaceChildren();
    startBloomAnimation();
  }, finishDelay));
}

function replaySurprise() {
  entryTimers.forEach((timer) => window.clearTimeout(timer));
  entryTimers = [];
  entryConfetti.replaceChildren();
  bloomFlowerField.replaceChildren();
  bloomPetals.replaceChildren();
  entryOpenButton.disabled = false;
  entryScreen.classList.remove('is-opening', 'is-exiting', 'is-dismissed');
  entryScreen.removeAttribute('aria-hidden');
  bloomScreen.classList.remove('is-active', 'is-exiting', 'is-growing', 'is-dismissed');
  bloomScreen.setAttribute('aria-hidden', 'true');
  bloomBranches.forEach((branch) => {
    const length = branch.getTotalLength();
    branch.style.strokeDashoffset = `${length}`;
  });
  document.body.classList.remove('website-revealing');
  setWebsiteLocked(true);
  window.scrollTo({ top: 0, behavior: 'auto' });
  entryOpenButton.focus();
}

entryOpenButton.addEventListener('click', openSurprise);
replayButton.addEventListener('click', replaySurprise);

function buildCalendar() {
  const calendar = document.querySelector('#calendar-days');
  const weekdayOffset = new Date(2026, 10, 1).getDay();
  const daysInMonth = new Date(2026, 11, 0).getDate();

  for (let blank = 0; blank < weekdayOffset; blank += 1) {
    const emptyCell = document.createElement('span');
    emptyCell.className = 'calendar-day calendar-day--empty';
    emptyCell.setAttribute('role', 'presentation');
    calendar.append(emptyCell);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateCell = document.createElement('button');
    dateCell.className = day === 28 ? 'calendar-day calendar-day--birthday' : 'calendar-day';
    dateCell.type = 'button';
    dateCell.setAttribute('role', 'gridcell');
    dateCell.setAttribute('aria-label', day === 28 ? 'November 28, 2026 — Sreeja’s birthday' : `November ${day}, 2026`);
    dateCell.textContent = String(day);
    if (day === 28) {
      dateCell.setAttribute('aria-current', 'date');
      dateCell.addEventListener('click', () => showToast('November 28 — the day we celebrate you, Sreeja. ♥'));
    }
    calendar.append(dateCell);
  }
}

function buildGallery() {
  const gallery = document.querySelector('#memory-gallery');
  memories.forEach((memory, index) => {
    const card = document.createElement('figure');
    card.className = 'memory-card memory-card--envelope';

    const envelope = document.createElement('div');
    envelope.className = 'memory-envelope scratch-envelope';

    const image = document.createElement('img');
    image.className = 'memory-envelope__photo';
    image.src = memory.type === 'photo' ? memory.src : 'assets/images/memory-03.jpeg';
    image.alt = memory.type === 'photo' ? memory.alt : '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.setAttribute('aria-hidden', 'true');
    image.tabIndex = -1;
    envelope.append(image);

    let playButton;
    if (memory.type === 'video') {
      playButton = document.createElement('button');
      playButton.className = 'memory-video-open';
      playButton.type = 'button';
      playButton.hidden = true;
      playButton.disabled = true;
      playButton.setAttribute('aria-label', `Play video: ${memory.caption}`);
      const playIcon = document.createElement('span');
      playIcon.className = 'memory-video-open__icon';
      playIcon.setAttribute('aria-hidden', 'true');
      playIcon.textContent = '▶';
      playButton.append(playIcon);
      playButton.addEventListener('click', () => openVideo(memory));
      envelope.append(playButton);
    }

    const cover = document.createElement('canvas');
    cover.className = 'memory-envelope__cover';
    cover.setAttribute('role', 'button');
    cover.setAttribute('aria-label', `Scratch to reveal memory ${String(index + 1).padStart(2, '0')}`);
    cover.tabIndex = 0;
    envelope.append(cover);
    card.append(envelope);

    const caption = document.createElement('figcaption');
    caption.className = 'memory-card__caption';
    caption.textContent = memory.caption;
    caption.setAttribute('aria-live', 'polite');
    card.append(caption);

    const downloadLink = document.createElement('a');
    downloadLink.className = 'memory-download';
    downloadLink.href = memory.src;
    downloadLink.download = memory.src.split('/').pop();
    downloadLink.textContent = `Download ${memory.type} ↓`;
    downloadLink.setAttribute('aria-label', `Download ${memory.type}: ${memory.caption}`);
    downloadLink.hidden = true;
    card.append(downloadLink);

    gallery.append(card);

    window.requestAnimationFrame(() => enableEnvelopeScratch(cover, index + 1, () => {
      downloadLink.hidden = false;
      if (memory.type === 'video') {
        playButton.hidden = false;
        playButton.disabled = false;
      } else {
        image.removeAttribute('aria-hidden');
        image.tabIndex = 0;
        image.setAttribute('role', 'button');
        image.setAttribute('aria-label', `Open photo: ${image.alt}`);
        enablePhotoViewer(image);
      }
    }));
  });
}

function buildWishEnvelopes() {
  document.querySelectorAll('.little-wish-card').forEach((wishCard, index) => {
    const wishText = wishCard.querySelector('p');
    wishText.setAttribute('aria-hidden', 'true');
    wishCard.classList.add('scratch-envelope', 'little-wish-envelope');

    const cover = document.createElement('canvas');
    cover.className = 'memory-envelope__cover';
    cover.setAttribute('role', 'button');
    cover.setAttribute('aria-label', `Scratch to reveal little wish ${String(index + 1).padStart(2, '0')}`);
    cover.tabIndex = 0;
    wishCard.append(cover);

    window.requestAnimationFrame(() => enableEnvelopeScratch(cover, index + 1, () => {
      wishText.removeAttribute('aria-hidden');
    }, 'Little Wish'));
  });
}

function goToSection(index) {
  const targetIndex = Math.max(0, Math.min(sections.length - 1, index));
  sections[targetIndex].scrollIntoView({ behavior: 'smooth', block: 'start' });
}

birthdayCelebration.querySelector('[data-blow-candle]').addEventListener('click', blowOutCandle);
birthdayMicrophoneButton.addEventListener('click', enableCandleMicrophone);
birthdayCelebration.querySelector('[data-cut-cake]').addEventListener('click', cutBirthdayCake);
birthdayMusicButton.addEventListener('click', toggleCelebrationMusic);
birthdayCelebration.querySelector('[data-continue-celebration]').addEventListener('click', continueExistingWebsite);
birthdayCakeKnife.addEventListener('click', cutBirthdayCake);
birthdayCakeKnife.addEventListener('pointerdown', (event) => {
  if (birthdayCelebration.dataset.scene !== 'cutting') return;
  knifeDragStart = { x: event.clientX, y: event.clientY };
  birthdayCakeKnife.setPointerCapture(event.pointerId);
  birthdayCakeKnife.style.transition = 'none';
  event.preventDefault();
});
birthdayCakeKnife.addEventListener('pointermove', (event) => {
  if (!knifeDragStart || birthdayCelebration.dataset.scene !== 'cutting') return;
  const deltaX = event.clientX - knifeDragStart.x;
  const deltaY = event.clientY - knifeDragStart.y;
  birthdayCakeKnife.style.transform = `translate3d(${deltaX}px, ${deltaY}px, 0) rotate(-30deg)`;
  if (deltaX < -90 && Math.abs(deltaY) < 120) {
    knifeDragStart = undefined;
    birthdayCelebration.classList.remove('is-cutting');
    cutBirthdayCake();
  }
});
const finishKnifeDrag = (event) => {
  if (!knifeDragStart) return;
  knifeDragStart = undefined;
  if (birthdayCakeKnife.hasPointerCapture(event.pointerId)) birthdayCakeKnife.releasePointerCapture(event.pointerId);
  birthdayCakeKnife.style.transition = 'transform .28s ease';
  birthdayCakeKnife.style.transform = '';
};
birthdayCakeKnife.addEventListener('pointerup', finishKnifeDrag);
birthdayCakeKnife.addEventListener('pointercancel', finishKnifeDrag);
audio.addEventListener('play', updateCelebrationMusicButton);
audio.addEventListener('pause', updateCelebrationMusicButton);
audio.addEventListener('volumechange', updateCelebrationMusicButton);
updateCelebrationMusicButton();

document.querySelectorAll('.section-control').forEach((button) => {
  button.addEventListener('click', () => {
    const activeIndex = sections.findIndex((section) => section.classList.contains('is-current'));
    const currentIndex = activeIndex === -1 ? 0 : activeIndex;
    goToSection(currentIndex + Number(button.dataset.direction));
  });
});

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) {
      if (entry.target === birthdayCelebration) resetBirthdayCelebration();
      return;
    }
    if (entry.target === birthdayCelebration) {
      startCelebrationMusic();
      startBirthdayCelebration();
    } else stopCandleMicrophone();
    const index = sections.indexOf(entry.target);
    entry.target.classList.add('is-current');
    sections.filter((section) => section !== entry.target).forEach((section) => section.classList.remove('is-current'));
    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${entry.target.id}`;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    sectionCount.innerHTML = `${String(index + 1).padStart(2, '0')} <i>/</i> ${String(sections.length).padStart(2, '0')}`;
  });
}, { threshold: 0.35 });

sections.forEach((section) => sectionObserver.observe(section));

async function toggleMusic() {
  if (!videoViewerPlayer.paused && !videoViewerPlayer.ended) {
    showToast('Birthday music will resume when the video ends.');
    return;
  }

  if (audio.paused) {
    try {
      await audio.play();
    } catch (error) {
      showToast(celebrationMusicActive
        ? 'Song 1 could not start. Check SONAG1.mpeg and try again.'
        : 'Music could not start. Check birthday-song.mp3 and try again.');
    }
  } else {
    audio.pause();
  }
}

musicToggle.addEventListener('click', toggleMusic);
audio.addEventListener('play', () => {
  autoplayBlocked = false;
  musicToggle.classList.add('is-playing');
  musicToggle.setAttribute('aria-pressed', 'true');
  musicToggle.setAttribute('aria-label', 'Pause birthday music');
  musicToggle.querySelector('.music-toggle__label').textContent = 'Pause music';
});
audio.addEventListener('pause', () => {
  musicToggle.classList.remove('is-playing');
  musicToggle.setAttribute('aria-pressed', 'false');
  musicToggle.setAttribute('aria-label', 'Play birthday music');
  musicToggle.querySelector('.music-toggle__label').textContent = 'Play music';
});

buildCalendar();
buildGallery();
buildWishEnvelopes();

// Browsers may block autoplay; the visible music control remains available as a fallback.
audio.src = MUSIC_PATH;
audio.play().catch(() => {
  autoplayBlocked = true;
  showToast('Your browser blocked autoplay. Tap Play music to start the soundtrack.');
});
entryOpenButton.focus();

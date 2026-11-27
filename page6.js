// Change this four-digit code and letter to personalize page 6.
const PAGE6_SECRET_PASSCODE = '1428';
const PAGE6_BACKGROUND_MUSIC_PATH = 'sing.mpeg';
const PAGE6_LETTER_TEXT = `My dearest Sreeja,

I hope this birthday brings you all the little joys you deserve. May your days be bright, your wishes find their way to you, and may you always remember how deeply loved you are.

Keep being your wonderful self. The world is lovelier with you in it.

With all my love,`;
const PAGE6_MEMORIES = [
  { type: 'photo', src: 'assets/images/memory-01.jpeg', alt: 'A favorite birthday memory', caption: 'A moment worth keeping' },
  { type: 'photo', src: 'assets/images/memory-02.jpeg', alt: 'A sweet memory with Sreeja', caption: 'A little bit of lovely' },
  { type: 'photo', src: 'assets/images/memory-03.jpeg', alt: 'A happy memory with Sreeja', caption: 'The days that make us smile' },
  { type: 'photo', src: 'assets/images/memory-04.jpeg', alt: 'A special memory with Sreeja', caption: 'One for the heart' },
  { type: 'photo', src: 'assets/images/memory-05.jpeg', alt: 'A favorite moment with Sreeja', caption: 'Little things, big feelings' },
  { type: 'photo', src: 'assets/images/memory-06.jpeg', alt: 'A bright memory with Sreeja', caption: 'A day to remember' },
  { type: 'photo', src: 'assets/images/memory-07.jpeg', alt: 'Another lovely memory with Sreeja', caption: 'More memories to keep' },
  { type: 'video', src: 'v.mp4', caption: 'A memory in motion' },
  { type: 'video', src: 'v1.mp4', caption: 'A little dance moment' },
  { type: 'video', src: 'v2.mp4', caption: 'A favorite video memory' },
  { type: 'video', src: 'dance.mp4', caption: 'A moment to smile about' }
];

const page6Root = document.querySelector('#page6');
const page6Screens = Array.from(page6Root.querySelectorAll('[data-page6-screen]:not([data-page6-skip])'));
const page6ProgressLabel = page6Root.querySelector('[data-page6-progress]');
const page6ProgressBar = page6Root.querySelector('[data-page6-progress-bar]');
const page6CodeDisplay = page6Root.querySelector('[data-page6-code]');
const page6Feedback = page6Root.querySelector('[data-page6-feedback]');
const page6LockScreen = page6Root.querySelector('[data-page6-screen="lock"]');
const page6Confetti = page6Root.querySelector('[data-page6-confetti]');
const page6Carousel = page6Root.querySelector('[data-page6-carousel]');
const page6MemoryCard = page6Root.querySelector('[data-page6-memory-card]');
const page6MemoryCount = page6Root.querySelector('[data-page6-memory-count]');
const page6Audio = document.querySelector('#birthday-audio');
const page6BirthdayCelebration = document.querySelector('#celebration');
const page6Timers = [];
let page6EnteredCode = '';
let page6PoppedBalloons = 0;
let page6MemoryIndex = 0;
let page6SwipeStartX;
let page6PreviousAudioState;
let page6MusicActive = false;
let page6MusicGeneration = 0;

function page6Schedule(callback, delay) {
  const timer = window.setTimeout(() => {
    page6Timers.splice(page6Timers.indexOf(timer), 1);
    callback();
  }, delay);
  page6Timers.push(timer);
}

function page6SetScreen(screenName, shouldFocus) {
  const screenIndex = page6Screens.findIndex((screen) => screen.dataset.page6Screen === screenName);
  if (screenIndex === -1) return;

  page6Screens.forEach((screen) => {
    screen.hidden = screen.dataset.page6Screen !== screenName;
  });
  page6ProgressLabel.textContent = `Step ${screenIndex + 1} of ${page6Screens.length}`;
  page6ProgressBar.style.width = `${((screenIndex + 1) / page6Screens.length) * 100}%`;

  if (shouldFocus) {
    const heading = page6Screens[screenIndex].querySelector('h1, h2');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
}

function page6RenderCode() {
  const dots = Array.from(page6CodeDisplay.children);
  dots.forEach((dot, index) => dot.classList.toggle('is-filled', index < page6EnteredCode.length));
  page6CodeDisplay.setAttribute('aria-label', `${page6EnteredCode.length} of 4 digits entered`);
}

function page6ClearCode() {
  page6EnteredCode = '';
  page6RenderCode();
}

function page6AddDigit(digit) {
  if (page6EnteredCode.length >= 4) return;
  page6EnteredCode += digit;
  page6Feedback.textContent = 'A little secret is waiting...';
  page6LockScreen.classList.remove('is-error');
  page6RenderCode();
}

function page6Unlock() {
  if (page6EnteredCode.length !== 4) {
    page6Feedback.textContent = 'Enter all four digits to open your surprise.';
    return;
  }

  if (page6EnteredCode !== PAGE6_SECRET_PASSCODE) {
    page6LockScreen.classList.remove('is-error');
    void page6LockScreen.offsetWidth;
    page6LockScreen.classList.add('is-error');
    page6Feedback.textContent = 'Oops, that is not quite it. Try again, lovely! ♡';
    page6ClearCode();
    page6Schedule(() => page6LockScreen.classList.remove('is-error'), 450);
    return;
  }

  page6Feedback.textContent = 'Surprise unlocked! ♡';
  page6SetScreen('welcome', true);
  page6BurstConfetti();
}

function page6BurstConfetti() {
  const colors = ['#e9a1b9', '#f0b797', '#c9aed9', '#f6d982', '#a8cfc0'];
  Array.from({ length: 32 }, (_, index) => {
    const piece = document.createElement('span');
    const heart = index % 8 === 0;
    piece.className = heart ? 'p6-confetti-piece is-heart' : 'p6-confetti-piece';
    piece.setAttribute('aria-hidden', 'true');
    piece.style.setProperty('--p6-x', `${Math.random() * 100}%`);
    piece.style.setProperty('--p6-drift', `${Math.random() * 180 - 90}px`);
    piece.style.setProperty('--p6-size', `${heart ? 12 + Math.random() * 8 : 5 + Math.random() * 7}px`);
    piece.style.setProperty('--p6-color', colors[Math.floor(Math.random() * colors.length)]);
    piece.style.setProperty('--p6-delay', `${Math.random() * .45}s`);
    piece.style.setProperty('--p6-duration', `${2.8 + Math.random() * 1.2}s`);
    if (heart) piece.textContent = '♥';
    page6Confetti.append(piece);
    page6Schedule(() => piece.remove(), 4800);
  });
}

function page6PopBalloon(balloon) {
  if (balloon.disabled) return;
  balloon.disabled = true;
  balloon.classList.add('is-popped');
  page6PoppedBalloons += 1;

  if (page6PoppedBalloons === 4) {
    page6Root.querySelector('[data-page6-balloon-message]').hidden = false;
    page6Root.querySelector('[data-page6-next="candle"]').hidden = false;
    page6BurstConfetti();
  }
}

function page6BlowCandle() {
  const cake = page6Root.querySelector('[data-page6-cake]');
  const blowButton = page6Root.querySelector('[data-page6-action="blow"]');
  if (cake.classList.contains('is-blown')) return;
  cake.classList.add('is-blown');
  blowButton.disabled = true;
  page6Root.querySelector('[data-page6-candle-message]').hidden = false;
  page6Root.querySelector('[data-page6-next="roses"]').hidden = false;
  page6BurstConfetti();
}

function page6RenderMemory() {
  const memory = PAGE6_MEMORIES[page6MemoryIndex];
  const previousVideo = page6MemoryCard.querySelector('video');
  if (previousVideo) previousVideo.pause();

  const figure = document.createElement('figure');
  const media = document.createElement(memory.type === 'video' ? 'video' : 'img');
  if (memory.type === 'video') {
    media.src = memory.src;
    media.controls = true;
    media.playsInline = true;
    media.preload = 'metadata';
    media.setAttribute('aria-label', memory.caption);
  } else {
    media.src = memory.src;
    media.alt = memory.alt;
    media.loading = 'lazy';
    media.decoding = 'async';
  }

  const caption = document.createElement('figcaption');
  caption.textContent = memory.caption;
  figure.append(media, caption);
  page6MemoryCard.replaceChildren(figure);
  page6MemoryCount.textContent = `${String(page6MemoryIndex + 1).padStart(2, '0')} / ${String(PAGE6_MEMORIES.length).padStart(2, '0')}`;
}

function page6MoveMemory(direction) {
  page6MemoryIndex = (page6MemoryIndex + direction + PAGE6_MEMORIES.length) % PAGE6_MEMORIES.length;
  page6RenderMemory();
}

function page6ToggleWish() {
  const button = page6Root.querySelector('[data-page6-action="wish"]');
  const wish = page6Root.querySelector('[data-page6-memory-wish]');
  const isShown = wish.hidden;
  wish.hidden = !isShown;
  button.setAttribute('aria-pressed', String(isShown));
  button.firstChild.textContent = isShown ? 'A Wish for You ' : 'Make a Wish ';
}

function page6OpenEnvelope(button) {
  if (button.classList.contains('is-open')) return;
  button.classList.add('is-open');
  button.setAttribute('aria-expanded', 'true');
  button.disabled = true;
  page6Root.querySelector('[data-page6-envelope-hint]').textContent = 'A little note, written just for you ♡';
  page6Root.querySelector('[data-page6-letter-text]').textContent = PAGE6_LETTER_TEXT;
  page6Root.querySelector('[data-page6-letter]').hidden = false;
  page6Root.querySelector('[data-page6-next="gift"]').hidden = false;
  page6Schedule(() => page6Root.querySelector('[data-page6-next="gift"]').focus(), 500);
}

function page6OpenGift(button) {
  if (button.classList.contains('is-open')) return;
  button.classList.add('is-open');
  button.setAttribute('aria-expanded', 'true');
  button.disabled = true;
  page6Root.querySelector('[data-page6-gift-hint]').textContent = 'A birthday wish, wrapped up with love';
  page6Root.querySelector('[data-page6-final-card]').hidden = false;
  page6BurstConfetti();
  page6Schedule(() => page6Root.querySelector('[data-page6-final-card] .p6-button').focus(), 550);
}

function page6Replay() {
  page6Timers.forEach((timer) => window.clearTimeout(timer));
  page6Timers.length = 0;
  page6Confetti.replaceChildren();
  page6ClearCode();
  page6Feedback.textContent = 'A little secret is waiting...';
  page6LockScreen.classList.remove('is-error');
  page6PoppedBalloons = 0;
  page6Root.querySelectorAll('[data-page6-balloon]').forEach((balloon) => {
    balloon.disabled = false;
    balloon.classList.remove('is-popped');
  });
  page6Root.querySelector('[data-page6-balloon-message]').hidden = true;
  page6Root.querySelector('[data-page6-next="candle"]').hidden = true;

  const cake = page6Root.querySelector('[data-page6-cake]');
  cake.classList.remove('is-blown');
  page6Root.querySelector('[data-page6-action="blow"]').disabled = false;
  page6Root.querySelector('[data-page6-candle-message]').hidden = true;
  page6Root.querySelector('[data-page6-next="roses"]').hidden = true;

  page6MemoryIndex = 0;
  page6RenderMemory();
  page6Root.querySelector('[data-page6-memory-wish]').hidden = true;
  page6Root.querySelector('[data-page6-action="wish"]').setAttribute('aria-pressed', 'false');
  page6Root.querySelector('[data-page6-action="wish"]').firstChild.textContent = 'Make a Wish ';

  const envelope = page6Root.querySelector('[data-page6-action="envelope"]');
  envelope.classList.remove('is-open');
  envelope.disabled = false;
  envelope.setAttribute('aria-expanded', 'false');
  page6Root.querySelector('[data-page6-envelope-hint]').textContent = 'Tap the envelope to open your letter';
  page6Root.querySelector('[data-page6-letter]').hidden = true;
  page6Root.querySelector('[data-page6-next="gift"]').hidden = true;

  const gift = page6Root.querySelector('[data-page6-action="gift"]');
  gift.classList.remove('is-open');
  gift.disabled = false;
  gift.setAttribute('aria-expanded', 'false');
  page6Root.querySelector('[data-page6-gift-hint]').textContent = 'Tap the gift';
  page6Root.querySelector('[data-page6-final-card]').hidden = true;

  page6SetScreen('lock', true);
}

function page6StartBackgroundMusic() {
  if (page6MusicActive) return;
  page6MusicGeneration += 1;
  page6PreviousAudioState = {
    src: page6Audio.currentSrc || page6Audio.src,
    currentTime: Number.isFinite(page6Audio.currentTime) ? page6Audio.currentTime : 0,
    wasPlaying: !page6Audio.paused,
    muted: page6Audio.muted,
    volume: page6Audio.volume,
    playbackRate: page6Audio.playbackRate
  };
  page6MusicActive = true;
  page6Root.dataset.musicActive = 'true';
  page6Audio.pause();
  page6Audio.src = PAGE6_BACKGROUND_MUSIC_PATH;
  page6Audio.muted = false;
  page6Audio.load();
  page6Audio.play().catch(() => {
    if (page6MusicActive) showToast('Page 6 music could not start automatically. Tap Play music to hear it.');
  });
}

function page6RestoreBackgroundMusic() {
  const restoreGeneration = ++page6MusicGeneration;
  if (!page6MusicActive) return;

  const celebrationBounds = page6BirthdayCelebration.getBoundingClientRect();
  const visibleHeight = Math.max(0, Math.min(celebrationBounds.bottom, window.innerHeight) - Math.max(celebrationBounds.top, 0));
  const celebrationIsActive = visibleHeight / Math.max(celebrationBounds.height, 1) >= .35
    || page6BirthdayCelebration.classList.contains('is-current');

  page6MusicActive = false;
  page6Root.dataset.musicActive = 'false';
  if (celebrationIsActive) {
    page6PreviousAudioState = undefined;
    return;
  }

  const previousAudioState = page6PreviousAudioState;
  page6PreviousAudioState = undefined;
  page6Audio.pause();
  page6Audio.src = previousAudioState.src;
  page6Audio.load();
  page6Audio.muted = previousAudioState.muted;
  page6Audio.volume = previousAudioState.volume;
  page6Audio.playbackRate = previousAudioState.playbackRate;

  const restorePlayback = () => {
    if (restoreGeneration !== page6MusicGeneration) return;
    if (previousAudioState.currentTime > 0 && Number.isFinite(page6Audio.duration)) {
      page6Audio.currentTime = Math.min(previousAudioState.currentTime, page6Audio.duration);
    }
    if (previousAudioState.wasPlaying) {
      page6Audio.play().catch(() => {
        if (restoreGeneration === page6MusicGeneration) {
          showToast('The previous background music could not resume. Tap Play music to continue.');
        }
      });
    }
  };

  if (page6Audio.readyState >= HTMLMediaElement.HAVE_METADATA) restorePlayback();
  else page6Audio.addEventListener('loadedmetadata', restorePlayback, { once: true });
}

page6Root.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  const digitButton = target.closest('[data-page6-digit]');
  if (digitButton) {
    page6AddDigit(digitButton.dataset.page6Digit);
    return;
  }

  const balloon = target.closest('[data-page6-balloon]');
  if (balloon) {
    page6PopBalloon(balloon);
    return;
  }

  const memoryDirection = target.closest('[data-page6-memory-direction]');
  if (memoryDirection) {
    page6MoveMemory(Number(memoryDirection.dataset.page6MemoryDirection));
    return;
  }

  const action = target.closest('[data-page6-action]');
  if (action) {
    switch (action.dataset.page6Action) {
      case 'clear':
        page6ClearCode();
        page6Feedback.textContent = 'A little secret is waiting...';
        break;
      case 'backspace':
        page6EnteredCode = page6EnteredCode.slice(0, -1);
        page6RenderCode();
        break;
      case 'unlock':
        page6Unlock();
        break;
      case 'blow':
        page6BlowCandle();
        break;
      case 'wish':
        page6ToggleWish();
        break;
      case 'envelope':
        page6OpenEnvelope(action);
        break;
      case 'gift':
        page6OpenGift(action);
        break;
      case 'replay':
        page6Replay();
        break;
      default:
        break;
    }
    return;
  }

  const nextButton = target.closest('[data-page6-next]');
  if (nextButton) page6SetScreen(nextButton.dataset.page6Next, true);
});

page6Root.addEventListener('keydown', (event) => {
  if (page6Root.querySelector('[data-page6-screen="lock"]').hidden) return;
  if (/^\d$/.test(event.key)) {
    page6AddDigit(event.key);
  } else if (event.key === 'Backspace') {
    page6EnteredCode = page6EnteredCode.slice(0, -1);
    page6RenderCode();
  } else if (event.key === 'Enter') {
    event.preventDefault();
    page6Unlock();
  } else if (event.key === 'Escape') {
    page6ClearCode();
  } else {
    return;
  }
  event.preventDefault();
});

page6Carousel.addEventListener('pointerdown', (event) => {
  if (event.target instanceof Element && event.target.closest('button, video')) return;
  page6SwipeStartX = event.clientX;
});

page6Carousel.addEventListener('pointerup', (event) => {
  if (page6SwipeStartX === undefined) return;
  const distance = event.clientX - page6SwipeStartX;
  page6SwipeStartX = undefined;
  if (Math.abs(distance) < 45) return;
  page6MoveMemory(distance < 0 ? 1 : -1);
});

page6Carousel.addEventListener('pointercancel', () => {
  page6SwipeStartX = undefined;
});

page6RenderCode();
page6RenderMemory();
page6SetScreen('lock', false);

const page6MusicObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) {
      page6RestoreBackgroundMusic();
      return;
    }

    const startGeneration = ++page6MusicGeneration;
    window.requestAnimationFrame(() => {
      if (startGeneration !== page6MusicGeneration) return;
      const bounds = page6Root.getBoundingClientRect();
      const visibleHeight = Math.max(0, Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, 0));
      if (visibleHeight / Math.max(bounds.height, 1) >= .35) page6StartBackgroundMusic();
    });
  });
}, { threshold: .35 });

page6MusicObserver.observe(page6Root);

document.querySelectorAll('.section-control').forEach((control) => {
  control.addEventListener('click', () => {
    if (Number(control.dataset.direction) !== 1) return;
    const sections = Array.from(document.querySelectorAll('.page-section'));
    const currentIndex = sections.findIndex((section) => section.classList.contains('is-current'));
    if (sections[currentIndex + 1] === page6Root) page6StartBackgroundMusic();
  });
});

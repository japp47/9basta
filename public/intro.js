// The 9Basta intro: Gathri lands and turns into the bag. It covers the home page while the app loads behind it, then lifts off.
// It runs before the app, so it is plain JavaScript like theme.js, and it can never keep anyone from the page:
// - only on the home page, and only as the first page of a visit, so a refresh or a shared link to a bag goes straight in
// - never with reduced motion or data saver
// - a tap, a key or a scroll ends it, and so does a video that is late or not allowed to play
(() => {
  const VISIT_KEY = '9basta:visited';
  /** The yellow of the video, so nothing jumps when its first picture arrives. */
  const GROUND = '#E6A216';
  const INK = '#14150F';
  /** How long the video may keep a finished page waiting before it starts. */
  const START_LIMIT_MS = 2500;
  /** The video takes 4.5 s. After it, the last picture waits for the app, up to here. */
  const TOTAL_LIMIT_MS = 9000;
  const APP_CHECK_MS = 100;
  const LIFT = { duration: 600, easing: 'cubic-bezier(0.7, 0, 0.2, 1)' };

  function isFirstPageOfVisit() {
    try {
      const isFirst = sessionStorage.getItem(VISIT_KEY) === null;
      sessionStorage.setItem(VISIT_KEY, '1');
      return isFirst;
    } catch {
      return false; // Storage is blocked: it would play on every page load, so it does not play at all.
    }
  }

  const isFirst = isFirstPageOfVisit();
  const isHome = location.pathname === '/' && location.hash === '';
  const wantsCalm = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData === true;
  if (!isFirst || !isHome || wantsCalm) return;

  const intro = document.createElement('div');
  intro.id = 'intro';
  intro.style.cssText = `position:fixed;inset:0;z-index:100;overflow:hidden;background:${GROUND};cursor:pointer;touch-action:none`;

  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.setAttribute('aria-hidden', 'true');
  video.style.cssText = 'display:block;width:100%;height:100%;object-fit:cover';

  const skip = document.createElement('button');
  skip.type = 'button';
  skip.textContent = 'Skip';
  skip.style.cssText = `position:absolute;right:max(20px,env(safe-area-inset-right));bottom:max(20px,env(safe-area-inset-bottom));min-width:72px;height:44px;border:1.5px solid ${INK};border-radius:999px;background:transparent;color:${INK};font:600 15px/1 system-ui,sans-serif;cursor:pointer`;

  intro.append(video, skip);
  document.body.prepend(intro);

  let isLeaving = false;
  let videoUrl = '';
  const isAppReady = () => document.querySelector('#root h1') !== null;

  function remove() {
    intro.remove();
    if (videoUrl) URL.revokeObjectURL(videoUrl);
  }

  function leave() {
    if (isLeaving) return;
    isLeaving = true;
    clearTimeout(startLimit);
    clearTimeout(totalLimit);
    document.removeEventListener('keydown', leave);
    intro.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], { ...LIFT, fill: 'forwards' }).finished.then(remove, remove);
  }

  function leaveWhenAppIsReady() {
    if (isAppReady()) leave();
    else setTimeout(leaveWhenAppIsReady, APP_CHECK_MS);
  }

  /** On a slow connection the page is late too, so the video keeps its chance until there is a page to show. */
  function giveUpOnLateVideo() {
    if (video.currentTime > 0) return;
    if (isAppReady()) leave();
    else startLimit = setTimeout(giveUpOnLateVideo, APP_CHECK_MS);
  }

  let startLimit = setTimeout(giveUpOnLateVideo, START_LIMIT_MS);
  const totalLimit = setTimeout(leave, TOTAL_LIMIT_MS);

  intro.addEventListener('click', leave);
  intro.addEventListener('touchmove', leave, { passive: true });
  intro.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      leave();
    },
    { passive: false },
  );
  document.addEventListener('keydown', leave);
  video.addEventListener('ended', leaveWhenAppIsReady);

  // Loaded whole, because Safari only streams from hosts that send a file in pieces, and ours does not.
  fetch(innerWidth >= innerHeight ? '/intro/wide.mp4' : '/intro/tall.mp4')
    .then((response) => {
      if (!response.ok) throw new Error(`Intro video: ${response.status}`);
      return response.blob();
    })
    .then((file) => {
      videoUrl = URL.createObjectURL(file);
      video.src = videoUrl;
      return video.play();
    })
    .catch(leave);
})();

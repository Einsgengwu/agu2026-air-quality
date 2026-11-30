// Optional resources: add the final public HTTPS URL(s), then redeploy.
// Example: { label: 'Read the paper', url: 'https://doi.org/VERIFIED-DOI' }
const resources = [{ label: 'Read the paper', url: 'https://doi.org/10.1021/acs.est.6c04494' }];
const resourceNav = document.querySelector('#resources');
for (const resource of resources) {
  const url = new URL(resource.url, location.href);
  if (url.protocol !== 'https:') continue;
  const link = document.createElement('a');
  link.href = url.href;
  link.textContent = resource.label;
  resourceNav.append(link);
}
resourceNav.hidden = !resourceNav.childElementCount;

const video = document.querySelector('#research-video');
const playButton = document.querySelector('#play-video');
const fullscreen = document.querySelector('#fullscreen');
const status = document.querySelector('#player-status');
function showStatus(message) {
  status.textContent = message;
  status.hidden = false;
}
async function preferLandscape() {
  if (screen.orientation?.lock) {
    try { await screen.orientation.lock('landscape'); }
    catch { /* Orientation remains under the viewer's device settings. */ }
  }
}
fullscreen.hidden = !(video.requestFullscreen || video.webkitEnterFullscreen);
fullscreen.addEventListener('click', async () => {
  try {
    if (video.requestFullscreen) {
      await video.requestFullscreen();
    } else if (video.webkitEnterFullscreen) {
      video.webkitEnterFullscreen();
    }
  } catch {
    showStatus('Use the fullscreen control in the video player, or turn your phone sideways for a wider view.');
  }
});
document.addEventListener('fullscreenchange', () => {
  if (document.fullscreenElement === video) preferLandscape();
  else if (screen.orientation?.unlock) screen.orientation.unlock();
});
// Call play directly in the click handler to retain Safari's user activation.
playButton.hidden = false;
playButton.addEventListener('click', () => {
  if (!video.paused) {
    video.pause();
    return;
  }
  if (video.error) video.load();
  showStatus('Loading video…');
  video.play().catch(() => {
    playButton.hidden = false;
    showStatus('Playback could not start. Tap Play video to try again, or choose Open video.');
  });
});
video.addEventListener('play', () => { playButton.hidden = true; });
video.addEventListener('pause', () => { playButton.hidden = false; });
video.addEventListener('playing', () => { status.hidden = true; });
video.addEventListener('waiting', () => { showStatus('Buffering… Playback will continue when more video has loaded.'); });
video.addEventListener('stalled', () => { showStatus('The video is taking longer to load. You can also choose Open video.'); });
video.addEventListener('error', () => {
  playButton.hidden = false;
  showStatus('The video could not load. Tap Play video to try again, or choose Open video.');
});

const likeButton = document.querySelector('#like-button');
const likeCount = document.querySelector('#like-count');
const likeStatus = document.querySelector('#like-status');
const likeApi = 'https://countapi.mileshilliard.com/api/v1';
const likeCounterKey = 'agu2026_air_quality_interest_6c04494_v1';
const likeStorageKey = 'agu2026-like-6c04494';

function hasLiked() {
  try { return localStorage.getItem(likeStorageKey) === '1'; }
  catch { return false; }
}
function rememberLike() {
  try { localStorage.setItem(likeStorageKey, '1'); }
  catch { /* The shared count still works when local storage is unavailable. */ }
}
function showLikeStatus(message) {
  likeStatus.textContent = message;
  likeStatus.hidden = false;
}
function displayLikeCount(value) {
  likeCount.textContent = Number(value).toLocaleString('en-US');
}
function setLikedState() {
  likeButton.disabled = true;
  likeButton.setAttribute('aria-pressed', 'true');
  likeButton.querySelector('span').textContent = 'Liked — thank you';
}
async function loadLikeCount() {
  try {
    const response = await fetch(`${likeApi}/get/${likeCounterKey}`, { cache: 'no-store' });
    if (response.status === 404) {
      displayLikeCount(0);
      return;
    }
    if (!response.ok) throw new Error('Like counter unavailable');
    const data = await response.json();
    displayLikeCount(data.value);
  } catch {
    likeCount.textContent = '—';
  }
}

likeButton.addEventListener('click', async () => {
  if (hasLiked()) {
    setLikedState();
    return;
  }
  likeButton.disabled = true;
  showLikeStatus('Recording your like…');
  try {
    const response = await fetch(`${likeApi}/hit/${likeCounterKey}`, { cache: 'no-store' });
    if (!response.ok) throw new Error('Like could not be recorded');
    const data = await response.json();
    displayLikeCount(data.value);
    rememberLike();
    setLikedState();
    showLikeStatus('Thank you for your encouragement.');
  } catch {
    likeButton.disabled = false;
    showLikeStatus('Your like could not be recorded. Please try again.');
  }
});

if (hasLiked()) setLikedState();
loadLikeCount();


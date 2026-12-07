const canvas = document.querySelector('#poster-canvas');
const image = document.querySelector('#poster-image');
const controls = document.querySelector('.poster-zoom');
controls.hidden = false;
let zoom = 1;
for (const button of controls.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    const next = Number(button.dataset.zoom);
    const centerX = (canvas.scrollLeft + canvas.clientWidth / 2) / zoom;
    const centerY = (canvas.scrollTop + canvas.clientHeight / 2) / zoom;
    zoom = next;
    image.style.width = `${zoom * 100}%`;
    canvas.scrollLeft = centerX * zoom - canvas.clientWidth / 2;
    canvas.scrollTop = centerY * zoom - canvas.clientHeight / 2;
    for (const item of controls.querySelectorAll('button')) {
      item.setAttribute('aria-pressed', String(item === button));
    }
  });
}

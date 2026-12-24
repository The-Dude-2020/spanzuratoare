let seed = 1;
const random = (min, max) => {
  seed = (seed * 16807) % 2147483647;
  return min + (max - min) * (seed / 2147483647);
};

export function paperTitle(heading) {
  const letters = [...heading.textContent.trim()].map((letter, i) => {
    const span = document.createElement('span');
    span.textContent = letter;
    span.setAttribute('aria-hidden', 'true');
    span.style.transform = `rotate(${[-3, 2, -1, 3, -2][i % 5]}deg) translateY(${[0, 2, -1, 1][i % 4]}px)`;
    return span;
  });
  heading.replaceChildren(...letters);
}

export function tornEdge(card) {
  const { offsetWidth: width, offsetHeight: height } = card;
  seed = 31;
  const jitter = () => `${random(0, 3.5).toFixed(1)}px`;
  const points = [];
  for (let x = 0; x < width; x += 22) points.push(`${x}px ${jitter()}`);
  for (let y = 0; y < height; y += 22) points.push(`calc(100% - ${jitter()}) ${y}px`);
  for (let x = width; x > 0; x -= 22) points.push(`${x}px calc(100% - ${jitter()})`);
  for (let y = height; y > 0; y -= 22) points.push(`${jitter()} ${y}px`);
  card.style.clipPath = `polygon(${points.join(',')})`;
}

export function grain() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 220;
  const context = canvas.getContext('2d');
  if (!context) return;
  const image = context.createImageData(220, 220);
  seed = 3;
  for (let i = 0; i < image.data.length; i += 4) {
    const v = 255 - random(0, 1) * random(0, 1) * 46;
    image.data.set([v, v, v - 3, 255], i);
  }
  context.putImageData(image, 0, 0);
  context.lineWidth = .7;
  for (let i = 0; i < 260; i++) {
    const x = random(0, 220);
    const y = random(0, 220);
    context.strokeStyle = `rgba(90,70,50,${random(.05, .14)})`;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + random(-7, 7), y + random(-7, 7));
    context.stroke();
  }
  const layer = document.createElement('div');
  layer.id = 'grain';
  layer.style.background = `url(${canvas.toDataURL()})`;
  document.getElementById('card').append(layer);
}

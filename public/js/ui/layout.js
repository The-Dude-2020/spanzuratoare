/* Tells the scene which part of the window the controls leave free. */
export function watchLayout({ title, panel, card, onArea, onCard }) {
  const update = () => {
    const box = panel.getBoundingClientRect();
    const portrait = matchMedia('(orientation: portrait)').matches;
    const top = portrait ? title.getBoundingClientRect().bottom : 8;
    onArea(portrait
      ? { x: 0, y: top, width: innerWidth, height: Math.max(0, box.top - top - 4) }
      : { x: 0, y: top, width: Math.max(0, box.left - 12), height: innerHeight - top - 8 });
    onCard(card);
  };
  const observer = new ResizeObserver(update);
  observer.observe(card);
  addEventListener('resize', update);
  update();
}

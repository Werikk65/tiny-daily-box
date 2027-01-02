// Великі сповіщення знизу: ачівки, рівні, нові образи. По одному, щоб нічого не пропустити.
const queue = [];
let showing = false;

function next() {
  const item = queue.shift();
  showing = !!item;
  if (!item) return;
  const el = document.createElement('button');
  el.className = 'unlock';
  el.innerHTML = `<span class="unlock-art">${item.art}</span>
    <span class="unlock-text"><small>${item.kicker}</small><b>${item.title}</b><i>${item.note ?? ''}</i></span>`;
  let gone = false;
  const close = () => {
    if (gone) return;
    gone = true;
    el.classList.add('out');
    setTimeout(() => { el.remove(); next(); }, 250);
  };
  el.onclick = close;
  document.body.append(el);
  setTimeout(close, 5500);
}

// { art, kicker, title, note } — art це емодзі або готовий HTML
export function unlock(item) {
  queue.push(item);
  if (!showing) next();
}

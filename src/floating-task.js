const bubble = document.querySelector('#bubble');
const countdown = document.querySelector('#countdown');
const panel = document.querySelector('#bubblePanel');
const control = window.floatingTask.control;
let pressed = null;

bubble.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || !event.isPrimary) return;
  pressed = { x: event.screenX, y: event.screenY, moved: false };
  bubble.setPointerCapture(event.pointerId);
  control('down');
});
bubble.addEventListener('pointermove', (event) => {
  if (!pressed || !event.isPrimary) return;
  if (Math.hypot(event.screenX - pressed.x, event.screenY - pressed.y) >= 4) pressed.moved = true;
  if (pressed.moved) control('drag');
});
function release(event) {
  if (!pressed || !event.isPrimary) return;
  control('up');
  if (event.type === 'pointerup' && !pressed.moved) control('toggle');
  pressed = null;
}
bubble.addEventListener('pointerup', release);
bubble.addEventListener('pointercancel', release);
bubble.addEventListener('lostpointercapture', release);
bubble.addEventListener('click', (event) => { if (event.detail === 0) control('toggle'); });
document.querySelector('#openApp').addEventListener('click', () => control('open'));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') control('dismiss'); });

let latest = {};
const noteForm = document.querySelector('#instantNote');
const noteText = document.querySelector('#instantText');
const noteMessage = document.querySelector('#instantState');
noteText.oninput = () => {
  control('draft', Boolean(noteText.value.trim()));
  noteMessage.textContent = '';
  control('writing');
};
function compose(value) {
  noteForm.hidden = !value;
  document.querySelector('#taskPreview').hidden = value;
  if (value) {
    noteMessage.textContent = '';
    control('writing');
    noteText.focus();
  } else control('reading');
}
document.querySelector('#instantBack').onclick = () => compose(false);
document.querySelector('#bubbleNote').onclick = () => compose(true);
noteForm.onsubmit = (event) => {
  event.preventDefault();
  if (!noteText.value.trim() || document.querySelector('#instantSave').disabled) return;
  document.querySelector('#instantSave').disabled = true;
  noteText.readOnly = true;
  control('save-note', noteText.value.trim());
};
window.floatingTask.onSaved((success) => {
  document.querySelector('#instantSave').disabled = false;
  noteText.readOnly = false;
  if (!success) { noteMessage.textContent = '暂未保存，请重试'; return; }
  noteText.value = '';
  control('draft', false);
  noteMessage.textContent = '已收好';
  if (!noteForm.hidden) control('reading');
});
const extension = document.querySelector('#bubbleExtend');
extension.onchange = () => {
  if (extension.value) control(extension.value, latest.taskId);
  extension.value = '';
};
for (const [name, action] of [['Track', 'start'], ['Done', 'done'], ['Later', 'later']]) {
  document.querySelector('#bubble' + name).onclick = () => control(action === 'start' && latest.tracking ? 'pause' : action, latest.taskId);
}

function render(payload = {}) {
  latest = payload;
  document.querySelector('#bubbleTrack').textContent = payload.tracking ? '暂停' : '计时';
  document.querySelector('#bubbleTrack').hidden = !payload.active;
  document.querySelector('#bubbleDone').hidden = !payload.active;
  extension.hidden = !payload.active || payload.fixed;
  const { active, state } = payload;
  const taskColor = /^#[0-9a-f]{6}$/i.test(payload.categoryColor) ? payload.categoryColor : '#8b98a0';
  const background = state === 'break' ? '#ffffff' : active ? taskColor : '#e8edf1';
  const foreground = contrastingTextColor(background);
  const time = active ? payload.countdown : '';
  const label = active ? (state === 'break' ? '休息剩余 ' : '剩余 ') + time : '当前暂无任务';

  bubble.style.setProperty('--progress', (payload.progress || 0) * 100 + '%');
  bubble.style.setProperty('--ring', state === 'break' ? taskColor : foreground);
  bubble.style.setProperty('--bubble-color', background);
  bubble.style.setProperty('--bubble-text', foreground);
  bubble.setAttribute('aria-label', label + '，点击切换详情，拖动可移动');
  bubble.setAttribute('aria-expanded', String(Boolean(payload.panel)));
  document.body.classList.toggle('on-right', Boolean(payload.panel?.right));
  document.body.classList.toggle('on-bottom', Boolean(payload.panel?.bottom));
  panel.hidden = !payload.panel;
  if (panel.hidden && !noteForm.hidden) {
    noteForm.hidden = true;
    document.querySelector('#taskPreview').hidden = false;
  }
  document.querySelector('#phase').textContent = payload.panel ? (active ? payload.stateLabel + '  ·  ' + payload.timeRange : '当前空档') : '';
  document.querySelector('#bubbleTitle').textContent = payload.title || '';
  document.querySelector('#bubblePlan').textContent = payload.panel ? (active ? payload.details : '点击圆球收起，拖动可移动。') : '';
  document.querySelector('#bubbleNext').textContent = payload.panel ? (payload.nextLabel ? '下一项  ' + payload.nextLabel : '今明两天暂无后续安排') : '';
  countdown.textContent = time || (active ? '•' : '—');
  countdown.classList.toggle('is-long', Boolean(time && time.length > 5));
}

function contrastingTextColor(color) {
  const [red, green, blue] = [1, 3, 5].map((offset) => {
    const channel = parseInt(color.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  return (luminance + 0.05) / 0.05 >= 1.05 / (luminance + 0.05) ? '#000000' : '#ffffff';
}

window.floatingTask.onUpdate(render);
window.floatingTask.onFlash(({ times = 5 } = {}) => {
  bubble.classList.remove('is-flashing');
  bubble.style.animationIterationCount = String(Math.max(1, Number(times) || 5));
  void bubble.offsetWidth;
  bubble.classList.add('is-flashing');
});

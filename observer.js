'use strict';

const byId = (id) => document.getElementById(id);
const focusState = byId('focusState');
const visibilityState = byId('visibilityState');
const fullscreenState = byId('fullscreenState');
const fullscreenButton = byId('fullscreenButton');
const feedback = byId('feedback');
const events = byId('events');
const empty = byId('empty');
const clearButton = byId('clearButton');
const canFullscreen = Boolean(document.fullscreenEnabled && document.documentElement.requestFullscreen && document.exitFullscreen);
const clock = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit', fractionalSecondDigits: 3, hourCycle: 'h23' });
let pending = false;

function refreshReadings() {
  const focused = document.hasFocus();
  const visibility = document.visibilityState;
  const fullscreen = Boolean(document.fullscreenElement);
  focusState.textContent = focused ? '有焦点' : '无焦点';
  visibilityState.textContent = visibility === 'visible' ? '可见' : visibility === 'hidden' ? '隐藏' : visibility;
  fullscreenState.textContent = fullscreen ? '已进入' : '未进入';
  fullscreenButton.textContent = fullscreen ? '退出网页全屏' : '进入网页全屏';
  fullscreenButton.disabled = !canFullscreen || pending;
  return { focused, visibility, fullscreen };
}

function record(event) {
  const { focused, visibility, fullscreen } = refreshReadings();
  const title = {
    focus: '恢复焦点',
    blur: '失去焦点',
    visibilitychange: visibility === 'visible' ? '页面可见' : '页面隐藏',
    fullscreenchange: fullscreen ? '进入网页全屏' : '退出网页全屏',
  }[event.type];
  const now = new Date();
  const row = document.createElement('li');
  row.className = 'row';
  const time = document.createElement('time');
  time.dateTime = now.toISOString();
  time.textContent = clock.format(now);
  const label = document.createElement('strong');
  label.textContent = title;
  const details = document.createElement('code');
  details.textContent = `${event.type} / focus=${focused} / visibility=${visibility} / fullscreen=${fullscreen}`;
  row.append(time, label, details);
  events.prepend(row);
  if (events.childElementCount > 100) events.lastElementChild.remove();
  empty.hidden = true;
  clearButton.disabled = false;
}

window.addEventListener('focus', record);
window.addEventListener('blur', record);
document.addEventListener('visibilitychange', record);
document.addEventListener('fullscreenchange', record);
clearButton.addEventListener('click', () => {
  events.replaceChildren();
  empty.hidden = false;
  clearButton.disabled = true;
});
fullscreenButton.addEventListener('click', async () => {
  if (pending) return;
  pending = true;
  fullscreenButton.disabled = true;
  feedback.textContent = '';
  const exiting = Boolean(document.fullscreenElement);
  try {
    if (exiting) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch (error) {
    feedback.textContent = exiting ? '浏览器未能退出网页全屏。可以试试按 Esc。' : '浏览器未能进入网页全屏。请返回此标签页后重试。';
  } finally {
    pending = false;
    refreshReadings();
  }
});
if (!canFullscreen) feedback.textContent = '当前浏览环境不允许此页面请求全屏；仍可观察焦点和可见性。';
refreshReadings();

const pasteButton = document.querySelector('#pasteButton');
const copyResultButton = document.querySelector('#copyResultButton');
const copyPromptButton = document.querySelector('#copyPromptButton');
const promptText = document.querySelector('#promptText');
const titleField = document.querySelector('#titleField');
const bodyField = document.querySelector('#bodyField');
const titleCount = document.querySelector('#titleCount');
const bodyCount = document.querySelector('#bodyCount');
const statusMessage = document.querySelector('#statusMessage');

function setStatus(message, type = '') {
  statusMessage.textContent = message;
  statusMessage.className = `status ${type}`.trim();
}

function getSelectedTemplateText() {
  const selected = document.querySelector('input[name="template"]:checked');
  if (!selected) return '';
  return document.querySelector(`#${selected.value}`)?.value.trim() ?? '';
}

function normalizeNewlines(text) {
  return text.replace(/\r\n?/g, '\n').trim();
}

function parseMercariText(sourceText) {
  const normalized = normalizeNewlines(sourceText);
  const titleMarkerIndex = normalized.indexOf('◯');
  const bodyMarkerIndex = normalized.indexOf('＠');

  if (titleMarkerIndex === -1 || bodyMarkerIndex === -1) {
    throw new Error('「◯」と「＠」の両方が見つかりません。AI回答を丸ごとコピーしてください。');
  }

  if (bodyMarkerIndex < titleMarkerIndex) {
    throw new Error('「◯タイトル」→「＠説明文」の順番でコピーしてください。');
  }

  const title = normalized.slice(titleMarkerIndex + 1, bodyMarkerIndex).trim().replace(/^タイトル[:：]?\s*/u, '');
  const body = normalized.slice(bodyMarkerIndex + 1).trim().replace(/^説明文[:：]?\s*/u, '');

  if (!title || !body) {
    throw new Error('タイトルまたは本文が空です。コピー内容を確認してください。');
  }

  return { title, body };
}

function buildBodyWithTemplate(body) {
  const template = getSelectedTemplateText();
  return [body.trim(), template].filter(Boolean).join('\n\n');
}

function updateCounts() {
  titleCount.textContent = [...titleField.value].length;
  bodyCount.textContent = [...bodyField.value].length;
}

async function readClipboardText() {
  if (navigator.clipboard?.readText) {
    return navigator.clipboard.readText();
  }
  throw new Error('このブラウザではクリップボード読み取りに対応していません。HTTPSまたはlocalhostで開いてください。');
}

async function writeClipboardText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  throw new Error('このブラウザではクリップボード書き込みに対応していません。HTTPSまたはlocalhostで開いてください。');
}

pasteButton.addEventListener('click', async () => {
  try {
    const clipboardText = await readClipboardText();
    const { title, body } = parseMercariText(clipboardText);
    titleField.value = [...title].slice(0, 40).join('');
    bodyField.value = buildBodyWithTemplate(body);
    updateCounts();
    setStatus('クリップボードからタイトルと本文を分割しました。必要に応じて編集できます。', 'success');
  } catch (error) {
    setStatus(error.message, 'error');
  }
});

copyResultButton.addEventListener('click', async () => {
  try {
    const title = titleField.value.trim();
    const body = bodyField.value.trim();
    if (!title || !body) {
      throw new Error('コピーする前にタイトルと本文を入力してください。');
    }
    await writeClipboardText(`◯${title}\n＠${body}`);
    setStatus('編集後のタイトルと本文をクリップボードへ保存しました。', 'success');
  } catch (error) {
    setStatus(error.message, 'error');
  }
});

copyPromptButton.addEventListener('click', async () => {
  try {
    await writeClipboardText(promptText.value);
    setStatus('AIへの指示文をクリップボードへコピーしました。', 'success');
  } catch (error) {
    setStatus(error.message, 'error');
  }
});

[titleField, bodyField].forEach((field) => field.addEventListener('input', updateCounts));
updateCounts();

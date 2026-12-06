/* The Last Lighthouse — a point and click adventure.
 * Plain static files, no network, no libraries. Mouse and keyboard both play.
 * State machine: collect the brass key and the oil flask, pour oil into the
 * great lamp, unlock the chest, and the light comes back. */

'use strict';

/* ---- dialogue the keeper says; she remembers what you already did ---- */
var DIALOGUE = {
  intro: 'The lamp is dark, and the ships are out there in the black. I have to light it tonight.',
  lanternDry: 'The great lamp is dry as bone. Without oil it will never burn.',
  lanternHasOil: 'The lamp is dry — but I carry the flask now. I should pour the oil in.',
  lanternLit: 'The lamp catches — a warm gold flame in the dark.',
  chartFirst: "The old chart marks the reef — and a note in my father's hand: 'the key hangs by the door.'",
  chartAgain: "The reef hasn't moved. The key hangs by the door, where father left it.",
  chestLocked: 'Locked tight. The brass key will open it — if I can find it.',
  chestOpen: "The key turns. Inside: my father's logbook — and the spare wick! The light is saved.",
  keyTaken: 'The brass key, cold in my hand. Father always hung it by the door.',
  oilTaken: 'The last flask of lamp oil. Just enough for one night.',
  oilPoured: 'Oil glugs into the lamp. Now it will burn.',
  keyWrong: 'The key does not fit the lamp. The lamp needs oil, not a key.',
  oilWrong: 'Oil will not open a lock. The chest needs its key.',
  bothCollected: 'Key and oil — I have everything I need. Light the lamp, then open the chest.',
  win: 'The light sweeps the sea again. The ships will find their way home. The last lighthouse is lit.',
  alreadyLit: 'The lamp burns bright. The sea road is open again.',
  alreadyOpen: 'The chest stands open. The logbook is safe in my hands.'
};

/* ---- inventory items, drawn as small inline SVG icons ---- */
var ITEMS = {
  key: {
    name: 'Brass Key',
    icon: '<svg width="26" height="26" viewBox="-12 -12 24 40"><circle cx="0" cy="0" r="7" fill="none" stroke="#d9b96a" stroke-width="3.5"/><line x1="0" y1="7" x2="0" y2="24" stroke="#d9b96a" stroke-width="3.5" stroke-linecap="round"/><line x1="0" y1="19" x2="7" y2="19" stroke="#d9b96a" stroke-width="3.5" stroke-linecap="round"/><line x1="0" y1="24" x2="7" y2="24" stroke="#d9b96a" stroke-width="3.5" stroke-linecap="round"/></svg>'
  },
  oil: {
    name: 'Oil Flask',
    icon: '<svg width="26" height="26" viewBox="-12 -34 24 52"><rect x="-6" y="-34" width="12" height="9" rx="2" fill="#8a6a3a"/><path d="M-3 -25 L3 -25 L8 -8 Q12 6 6 14 L-6 14 Q-12 6 -8 -8 Z" fill="#3f7d5a" stroke="#274b34" stroke-width="2"/></svg>'
  }
};

/* ---- hotspot order used by Tab and arrow keys ---- */
var HOTSPOT_ORDER = ['lantern', 'chart', 'chest', 'key', 'oil'];
var HOTSPOT_LABELS = {
  lantern: 'the great lamp',
  chart: 'the old sea chart',
  chest: 'the locked chest',
  key: 'a brass key',
  oil: 'a flask of oil'
};

/* ---- game state ---- */
var state = {
  hasKey: false,
  hasOil: false,
  lanternLit: false,
  chestOpen: false,
  won: false,
  chartRead: false,
  selectedItem: null, // 'key' | 'oil' | null
  focusedHotspot: 'lantern'
};

function getElement(id) { return document.getElementById(id); }
function getHotspotElement(id) { return getElement('hotspot-' + id); }

/* ---- boot ---- */
function initGame() {
  applyShotPreset(parseShotParam());
  bindHotspotEvents();
  bindInventoryEvents();
  bindKeyboardControls();
  renderInventory();
  updateHotspotVisibility();
  updateObjectiveText();
  focusHotspot(state.focusedHotspot, false);
}

function parseShotParam() {
  var params = new URLSearchParams(window.location.search);
  return params.get('shot') || 'cover';
}

/* Preset a real game state for screenshots; every shot is a live state. */
function applyShotPreset(shot) {
  if (shot === 'dialogue') {
    state.chartRead = true;
    showDialogue('Mara', DIALOGUE.chartFirst);
  } else if (shot === 'inventory') {
    state.hasKey = true;
    state.hasOil = true;
    state.chartRead = true;
    showDialogue('Mara', DIALOGUE.bothCollected);
  } else if (shot === 'win') {
    state.hasKey = true;
    state.hasOil = true;
    state.chartRead = true;
    state.lanternLit = true;
    state.chestOpen = true;
    state.won = true;
    showDialogue('Mara', DIALOGUE.win);
  } else {
    showDialogue('Mara', DIALOGUE.intro);
  }
}

/* ---- dialogue ---- */
function showDialogue(speaker, text) {
  getElement('speakerName').textContent = speaker;
  getElement('dialogueText').textContent = text;
}

/* ---- inventory ---- */
function renderInventory() {
  var carried = [];
  if (state.hasKey) carried.push('key');
  if (state.hasOil) carried.push('oil');
  for (var i = 0; i < 2; i++) {
    var slot = getElement('slot-' + i);
    var item = carried[i];
    if (item) {
      slot.classList.add('filled');
      slot.innerHTML = ITEMS[item].icon + '<span>' + ITEMS[item].name + '</span>';
      slot.setAttribute('aria-label', 'Inventory slot ' + (i + 1) + ': ' + ITEMS[item].name + '. Press Enter to select it.');
      slot.dataset.item = item;
      slot.classList.toggle('selected', state.selectedItem === item);
    } else {
      slot.classList.remove('filled', 'selected');
      slot.innerHTML = '<span class="slot-empty">empty</span>';
      slot.setAttribute('aria-label', 'Inventory slot ' + (i + 1) + ', empty');
      delete slot.dataset.item;
    }
  }
}

function selectInventoryItem(item) {
  state.selectedItem = (state.selectedItem === item) ? null : item;
  renderInventory();
}

function collectItem(item, line) {
  if (item === 'key') state.hasKey = true;
  if (item === 'oil') state.hasOil = true;
  state.selectedItem = null;
  showDialogue('Mara', line);
  renderInventory();
  updateHotspotVisibility();
  updateObjectiveText();
  if (state.hasKey && state.hasOil && !state.lanternLit && !state.chestOpen) {
    showDialogue('Mara', DIALOGUE.bothCollected);
  }
}

function updateObjectiveText() {
  var el = getElement('objectiveText');
  if (state.won) el.textContent = 'The light is back. The ships are safe.';
  else if (state.lanternLit && !state.chestOpen) el.textContent = 'The lamp burns. Now open the chest.';
  else if (state.hasKey && state.hasOil) el.textContent = 'Pour the oil into the lamp. Unlock the chest.';
  else el.textContent = 'Light the lamp. Open the chest.';
}

/* ---- hotspot visibility: collected props leave the scene ---- */
function updateHotspotVisibility() {
  getHotspotElement('key').style.display = state.hasKey ? 'none' : '';
  getHotspotElement('oil').style.display = state.hasOil ? 'none' : '';
  getElement('keyProp').style.display = state.hasKey ? 'none' : '';
  getElement('oilFlaskArt').style.display = state.hasOil ? 'none' : '';
  getElement('chestClosed').style.opacity = state.chestOpen ? '0' : '1';
  getElement('chestOpen').style.opacity = state.chestOpen ? '1' : '0';
  getElement('beam').classList.toggle('lit', state.lanternLit);
  getElement('lampGlowCircle').classList.toggle('lit', state.lanternLit);
  getElement('lampGlass').classList.toggle('lit', state.lanternLit);
  getElement('handLantern').classList.toggle('lit', state.lanternLit);
  getElement('winBanner').hidden = !state.won;
}

/* ---- hotspot actions: what each click does ---- */
function activateHotspot(id) {
  // Using a carried item on a hotspot beats inspecting it.
  if (state.selectedItem) {
    useSelectedItemOn(id);
    return;
  }
  if (id === 'lantern') handleLanternClick();
  else if (id === 'chart') handleChartClick();
  else if (id === 'chest') handleChestClick();
  else if (id === 'key') collectItem('key', DIALOGUE.keyTaken);
  else if (id === 'oil') collectItem('oil', DIALOGUE.oilTaken);
}

function handleLanternClick() {
  if (state.lanternLit) {
    showDialogue('Mara', DIALOGUE.alreadyLit);
  } else if (state.hasOil) {
    showDialogue('Mara', DIALOGUE.lanternHasOil);
  } else {
    showDialogue('Mara', DIALOGUE.lanternDry);
  }
}

function handleChartClick() {
  if (state.chartRead) {
    showDialogue('Mara', DIALOGUE.chartAgain);
  } else {
    state.chartRead = true;
    showDialogue('Mara', DIALOGUE.chartFirst);
  }
}

function handleChestClick() {
  if (state.chestOpen) {
    showDialogue('Mara', DIALOGUE.alreadyOpen);
  } else if (state.hasKey) {
    showDialogue('Mara', 'The chest is locked — but I carry the key. Select the key in my satchel, then use it here.');
  } else {
    showDialogue('Mara', DIALOGUE.chestLocked);
  }
}

/* ---- using an inventory item on a hotspot ---- */
function useSelectedItemOn(targetId) {
  var item = state.selectedItem;
  if (item === 'oil' && targetId === 'lantern') {
    pourOilIntoLantern();
  } else if (item === 'key' && targetId === 'chest') {
    unlockChestWithKey();
  } else if (item === 'key' && targetId === 'lantern') {
    showDialogue('Mara', DIALOGUE.keyWrong);
  } else if (item === 'oil' && targetId === 'chest') {
    showDialogue('Mara', DIALOGUE.oilWrong);
  } else {
    showDialogue('Mara', 'That does nothing here.');
  }
  state.selectedItem = null;
  renderInventory();
}

function pourOilIntoLantern() {
  state.lanternLit = true;
  showDialogue('Mara', DIALOGUE.oilPoured + ' ' + DIALOGUE.lanternLit);
  updateHotspotVisibility();
  updateObjectiveText();
  checkWinCondition();
}

function unlockChestWithKey() {
  state.chestOpen = true;
  showDialogue('Mara', DIALOGUE.chestOpen);
  updateHotspotVisibility();
  updateObjectiveText();
  checkWinCondition();
}

function checkWinCondition() {
  if (state.lanternLit && state.chestOpen && !state.won) {
    state.won = true;
    updateHotspotVisibility();
    updateObjectiveText();
    showDialogue('Mara', DIALOGUE.win);
  }
}

/* ---- mouse + focus events on hotspots ---- */
function bindHotspotEvents() {
  HOTSPOT_ORDER.forEach(function (id) {
    var el = getHotspotElement(id);
    el.addEventListener('click', function () { activateHotspot(id); });
    el.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        activateHotspot(id);
      }
    });
    el.addEventListener('focus', function () { state.focusedHotspot = id; });
    el.addEventListener('mouseenter', function (event) { showCursorLabel(HOTSPOT_LABELS[id], event); });
    el.addEventListener('mousemove', function (event) { showCursorLabel(HOTSPOT_LABELS[id], event); });
    el.addEventListener('mouseleave', hideCursorLabel);
  });
}

function bindInventoryEvents() {
  for (var i = 0; i < 2; i++) {
    (function (slotIndex) {
      var slot = getElement('slot-' + slotIndex);
      slot.addEventListener('click', function () {
        if (slot.dataset.item) selectInventoryItem(slot.dataset.item);
      });
    })(i);
  }
}

/* ---- keyboard: Tab works natively; arrows move between hotspots, 1/2 pick items ---- */
function bindKeyboardControls() {
  document.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      focusNextHotspot(1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      focusNextHotspot(-1);
    } else if (event.key === '1' && state.hasKey) {
      selectInventoryItem('key');
    } else if (event.key === '2' && state.hasOil) {
      selectInventoryItem('oil');
    } else if (event.key === 'Escape') {
      state.selectedItem = null;
      renderInventory();
    }
  });
}

function focusNextHotspot(direction) {
  var visible = HOTSPOT_ORDER.filter(function (id) {
    return getHotspotElement(id).style.display !== 'none';
  });
  var current = visible.indexOf(state.focusedHotspot);
  var next = visible[(current + direction + visible.length) % visible.length];
  focusHotspot(next, true);
}

function focusHotspot(id, moveFocus) {
  state.focusedHotspot = id;
  var el = getHotspotElement(id);
  if (!el) return;
  HOTSPOT_ORDER.forEach(function (otherId) {
    getHotspotElement(otherId).classList.toggle('focused', otherId === id);
  });
  if (moveFocus) el.focus();
}

/* ---- floating label that says what a hotspot answers back ---- */
function showCursorLabel(text, event) {
  var label = getElement('cursorLabel');
  label.textContent = text;
  label.hidden = false;
  var stage = getElement('stage').getBoundingClientRect();
  label.style.left = (event.clientX - stage.left) + 'px';
  label.style.top = (event.clientY - stage.top) + 'px';
}

function hideCursorLabel() {
  getElement('cursorLabel').hidden = true;
}

document.addEventListener('DOMContentLoaded', initGame);

import { seasonOf } from './settlement.js';

const FOODS = [['cookedMeat', 44], ['driedMeat', 36], ['berry', 18]];
const SECONDS_PER_HOUR = 16;
const clamp = value => Math.max(0, Math.min(100, value));

export function createSurvival(inventory, nearWater, initial, onDawn, onCollapse) {
  const state = initial ?? { day: 1, hour: 8, food: 100, water: 100, health: 100 };
  const hud = document.querySelector('#survival');
  const label = hud.querySelector('output');
  const eat = document.querySelector('#eat');
  const drink = document.querySelector('#drink');
  const notice = document.querySelector('#survival-notice');
  let elapsed = 0;
  let remainingNotice = 0;

  function notify(message) {
    notice.textContent = message;
    remainingNotice = 6;
  }

  function render() {
    const hour = String(Math.floor(state.hour)).padStart(2, '0');
    const minute = String(Math.floor(state.hour % 1 * 60)).padStart(2, '0');
    label.textContent = `${seasonOf(state.day)} · ${hour}:${minute} · Health ${Math.ceil(state.health)} · Food ${Math.ceil(state.food)} · Water ${Math.ceil(state.water)}`;
    eat.disabled = state.food >= 99 || !FOODS.some(([id]) => inventory.count(id));
    drink.disabled = state.water >= 99 || !nearWater();
  }

  eat.addEventListener('click', () => {
    if (state.food >= 99) return;
    for (const [id, value] of FOODS) {
      if (!inventory.consume({ [id]: 1 })) continue;
      state.food = clamp(state.food + value);
      break;
    }
    render();
  });
  drink.addEventListener('click', () => {
    if (nearWater()) state.water = 100;
    render();
  });

  function dawn() {
    state.day++;
    return onDawn(state.day);
  }

  function rest() {
    const message = dawn();
    state.hour = 6;
    state.food = clamp(state.food - 12);
    state.water = clamp(state.water - 16);
    state.health = clamp(state.health + 10);
    render();
    return message;
  }

  function step(dt, paused) {
    if (hud.hidden !== paused) hud.hidden = paused;
    if (paused) return;
    const before = state.hour;
    state.hour = (state.hour + dt / SECONDS_PER_HOUR) % 24;
    if (before < 6 && state.hour >= 6) notify(dawn());
    state.food = clamp(state.food - dt / 23);
    state.water = clamp(state.water - dt / 18);
    state.health = clamp(state.health + dt * (state.food <= 0 || state.water <= 0 ? -.25 : state.food > 70 && state.water > 70 ? .12 : 0));
    if (state.health === 0) {
      state.health = 65;
      state.food = 30;
      state.water = 55;
      onCollapse();
      notify('You collapsed and woke at the clearing.');
    }
    if (remainingNotice > 0) {
      remainingNotice -= dt;
      if (remainingNotice <= 0) notice.textContent = '';
    }
    elapsed += dt;
    if (elapsed >= .25) {
      elapsed = 0;
      render();
    }
  }

  render();
  return { state, step, rest };
}

import { ITEMS } from './items.js?v=0.0.50';

export const DAYS_PER_SEASON = 4;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const seasonOf = day => SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];

const ROLES = {
  woodcutting: { title: 'Woodcutter', output: { log: 4, firewood: 3 } },
  hunter: { title: 'Provisioner', output: { food: 4 } }
};
export const RESERVE = { food: 8, firewood: 8, coin: 20 };
const NAMES = ['Mara', 'Rowan', 'Iona', 'Alden', 'Nessa', 'Bram', 'Greta', 'Tobin'];
const FOOD = { driedMeat: 3, cookedMeat: 3, berry: 1 };
const freshState = () => ({
  villagers: [], food: 0, log: 0, firewood: 0, coin: 0,
  plots: [null, null, null], harvests: 0, winterDays: 0, founded: false
});

export function createSettlement(initial, inventory, buildings) {
  const state = initial ?? freshState();
  const count = type => buildings().filter(building => building.complete && building.definition.id === type).length;
  const workers = type => state.villagers.filter(person => person.role === type).length;
  const ready = () => state.villagers.length >= 2 && workers('woodcutting') && workers('hunter')
    && state.harvests > 0 && state.winterDays >= DAYS_PER_SEASON
    && Object.entries(RESERVE).every(([key, amount]) => state[key] >= amount);

  function recruit() {
    if (state.villagers.length >= Math.min(NAMES.length, count('house') * 2)) return 'Finish another cottage first.';
    if (state.food < 2) return 'Stock two rations to welcome a villager.';
    state.food -= 2;
    const name = NAMES[state.villagers.length];
    state.villagers.push({ name, role: '' });
    return name + ' moved in.';
  }

  function assign(index, role) {
    const person = state.villagers[index];
    if (!person || (role && !Object.hasOwn(ROLES, role))) return '';
    if (role && person.role !== role && workers(role) >= count(role)) return 'Finish another lodge for this job.';
    person.role = role;
    return role ? person.name + ' is now working as ' + ROLES[role].title.toLowerCase() + '.' : person.name + ' is resting.';
  }

  function deposit(id) {
    const key = Object.hasOwn(FOOD, id) ? 'food' : id;
    if (!['log', 'firewood'].includes(id) && key !== 'food') return '';
    if (!inventory.consume({ [id]: 1 })) return 'Collect this provision first.';
    state[key] += FOOD[id] ?? 1;
    return 'Added to village stores.';
  }

  function withdraw(key) {
    const supplies = { food: ['driedMeat', 3], log: ['log', 1], firewood: ['firewood', 1] };
    if (!Object.hasOwn(supplies, key)) return '';
    const [id, units] = supplies[key];
    if (state[key] < units) return 'The store is short of supplies.';
    if (!inventory.add(ITEMS[id])) return 'Your pack is full.';
    state[key] -= units;
    return ITEMS[id].name + ' added to your pack.';
  }

  function plant(i, day) {
    if (state.plots[i] !== null || !count('house')) return '';
    if (seasonOf(day) === 'Winter' || seasonOf(day + 2) === 'Winter') return 'Wait for spring to sow.';
    if (state.food < 1) return 'Sowing takes one ration from your stores.';
    state.food--;
    state.plots[i] = day + 2;
    return 'Kitchen garden sown.';
  }

  function harvest(i, day) {
    if (!state.plots[i] || state.plots[i] > day) return 'The crop is still growing.';
    state.plots[i] = null;
    state.food += 6;
    state.harvests++;
    return 'Harvested six rations.';
  }

  function trade(id) {
    const rates = { log: 2, food: 3, firewood: 2 };
    if (!Object.hasOwn(rates, id) || state[id] < 2) return 'Stock two units for this trade.';
    state[id] -= 2;
    state.coin += rates[id] * 2;
    return 'Sold for ' + rates[id] * 2 + ' silver.';
  }

  function dawn(day) {
    for (const [role, { output }] of Object.entries(ROLES)) {
      for (const [id, quantity] of Object.entries(output)) state[id] += workers(role) * quantity;
    }
    const mouths = state.villagers.length;
    const winter = seasonOf(day) === 'Winter';
    const fed = state.food >= mouths;
    const warm = !winter || state.firewood >= mouths;
    state.food = Math.max(0, state.food - mouths);
    if (winter) {
      state.firewood = Math.max(0, state.firewood - mouths);
      state.winterDays = fed && warm && mouths >= 2 ? state.winterDays + 1 : 0;
    }
    if (!fed || !warm) return 'The village ran short of ' + (!fed && !warm ? 'food and firewood.' : !fed ? 'food.' : 'firewood.');
    return mouths ? 'Villagers worked and used their daily provisions.' : 'A new day begins.';
  }

  function found() {
    if (!ready()) return '';
    state.founded = true;
    return 'Your village is founded. You can keep building.';
  }

  return { state, count, workers, roles: ROLES, ready, recruit, assign, deposit, withdraw, plant, harvest, trade, dawn, found };
}

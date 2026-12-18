import { DAYS_PER_SEASON, RESERVE, seasonOf } from './settlement.js';

export function createCampaignUI(settlement, survival, inventory, save, canOpen, canRest, buildingHelp) {
  const dialog = document.querySelector('#village-journal');
  const content = dialog.querySelector('.journal-content');
  const status = dialog.querySelector('output');
  const village = settlement.state;

  function title(text, tag = 'h3') {
    const node = document.createElement(tag);
    node.textContent = text;
    content.append(node);
  }

  function button(label, action, disabled = false) {
    const node = document.createElement('button');
    node.type = 'button';
    node.textContent = label;
    node.disabled = disabled;
    node.addEventListener('click', () => {
      status.textContent = action() || '';
      save();
      render();
    });
    content.append(node);
  }

  function render() {
    const day = survival.state.day;
    content.replaceChildren();
    title(seasonOf(day) + ' · Day ' + ((day - 1) % DAYS_PER_SEASON + 1) + ' of ' + DAYS_PER_SEASON, 'p');
    if (village.founded) title('Village founded');
    else if (!settlement.count('house')) title('Build a small house. Craft and equip a wooden hammer, then build the sections in order.', 'p');
    else if (village.villagers.length < 2) title('Stock four rations and invite two villagers.', 'p');
    else if (!settlement.workers('woodcutting') || !settlement.workers('hunter')) title('Finish both lodges and assign a woodcutter and a provisioner.', 'p');
    else title('Harvest a garden, provision your villagers through winter, and fill the founding reserves.', 'p');
    const site = buildingHelp();
    if (site) {
      title(site.label);
      title(site.materials + ' · Equipped hammer required', 'p');
      button('Build section', site.work);
    }
    title('Stores');
    title(`${village.food} rations · ${village.log} logs · ${village.firewood} firewood · ${village.coin} silver`, 'p');
    if (settlement.count('house')) {
      for (const [id, label] of Object.entries({ berry: 'Wild berries', cookedMeat: 'Cooked meat', driedMeat: 'Dried meat', log: 'Log', firewood: 'Firewood' })) {
        button('Store ' + label.toLowerCase() + ' · ' + inventory.count(id) + ' carried', () => settlement.deposit(id), !inventory.count(id));
      }
      if (canRest()) {
        button('Take dried meat · 3 rations', () => settlement.withdraw('food'), village.food < 3);
        button('Take a log', () => settlement.withdraw('log'), village.log < 1);
        button('Take firewood', () => settlement.withdraw('firewood'), village.firewood < 1);
      }
      title('Households');
      button('Invite a villager · 2 rations', settlement.recruit, village.food < 2 || village.villagers.length >= Math.min(8, settlement.count('house') * 2));
      village.villagers.forEach((person, i) => {
        const select = document.createElement('select');
        select.setAttribute('aria-label', 'Job for ' + person.name);
        select.append(new Option(person.name + ' · Resting', ''));
        for (const [id, { title }] of Object.entries(settlement.roles)) {
          const option = new Option(person.name + ' · ' + title, id);
          option.disabled = person.role !== id && settlement.workers(id) >= settlement.count(id);
          select.append(option);
        }
        select.value = person.role;
        select.addEventListener('change', () => {
          status.textContent = settlement.assign(i, select.value);
          save();
          render();
          content.querySelectorAll('select')[i]?.focus();
        });
        content.append(select);
      });
      title('Kitchen garden');
      village.plots.forEach((due, i) => {
        const plot = 'Plot ' + (i + 1) + ' · ';
        if (due === null) button(plot + 'Sow · 1 ration', () => settlement.plant(i, day), village.food < 1);
        else button(plot + (due > day ? 'Growing · ' + (due - day) + ' days' : 'Harvest · 6 rations'), () => settlement.harvest(i, day), due > day);
      });
      title('Trade');
      for (const [id, label] of Object.entries({ log: 'logs', food: 'rations', firewood: 'firewood' })) {
        button('Sell 2 ' + label, () => settlement.trade(id), village[id] < 2);
      }
      button('Rest until dawn', () => survival.rest(), !canRest());
    }
    title('Founding charter');
    title(`Harvest ${village.harvests ? 'complete' : 'due'} · Winter provisions ${Math.min(village.winterDays, DAYS_PER_SEASON)}/${DAYS_PER_SEASON} days · Reserve ${RESERVE.food} rations, ${RESERVE.firewood} firewood, ${RESERVE.coin} silver`, 'p');
    if (!village.founded) button('Found the village', settlement.found, !settlement.ready());
  }

  document.querySelector('#open-journal').addEventListener('click', () => {
    if (!canOpen()) return;
    status.textContent = '';
    render();
    dialog.showModal();
  });
  dialog.querySelector('.journal-close').addEventListener('click', () => dialog.close());
  return { get open() { return dialog.open; } };
}

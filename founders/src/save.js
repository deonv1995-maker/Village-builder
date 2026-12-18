const VERSION = 1;

export function createSaveSlot(sandbox) {
  const key = 'village-builder.founders.' + (sandbox ? 'sandbox' : 'campaign');
  return {
    load() {
      try {
        const saved = JSON.parse(localStorage.getItem(key));
        return saved?.version === VERSION && saved.inventory && saved.player
          && saved.survival && saved.settlement ? saved : null;
      } catch {
        return null;
      }
    },
    write(snapshot) {
      try {
        localStorage.setItem(key, JSON.stringify({ ...snapshot, version: VERSION }));
        return true;
      } catch {
        return false;
      }
    }
  };
}

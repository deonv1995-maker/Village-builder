const COATS = [0x765841, 0x53634b, 0x71545a, 0x536374];

export function createVillagerView(T, scene, collision, heightAt, waterAt) {
  const root = new T.Group();
  root.name = 'Village residents';
  scene.add(root);
  const residents = [];
  const geometry = new T.BoxGeometry(1, 1, 1);
  const wool = COATS.map(color => new T.MeshLambertMaterial({ color }));
  const skin = new T.MeshLambertMaterial({ color: 0xc69270 });
  const hide = new T.MeshLambertMaterial({ color: 0x47382c });
  const headGeometry = new T.SphereGeometry(.145, 9, 6);
  const target = new T.Vector3();

  function model(index) {
    const group = new T.Group();
    const coat = wool[index % wool.length];
    function box(w, h, d, x, y, material, parent = group) {
      const mesh = new T.Mesh(geometry, material);
      mesh.position.set(x, y, 0);
      mesh.scale.set(w, h, d);
      parent.add(mesh);
      return mesh;
    }
    box(.42, .56, .25, 0, 1.04, coat);
    box(.43, .065, .26, 0, .9, hide);
    const head = new T.Mesh(headGeometry, skin);
    head.position.y = 1.48;
    head.scale.set(.86, 1.06, 1);
    group.add(head);
    const hat = new T.Mesh(headGeometry, coat);
    hat.position.y = 1.55;
    hat.scale.set(1.08, .66, 1.12);
    group.add(hat);
    const limbs = [];
    for (const side of [-1, 1]) {
      for (const [height, x, size, length, material] of [[.78, .115, .145, .69, hide], [1.23, .28, .12, .48, coat]]) {
        const pivot = new T.Group();
        pivot.position.set(side * x, height, 0);
        group.add(pivot);
        box(size, length, size, 0, -length / 2, material, pivot);
        limbs.push(pivot);
      }
    }
    root.add(group);
    return { group, limbs, gait: index };
  }

  function frontage(building, offset) {
    target.set(offset, 0, building.definition.depth / 2 + 1.4);
    return building.house.localToWorld(target);
  }

  function step(dt, people, buildings, hour) {
    if (!people.length) return;
    const housing = buildings.filter(site => site.complete && site.definition.id === 'house');
    const shifts = hour >= 7 && hour < 18;
    const assigned = {};
    people.forEach((person, i) => {
      const home = housing[Math.floor(i / 2)];
      if (!home) return;
      let resident = residents[i];
      if (!resident) {
        resident = residents[i] = model(i);
        resident.group.position.copy(frontage(home, i % 2 ? 1 : -1));
      }
      const { group, limbs } = resident;
      let destination = home;
      if (person.role) {
        const slot = assigned[person.role] ?? 0;
        assigned[person.role] = slot + 1;
        if (shifts) destination = buildings.filter(site => site.complete && site.definition.id === person.role)[slot] ?? home;
      }
      frontage(destination, i % 2 ? 1 : -1);
      const dx = target.x - group.position.x;
      const dz = target.z - group.position.z;
      const distance = Math.hypot(dx, dz);
      let moving = false;
      if (distance > .22 && dt > 0) {
        const amount = Math.min(distance, dt * 1.65) / distance;
        const fromX = group.position.x;
        const fromZ = group.position.z;
        if (!waterAt(fromX + dx * amount, fromZ + dz * amount)) {
          collision.move(group.position, dx * amount, dz * amount, .23, heightAt);
        }
        moving = Math.hypot(group.position.x - fromX, group.position.z - fromZ) > .0005;
        if (moving) {
          group.rotation.y = Math.atan2(dx, dz);
          resident.gait += dt * 10;
        }
      }
      group.position.y = collision.surface(group.position.x, group.position.z, heightAt);
      const swing = moving ? Math.sin(resident.gait) * .48 : 0;
      limbs.forEach((limb, j) => { limb.rotation.x = swing * ([1, -1, -1, 1][j]); });
    });
  }

  return { step };
}

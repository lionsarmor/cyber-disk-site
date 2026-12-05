'use strict';

async function showModel(stage) {
  const canvas = stage.querySelector('canvas');
  const status = stage.querySelector('[role=status]');
  const renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, .01, 10000);
  const controls = new THREE.OrbitControls(camera, canvas);
  const render = () => renderer.render(scene, camera);
  controls.addEventListener('change', render);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9b8e82, 1.65));
  const light = new THREE.DirectionalLight(0xffffff, 1.65);
  light.position.set(-2, 3, 5);
  scene.add(light);

  const {scene: model} = await new THREE.GLTFLoader().loadAsync(stage.dataset.model);
  scene.add(model);
  const buttons = [...document.querySelectorAll('[data-model-view]')];
  let current = 'front';
  const measure = () => {
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    camera.aspect = stage.clientWidth / stage.clientHeight;
    camera.updateProjectionMatrix();
  };

  function select(view) {
    current = view;
    const split = view === 'exploded';
    for (const part of model.children) {
      if (/^(front_shell|bezel|button|display_carrier)/.test(part.name)) part.position.z = split ? 45 : 0;
      if (/^(rear_shell|battery_hatch)/.test(part.name)) part.position.z = split ? -25 : 0;
    }
    const bounds = new THREE.Box3().setFromObject(model);
    const center = bounds.getCenter(new THREE.Vector3());
    const radius = bounds.getSize(new THREE.Vector3()).length() / 2;
    const distance = radius / Math.sin(THREE.MathUtils.degToRad(19)) / Math.min(camera.aspect, 1);
    const direction = view === 'rear' ? [-.38,.25,-1] : split ? [.8,.42,1] : [.32,.22,1];
    camera.near = distance / 100;
    camera.far = distance * 10;
    camera.updateProjectionMatrix();
    camera.position.copy(center).addScaledVector(new THREE.Vector3(...direction).normalize(), distance);
    controls.target.copy(center);
    controls.update();
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.modelView === view)));
    render();
  }

  buttons.forEach(button => button.addEventListener('click', () => select(button.dataset.modelView)));
  const palette = document.querySelector('#shell-palette');
  if (palette) {
    const palettes = await fetch('assets/colorways.json').then(response => response.json());
    function applyPalette() {
      const colors = palettes[palette.value];
      model.traverse(part => {
        if (!part.isMesh) return;
        const key = part.name === 'front_shell' ? 'front' :
          /^(rear_shell|battery_hatch)/.test(part.name) ? 'rear' :
          part.name.startsWith('bezel') ? 'bezel' :
          /^(button_9|power_switch_cap|latch_)/.test(part.name) ? 'accent' :
          part.name.startsWith('button_') ? 'keys' : null;
        if (key) part.material.color.setRGB(...colors[key]).convertSRGBToLinear();
      });
      render();
    }
    palette.addEventListener('change', applyPalette);
    applyPalette();
  }
  status.hidden = true;
  const poster = stage.querySelector('img');
  if (poster) poster.hidden = true;
  measure();
  select(current);
  new ResizeObserver(() => { measure(); select(current); }).observe(stage);
}

document.querySelectorAll('[data-model]').forEach(stage => {
  showModel(stage).catch(error => {
    console.error(error);
    stage.querySelector('canvas').hidden = true;
    stage.querySelector('[role=status]').textContent = '3D view unavailable. See the CAD images or download the design files.';
  });
});

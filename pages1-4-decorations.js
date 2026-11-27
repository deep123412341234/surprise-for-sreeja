(() => {
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const sectionConfigs = [
    { id: 'home', bunny: 'home', floaters: [] },
    {
      id: 'memories',
      bunny: 'memories',
      floaters: [
        ['7%', '7%', '17px', '-1.2s', '7.4s', '-12px'],
        ['18%', '15%', '13px', '-4.5s', '8.2s', '10px'],
        ['83%', '11%', '19px', '-2.7s', '7.8s', '-14px'],
        ['94%', '18%', '14px', '-5.4s', '8.6s', '11px']
      ]
    },
    {
      id: 'wishes',
      bunny: 'wishes',
      floaters: [
        ['8%', '9%', '15px', '-2.5s', '8.2s', '12px'],
        ['19%', '17%', '12px', '-6s', '8.8s', '-10px'],
        ['82%', '12%', '18px', '-4s', '7.6s', '13px'],
        ['94%', '7%', '13px', '-1s', '8.5s', '-12px']
      ]
    },
    {
      id: 'little-wishes',
      bunny: 'little-wishes',
      floaters: [
        ['6%', '8%', '16px', '-3.3s', '7.9s', '-12px'],
        ['17%', '13%', '12px', '-6.2s', '8.7s', '9px'],
        ['84%', '10%', '18px', '-1.8s', '8.1s', '-14px'],
        ['95%', '17%', '13px', '-4.9s', '7.5s', '11px']
      ]
    }
  ];

  function page14SvgElement(name, attributes, parent) {
    const element = document.createElementNS(svgNamespace, name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    if (parent) parent.append(element);
    return element;
  }

  function page14MakeBunny(kind) {
    const wrapper = document.createElement('span');
    wrapper.className = `p14-bunny p14-bunny--${kind}`;
    wrapper.setAttribute('aria-hidden', 'true');

    const svg = page14SvgElement('svg', {
      viewBox: '0 0 120 132',
      focusable: 'false',
      'aria-hidden': 'true'
    });

    page14SvgElement('ellipse', {
      class: 'p14-bunny__fur',
      cx: '41', cy: '28', rx: '10', ry: '29',
      transform: 'rotate(-11 41 28)'
    }, svg);
    page14SvgElement('ellipse', {
      class: 'p14-bunny__fur',
      cx: '78', cy: '27', rx: '10', ry: '30',
      transform: 'rotate(11 78 27)'
    }, svg);
    page14SvgElement('ellipse', {
      class: 'p14-bunny__ear-inner',
      cx: '41', cy: '28', rx: '4', ry: '20',
      transform: 'rotate(-11 41 28)'
    }, svg);
    page14SvgElement('ellipse', {
      class: 'p14-bunny__ear-inner',
      cx: '78', cy: '27', rx: '4', ry: '21',
      transform: 'rotate(11 78 27)'
    }, svg);
    page14SvgElement('ellipse', {
      class: 'p14-bunny__fur',
      cx: '60', cy: '91', rx: '32', ry: '34'
    }, svg);
    page14SvgElement('ellipse', {
      class: 'p14-bunny__fur',
      cx: '42', cy: '115', rx: '16', ry: '9'
    }, svg);
    page14SvgElement('ellipse', {
      class: 'p14-bunny__fur',
      cx: '78', cy: '115', rx: '16', ry: '9'
    }, svg);
    page14SvgElement('circle', {
      class: 'p14-bunny__fur',
      cx: '60', cy: '59', r: '28'
    }, svg);
    page14SvgElement('ellipse', {
      class: 'p14-bunny__cheek',
      cx: '45', cy: '67', rx: '6', ry: '3.5'
    }, svg);
    page14SvgElement('ellipse', {
      class: 'p14-bunny__cheek',
      cx: '75', cy: '67', rx: '6', ry: '3.5'
    }, svg);
    page14SvgElement('circle', {
      class: 'p14-bunny__face',
      cx: '51', cy: '57', r: '2.4'
    }, svg);
    page14SvgElement('circle', {
      class: 'p14-bunny__face',
      cx: '69', cy: '57', r: '2.4'
    }, svg);
    page14SvgElement('path', {
      d: 'M57 64 Q60 61 63 64 Q63 68 60 68 Q57 68 57 64 M60 68 Q56 74 52 70 M60 68 Q64 74 68 70',
      fill: 'none',
      stroke: '#8b6272',
      'stroke-width': '1.7',
      'stroke-linecap': 'round'
    }, svg);
    page14SvgElement('path', {
      class: 'p14-bunny__heart',
      d: 'M60 107 C55 102 45 97 45 89 C45 82 54 80 60 87 C66 80 75 82 75 89 C75 97 65 102 60 107 Z'
    }, svg);
    page14SvgElement('ellipse', {
      class: 'p14-bunny__fur',
      cx: '48', cy: '91', rx: '8', ry: '12',
      transform: 'rotate(-28 48 91)'
    }, svg);
    page14SvgElement('ellipse', {
      class: 'p14-bunny__fur',
      cx: '72', cy: '91', rx: '8', ry: '12',
      transform: 'rotate(28 72 91)'
    }, svg);

    wrapper.append(svg);
    return wrapper;
  }

  function page14MakeFloater(layer, config) {
    const [left, bottom, size, delay, duration, drift] = config;
    const heart = document.createElement('span');
    heart.className = 'p14-floater';
    heart.textContent = '♥';
    heart.setAttribute('aria-hidden', 'true');
    heart.style.setProperty('--p14-left', left);
    heart.style.setProperty('--p14-bottom', bottom);
    heart.style.setProperty('--p14-size', size);
    heart.style.setProperty('--p14-delay', delay);
    heart.style.setProperty('--p14-duration', duration);
    heart.style.setProperty('--p14-drift', drift);
    layer.append(heart);
  }

  function page14MakeSparkle(layer, className, left, top, delay, size) {
    const sparkle = document.createElement('span');
    sparkle.className = className;
    sparkle.textContent = '✦';
    sparkle.setAttribute('aria-hidden', 'true');
    sparkle.style.left = left;
    sparkle.style.top = top;
    sparkle.style.setProperty('--p14-delay', delay);
    sparkle.style.setProperty('--p14-size', size);
    layer.append(sparkle);
  }

  function page14CreateLayer(config) {
    const section = document.getElementById(config.id);
    if (!section) return null;

    const layer = document.createElement('div');
    layer.className = `p14-decorations p14-decorations--${config.id}`;
    layer.setAttribute('aria-hidden', 'true');
    section.append(layer);

    if (config.bunny) layer.append(page14MakeBunny(config.bunny));
    config.floaters.forEach((floater) => page14MakeFloater(layer, floater));
    return { section, layer };
  }

  function page14GetLocalPoint(event, target, section) {
    const sectionBounds = section.getBoundingClientRect();
    const targetBounds = target.getBoundingClientRect();
    const hasPointer = Number.isFinite(event.clientX) && Number.isFinite(event.clientY)
      && (event.clientX !== 0 || event.clientY !== 0);

    return {
      x: hasPointer ? event.clientX - sectionBounds.left : targetBounds.left + targetBounds.width / 2 - sectionBounds.left,
      y: hasPointer ? event.clientY - sectionBounds.top : targetBounds.top + targetBounds.height / 2 - sectionBounds.top
    };
  }

  function page14EmitBurst(layer, point, kind) {
    const className = kind === 'heart' ? 'p14-interactive-heart' : 'p14-interaction-sparkle';
    if (layer.querySelectorAll(`.${className}`).length > 24) return;

    const count = kind === 'heart' ? 3 : 4;
    for (let index = 0; index < count; index += 1) {
      const particle = document.createElement('span');
      particle.className = className;
      particle.textContent = kind === 'heart' ? '♥' : (index % 2 ? '✧' : '✦');
      particle.setAttribute('aria-hidden', 'true');
      particle.style.left = `${point.x + (index - (count - 1) / 2) * 13}px`;
      particle.style.top = `${point.y + (index % 2 ? 5 : -3)}px`;
      particle.style.setProperty('--p14-size', `${12 + (index % 3) * 3}px`);
      particle.style.setProperty('--p14-drift', `${(index - (count - 1) / 2) * 15}px`);
      if (kind === 'heart') {
        particle.style.setProperty('--p14-color', index % 2 ? '#df82a0' : '#c96f91');
      }
      layer.append(particle);
      window.setTimeout(() => particle.remove(), 1400);
    }
  }

  function page14BindInteraction(container, layer, section, selector, kind) {
    if (!container) return;
    const lastPointerBurst = new WeakMap();

    function handle(event, isPointerEntry) {
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest(selector);
      if (!target || !container.contains(target)) return;
      if (isPointerEntry && event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) return;

      if (isPointerEntry) {
        const lastBurst = lastPointerBurst.get(target) || 0;
        if (Date.now() - lastBurst < 550) return;
        lastPointerBurst.set(target, Date.now());
      }

      page14EmitBurst(layer, page14GetLocalPoint(event, target, section), kind);
    }

    container.addEventListener('pointerover', (event) => handle(event, true));
    container.addEventListener('click', (event) => handle(event, false));
  }

  const layers = new Map();
  sectionConfigs.forEach((config) => {
    const created = page14CreateLayer(config);
    if (created) layers.set(config.id, created);
  });

  const homeLayer = layers.get('home')?.layer;
  if (homeLayer) {
    [
      ['p14-heading-heart p14-heading-heart--one', '-1.8s'],
      ['p14-heading-heart p14-heading-heart--two', '-3s'],
      ['p14-heading-heart p14-heading-heart--three', '-.7s']
    ].forEach(([className, delay]) => {
      const heart = document.createElement('span');
      heart.className = className;
      heart.textContent = '♥';
      heart.setAttribute('aria-hidden', 'true');
      heart.style.setProperty('--p14-delay', delay);
      homeLayer.append(heart);
    });
    page14MakeSparkle(homeLayer, 'p14-photo-sparkle p14-photo-sparkle--one', '73%', '26%', '-1.2s', '18px');
    page14MakeSparkle(homeLayer, 'p14-photo-sparkle p14-photo-sparkle--two', '94%', '55%', '-2.3s', '13px');
  }

  const sparkleSets = {
    memories: [['4%', '38%', '-1.4s', '14px'], ['93%', '35%', '-3s', '12px']],
    wishes: [['7%', '33%', '-2.1s', '16px'], ['91%', '43%', '-.8s', '13px'], ['83%', '76%', '-3.2s', '12px']],
    'little-wishes': [['6%', '32%', '-.6s', '14px'], ['92%', '37%', '-2.8s', '15px'], ['13%', '78%', '-4s', '12px'], ['88%', '78%', '-1.7s', '13px']]
  };
  Object.entries(sparkleSets).forEach(([id, sparkles]) => {
    const layer = layers.get(id)?.layer;
    if (layer) sparkles.forEach(([left, top, delay, size]) => {
      page14MakeSparkle(layer, 'p14-sparkle', left, top, delay, size);
    });
  });

  const memoryLayer = layers.get('memories');
  const memoryGallery = document.getElementById('memory-gallery');
  if (memoryLayer && memoryGallery) {
    page14BindInteraction(memoryGallery, memoryLayer.layer, memoryLayer.section, '.memory-card', 'heart');
  }

  const wishesLayer = layers.get('wishes');
  if (wishesLayer) {
    page14BindInteraction(
      wishesLayer.section.querySelector('.letter-card'),
      wishesLayer.layer,
      wishesLayer.section,
      '.letter-card',
      'sparkle'
    );
  }

  const littleWishesLayer = layers.get('little-wishes');
  if (littleWishesLayer) {
    page14BindInteraction(
      littleWishesLayer.section.querySelector('.little-wishes-grid'),
      littleWishesLayer.layer,
      littleWishesLayer.section,
      '.little-wish-card',
      'sparkle'
    );
  }
})();

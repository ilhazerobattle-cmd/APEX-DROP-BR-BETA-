import * as THREE from 'three';
import type { BarricadeSkinId } from './protocol.ts';

export interface ProceduralTextureSet {
  asphalt: THREE.CanvasTexture;
  grassDetail: THREE.CanvasTexture;
  terrainBump: THREE.CanvasTexture;
  stuccoWall: THREE.CanvasTexture;
  wallBump: THREE.CanvasTexture;
  woodFloor: THREE.CanvasTexture;
  concreteFloor: THREE.CanvasTexture;
  roofTiles: THREE.CanvasTexture;
  metalCorrugated: THREE.CanvasTexture;
  bark: THREE.CanvasTexture;
  foliage: THREE.CanvasTexture;
  helipad: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  barricades: Record<BarricadeSkinId, THREE.CanvasTexture>;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  // 1. Weathered Sunlit Asphalt Road with tire wear tracks, shoulders & dashed markings
  const [asphC, asphCtx] = makeCanvas(512, 512);
  asphCtx.fillStyle = '#4a525e';
  asphCtx.fillRect(0, 0, 512, 512);
  // Subtle tire tracks
  asphCtx.fillStyle = 'rgba(30,36,44,0.22)';
  asphCtx.fillRect(105, 0, 56, 512);
  asphCtx.fillRect(185, 0, 56, 512);
  asphCtx.fillRect(272, 0, 56, 512);
  asphCtx.fillRect(352, 0, 56, 512);
  // Mineral aggregate grit
  for (let i = 0; i < 16000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 58 + Math.floor(Math.random() * 48);
    asphCtx.fillStyle = `rgb(${v},${v + 3},${v + 6})`;
    asphCtx.fillRect(x, y, 2, 2);
  }
  // Concrete road shoulders & white edge lines
  asphCtx.fillStyle = '#7c8591';
  asphCtx.fillRect(0, 0, 18, 512);
  asphCtx.fillRect(494, 0, 18, 512);
  asphCtx.fillStyle = '#e2e8f0';
  asphCtx.fillRect(28, 0, 8, 512);
  asphCtx.fillRect(476, 0, 8, 512);
  // Dashed yellow centerline
  asphCtx.fillStyle = '#facc15';
  for (let y = 18; y < 512; y += 96) {
    asphCtx.fillRect(251, y, 10, 52);
  }
  const asphalt = finalizeTexture(asphC, maxAnisotropy, 1, 18, true);

  // 2. Lifelike Ground / Turf + Soil Variation Texture & Matching Bump Map
  const [grassC, grassCtx] = makeCanvas(512, 512);
  const [bumpC, bumpCtx] = makeCanvas(512, 512);
  grassCtx.fillStyle = '#d4d6cc';
  grassCtx.fillRect(0, 0, 512, 512);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, 512, 512);

  // Organic soil patches
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 12 + Math.random() * 28;
    const g = grassCtx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(165, 148, 118, 0.24)');
    g.addColorStop(1, 'rgba(165, 148, 118, 0)');
    grassCtx.fillStyle = g;
    grassCtx.beginPath();
    grassCtx.arc(x, y, r, 0, Math.PI * 2);
    grassCtx.fill();
  }
  // Grass blades & pebbles
  for (let i = 0; i < 18000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const shade = 165 + Math.floor(Math.random() * 75);
    grassCtx.fillStyle = `rgb(${shade - 6},${Math.min(255, shade + 12)},${shade - 16})`;
    grassCtx.fillRect(x, y, 2, 4);

    const bv = 90 + Math.floor(Math.random() * 130);
    bumpCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bumpCtx.fillRect(x, y, 2, 3);
  }
  const grassDetail = finalizeTexture(grassC, maxAnisotropy, 56, 56, true);
  const terrainBump = finalizeTexture(bumpC, maxAnisotropy, 56, 56, false);

  // 3. Real-Life Weathered Stucco & Masonry Plaster + Wall Bump
  const [wallC, wallCtx] = makeCanvas(512, 512);
  const [wbC, wbCtx] = makeCanvas(512, 512);
  wallCtx.fillStyle = '#ece6db';
  wallCtx.fillRect(0, 0, 512, 512);
  wbCtx.fillStyle = '#808080';
  wbCtx.fillRect(0, 0, 512, 512);

  // Base weathering near bottom
  const wGrad = wallCtx.createLinearGradient(0, 0, 0, 512);
  wGrad.addColorStop(0, 'rgba(255,255,255,0.05)');
  wGrad.addColorStop(0.78, 'rgba(0,0,0,0)');
  wGrad.addColorStop(1, 'rgba(55,48,38,0.22)');
  wallCtx.fillStyle = wGrad;
  wallCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 11000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 205 + Math.floor(Math.random() * 42);
    wallCtx.fillStyle = `rgb(${v},${v - 3},${v - 9})`;
    wallCtx.fillRect(x, y, 3, 2);

    const bv = 105 + Math.floor(Math.random() * 80);
    wbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    wbCtx.fillRect(x, y, 3, 2);
  }
  wallCtx.fillStyle = 'rgba(0,0,0,0.045)';
  wbCtx.fillStyle = '#555555';
  for (let y = 0; y < 512; y += 64) {
    wallCtx.fillRect(0, y, 512, 2);
    wbCtx.fillRect(0, y, 512, 2);
  }
  const stuccoWall = finalizeTexture(wallC, maxAnisotropy, 2, 1, true);
  const wallBump = finalizeTexture(wbC, maxAnisotropy, 2, 1, false);

  // 4. Hardwood Interior Floor Planks with wood grain
  const [woodC, woodCtx] = makeCanvas(512, 512);
  woodCtx.fillStyle = '#9e7350';
  woodCtx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 12; row++) {
    const y = Math.floor((row * 512) / 12);
    const h = Math.ceil(512 / 12);
    const tone = 136 + ((row * 19) % 36);
    woodCtx.fillStyle = `rgb(${tone + 26}, ${tone - 6}, ${tone - 36})`;
    woodCtx.fillRect(0, y + 1, 512, h - 2);
    // Fine grain streaks
    woodCtx.fillStyle = 'rgba(70, 42, 20, 0.14)';
    for (let g = 0; g < 6; g++) {
      woodCtx.fillRect(0, y + 5 + g * 6, 512, 1);
    }
    woodCtx.fillStyle = 'rgba(42, 24, 12, 0.35)';
    woodCtx.fillRect(0, y, 512, 2);
    const seamX = ((row * 137) % 420) + 40;
    woodCtx.fillRect(seamX, y, 2, h);
  }
  const woodFloor = finalizeTexture(woodC, maxAnisotropy, 4, 4, true);

  // 5. Industrial Concrete Slab Floor
  const [concC, concCtx] = makeCanvas(512, 512);
  concCtx.fillStyle = '#949ca6';
  concCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const v = 128 + Math.floor(Math.random() * 44);
    concCtx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    concCtx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  concCtx.strokeStyle = 'rgba(0,0,0,0.18)';
  concCtx.lineWidth = 3;
  concCtx.strokeRect(2, 2, 252, 252);
  concCtx.strokeRect(258, 258, 252, 252);
  concCtx.strokeRect(258, 2, 252, 252);
  concCtx.strokeRect(2, 258, 252, 252);
  const concreteFloor = finalizeTexture(concC, maxAnisotropy, 4, 4, true);

  // 6. Terracotta / Slate Roof Tiles
  const [roofC, roofCtx] = makeCanvas(512, 512);
  roofCtx.fillStyle = '#f5f5f4';
  roofCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) {
    roofCtx.fillStyle = 'rgba(0,0,0,0.22)';
    roofCtx.fillRect(0, y, 512, 4);
    for (let x = (y % 64 === 0 ? 0 : 24); x < 512; x += 48) {
      roofCtx.fillStyle = 'rgba(0,0,0,0.12)';
      roofCtx.fillRect(x, y, 3, 32);
    }
  }
  const roofTiles = finalizeTexture(roofC, maxAnisotropy, 4, 3, true);

  // 7. Corrugated Military Metal
  const [metC, metCtx] = makeCanvas(256, 256);
  for (let x = 0; x < 256; x += 16) {
    const grad = metCtx.createLinearGradient(x, 0, x + 16, 0);
    grad.addColorStop(0, '#8d96a0');
    grad.addColorStop(0.5, '#dfe5ec');
    grad.addColorStop(1, '#717a85');
    metCtx.fillStyle = grad;
    metCtx.fillRect(x, 0, 16, 256);
  }
  const metalCorrugated = finalizeTexture(metC, maxAnisotropy, 3, 2, true);

  // 8. Realistic Tree Bark
  const [barkC, barkCtx] = makeCanvas(256, 256);
  barkCtx.fillStyle = '#7d5d43';
  barkCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const w = 2 + Math.random() * 4;
    const h = 18 + Math.random() * 44;
    const dark = Math.random() > 0.45;
    barkCtx.fillStyle = dark ? 'rgba(56, 38, 22, 0.42)' : 'rgba(148, 114, 84, 0.38)';
    barkCtx.fillRect(x, y, w, h);
  }
  const bark = finalizeTexture(barkC, maxAnisotropy, 2, 3, true);

  // 9. Natural Leaf Canopy Mottling
  const [folC, folCtx] = makeCanvas(256, 256);
  folCtx.fillStyle = '#dcecd0';
  folCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 3 + Math.random() * 6;
    const g = 160 + Math.floor(Math.random() * 90);
    folCtx.fillStyle = `rgba(${Math.floor(g * 0.72)}, ${g}, ${Math.floor(g * 0.62)}, 0.7)`;
    folCtx.beginPath();
    folCtx.arc(x, y, r, 0, Math.PI * 2);
    folCtx.fill();
  }
  const foliage = finalizeTexture(folC, maxAnisotropy, 2, 2, true);

  // 10. Tactical Helipad / Lobby Staging Platform Markings
  const [heliC, heliCtx] = makeCanvas(512, 512);
  heliCtx.fillStyle = '#56606e';
  heliCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) {
    const v = 76 + Math.floor(Math.random() * 34);
    heliCtx.fillStyle = `rgb(${v},${v + 3},${v + 7})`;
    heliCtx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  // Yellow octagonal danger ring & H emblem
  heliCtx.strokeStyle = '#eab308';
  heliCtx.lineWidth = 14;
  heliCtx.beginPath();
  heliCtx.arc(256, 256, 210, 0, Math.PI * 2);
  heliCtx.stroke();
  heliCtx.strokeStyle = 'rgba(255,255,255,0.72)';
  heliCtx.lineWidth = 8;
  heliCtx.beginPath();
  heliCtx.arc(256, 256, 178, 0, Math.PI * 2);
  heliCtx.stroke();
  // H letter
  heliCtx.fillStyle = '#facc15';
  heliCtx.fillRect(184, 152, 28, 208);
  heliCtx.fillRect(300, 152, 28, 208);
  heliCtx.fillRect(184, 240, 144, 30);
  const helipad = finalizeTexture(heliC, maxAnisotropy, 1, 1, true);
  helipad.wrapS = THREE.ClampToEdgeWrapping;
  helipad.wrapT = THREE.ClampToEdgeWrapping;

  // 11. Soft Radial Contact Shadow
  const [shadC, shadCtx] = makeCanvas(128, 128);
  const rad = shadCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
  rad.addColorStop(0, 'rgba(0,0,0,0.68)');
  rad.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  shadCtx.fillStyle = rad;
  shadCtx.fillRect(0, 0, 128, 128);
  const contactShadow = finalizeTexture(shadC, 1, 1, 1, true);
  contactShadow.wrapS = THREE.ClampToEdgeWrapping;
  contactShadow.wrapT = THREE.ClampToEdgeWrapping;

  // 12. Crystalline Ice Barricade Textures stamped with "APEX DROP BR"
  const makeBarricadeTexture = (
    topHex: string,
    midHex: string,
    botHex: string,
    accentHex: string,
    textHex: string,
    strokeHex: string,
    subtitle = 'BARRICADA DE GELO TÁTICA'
  ): THREE.CanvasTexture => {
    const [bc, bctx] = makeCanvas(512, 256);
    const grad = bctx.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, topHex);
    grad.addColorStop(0.5, midHex);
    grad.addColorStop(1, botHex);
    bctx.fillStyle = grad;
    bctx.fillRect(0, 0, 512, 256);

    // Translucent frost shards & geometric facets
    for (let i = 0; i < 42; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 256;
      const w = 24 + Math.random() * 68;
      const h = 16 + Math.random() * 56;
      bctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.16)';
      bctx.beginPath();
      bctx.moveTo(x, y);
      bctx.lineTo(x + w, y + h * 0.28);
      bctx.lineTo(x + w * 0.65, y + h);
      bctx.closePath();
      bctx.fill();
    }

    // Frost fracture lines
    bctx.strokeStyle = 'rgba(255,255,255,0.28)';
    bctx.lineWidth = 1.5;
    for (let i = 0; i < 16; i++) {
      const sx = (i * 43) % 512;
      const sy = (i * 29) % 256;
      bctx.beginPath();
      bctx.moveTo(sx, sy);
      bctx.lineTo(sx + 38, sy + 24);
      bctx.lineTo(sx + 18, sy + 64);
      bctx.stroke();
    }

    // Armored Tactical Frame Border
    bctx.strokeStyle = accentHex;
    bctx.lineWidth = 10;
    bctx.strokeRect(8, 8, 496, 240);
    bctx.strokeStyle = 'rgba(255,255,255,0.65)';
    bctx.lineWidth = 2;
    bctx.strokeRect(18, 18, 476, 220);

    // Center Banner Backing
    bctx.fillStyle = 'rgba(9, 14, 22, 0.56)';
    bctx.fillRect(28, 84, 456, 88);
    bctx.strokeStyle = accentHex;
    bctx.lineWidth = 3;
    bctx.strokeRect(28, 84, 456, 88);

    // Crisp "APEX DROP BR" stencil text
    bctx.textAlign = 'center';
    bctx.textBaseline = 'middle';
    bctx.font = '900 48px "Chakra Petch", "Arial Black", sans-serif';
    bctx.lineWidth = 6;
    bctx.strokeStyle = strokeHex;
    bctx.strokeText('APEX DROP BR', 256, 126);
    bctx.fillStyle = textHex;
    bctx.fillText('APEX DROP BR', 256, 126);

    bctx.font = '700 14px "Chakra Petch", sans-serif';
    bctx.fillStyle = accentHex;
    bctx.fillText(subtitle, 256, 198);

    const tex = finalizeTexture(bc, maxAnisotropy, 1, 1, true);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  };

  const barricades: Record<BarricadeSkinId, THREE.CanvasTexture> = {
    apex_ice: makeBarricadeTexture('#7dd3fc', '#0284c7', '#0c4a6e', '#e0f2fe', '#ffffff', '#0369a1'),
    ruby_ice: makeBarricadeTexture('#fca5a5', '#dc2626', '#7f1d1d', '#fee2e2', '#ffffff', '#7f1d1d'),
    gold_ice: makeBarricadeTexture('#fde047', '#d97706', '#78350f', '#fef9c3', '#ffffff', '#713f12'),
    obsidian_ice: makeBarricadeTexture('#c4b5fd', '#6d28d9', '#1e1b4b', '#ede9fe', '#f8fafc', '#312e81'),
    crystal_ice: makeBarricadeTexture('#a5f3fc', '#06b6d4', '#164e63', '#ecfeff', '#ffffff', '#083344'),
    ruptura_ice: makeBarricadeTexture('#e879f9', '#7e22ce', '#170f2e', '#f5d0fe', '#ffffff', '#3b0764'),
    // Gelo Mestre (Passe Ruptura nível 15): cristal preto/vermelho com
    // rachaduras de brasa e selo APEX DROP BR, como a referência do Gilberto.
    mestre_ice: makeBarricadeTexture('#ef4444', '#991b1b', '#1a0505', '#fca5a5', '#ffffff', '#450a0a', 'GELO MESTRE'),
  };

  // Modelagem de gelo do Gilberto (2026-12-08): a imagem /apex-drop-ice.jpg
  // (bloco de gelo "APEX DROP BR" com coroa e paraquedas) é desenhada por
  // cima da textura procedural da barricada apex_ice — é ELA que aparece
  // na parede de gelo do jogador E na parede de gelo que os bots levantam
  // quando levam dano. O desenho procedural continua como fallback até a
  // imagem carregar (e se ela falhar, a barricada continua com o visual
  // antigo). Não é um modelo 3D reconstruído: é a imagem como textura.
  {
    const apexTex = barricades.apex_ice;
    const apexCanvas = apexTex.image as HTMLCanvasElement;
    if (typeof Image !== 'undefined' && apexCanvas?.getContext) {
      const img = new Image();
      img.onload = () => {
        const ctx = apexCanvas.getContext('2d');
        if (!ctx) return;
        // Recorte "cover" 2:1 para não esticar a imagem no painel 512x256.
        const sw = img.naturalWidth, sh = img.naturalHeight;
        const targetRatio = apexCanvas.width / apexCanvas.height;
        const srcRatio = sw / sh;
        let sx = 0, sy = 0, sW = sw, sH = sh;
        if (srcRatio > targetRatio) { sW = sh * targetRatio; sx = (sw - sW) / 2; }
        else { sH = sw / targetRatio; sy = (sh - sH) / 2; }
        ctx.drawImage(img, sx, sy, sW, sH, 0, 0, apexCanvas.width, apexCanvas.height);
        apexTex.needsUpdate = true;
      };
      img.src = '/apex-drop-ice.jpg';
    }
  }

  return {
    asphalt,
    grassDetail,
    terrainBump,
    stuccoWall,
    wallBump,
    woodFloor,
    concreteFloor,
    roofTiles,
    metalCorrugated,
    bark,
    foliage,
    helipad,
    contactShadow,
    barricades,
    dispose: () => {
      asphalt.dispose();
      grassDetail.dispose();
      terrainBump.dispose();
      stuccoWall.dispose();
      wallBump.dispose();
      woodFloor.dispose();
      concreteFloor.dispose();
      roofTiles.dispose();
      metalCorrugated.dispose();
      bark.dispose();
      foliage.dispose();
      helipad.dispose();
      contactShadow.dispose();
      Object.values(barricades).forEach((t) => t.dispose());
    },
  };
}


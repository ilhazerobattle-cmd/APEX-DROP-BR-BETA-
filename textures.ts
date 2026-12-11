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

  // 12. Gelo cristalino (novo visual 2026-12-09 — pesquisa no GitHub:
  //    "Ice Crystal Cluster" CC0 no 3DAssets.dev, "Crystal Pack" CC0 do
  //    iPoly3D no Poly Pizza, e a receita de gelo do shader de tundra do
  //    MolochDaGod/survival no GitHub — base azul profunda, facetas claras,
  //    brilho de borda (rim) e especular cristalino. Nada copiado de outro
  //    jogo: o desenho é por código, só o nome APEX DROP BR é do jogo.
  //    O visual antigo era um painel chapado com um banner gigante de
  //    texto (parecia um cartaz — era o "feioso"). Agora o gelo é de fato
  //    cristal facetado, com o nome só num selo pequeno no topo.
  //    PRNG com seed fixa: a textura sai idêntica em toda abertura.
  const mulberry32 = (seed: number) => () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hexRgb = (hex: string): [number, number, number] => {
    const h = hex.replace('#', '');
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
    ];
  };
  const mixHex = (a: string, b: string, t: number): string => {
    const [r1, g1, b1] = hexRgb(a);
    const [r2, g2, b2] = hexRgb(b);
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const bl = Math.round(b1 + (b2 - b1) * t);
    return `rgb(${r},${g},${bl})`;
  };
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
    const rand = mulberry32(1337);
    // Base: gelo de geleira — claro no topo, profundo embaixo.
    const grad = bctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, topHex);
    grad.addColorStop(0.45, midHex);
    grad.addColorStop(1, botHex);
    bctx.fillStyle = grad;
    bctx.fillRect(0, 0, 512, 256);

    // Facetas de cristal: grade com jitter, 2 triângulos por célula, cada
    // um com um tom entre profundo/claro — é isso que lê como cristal.
    const cols = 9;
    const rows = 5;
    const cw = 512 / cols;
    const ch = 256 / rows;
    const pts: [number, number][][] = [];
    for (let r = 0; r <= rows; r++) {
      pts[r] = [];
      for (let c = 0; c <= cols; c++) {
        const jx = c === 0 || c === cols ? 0 : (rand() - 0.5) * cw * 0.7;
        const jy = r === 0 || r === rows ? 0 : (rand() - 0.5) * ch * 0.7;
        pts[r][c] = [c * cw + jx, r * ch + jy];
      }
    }
    const facet = (p1: [number, number], p2: [number, number], p3: [number, number]) => {
      const cy = (p1[1] + p2[1] + p3[1]) / 3 / 256;
      const light = rand();
      // Metade das facetas puxa para o claro (luz), metade para o profundo.
      const base = light > 0.62 ? mixHex(topHex, midHex, rand() * 0.5) : light > 0.3 ? mixHex(midHex, botHex, rand() * 0.6) : mixHex(botHex, midHex, rand() * 0.45);
      void cy;
      bctx.fillStyle = base;
      bctx.globalAlpha = 0.55 + rand() * 0.4;
      bctx.beginPath();
      bctx.moveTo(p1[0], p1[1]);
      bctx.lineTo(p2[0], p2[1]);
      bctx.lineTo(p3[0], p3[1]);
      bctx.closePath();
      bctx.fill();
      bctx.globalAlpha = 1;
      bctx.strokeStyle = 'rgba(255,255,255,0.30)';
      bctx.lineWidth = 1;
      bctx.stroke();
    };
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = pts[r][c];
        const b = pts[r][c + 1];
        const d = pts[r + 1][c];
        const e = pts[r + 1][c + 1];
        facet(a, b, e);
        facet(a, e, d);
      }
    }

    // Brilho diagonal de luz (gloss) — duas faixas suaves.
    for (const [x0, alpha] of [[90, 0.10], [330, 0.07]] as [number, number][]) {
      const sheen = bctx.createLinearGradient(x0, 0, x0 + 130, 256);
      sheen.addColorStop(0, `rgba(255,255,255,0)`);
      sheen.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
      sheen.addColorStop(1, `rgba(255,255,255,0)`);
      bctx.fillStyle = sheen;
      bctx.fillRect(x0 - 40, 0, 210, 256);
    }

    // Rachaduras finas de gelo (escuras com filete claro ao lado).
    for (let i = 0; i < 7; i++) {
      let x = 20 + rand() * 470;
      let y = 30 + rand() * 150;
      bctx.strokeStyle = 'rgba(8,20,40,0.45)';
      bctx.lineWidth = 1.4;
      bctx.beginPath();
      bctx.moveTo(x, y);
      for (let s = 0; s < 3; s++) {
        x += (rand() - 0.5) * 90;
        y += 22 + rand() * 26;
        bctx.lineTo(x, y);
      }
      bctx.stroke();
      bctx.strokeStyle = 'rgba(255,255,255,0.25)';
      bctx.lineWidth = 1;
      bctx.stroke();
    }

    // Geada na base: faixa branca suave + manchas.
    const frost = bctx.createLinearGradient(0, 196, 0, 256);
    frost.addColorStop(0, 'rgba(255,255,255,0)');
    frost.addColorStop(1, 'rgba(255,255,255,0.5)');
    bctx.fillStyle = frost;
    bctx.fillRect(0, 196, 512, 60);
    for (let i = 0; i < 10; i++) {
      const x = rand() * 512;
      const y = 222 + rand() * 34;
      const r = 10 + rand() * 26;
      const g2 = bctx.createRadialGradient(x, y, 1, x, y, r);
      g2.addColorStop(0, 'rgba(255,255,255,0.4)');
      g2.addColorStop(1, 'rgba(255,255,255,0)');
      bctx.fillStyle = g2;
      bctx.beginPath();
      bctx.arc(x, y, r, 0, Math.PI * 2);
      bctx.fill();
    }

    // Brilhos (glints) — estrelinhas de 4 pontas.
    for (let i = 0; i < 22; i++) {
      const x = rand() * 512;
      const y = rand() * 220;
      const s = 2 + rand() * 4;
      const a = 0.35 + rand() * 0.55;
      bctx.strokeStyle = accentHex;
      bctx.globalAlpha = a;
      bctx.lineWidth = 1.2;
      bctx.beginPath();
      bctx.moveTo(x - s, y);
      bctx.lineTo(x + s, y);
      bctx.moveTo(x, y - s);
      bctx.lineTo(x, y + s);
      bctx.stroke();
      bctx.globalAlpha = 1;
    }

    // Selo pequeno no topo (o nome continua, mas sem cobrir o gelo):
    // placa escura translúcida + losango de cristal + "APEX DROP BR".
    const badgeW = 300;
    const badgeH = 52;
    const bx = (512 - badgeW) / 2;
    const by = 16;
    bctx.fillStyle = 'rgba(6,12,20,0.62)';
    bctx.strokeStyle = accentHex;
    bctx.lineWidth = 2;
    bctx.beginPath();
    bctx.roundRect(bx, by, badgeW, badgeH, 8);
    bctx.fill();
    bctx.stroke();
    // Losango de cristal à esquerda do texto.
    const cx = bx + 26;
    const cy2 = by + badgeH / 2;
    bctx.fillStyle = accentHex;
    bctx.beginPath();
    bctx.moveTo(cx, cy2 - 13);
    bctx.lineTo(cx + 9, cy2);
    bctx.lineTo(cx, cy2 + 13);
    bctx.lineTo(cx - 9, cy2);
    bctx.closePath();
    bctx.fill();
    bctx.fillStyle = '#ffffff';
    bctx.beginPath();
    bctx.moveTo(cx, cy2 - 6);
    bctx.lineTo(cx + 4, cy2);
    bctx.lineTo(cx, cy2 + 6);
    bctx.lineTo(cx - 4, cy2);
    bctx.closePath();
    bctx.fill();
    // Texto do selo (pequeno, sem banner gigante).
    bctx.textAlign = 'left';
    bctx.textBaseline = 'middle';
    bctx.font = '900 27px "Chakra Petch", "Arial Black", sans-serif';
    bctx.lineWidth = 4;
    bctx.strokeStyle = strokeHex;
    bctx.strokeText('APEX DROP BR', bx + 44, cy2 + 1);
    bctx.fillStyle = textHex;
    bctx.fillText('APEX DROP BR', bx + 44, cy2 + 1);

    bctx.textAlign = 'center';
    bctx.font = '700 13px "Chakra Petch", sans-serif';
    bctx.fillStyle = accentHex;
    bctx.fillText(subtitle, 256, 84);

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

  // A imagem /apex-drop-ice.jpg NÃO é mais colada por cima da textura da
  // barricada: ela é uma foto chapada e era ela que deixava o gelo com
  // cara de cartaz ("feioso"). O gelo agora é o cristal desenhado acima.
  // O arquivo continua no public/ — ele é a miniatura do mapa no lobby.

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


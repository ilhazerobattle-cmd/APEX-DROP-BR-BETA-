import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import {
  DEFAULT_APPEARANCE,
  VEHICLE_SPECS,
  WEAPONS,
  type BarricadeSkinId,
  type BarricadeState,
  type CallType,
  type CharacterAppearance,
  type LootItemState,
  type ScopeId,
  type VehicleType,
  type WeaponFinish,
  type WeaponId,
} from './protocol.ts';
import { groundHeightAt, type HouseDef } from './worldData.ts';
import type { ProceduralTextureSet } from './textures.ts';

export interface BarricadeRig {
  group: THREE.Group;
  hpBarFill: THREE.Mesh;
  skin: BarricadeSkinId;
  spawnedAt: number;
}

export interface HelicopterRig {
  group: THREE.Group;
  body: THREE.Group;
  mainRotor: THREE.Group;
  tailRotor: THREE.Group;
  beacon: THREE.Mesh;
}

// Avião de verdade (substitui o helicóptero reaproveitado como avião).
// O modelo GLB é um avião comercial do arquivo Poly by Google (CC BY 3.0,
// via repositório RR0/UfoAtHome no GitHub); sem ele, usa um avião
// procedural bem melhor que o helicóptero (fuselagem, asas, cauda, motores).
export interface AirplaneRig {
  group: THREE.Group;
  body: THREE.Group;
  beacon: THREE.Mesh;
  glb?: boolean;
}

export interface AirdropRig {
  group: THREE.Group;
  crate: THREE.Group;
  parachute: THREE.Group;
  flareBeam: THREE.Mesh;
  flareRing: THREE.Mesh;
}

export interface VehicleRig {
  group: THREE.Group;
  chassis: THREE.Group;
  wheels: THREE.Group[]; // [FL, FR, RL, RR] (moto: [dianteira, traseira])
  frontSteerPivots: THREE.Group[]; // [FL, FR]
  brakeLights: THREE.MeshStandardMaterial;
  hpBarFill: THREE.Mesh;
  glb?: boolean;
  glbClone?: THREE.Group;
}

export interface CharacterRig {
  group: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  kneeL: THREE.Group;
  kneeR: THREE.Group;
  weaponAnchor: THREE.Group;
  muzzleFlash: THREE.Mesh;
  geloProp: THREE.Mesh;
  parachute: THREE.Group;
  shadowPlane: THREE.Mesh;
  nameSprite?: THREE.Sprite;
  nameCanvas?: HTMLCanvasElement;
  nameCtx?: CanvasRenderingContext2D;
  nameTex?: THREE.CanvasTexture;
  lastLabelKey?: string;
  currentWeaponId: WeaponId;
  currentFinish: WeaponFinish;
  currentScope?: ScopeId | null;
  pose: 'combat' | 'lobby';
  walkPhase: number;
  lastStepPhase: number;
  geloAnimUntil: number;
  parachuteScale: number;
  // --- Personagem GLB do GitHub (Rogue.glb, KayKit Adventurers, CC0) —
  // quando presente, o corpo visual é o modelo GLB com esqueleto KayKit
  // Rig_Medium; os pivôs procedurais acima continuam existindo
  // (escondidos) e o engine anima o GLB por cima deles.
  glb?: boolean;
  glbClone?: THREE.Group;
  glbMixer?: THREE.AnimationMixer;
  glbActions?: Record<string, THREE.AnimationAction>;
  glbCurrentClip?: string;
  glbBones?: {
    hips: THREE.Bone;
    spine: THREE.Bone;
    head: THREE.Bone;
    armL: THREE.Bone;
    armR: THREE.Bone;
    legL: THREE.Bone;
    legR: THREE.Bone;
    kneeL: THREE.Bone;
    kneeR: THREE.Bone;
    handL: THREE.Bone;
    handR: THREE.Bone;
  };
  glbBlend?: { crouch: number; aim: number; air: number; slide: number; swim: number; para: number };
}

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => m.dispose());
    } else if (mat) {
      mat.dispose();
    }
    const sprite = obj as THREE.Sprite;
    if (sprite.isSprite && sprite.material) {
      sprite.material.map?.dispose();
      sprite.material.dispose();
    }
  });
}

// ============================================================================
// Personagem GLB do GitHub — Rogue_Hooded.glb (KayKit Character Pack:
// Adventurers) — NOVO personagem (2026-12-09), substitui o Knight: o
// Gilberto pediu a troca várias vezes e o Knight nunca apareceu para ele
// (o knight.glb não tinha sido subido no GitHub, e a falha era silenciosa).
// Fonte: KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0 (GitHub),
// personagem "Rogue_Hooded" — licença CC0 1.0 (domínio público, uso
// comercial livre, sem atribuição obrigatória). Visual BEM diferente do
// Knight: capuz escuro cobrindo a cabeça (sem rosto à mostra), capa
// escura, roupa de couro/tecido escuro com cinto e botas — um operador
// furtivo, estilo battle royale, nada de capacete com crista nem capa
// vermelha. Esqueleto KayKit "Rig_Medium" (41 ossos: hips/spine/chest/
// head, upperarm.l/.r, hand.l/.r, handslot.l/.r, upperleg, lowerleg, foot,
// toes) — O MESMO do Knight, por isso a troca é direta: mesmos ossos e
// mesmas ~76 animações embutidas (Idle, Walking_A/B, Running_A/B,
// 1H_Ranged_Aiming, 1H_Ranged_Shooting, Jump_Start, Jump_Full_Short,
// Dodge_Forward, Cheer, Death_A, Hit_A...). O arquivo (3,6 MB) vive em
// public/rogue-hooded.glb e é servido pelo próprio servidor do jogo.
// Medido no harness Node (GLTFLoader real): altura total ~2,25 m no modelo,
// quadril a 0,41 m (igual ao Knight), olha para +Z (dedos dos pés em +Z) —
// por isso o clone gira Math.PI e usa escala 0,85 (altura final ~1,9 m,
// igual à do Knight). As cores originais são mantidas. As armas do pacote
// (adagas, bestas, arremessáveis) são escondidas; ficam só capuz e capa.
// SE O ARQUIVO FALTAR NO GITHUB (404), a falha agora é ALTA: console.error
// + flag isRogueGlbFailed() que o lobby mostra na tela ("Personagem novo
// não carregou — suba o rogue-hooded.glb"). Sem o arquivo, o personagem
// NÃO muda — o upload do .glb é obrigatório.
// Nomes dos ossos: o GLTFLoader tira o '.' — 'upperarm.l' vira 'upperarml'.
// Sinais de rotação medidos no harness (pose Idle): braço para frente =
// rotateX(+), perna para frente = rotateX(-), joelho dobra = rotateX(+),
// coluna para frente = rotateX(+).
// ============================================================================

const ROGUE_SCALE = 0.85;
const ROGUE_WEAPON_SCALE = 1 / ROGUE_SCALE;

interface RogueTemplate {
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
}

let rogueTemplate: RogueTemplate | null = null;
let rogueLoadPromise: Promise<RogueTemplate | null> | null = null;
// Verdadeiro quando o rogue-hooded.glb falhou ao carregar (404 ou erro):
// o lobby mostra um aviso visível em vez de cair no personagem antigo em
// silêncio (foi assim que o Knight "nunca trocou" para o Gilberto).
let rogueLoadFailed = false;

export function isRogueGlbReady(): boolean {
  return rogueTemplate !== null || kenneyReady;
}

export function isRogueGlbFailed(): boolean {
  return rogueLoadFailed;
}

export function loadRogueGlb(): Promise<RogueTemplate | null> {
  if (rogueTemplate) return Promise.resolve(rogueTemplate);
  if (!rogueLoadPromise) {
    rogueLoadPromise = new GLTFLoader()
      .loadAsync('/rogue-hooded.glb')
      .then((g) => {
        rogueTemplate = { scene: g.scene, animations: g.animations };
        rogueLoadFailed = false;
        return rogueTemplate;
      })
      .catch((err) => {
        rogueLoadFailed = true;
        console.error(
          '[Apex] rogue-hooded.glb NÃO carregou — o personagem novo NÃO vai aparecer! Suba public/rogue-hooded.glb no GitHub e faça Manual Deploy. O jogo segue com o personagem procedural antigo.',
          err
        );
        rogueLoadPromise = null;
        return null;
      });
  }
  return rogueLoadPromise;
}

// Emblema de paraquedas verde/branco (arte própria, desenhada por código)
// para o peito do operador — igual ao logo verde da referência.
function makeParachuteEmblemTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);
  ctx.beginPath();
  ctx.moveTo(38, 128);
  ctx.arc(128, 128, 90, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#eef2f5';
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(38, 128);
  ctx.arc(128, 128, 90, Math.PI, 0);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#22c55e';
  for (const x of [76, 128, 180]) {
    ctx.beginPath();
    ctx.moveTo(x - 18, 40);
    ctx.lineTo(x + 18, 40);
    ctx.lineTo(x + 6, 128);
    ctx.lineTo(x - 6, 128);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3;
  for (const x of [48, 84, 128, 172, 208]) {
    ctx.beginPath();
    ctx.moveTo(x, 124);
    ctx.lineTo(128, 208);
    ctx.stroke();
  }
  ctx.fillStyle = '#eef2f5';
  ctx.beginPath();
  ctx.arc(128, 216, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(123, 222, 10, 14);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Frente da Blusa Apex Drop BR — camisa de time (jersey) PRETA COM
// VERMELHO, manga curta, sem capuz, igual à imagem de referência do
// Gilberto (2026-12-09). Arte própria, desenhada por código no canvas:
// listras de garra vermelhas nas laterais, logo pequeno APEX DROP BR
// com o "A" no peito esquerdo, coroinha vermelha no peito direito,
// emblema central grande do "A" branco com asas/chamas vermelhas e a
// palavra MESTRE em letras prateadas abaixo. O nome é MESTRE, o nível
// Mestre da Ranqueada Apex Drop BR (nada em inglês no peito).
function drawLetterA(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number, color: string, lineWidth: number): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, cy + h / 2);
  ctx.lineTo(cx, cy - h / 2);
  ctx.lineTo(cx + w / 2, cy + h / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.26, cy + h * 0.08);
  ctx.lineTo(cx + w * 0.26, cy + h * 0.08);
  ctx.stroke();
}

function drawCrown(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - s, cy + s * 0.55);
  ctx.lineTo(cx - s, cy - s * 0.25);
  ctx.lineTo(cx - s * 0.45, cy + s * 0.15);
  ctx.lineTo(cx, cy - s * 0.6);
  ctx.lineTo(cx + s * 0.45, cy + s * 0.15);
  ctx.lineTo(cx + s, cy - s * 0.25);
  ctx.lineTo(cx + s, cy + s * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - s, cy + s * 0.65, s * 2, s * 0.28);
}

function makeApexTextBadgeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 640);

  // Listras de garra vermelhas nas laterais.
  ctx.fillStyle = '#dc2626';
  const claw = (x0: number, flip: number) => {
    for (let i = 0; i < 3; i++) {
      const y = 90 + i * 170;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + flip * 46, y + 26);
      ctx.lineTo(x0 + flip * 26, y + 150);
      ctx.lineTo(x0 - flip * 14, y + 96);
      ctx.closePath();
      ctx.fill();
    }
  };
  claw(6, 1);
  claw(506, -1);

  // Logo pequeno no peito esquerdo: "A" + APEX DROP BR (BR em vermelho).
  drawLetterA(ctx, 82, 62, 52, 58, '#f8fafc', 11);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '900 34px Arial, sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('APEX', 118, 58);
  ctx.font = '900 30px Arial, sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('DROP ', 118, 92);
  const dropW = ctx.measureText('DROP ').width;
  ctx.fillStyle = '#ef4444';
  ctx.fillText('BR', 118 + dropW, 92);

  // Coroinha vermelha no peito direito.
  drawCrown(ctx, 428, 62, 30, '#dc2626');

  // Asas/chamas vermelhas atrás do "A" central (penas em camadas).
  const wing = (flip: number) => {
    const reds = ['#b91c1c', '#dc2626', '#ef4444'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = reds[i];
      const spread = 62 + i * 34;
      const lift = -58 - i * 26;
      ctx.beginPath();
      ctx.moveTo(256 + flip * 58, 300 + i * 34);
      ctx.lineTo(256 + flip * (150 + spread), 300 + lift);
      ctx.lineTo(256 + flip * (120 + spread), 300 + 44 + i * 30);
      ctx.closePath();
      ctx.fill();
    }
  };
  wing(-1);
  wing(1);
  // Chamas acima do "A".
  ctx.fillStyle = '#f97316';
  for (const fx of [196, 316]) {
    ctx.beginPath();
    ctx.moveTo(fx - 12, 218);
    ctx.lineTo(fx, 168);
    ctx.lineTo(fx + 12, 218);
    ctx.closePath();
    ctx.fill();
  }

  // Emblema central: "A" branco grande.
  drawLetterA(ctx, 256, 300, 150, 170, '#f8fafc', 30);

  // MESTRE em letras prateadas grandes.
  const grad = ctx.createLinearGradient(0, 420, 0, 500);
  grad.addColorStop(0, '#f8fafc');
  grad.addColorStop(1, '#94a3b8');
  ctx.font = '900 76px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#0f172a';
  ctx.strokeText('MESTRE', 256, 462);
  ctx.fillStyle = grad;
  ctx.fillText('MESTRE', 256, 462);

  // Chevron vermelho abaixo do MESTRE.
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 12;
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  ctx.moveTo(176, 516);
  ctx.lineTo(256, 548);
  ctx.lineTo(336, 516);
  ctx.stroke();

  // Marca d'água: "A" gigante e discreto embaixo (como na camisa).
  ctx.globalAlpha = 0.08;
  drawLetterA(ctx, 256, 600, 170, 120, '#f8fafc', 26);
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}


/** Emblema do peito do Personagem Mestre: coroa vermelha + "A" branco + "APEX DROP BR" sobre fundo escuro. */
function makeMestreEmblemTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);
  // Coroa vermelha no topo.
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(88, 62);
  ctx.lineTo(98, 30);
  ctx.lineTo(118, 52);
  ctx.lineTo(128, 24);
  ctx.lineTo(138, 52);
  ctx.lineTo(158, 30);
  ctx.lineTo(168, 62);
  ctx.closePath();
  ctx.fill();
  // "A" branco com asas vermelhas.
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(48, 150);
  ctx.lineTo(96, 92);
  ctx.lineTo(128, 122);
  ctx.lineTo(160, 92);
  ctx.lineTo(208, 150);
  ctx.lineTo(168, 150);
  ctx.lineTo(128, 118);
  ctx.lineTo(88, 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(128, 84);
  ctx.lineTo(168, 152);
  ctx.lineTo(146, 152);
  ctx.lineTo(128, 116);
  ctx.lineTo(110, 152);
  ctx.lineTo(88, 152);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(118, 132);
  ctx.lineTo(138, 132);
  ctx.lineTo(134, 152);
  ctx.lineTo(122, 152);
  ctx.closePath();
  ctx.fill();
  // Texto APEX DROP BR.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 34px "Chakra Petch", "Arial Black", sans-serif';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#450a0a';
  ctx.strokeText('APEX', 128, 182);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('APEX', 128, 182);
  ctx.font = '900 30px "Chakra Petch", "Arial Black", sans-serif';
  ctx.strokeText('DROP BR', 128, 216);
  ctx.fillStyle = '#ef4444';
  ctx.fillText('DROP BR', 128, 216);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Rosto de caveira do Personagem Mestre: crânio ósseo, órbitas e dentes escuros. Os olhos vermelhos brilhantes são esferas separadas. */
function makeSkullFaceTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);
  // Crânio.
  ctx.fillStyle = '#e8e4d8';
  ctx.beginPath();
  ctx.ellipse(128, 108, 82, 88, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(92, 160, 72, 52);
  // Rachaduras.
  ctx.strokeStyle = 'rgba(60,50,40,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(150, 30);
  ctx.lineTo(140, 70);
  ctx.lineTo(155, 105);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(80, 120);
  ctx.lineTo(100, 140);
  ctx.stroke();
  // Órbitas escuras.
  ctx.fillStyle = '#0a0a0a';
  ctx.beginPath();
  ctx.ellipse(94, 104, 26, 32, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(162, 104, 26, 32, 0.15, 0, Math.PI * 2);
  ctx.fill();
  // Nariz.
  ctx.beginPath();
  ctx.moveTo(128, 132);
  ctx.lineTo(114, 162);
  ctx.lineTo(142, 162);
  ctx.closePath();
  ctx.fill();
  // Dentes.
  ctx.strokeStyle = '#3f3a30';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const x = 100 + i * 14;
    ctx.beginPath();
    ctx.moveTo(x, 168);
    ctx.lineTo(x, 206);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(92, 168);
  ctx.lineTo(164, 168);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Textura do velame do Paraquedas Mestre: preto com rasgos vermelhos, "A" branco e "APEX DROP BR". */
function makeMestreParachuteTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0b0b0f';
  ctx.fillRect(0, 0, 512, 256);
  // Rasgos vermelhos diagonais.
  ctx.fillStyle = '#dc2626';
  for (const [x, w] of [[40, 26], [120, 18], [360, 22], [440, 30]] as const) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + w, 0);
    ctx.lineTo(x + w - 60, 256);
    ctx.lineTo(x - 60, 256);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(220,38,38,0.35)';
  ctx.beginPath();
  ctx.moveTo(200, 0);
  ctx.lineTo(230, 0);
  ctx.lineTo(190, 256);
  ctx.lineTo(160, 256);
  ctx.closePath();
  ctx.fill();
  // "A" branco central.
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(256, 42);
  ctx.lineTo(306, 138);
  ctx.lineTo(282, 138);
  ctx.lineTo(256, 92);
  ctx.lineTo(230, 138);
  ctx.lineTo(206, 138);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(246, 118);
  ctx.lineTo(266, 118);
  ctx.lineTo(262, 138);
  ctx.lineTo(250, 138);
  ctx.closePath();
  ctx.fill();
  // Texto.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 52px "Chakra Petch", "Arial Black", sans-serif';
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#450a0a';
  ctx.strokeText('APEX', 256, 178);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('APEX', 256, 178);
  ctx.font = '900 44px "Chakra Petch", "Arial Black", sans-serif';
  ctx.strokeText('DROP BR', 256, 222);
  ctx.fillStyle = '#ef4444';
  ctx.fillText('DROP BR', 256, 222);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}


function rogueBoneOf(root: THREE.Object3D, name: string): THREE.Bone | null {
  return (root.getObjectByName(name) as THREE.Bone | undefined) || null;
}

/**
 * Acopla o Rogue GLB a um rig procedural já criado: esconde as malhas do
 * corpo procedural (os pivôs continuam animando, escondidos), clona o GLB,
 * esconde as armas do pacote (adagas/bestas/arremessáveis) e prende a arma do jogo na
 * mão direita do esqueleto. Retorna false se o template ainda não carregou
 * (o jogo segue procedural).
 */
// ---------------------------------------------------------------------------
// Personagens Kenney (CC0): masculino (character-medium) e feminino
// (character-feminine), com skin de roupa em PNG e animações em arquivos
// separados (mesmo esqueleto, nomes de ossos iguais). Pasta: public/kenney/.
const KENNEY_SCALE = 0.6; // os modelos vêm em ~3,7 unidades de altura
const KENNEY_ANIM_KEYS = ['idle', 'walk', 'run', 'jump', 'crouch', 'shoot'] as const;
// Nome de clipe que o jogo usa -> animação da Kenney
const KENNEY_CLIP_MAP: Record<string, (typeof KENNEY_ANIM_KEYS)[number]> = {
  Idle: 'idle',
  Walking_A: 'walk',
  Running_A: 'run',
  Jump_Start: 'jump',
  Jump_Full_Short: 'jump',
  Dodge_Forward: 'crouch',
  '1H_Ranged_Shooting': 'shoot',
  '1H_Ranged_Aiming': 'idle',
};
interface KenneyTemplate { scene: THREE.Group; }
const kenneyTemplates: Partial<Record<'male' | 'female', KenneyTemplate>> = {};
const kenneyClips: Partial<Record<(typeof KENNEY_ANIM_KEYS)[number], THREE.AnimationClip>> = {};
let kenneyReady = false;
let kenneyLoadPromise: Promise<void> | null = null;

export function isKenneyReady(): boolean {
  return kenneyReady;
}

export function loadKenneyCharacters(): Promise<void> {
  if (!kenneyLoadPromise) {
    kenneyLoadPromise = (async () => {
      const loader = new GLTFLoader();
      const texLoader = new THREE.TextureLoader();
      for (const key of KENNEY_ANIM_KEYS) {
        const g = await loader.loadAsync(`/kenney/anim-${key}.glb`);
        const clip = g.animations.find((a) => !/targeting/i.test(a.name)) ?? g.animations[0];
        if (clip) kenneyClips[key] = clip;
      }
      const files: Record<'male' | 'female', { model: string; skin: string }> = {
        male: { model: '/kenney/character-medium.glb', skin: '/kenney/skin-male.png' },
        female: { model: '/kenney/character-feminine.glb', skin: '/kenney/skin-female.png' },
      };
      for (const sex of ['male', 'female'] as const) {
        const g = await loader.loadAsync(files[sex].model);
        const tex = await texLoader.loadAsync(files[sex].skin);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.flipY = false;
        g.scene.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) {
            const sm = m as THREE.MeshStandardMaterial;
            sm.map = tex;
            sm.needsUpdate = true;
          }
        });
        kenneyTemplates[sex] = { scene: g.scene };
      }
      kenneyReady = true;
    })().catch((err) => {
      console.warn('[Apex] personagens Kenney não carregaram — personagem atual mantido', err);
      kenneyLoadPromise = null;
    });
  }
  return kenneyLoadPromise;
}

/** Acopla o personagem Kenney ao rig procedural (mesmo formato do Rogue GLB). */
function attachKenneyGlb(rig: CharacterRig, appearanceInput?: Partial<CharacterAppearance>): boolean {
  const sex: 'male' | 'female' = appearanceInput?.characterSex === 'female' ? 'female' : 'male';
  const tpl = kenneyTemplates[sex];
  if (!tpl || rig.glb) return false;
  const clone = SkeletonUtils.clone(tpl.scene) as THREE.Group;
  clone.userData.glbClone = true;
  clone.scale.setScalar(KENNEY_SCALE);
  clone.rotation.y = Math.PI; // Kenney olha para +Z; o jogo espera -Z
  clone.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });
  const b = {
    hips: rogueBoneOf(clone, 'Hips'),
    spine: rogueBoneOf(clone, 'Spine'),
    head: rogueBoneOf(clone, 'Head'),
    armL: rogueBoneOf(clone, 'LeftArm'),
    armR: rogueBoneOf(clone, 'RightArm'),
    legL: rogueBoneOf(clone, 'LeftUpLeg'),
    legR: rogueBoneOf(clone, 'RightUpLeg'),
    kneeL: rogueBoneOf(clone, 'LeftLeg'),
    kneeR: rogueBoneOf(clone, 'RightLeg'),
    handL: rogueBoneOf(clone, 'LeftHand'),
    handR: rogueBoneOf(clone, 'RightHand'),
  };
  const bonesOk = Object.values(b).every((x) => x !== null);
  if (!bonesOk) {
    console.warn('[Apex] personagem Kenney sem os ossos esperados — personagem atual mantido');
    return false;
  }
  const bones = b as { [K in keyof typeof b]: THREE.Bone };

  // Esconde o corpo procedural (pivôs, arma, paraquedas, gelo e nome ficam).
  for (const part of [rig.torso, rig.legL, rig.legR]) {
    part.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh && !isInside(o, rig.weaponAnchor) && !isInside(o, rig.geloProp)) {
        mesh.visible = false;
      }
    });
  }

  // Arma na mão direita do esqueleto, compensando a escala do clone.
  rig.weaponAnchor.removeFromParent();
  bones.handR.add(rig.weaponAnchor);
  rig.weaponAnchor.position.set(0, 0, 0);
  rig.weaponAnchor.scale.setScalar(1 / KENNEY_SCALE);
  rig.group.add(clone);

  const mixer = new THREE.AnimationMixer(clone);
  const actions: Record<string, THREE.AnimationAction> = {};
  for (const [clipName, key] of Object.entries(KENNEY_CLIP_MAP)) {
    const clip = kenneyClips[key];
    if (clip) actions[clipName] = mixer.clipAction(clip);
  }
  actions.Idle?.play();

  rig.glb = true;
  rig.glbClone = clone;
  rig.glbMixer = mixer;
  rig.glbActions = actions;
  rig.glbCurrentClip = 'Idle';
  rig.glbBones = bones;
  rig.glbBlend = { crouch: 0, aim: 0, air: 0, slide: 0, swim: 0, para: 0 };
  return true;
}

export function attachRogueGlb(rig: CharacterRig, appearanceInput?: Partial<CharacterAppearance>): boolean {
  // Temporário: o Rogue GLB está invisível no lobby; volta ao operador procedural normal.
  return false;
  if (rig.glb) return false;
  // Personagem Kenney (masculino/feminino) tem prioridade quando carregado.
  if (kenneyReady) return attachKenneyGlb(rig, appearanceInput);
  if (!rogueTemplate) return false;
  // Personagem Mestre (Passe Ruptura nível 30): ceifador de capuz
  // preto/vermelho com caveira, olhos vermelhos brilhantes e coroa.
  const isMestre = appearanceInput?.outfitTheme === 'mestre';
  const clone = SkeletonUtils.clone(rogueTemplate.scene) as THREE.Group;
  clone.userData.glbClone = true;
  clone.scale.setScalar(ROGUE_SCALE);
  // O Rogue olha para +Z no modelo; o jogo espera -Z para frente.
  clone.rotation.y = Math.PI;

  // Esconde as armas do pacote (adagas, bestas, arremessáveis — ficam o
  // capuz e a capa do Rogue) e tinge o traje de preto, como o operador da
  // referência: moletom/capa escuros, calça escura. A textura original é
  // mantida por baixo (só escurecida) e o material é clonado por parte.
  clone.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) {
      const n = mesh.name.toLowerCase();
      if (/sword|shield|crossbow|knife|throwable/.test(n)) {
        mesh.visible = false;
      }
      if ((o as THREE.SkinnedMesh).isSkinnedMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
      // Nome da parte: sobe nos pais até achar Rogue_Body / Rogue_Cape /
      // Rogue_Leg* / Rogue_Arm* / Rogue_Head_Hooded.
      let part = '';
      let cur: THREE.Object3D | null = o;
      while (cur) {
        if (/^(Rogue_|RogueHooded_)/.test(cur.name)) {
          part = cur.name.replace(/^RogueHooded_/, 'Rogue_').replace(/^Rogue_Head$/, 'Rogue_Head_Hooded');
          break;
        }
        cur = cur.parent;
      }
      const mat = (mesh as THREE.Mesh).material as THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[];
      const mats = Array.isArray(mat) ? mat : [mat];
      const tint =
        part === 'Rogue_Cape' ? (isMestre ? 0x6b1013 : 0x8f959e)
        : part === 'Rogue_Body' ? (isMestre ? 0x241014 : 0x9aa0a8)
        : part === 'Rogue_LegLeft' || part === 'Rogue_LegRight' ? (isMestre ? 0x1c0a0c : 0x878d95)
        : part === 'Rogue_ArmLeft' || part === 'Rogue_ArmRight' ? (isMestre ? 0x2a0f11 : 0x959aa2)
        : part === 'Rogue_Head_Hooded' ? (isMestre ? 0x6b1013 : 0x8f959e)
        : null;
      if (tint !== null) {
        const cloned = mats.map((m) => {
          const c = m.clone();
          c.color.setHex(tint);
          // Mestre: brasa vermelha sutil na capa e no corpo (rachaduras de brasa da referência).
          if (isMestre && (part === 'Rogue_Cape' || part === 'Rogue_Body')) {
            c.emissive.setHex(0x7f1d1d);
            c.emissiveIntensity = 0.28;
          }
          return c;
        });
        mesh.material = (Array.isArray(mat) ? cloned : cloned[0]) as typeof mat;
      }
    }
  });

  const bones = {
    hips: rogueBoneOf(clone, 'hips'),
    spine: rogueBoneOf(clone, 'spine'),
    head: rogueBoneOf(clone, 'head'),
    armL: rogueBoneOf(clone, 'upperarml'),
    armR: rogueBoneOf(clone, 'upperarmr'),
    legL: rogueBoneOf(clone, 'upperlegl'),
    legR: rogueBoneOf(clone, 'upperlegr'),
    kneeL: rogueBoneOf(clone, 'lowerlegl'),
    kneeR: rogueBoneOf(clone, 'lowerlegr'),
    handL: rogueBoneOf(clone, 'handl'),
    handR: rogueBoneOf(clone, 'handr'),
    footL: rogueBoneOf(clone, 'foot.l'),
    footR: rogueBoneOf(clone, 'foot.r'),
    chest: rogueBoneOf(clone, 'chest'),
  };
  const coreBones = [bones.hips, bones.spine, bones.head, bones.armL, bones.armR, bones.legL, bones.legR, bones.kneeL, bones.kneeR, bones.handL, bones.handR];
  if (coreBones.some((b) => !b)) {
    console.warn('[Apex] rogue-hooded.glb sem os ossos esperados — personagem procedural mantido');
    return false;
  }
  // Checado acima: todos os ossos existem.
  const b = bones as { [K in keyof typeof bones]: THREE.Bone };

  // Esconde o corpo procedural (pivôs, arma, paraquedas, gelo e nome ficam).
  for (const part of [rig.torso, rig.legL, rig.legR]) {
    part.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh && !isInside(o, rig.weaponAnchor) && !isInside(o, rig.geloProp)) {
        mesh.visible = false;
      }
    });
  }

  // Arma na mão direita do esqueleto. O clone tem escala 0,85, por isso o
  // anchor ganha escala 1/0,85 para a arma (construída em metros) voltar ao
  // tamanho certo. A orientação é calculada a partir da orientação da mão
  // em repouso, então a arma segue a mão em qualquer pose.
  rig.weaponAnchor.removeFromParent();
  b.handR.add(rig.weaponAnchor);
  rig.weaponAnchor.position.set(0, 0, 0);
  rig.weaponAnchor.scale.setScalar(ROGUE_WEAPON_SCALE);
  rig.group.add(clone);

  // Acessórios do operador da referência (2026-12-09): boné preto de
  // costas, máscara preta, emblema de paraquedas verde no peito e tênis
  // brancos com detalhe verde. Presos aos ossos, seguem as animações.
  // Mestre (Passe nível 30): caveira com olhos vermelhos brilhantes,
  // coroa vermelha no capuz, emblema APEX DROP BR no peito e botas
  // pretas com sola vermelha — como a referência do Gilberto.
  if (isMestre) {
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5, emissive: 0x991b1b, emissiveIntensity: 0.55 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff1a1a });
    if (b.head) {
      // Caveira no rosto.
      const skull = new THREE.Mesh(
        new THREE.BoxGeometry(0.17, 0.16, 0.02),
        new THREE.MeshStandardMaterial({ map: makeSkullFaceTexture(), transparent: true, roughness: 0.7 })
      );
      skull.position.set(0, -0.01, 0.135);
      // Olhos vermelhos brilhantes.
      const eyeGeo = new THREE.SphereGeometry(0.02, 10, 8);
      const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
      eyeL.position.set(-0.042, 0.005, 0.15);
      const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
      eyeR.position.set(0.042, 0.005, 0.15);
      // Coroa vermelha no capuz.
      const crown = new THREE.Group();
      const crownBase = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.04), redMat);
      crown.add(crownBase);
      for (const cx of [-0.055, 0, 0.055]) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.055, 4), redMat);
        spike.position.set(cx, 0.04, 0);
        crown.add(spike);
      }
      crown.position.set(0, 0.26, 0.02);
      b.head.add(skull, eyeL, eyeR, crown);
    }
    if (b.chest) {
      const emblem = new THREE.Mesh(
        new THREE.PlaneGeometry(0.3, 0.3),
        new THREE.MeshBasicMaterial({ map: makeMestreEmblemTexture(), transparent: true })
      );
      emblem.position.set(0, 0.06, 0.24);
      b.chest.add(emblem);
    }
    // Botas pretas com sola vermelha.
    for (const foot of [bones.footL, bones.footR]) {
      if (!foot) continue;
      const boot = new THREE.Group();
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.05, 0.32), redMat);
      sole.position.set(0, -0.1, 0.05);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.09, 0.28), darkMat);
      upper.position.set(0, -0.045, 0.04);
      boot.add(sole, upper);
      foot.add(boot);
    }
  } else {
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55 });
    const greenMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.6 });
    if (b.head) {
      // Boné de costas: o modelo olha para +Z, a aba fica em -Z.
      const capDome = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), darkMat);
      capDome.scale.set(1, 0.75, 1.05);
      capDome.position.set(0, 0.16, -0.01);
      const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.15), darkMat);
      capBrim.position.set(0, 0.17, -0.2);
      capBrim.rotation.x = 0.12;
      // Máscara preta na parte de baixo do rosto.
      const mask = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.1, 0.035), darkMat);
      mask.position.set(0, -0.04, 0.13);
      b.head.add(capDome, capBrim, mask);
    }
    if (b.chest) {
      // Blusa Apex Drop BR (Ranqueada Apex Drop BR — Mestre): a frente da
      // camisa de time preta/vermelha vai no peito NO LUGAR do emblema de
      // paraquedas (a camisa já tem o logo APEX DROP BR, a coroa, o "A"
      // com asas e o MESTRE). Sem a blusa, fica o paraquedas verde.
      if (appearanceInput?.chestBadge === 'apex_text') {
        const jersey = new THREE.Mesh(
          new THREE.PlaneGeometry(0.36, 0.45),
          new THREE.MeshBasicMaterial({ map: makeApexTextBadgeTexture(), transparent: true })
        );
        jersey.position.set(0, -0.03, 0.25);
        b.chest.add(jersey);
      } else {
        const emblem = new THREE.Mesh(
          new THREE.PlaneGeometry(0.3, 0.3),
          new THREE.MeshBasicMaterial({ map: makeParachuteEmblemTexture(), transparent: true })
        );
        emblem.position.set(0, 0.06, 0.24);
        b.chest.add(emblem);
      }
    }
    // Tênis brancos nos pés.
    for (const foot of [bones.footL, bones.footR]) {
      if (!foot) continue;
      const shoe = new THREE.Group();
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.05, 0.32), whiteMat);
      sole.position.set(0, -0.1, 0.05);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.09, 0.28), whiteMat);
      upper.position.set(0, -0.045, 0.04);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.02, 0.2), greenMat);
      stripe.position.set(0, -0.07, 0.04);
      shoe.add(sole, upper, stripe);
      foot.add(shoe);
    }
  }

  rig.group.updateMatrixWorld(true);
  const handQ = b.handR.getWorldQuaternion(new THREE.Quaternion());
  const desired = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.15, 0, 0));
  rig.weaponAnchor.quaternion.copy(handQ.invert().multiply(desired));

  // Cristal de gelo na mão esquerda (mesma compensação de escala).
  rig.geloProp.removeFromParent();
  b.handL.add(rig.geloProp);
  rig.geloProp.position.set(0, 0, 0);
  rig.geloProp.scale.setScalar(ROGUE_WEAPON_SCALE);

  const mixer = new THREE.AnimationMixer(clone);
  const actions: Record<string, THREE.AnimationAction> = {};
  for (const name of [
    'Idle',
    'Walking_A',
    'Running_A',
    '1H_Ranged_Aiming',
    '1H_Ranged_Shooting',
    'Jump_Start',
    'Jump_Full_Short',
    'Dodge_Forward',
    'Cheer',
  ]) {
    const clip = THREE.AnimationClip.findByName(rogueTemplate.animations, name);
    if (clip) actions[name] = mixer.clipAction(clip);
  }
  if (actions.Idle) {
    actions.Idle.play();
  }

  rig.glb = true;
  rig.glbClone = clone;
  rig.glbMixer = mixer;
  rig.glbActions = actions;
  rig.glbCurrentClip = 'Idle';
  rig.glbBones = b;
  rig.glbBlend = { crouch: 0, aim: 0, air: 0, slide: 0, swim: 0, para: 0 };
  return true;
}

/** Cria o rig procedural e, se o GLB já carregou, acopla o Rogue do GitHub. */
export function createGlbCharacterModel(
  name: string,
  isLocal: boolean,
  isBot: boolean,
  contactShadowTex: THREE.Texture,
  appearanceInput?: Partial<CharacterAppearance>,
  pose: 'combat' | 'lobby' = 'combat',
  clanTag?: string | null,
  clanColor?: string | null
): CharacterRig {
  const rig = createCharacterModel(name, isLocal, isBot, contactShadowTex, appearanceInput, pose, clanTag, clanColor);
  attachRogueGlb(rig, appearanceInput);
  return rig;
}

export interface GlbPoseOpts {
  speed: number;
  crouching: boolean;
  sprinting: boolean;
  sliding: boolean;
  airborne: boolean;
  aiming: boolean;
  firing: boolean;
  gelo: boolean;
  geloProgress: number;
  dropPhase: 'skydive' | 'parachute' | 'landed';
  swimming: boolean;
  victory: boolean;
  victoryEmote: string;
  victoryT: number;
  elapsed: number;
}

/**
 * Anima o Rogue GLB (KayKit): toca o clip baked do próprio modelo
 * (Idle/Walking_A/Running_A/1H_Ranged_Aiming/1H_Ranged_Shooting/Jump/Dodge/
 * Cheer) e soma offsets procedurais nos ossos para agachar, pular,
 * deslizar, nadar, paraquedas e gelo. Sinais medidos no harness Node:
 * braço para frente = rotateX(+), perna para frente = rotateX(-), joelho
 * dobra = rotateX(+), coluna para frente = rotateX(+). Quadril em metros
 * (hips.position.y ~0,41 m em repouso).
 */
export function updateGlbCharacterPose(rig: CharacterRig, opts: GlbPoseOpts, dt: number): void {
  if (!rig.glb || !rig.glbMixer || !rig.glbActions || !rig.glbBones) return;
  const bones = rig.glbBones;
  const blend = rig.glbBlend || (rig.glbBlend = { crouch: 0, aim: 0, air: 0, slide: 0, swim: 0, para: 0 });
  const damp = (v: number, target: number) => THREE.MathUtils.damp(v, target, 10, dt);

  // --- escolha do clip (clips baked do KayKit) ---
  let clip = 'Idle';
  let timeScale = 1;
  if (opts.victory) {
    clip = 'Cheer';
  } else if (opts.dropPhase !== 'landed') {
    clip = 'Jump_Full_Short';
    timeScale = 0.8;
  } else if (opts.swimming) {
    clip = 'Walking_A';
    timeScale = 0.7;
  } else if (opts.sliding) {
    clip = 'Dodge_Forward';
    timeScale = 1.4;
  } else if (opts.airborne) {
    clip = 'Jump_Start';
    timeScale = 0.9;
  } else if (opts.aiming && opts.speed <= 0.35) {
    clip = opts.firing ? '1H_Ranged_Shooting' : '1H_Ranged_Aiming';
  } else if (opts.sprinting) {
    clip = 'Running_A';
    timeScale = THREE.MathUtils.clamp(opts.speed / 6, 0.8, 1.6);
  } else if (opts.speed > 0.35) {
    clip = 'Walking_A';
    timeScale = THREE.MathUtils.clamp(opts.speed / 2.4, 0.6, 1.4);
  }
  if (!rig.glbActions[clip]) clip = 'Idle';
  const action = rig.glbActions[clip];
  if (action && rig.glbCurrentClip !== clip) {
    const prev = rig.glbCurrentClip ? rig.glbActions[rig.glbCurrentClip] : undefined;
    if (prev && prev !== action) prev.fadeOut(0.18);
    action.reset().setEffectiveTimeScale(timeScale).fadeIn(0.18).play();
    rig.glbCurrentClip = clip;
  } else if (action) {
    action.setEffectiveTimeScale(timeScale);
  }
  rig.glbMixer.update(dt);

  // --- blends suaves (0..1) ---
  blend.crouch = damp(blend.crouch, opts.crouching || opts.sliding ? 1 : 0);
  blend.aim = damp(blend.aim, opts.dropPhase === 'landed' && !opts.swimming && !opts.victory ? 1 : 0);
  blend.air = damp(blend.air, opts.airborne ? 1 : 0);
  blend.slide = damp(blend.slide, opts.sliding ? 1 : 0);
  blend.swim = damp(blend.swim, opts.swimming ? 1 : 0);
  blend.para = damp(blend.para, opts.dropPhase !== 'landed' ? 1 : 0);
  const c = blend.crouch;
  const s = blend.slide;

  // --- offsets nos ossos (somados por cima do clip) ---
  // Agachar / deslizar: quadril mais baixo, joelhos dobrados, coxas à frente.
  const crouchDrop = 0.22 * c + 0.06 * s;
  if (crouchDrop > 0.001) bones.hips.position.y -= crouchDrop;
  if (c > 0.01) {
    bones.legL.rotateX(-0.7 * c);
    bones.legR.rotateX(-0.7 * c);
    bones.kneeL.rotateX(1.1 * c);
    bones.kneeR.rotateX(1.1 * c);
    bones.spine.rotateX(0.15 * c);
    bones.head.rotateX(-0.08 * c);
  }
  if (s > 0.01) {
    bones.legL.rotateX(-0.25 * s);
    bones.legR.rotateX(-0.25 * s);
    bones.kneeL.rotateX(0.35 * s);
    bones.kneeR.rotateX(0.35 * s);
    bones.spine.rotateX(0.18 * s);
  }
  // Pulo: pernas encolhidas.
  if (blend.air > 0.01) {
    bones.legL.rotateX(-0.4 * blend.air);
    bones.legR.rotateX(-0.4 * blend.air);
    bones.kneeL.rotateX(0.7 * blend.air);
    bones.kneeR.rotateX(0.7 * blend.air);
  }
  // Recuo do tiro (a mira em si já vem do clip 1H_Ranged_Aiming/Shooting).
  if (opts.firing) {
    bones.armR.rotateX(-0.05);
    bones.spine.rotateX(0.04);
  }
  // Gelo: braço esquerdo levanta o cristal.
  if (opts.gelo) {
    const raise = Math.sin(opts.geloProgress * Math.PI);
    bones.armL.rotateX(1.9 * raise);
    bones.armL.rotateZ(0.2 * raise);
  }
  // Paraquedas: braços para cima.
  if (blend.para > 0.01) {
    bones.armL.rotateX(2.3 * blend.para);
    bones.armR.rotateX(2.3 * blend.para);
    bones.armL.rotateZ(0.28 * blend.para);
    bones.armR.rotateZ(0.28 * blend.para);
    bones.legL.rotateX(-0.3 * blend.para);
    bones.legR.rotateX(-0.3 * blend.para);
    bones.kneeL.rotateX(0.4 * blend.para);
    bones.kneeR.rotateX(0.4 * blend.para);
  }
  // Nado: braçada.
  if (blend.swim > 0.01) {
    rig.walkPhase += dt * 10;
    const stroke = Math.sin(rig.walkPhase);
    bones.armL.rotateX((0.6 + stroke * 1.0) * blend.swim);
    bones.armR.rotateX((0.6 - stroke * 1.0) * blend.swim);
    bones.legL.rotateX((-0.5 + stroke * 0.35) * blend.swim);
    bones.legR.rotateX((-0.5 - stroke * 0.35) * blend.swim);
    bones.kneeL.rotateX(0.25 * blend.swim);
    bones.kneeR.rotateX(0.25 * blend.swim);
    bones.spine.rotateX(0.5 * blend.swim);
  }
  // Vitória: o clip Cheer já dança; só um pulinho extra no quadril.
  if (opts.victory) {
    bones.hips.position.y -= Math.abs(Math.sin(opts.victoryT * 5.2)) * 0.05;
  }
}

/** Descarte seguro de um rig: o GLB compartilha geometria/textura do template. */
export function disposeCharacterRig(rig: CharacterRig): void {
  if (!rig.glb || !rig.glbClone) {
    disposeObject3D(rig.group);
    return;
  }
  rig.glbMixer?.stopAllAction();
  rig.glbClone.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (mesh.isSkinnedMesh) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        if ((m as THREE.MeshStandardMaterial).userData?.glbMaterialClone) {
          (m as THREE.Material).dispose();
        }
      });
    }
  });
  rig.group.remove(rig.glbClone);
  disposeObject3D(rig.group);
}

/** Mira 3D presa em cima da arma (tubo + lente). Tamanho em unidades da arma. */
function buildScope3D(scopeId: ScopeId): THREE.Group {
  const s = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.7, roughness: 0.35 });
  const lensColor = scopeId === 'red_dot' ? 0xef4444 : scopeId === 'scope_2x' ? 0x38bdf8 : scopeId === 'scope_4x' ? 0xf59e0b : 0xa855f7;
  const lens = new THREE.MeshStandardMaterial({ color: lensColor, emissive: lensColor, emissiveIntensity: 0.6, metalness: 0.2, roughness: 0.1 });
  const ring = new THREE.MeshStandardMaterial({ color: 0x0b1220, metalness: 0.8, roughness: 0.3 });
  if (scopeId === 'red_dot') {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.12), body);
    const window = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.01), lens);
    window.position.set(0, 0.02, -0.065);
    s.add(housing, window);
    return s;
  }
  const len = scopeId === 'scope_4x' ? 0.42 : scopeId === 'scope_thermal' ? 0.38 : 0.3;
  const rad = scopeId === 'scope_2x' ? 0.045 : 0.05;
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 14), body);
  tube.rotation.x = Math.PI / 2;
  s.add(tube);
  for (const z of [-len / 2 + 0.01, len / 2 - 0.01]) {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(rad * 1.2, rad * 1.2, 0.03, 14), ring);
    r.rotation.x = Math.PI / 2;
    r.position.set(0, 0, z);
    s.add(r);
  }
  const eye = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.85, rad * 0.85, 0.02, 14), lens);
  eye.rotation.x = Math.PI / 2;
  eye.position.set(0, 0, len / 2 + 0.005);
  s.add(eye);
  return s;
}

export function createWeaponModel(
  weaponId: WeaponId,
  finish: WeaponFinish = 'classic',
  scopeId: ScopeId | null = null
): THREE.Group {
  const g = createWeaponModelBase(weaponId, finish);
  if (scopeId) {
    const sc = buildScope3D(scopeId);
    sc.scale.setScalar(0.4);
    sc.position.set(0, 0.075, -0.04);
    g.add(sc);
  }
  return g;
}

function createWeaponModelBase(
  weaponId: WeaponId,
  finish: WeaponFinish = 'classic'
): THREE.Group {
  const g = new THREE.Group();

  const finishMap: Record<WeaponFinish, { receiver: number; accent: number; metalness: number }> = {
    classic: { receiver: 0x26323d, accent: 0x3b4856, metalness: 0.78 },
    gold: { receiver: 0x1f242b, accent: 0xd99b26, metalness: 0.88 },
    cobalt: { receiver: 0x1e293b, accent: 0x0284c7, metalness: 0.82 },
    crimson: { receiver: 0x1f1d24, accent: 0xb91c1c, metalness: 0.8 },
    arctic: { receiver: 0xcbd5e1, accent: 0x475569, metalness: 0.55 },
    emerald: { receiver: 0x182623, accent: 0x059669, metalness: 0.84 },
    cyber: { receiver: 0x1e1b2e, accent: 0x8b5cf6, metalness: 0.86 },
    crystal: { receiver: 0x0f172a, accent: 0x22d3ee, metalness: 0.92 },
    ruptura_violet: { receiver: 0x140d26, accent: 0xa855f7, metalness: 0.95 },
    ruptura_cyan: { receiver: 0x0b192c, accent: 0x38bdf8, metalness: 0.94 },
  };
  const pal = finishMap[finish] || finishMap.classic;

  // Visual 3D novo: P18C (pistola), AKM e Vector. Mesma escala da AWM/SPAS-12.
  if (weaponId === 'p18c' || weaponId === 'akm' || weaponId === 'vector') {
    const holder = new THREE.Group();
    holder.scale.setScalar(0.4);
    const steel = new THREE.MeshStandardMaterial({ color: pal.receiver, metalness: pal.metalness, roughness: 0.42 });
    const accent = new THREE.MeshStandardMaterial({ color: pal.accent, metalness: 0.8, roughness: 0.35 });
    const wood = new THREE.MeshStandardMaterial({ color: 0x7c4a22, metalness: 0.05, roughness: 0.7 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.1, roughness: 0.8 });
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.set(x, y, z);
      mesh.rotation.set(rx, ry, rz);
      holder.add(mesh);
    };
    const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
    const cyl = (rt: number, rb: number, h: number) => new THREE.CylinderGeometry(rt, rb, h, 12);
    if (weaponId === 'p18c') {
      add(box(0.12, 0.16, 0.5), steel, 0, 0.04, 0);
      add(cyl(0.02, 0.02, 0.2), steel, 0, 0.04, -0.35, Math.PI / 2);
      add(box(0.11, 0.2, 0.14), dark, 0, -0.14, 0.12, 0, 0, 0.12);
      add(box(0.06, 0.06, 0.12), accent, 0, -0.02, 0.02);
      add(box(0.02, 0.1, 0.08), dark, 0, -0.1, -0.05);
    } else if (weaponId === 'akm') {
      add(box(0.16, 0.2, 0.95), steel, 0, 0, 0);
      add(cyl(0.025, 0.028, 0.5), steel, 0, 0.02, -0.7, Math.PI / 2);
      add(box(0.13, 0.12, 0.7), wood, 0, -0.02, 0.6);
      add(box(0.14, 0.4, 0.2), dark, 0, -0.26, -0.05, 0, 0, 0.2);
      add(box(0.12, 0.08, 0.3), accent, 0, 0.14, 0.2);
    } else {
      add(box(0.16, 0.18, 0.55), steel, 0, 0.02, 0);
      add(cyl(0.025, 0.028, 0.3), steel, 0, 0.03, -0.42, Math.PI / 2);
      add(box(0.1, 0.26, 0.12), dark, 0, -0.2, 0.05, 0, 0, 0.1);
      add(box(0.14, 0.12, 0.2), accent, 0, 0.12, 0.15);
    }
    g.add(holder);
    return g;
  }

  // Visual novo (prancha 3D): AWM e SPAS-12. Escala 0.4 para caber no tamanho do jogo.
  if (weaponId === 'awm' || weaponId === 'spas12') {
    const holder = new THREE.Group();
    holder.scale.setScalar(0.4);
    const steel = new THREE.MeshStandardMaterial({ color: pal.receiver, metalness: pal.metalness, roughness: 0.42 });
    const accent = new THREE.MeshStandardMaterial({ color: pal.accent, metalness: 0.8, roughness: 0.35 });
    const wood = new THREE.MeshStandardMaterial({ color: 0x7c4a22, metalness: 0.05, roughness: 0.7 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.1, roughness: 0.8 });
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.set(x, y, z);
      mesh.rotation.set(rx, ry, rz);
      holder.add(mesh);
    };
    const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
    const cyl = (rt: number, rb: number, h: number) => new THREE.CylinderGeometry(rt, rb, h, 12);
    if (weaponId === 'awm') {
      add(box(0.18, 0.2, 1.3), steel, 0, 0, 0);
      add(cyl(0.025, 0.028, 1.4), steel, 0, 0.02, -1.25, Math.PI / 2);
      add(cyl(0.04, 0.04, 0.22), accent, 0, 0.02, -1.95, Math.PI / 2);
      add(cyl(0.05, 0.05, 0.6), new THREE.MeshStandardMaterial({ color: 0x0b1220, metalness: 0.5, roughness: 0.2 }), 0, 0.2, 0.05, Math.PI / 2);
      add(box(0.2, 0.1, 0.9), wood, 0, -0.14, 0.45);
      add(box(0.14, 0.34, 0.3), dark, 0, -0.26, -0.1);
    } else {
      add(box(0.2, 0.22, 0.9), steel, 0, 0, 0);
      add(cyl(0.04, 0.045, 1.3), steel, 0, 0.04, -0.9, Math.PI / 2);
      add(cyl(0.045, 0.045, 0.7), steel, 0, -0.07, -0.85, Math.PI / 2);
      add(box(0.18, 0.1, 0.5), accent, 0, -0.1, -0.3);
      add(box(0.16, 0.14, 0.7), wood, 0, -0.02, 0.7);
      add(box(0.12, 0.3, 0.12), steel, 0, -0.24, 0.1, 0.2);
    }
    g.add(holder);
    return g;
  }

  if (weaponId === 'm416' && rifleTemplate) {
    const holder = new THREE.Group();
    holder.scale.setScalar(RIFLE_GLB_SCALE);
    const gunMesh = rifleTemplate.clone();
    // Centro raw da malha (≈ 0, 0.76, -2.69) levado para a origem da arma.
    gunMesh.position.set(0, -0.76, 2.055);
    gunMesh.material = new THREE.MeshStandardMaterial({
      color: pal.receiver, metalness: pal.metalness, roughness: 0.42,
    });
    holder.add(gunMesh);
    g.add(holder);
    return g;
  }

  const gunmetal = new THREE.MeshStandardMaterial({
    color: pal.receiver,
    metalness: pal.metalness,
    roughness: 0.28,
    flatShading: true,
  });
  const polymer = new THREE.MeshStandardMaterial({
    color: 0x15191e,
    metalness: 0.2,
    roughness: 0.68,
    flatShading: true,
  });
  const accentColor =
    finish === 'classic'
      ? weaponId === 'akm'
        ? 0x854d27
        : weaponId === 'awm'
        ? 0x3f5a36
        : pal.accent
      : pal.accent;
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    metalness: 0.45,
    roughness: 0.45,
    flatShading: true,
  });
  const railMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.85,
    roughness: 0.25,
    flatShading: true,
  });
  const opticGlass = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.5,
    metalness: 0.9,
    roughness: 0.1,
  });

  if (weaponId === 'p18c') {
    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.058, 0.22), gunmetal);
    slide.position.set(0, 0.03, -0.04);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.12, 0.056), polymer);
    grip.position.set(0, -0.04, 0.03);
    grip.rotation.x = 0.22;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.06, 6), gunmetal);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.03, -0.16);
    g.add(slide, grip, barrel);
    return g;
  }

  const length = weaponId === 'awm' ? 0.64 : weaponId === 'vector' ? 0.34 : 0.48;

  // Faceted Receiver
  const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, length * 0.68), gunmetal);
  receiver.position.set(0, 0.012, -0.05);

  // Top Picatinny Rail
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.02, length * 0.92), railMat);
  topRail.position.set(0, 0.062, -length * 0.24);

  // Handguard / Forend
  const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.068, length * 0.56), accentMat);
  handguard.position.set(0, 0.015, -length * 0.58);

  // Barrel + Front Sight + Muzzle brake
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.017, length * 0.68, 6),
    gunmetal
  );
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.02, -length * 0.94);

  const frontSight = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.045, 0.03), gunmetal);
  frontSight.position.set(0, 0.055, -length * 0.92);

  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.021, 0.065, 6), gunmetal);
  muzzle.rotation.x = Math.PI / 2;
  muzzle.position.set(0, 0.02, -length * 1.26);

  // Angled Tactical Stock
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.1, 0.25), accentMat);
  stock.position.set(0, -0.012, 0.21);

  // Pistol Grip
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.115, 0.052), polymer);
  grip.position.set(0, -0.062, 0.05);
  grip.rotation.x = 0.25;

  // Curved Faceted Magazine
  const mag = new THREE.Mesh(
    new THREE.BoxGeometry(0.038, weaponId === 'awm' ? 0.085 : 0.17, 0.064),
    polymer
  );
  mag.position.set(0, -0.095, -0.095);
  mag.rotation.x = weaponId === 'akm' ? -0.24 : -0.14;

  // Optic / Holographic Sight or Scope
  const scopeRadius = weaponId === 'awm' ? 0.03 : 0.022;
  const scopeLen = weaponId === 'awm' ? 0.24 : 0.11;
  const scopeBody = new THREE.Mesh(
    new THREE.CylinderGeometry(scopeRadius, scopeRadius, scopeLen, 6),
    gunmetal
  );
  scopeBody.rotation.x = Math.PI / 2;
  scopeBody.position.set(0, 0.088, -0.04);

  const lens = new THREE.Mesh(new THREE.CircleGeometry(scopeRadius * 0.78, 8), opticGlass);
  lens.position.set(0, 0.088, -0.04 - scopeLen * 0.505);
  lens.rotation.y = Math.PI;

  g.add(receiver, topRail, handguard, barrel, frontSight, muzzle, stock, grip, mag, scopeBody, lens);
  g.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.castShadow = true;
    }
  });
  return g;
}

export function createCharacterModel(
  name: string,
  isLocal: boolean,
  isBot: boolean,
  contactShadowTex: THREE.Texture,
  appearanceInput?: Partial<CharacterAppearance>,
  pose: 'combat' | 'lobby' = 'combat',
  clanTag?: string | null,
  clanColor?: string | null
): CharacterRig {
  const app: CharacterAppearance = { ...DEFAULT_APPEARANCE, ...appearanceInput };
  const group = new THREE.Group();

  const suitMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(app.suitColor),
    roughness: 0.78,
    metalness: 0.08,
    flatShading: true,
  });
  const suitDarkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(app.suitColor).multiplyScalar(0.68),
    roughness: 0.85,
    metalness: 0.08,
    flatShading: true,
  });
  const vestMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(app.vestColor),
    roughness: 0.56,
    metalness: 0.22,
    flatShading: true,
  });
  const pouchMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(app.vestColor).offsetHSL(0.01, 0.05, 0.08),
    roughness: 0.62,
    metalness: 0.16,
    flatShading: true,
  });
  const helmetMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(app.helmetColor),
    roughness: 0.45,
    metalness: 0.28,
    flatShading: true,
  });
  const scarfMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(app.scarfColor),
    roughness: 0.76,
    metalness: 0.05,
    flatShading: true,
  });
  const gloveMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(app.gloveColor),
    roughness: 0.65,
    metalness: 0.12,
    flatShading: true,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(app.visorColor),
    metalness: 0.92,
    roughness: 0.12,
    flatShading: true,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x161b22,
    roughness: 0.42,
    metalness: 0.68,
    flatShading: true,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xd4a17a,
    roughness: 0.72,
    metalness: 0.02,
    flatShading: true,
  });
  const holsterMat = new THREE.MeshStandardMaterial({
    color: 0xd8dee6,
    roughness: 0.48,
    metalness: 0.35,
    flatShading: true,
  });

  // Contact Shadow at bottom-center (0, 0.03, 0)
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 1.4),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.03;
  group.add(shadowPlane);

  // --- LEGS (Articulated Hip + Knee Pivot + Knee Pads + Boots + Drop-Leg Holsters) ---
  const buildLeg = (side: -1 | 1): { leg: THREE.Group; knee: THREE.Group } => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.145, 0.84, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.095, 0.42, 6), suitMat);
    thigh.position.y = -0.21;
    thigh.rotation.y = Math.PI / 6;

    const knee = new THREE.Group();
    knee.position.set(0, -0.41, 0);

    const kneePad = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), darkMetalMat);
    kneePad.scale.set(1.05, 0.9, 0.75);
    kneePad.position.set(0, 0, -0.07);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.078, 0.36, 6), suitDarkMat);
    shin.position.y = -0.17;
    shin.rotation.y = Math.PI / 6;

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.27), darkMetalMat);
    boot.position.set(0, -0.35, -0.04);

    knee.add(kneePad, shin, boot);
    leg.add(thigh, knee);

    if (app.holsters) {
      const thighRig = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.24, 0.15), holsterMat);
      thighRig.position.set(side * 0.12, -0.2, 0.01);
      thighRig.rotation.z = side * -0.06;
      const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.11, 0.05, 6), darkMetalMat);
      strap.position.y = -0.2;
      leg.add(thighRig, strap);
    }

    return { leg, knee };
  };

  const builtLegL = buildLeg(-1);
  const builtLegR = buildLeg(1);
  const legL = builtLegL.leg;
  const legR = builtLegR.leg;
  const kneeL = builtLegL.knee;
  const kneeR = builtLegR.knee;

  // --- TORSO (Broad Faceted Shoulders + Plate Carrier + Pouches + Belt + Scarf) ---
  const torso = new THREE.Group();
  torso.position.set(0, 0.84, 0);

  // Sculpted angular upper chest/waist
  const chestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.21, 0.62, 6), suitMat);
  chestCore.scale.set(1.12, 1, 0.74);
  chestCore.position.y = 0.31;
  chestCore.rotation.y = Math.PI / 6;

  // Armored Plate Carrier Front & Back
  const vestPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.24, 0.46, 6), vestMat);
  vestPlate.scale.set(1.1, 1, 0.82);
  vestPlate.position.y = 0.32;
  vestPlate.rotation.y = Math.PI / 6;

  // Shoulder Armor Straps
  for (const s of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.28), vestMat);
    strap.position.set(s * 0.16, 0.56, 0);
    strap.rotation.z = s * -0.15;
    torso.add(strap);
  }

  // Upper Chest Admin Pouch (rectangular beveled plate facing -Z front)
  const adminPouch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.08), pouchMat);
  adminPouch.position.set(0, 0.42, -0.225);

  // Three Vertical Tactical Magazine Pouches across stomach (facing -Z front)
  for (const px of [-0.11, 0, 0.11]) {
    const magPouch = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.15, 0.08), pouchMat);
    magPouch.position.set(px, 0.24, -0.232);
    torso.add(magPouch);
  }

  // Tactical Utility Belt & Side Hip Pouches
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.09, 6), darkMetalMat);
  belt.scale.set(1.12, 1, 0.82);
  belt.position.y = 0.07;
  belt.rotation.y = Math.PI / 6;

  const sidePouchL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.13, 0.14), holsterMat);
  sidePouchL.position.set(-0.27, 0.11, -0.02);
  const sidePouchR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.13, 0.14), vestMat);
  sidePouchR.position.set(0.27, 0.11, -0.02);

  // Iconic Folded Neck Scarf / Bandana (collar + front V-fold facing -Z)
  const scarfCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.22, 0.13, 7), scarfMat);
  scarfCollar.position.y = 0.63;
  const scarfFold = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.15, 4), scarfMat);
  scarfFold.rotation.x = Math.PI;
  scarfFold.position.set(0, 0.56, -0.15);

  torso.add(chestCore, vestPlate, adminPouch, belt, sidePouchL, sidePouchR, scarfCollar, scarfFold);

  // Backpack (+Z Back)
  if (app.backpackStyle !== 'none') {
    const bpGroup = new THREE.Group();
    bpGroup.position.set(0, 0.34, 0.24);
    if (app.backpackStyle === 'assault') {
      const mainPack = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), suitDarkMat);
      mainPack.scale.set(1.15, 1.35, 0.72);
      const subPack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.1), vestMat);
      subPack.position.set(0, -0.08, 0.11);
      bpGroup.add(mainPack, subPack);
    } else if (app.backpackStyle === 'radio') {
      const radioBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.16), darkMetalMat);
      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.55, 5), darkMetalMat);
      antenna.position.set(0.11, 0.38, 0.02);
      bpGroup.add(radioBox, antenna);
    } else {
      const compactPack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.12), vestMat);
      bpGroup.add(compactPack);
    }
    torso.add(bpGroup);
  }

  // --- HEAD, OPEN-FRONT FACETED HELMET, GOGGLES, NVG & MASK (Front = -Z) ---
  const head = new THREE.Group();
  head.position.set(0, 0.69, 0);

  // Faceted Head Base (shifted slightly forward so face features sit proud of collar)
  const skull = new THREE.Mesh(new THREE.IcosahedronGeometry(0.148, 1), skinMat);
  skull.scale.set(0.92, 1.04, 0.96);
  skull.position.set(0, 0.155, -0.01);
  head.add(skull);

  // Mask Style (strictly on -Z Front face)
  if (app.maskStyle === 'v_respirator') {
    // rotation.x = Math.PI with rotation.y = 0 points tip DOWN (-Y) and sharp V-ridge FORWARD (-Z)
    const vMask = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.15, 4), helmetMat);
    vMask.rotation.x = Math.PI;
    vMask.scale.set(0.96, 1, 0.92);
    vMask.position.set(0, 0.095, -0.085);

    const vRim = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.042, 0.09), darkMetalMat);
    vRim.position.set(0, 0.14, -0.125);
    head.add(vMask, vRim);
  } else if (app.maskStyle === 'full_balaclava') {
    const bala = new THREE.Mesh(new THREE.IcosahedronGeometry(0.152, 1), darkMetalMat);
    bala.scale.set(0.94, 0.72, 0.98);
    bala.position.set(0, 0.115, -0.015);
    head.add(bala);
  } else {
    // Open-jaw subtle nose/chin silhouette
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.052, 0.045), skinMat);
    nose.position.set(0, 0.14, -0.155);
    head.add(nose);
  }

  // Tactical Goggles / Visor (prominently on -Z Front face, tucked under helmet brow)
  const goggleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.096, 0.11), darkMetalMat);
  goggleFrame.position.set(0, 0.195, -0.125);
  const goggleLens = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.072, 0.045), visorMat);
  goggleLens.position.set(0, 0.195, -0.168);
  head.add(goggleFrame, goggleLens);

  // Helmet Variants (Open-Front so face, goggles & mask are never occluded!)
  if (app.helmetStyle === 'comms_cap') {
    const capDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.168, 7, 4, 0, Math.PI * 2, 0, Math.PI * 0.5),
      helmetMat
    );
    capDome.scale.set(0.96, 0.72, 1.04);
    capDome.position.set(0, 0.225, 0);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.024, 0.14), helmetMat);
    brim.position.set(0, 0.238, -0.185);
    brim.rotation.x = 0.12;
    head.add(capDome, brim);
  } else {
    const helmetShellMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(app.helmetColor),
      roughness: 0.45,
      metalness: 0.28,
      flatShading: true,
      side: THREE.DoubleSide,
    });

    // Upper crown dome (stops at brow line so eyes/goggles stay completely visible)
    const upperDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.192, 8, 4, 0, Math.PI * 2, 0, Math.PI * 0.48),
      helmetShellMat
    );
    upperDome.scale.set(1.02, 0.92, 1.06);
    upperDome.position.set(0, 0.228, 0.005);

    // Rear & side ballistic skirt: phi covers sides (-X, +X) and back (+Z), leaving front (-Z) open!
    const rearSkirt = new THREE.Mesh(
      new THREE.SphereGeometry(
        0.194,
        7,
        3,
        -Math.PI * 0.22,
        Math.PI * 1.44,
        Math.PI * 0.44,
        Math.PI * 0.34
      ),
      helmetShellMat
    );
    rearSkirt.scale.set(1.02, 0.92, 1.06);
    rearSkirt.position.set(0, 0.228, 0.005);

    // Crisp Front Brow Rim above the goggles (-Z)
    const browRim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.032, 0.065), helmetMat);
    browRim.position.set(0, 0.242, -0.175);

    head.add(upperDome, rearSkirt, browRim);

    // Side Ear-Pro Tactical Comms Pods
    for (const s of [-1, 1]) {
      const earPod = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.105, 0.115), helmetMat);
      earPod.position.set(s * 0.185, 0.185, 0.01);
      const earCup = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.048, 6), darkMetalMat);
      earCup.rotation.z = Math.PI / 2;
      earCup.position.set(s * 0.205, 0.168, 0.01);
      head.add(earPod, earCup);
    }

    // Forehead NVG Shroud Mount (Front -Z)
    const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.08, 0.042), darkMetalMat);
    shroud.position.set(0, 0.278, -0.188);
    const shroudCore = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.044, 0.05), helmetMat);
    shroudCore.position.set(0, 0.278, -0.192);
    head.add(shroud, shroudCore);

    if (app.helmetStyle === 'dual_nvg') {
      for (const nx of [-0.046, 0.046]) {
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.11, 6), darkMetalMat);
        tube.rotation.x = Math.PI / 2;
        tube.position.set(nx, 0.235, -0.235);
        const glow = new THREE.Mesh(
          new THREE.CircleGeometry(0.02, 6),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        glow.position.set(nx, 0.235, -0.292);
        glow.rotation.y = Math.PI;
        head.add(tube, glow);
      }
    } else if (app.helmetStyle === 'heavy_visor') {
      const browArmor = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.072, 0.11), darkMetalMat);
      browArmor.position.set(0, 0.245, -0.17);
      head.add(browArmor);
    }
  }

  // --- ARMS & TACTICAL GLOVES ---
  const buildArm = (side: -1 | 1): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.34, 0.54, 0);

    const shoulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), vestMat);
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.28, 6), suitMat);
    upperArm.position.y = -0.16;
    const elbowPad = new THREE.Mesh(new THREE.DodecahedronGeometry(0.078, 0), darkMetalMat);
    elbowPad.position.set(0, -0.29, 0.03);
    const foreArm = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.068, 0.24, 6), suitDarkMat);
    foreArm.position.y = -0.4;
    const glove = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.11, 0.105), gloveMat);
    glove.position.set(0, -0.54, -0.01);

    arm.add(shoulder, upperArm, elbowPad, foreArm, glove);
    return arm;
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);

  const weaponAnchor = new THREE.Group();
  const initialWeaponId = pose === 'lobby' ? app.previewWeapon : 'm416';
  const weaponMesh = createWeaponModel(initialWeaponId, app.weaponFinish);
  weaponAnchor.add(weaponMesh);

  // Positive rotation.x swings hanging arms (-Y) FORWARD (-Z) in front of the chest!
  weaponAnchor.rotation.order = 'ZXY';
  if (pose === 'lobby') {
    // Across-chest heroic tactical stance matching the reference image (in front of chest -Z)
    armR.rotation.set(0.98, 0, -0.34);
    armL.rotation.set(1.06, 0, 0.52);
    weaponAnchor.position.set(-0.02, -0.5, -0.05);
    weaponAnchor.rotation.set(-0.7, 0.92, 0.34);
  } else {
    // Combat forward aiming stance (weapon pointing straight forward along -Z)
    armR.rotation.set(1.25, 0, -0.16);
    armL.rotation.set(1.08, 0, 0.58);
    weaponAnchor.position.set(-0.02, -0.52, -0.05);
    weaponAnchor.rotation.set(-1.25, 0.08, 0.16);
  }

  const muzzleFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.38, 6),
    new THREE.MeshBasicMaterial({
      color: 0xffd166,
      transparent: true,
      opacity: 0.9,
    })
  );
  muzzleFlash.rotation.x = -Math.PI / 2;
  muzzleFlash.position.set(0, 0.02, -0.68);
  muzzleFlash.visible = false;
  weaponAnchor.add(muzzleFlash);

  const geloProp = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.75,
      roughness: 0.15,
      metalness: 0.2,
      transparent: true,
      opacity: 0.9,
    })
  );
  geloProp.position.set(0, -0.58, -0.07);
  geloProp.visible = false;
  armL.add(geloProp);

  armR.add(weaponAnchor);
  torso.add(head, armL, armR);
  group.add(legL, legR, torso);

  // Composite 3D Tactical Parachute Canopy + Risers + Suspension Cords
  const parachute = new THREE.Group();
  parachute.position.set(0, 1.48, 0);
  parachute.visible = false;

  // Paraquedas Mestre (Passe nível 25): velame preto/vermelho com selo
  // APEX DROP BR. O clássico continua usando a cor do lenço (scarfColor).
  const isMestreChute = app.parachuteSkin === 'mestre';
  const canopyColor = isLocal
    ? new THREE.Color(app.scarfColor || '#f59e0b')
    : isBot
    ? new THREE.Color(app.scarfColor || '#ef4444')
    : new THREE.Color('#38bdf8');
  const canopyPrimaryMat = new THREE.MeshStandardMaterial({
    color: isMestreChute ? 0xffffff : canopyColor,
    map: isMestreChute ? makeMestreParachuteTexture() : null,
    roughness: 0.72,
    metalness: 0.08,
    side: THREE.DoubleSide,
    flatShading: true,
  });
  const canopyStripeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.78,
    metalness: 0.04,
    side: THREE.DoubleSide,
    flatShading: true,
  });
  const canopyTrimMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.55,
    metalness: 0.25,
    side: THREE.DoubleSide,
    flatShading: true,
  });
  const canopyMestreBandMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.7,
    metalness: 0.08,
    side: THREE.DoubleSide,
    flatShading: true,
  });

  // Curved arched parafoil wing canopy (wide curved dome + center gore stripes + side stabilizers)
  const canopyWing = new THREE.Mesh(
    new THREE.SphereGeometry(2.15, 14, 7, 0, Math.PI * 2, 0, Math.PI * 0.44),
    canopyPrimaryMat
  );
  canopyWing.scale.set(1.25, 0.62, 0.78);
  canopyWing.position.set(0, 2.55, 0.06);
  parachute.add(canopyWing);

  // Contrasting crisp fabric stripe bands across the canopy top
  for (const sx of [-0.95, 0, 0.95]) {
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.16, 2.35),
      isMestreChute ? canopyMestreBandMat : sx === 0 ? canopyStripeMat : canopyTrimMat
    );
    band.position.set(sx, 3.85 - Math.abs(sx) * 0.2, 0.06);
    band.rotation.z = sx * -0.22;
    parachute.add(band);
  }

  // Side stabilizing wing-tip fins
  for (const side of [-1, 1]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 1.55), isMestreChute ? canopyMestreBandMat : canopyTrimMat);
    fin.position.set(side * 2.48, 2.68, 0.06);
    fin.rotation.z = side * 0.24;
    parachute.add(fin);
  }

  // 4 Taut Suspension Shroud Cords from shoulder harness up to canopy corners
  const cordMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
  const cordAnchors: [[number, number, number], [number, number, number]][] = [
    [[-0.26, 0.05, -0.06], [-1.95, 2.75, -0.78]],
    [[0.26, 0.05, -0.06], [1.95, 2.75, -0.78]],
    [[-0.26, 0.05, 0.12], [-1.95, 2.75, 0.92]],
    [[0.26, 0.05, 0.12], [1.95, 2.75, 0.92]],
  ];
  for (const [sArr, eArr] of cordAnchors) {
    const start = new THREE.Vector3(sArr[0], sArr[1], sArr[2]);
    const end = new THREE.Vector3(eArr[0], eArr[1], eArr[2]);
    const len = start.distanceTo(end);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, len, 4), cordMat);
    cord.position.copy(start).lerp(end, 0.5);
    cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
    parachute.add(cord);
  }

  // Harness chest straps
  const harnessPack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.16), canopyTrimMat);
  harnessPack.position.set(0, -0.22, 0.28);
  parachute.add(harnessPack);

  group.add(parachute);

  group.traverse((c) => {
    if ((c as THREE.Mesh).isMesh && c !== shadowPlane && c !== muzzleFlash && c !== geloProp) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });

  // Floating nametag sprite for non-local players (includes optional [TAG] Clan Badge)
  let nameSprite: THREE.Sprite | undefined;
  let nameCanvas: HTMLCanvasElement | undefined;
  let nameCtx: CanvasRenderingContext2D | undefined;
  let nameTex: THREE.CanvasTexture | undefined;
  let lastLabelKey: string | undefined;
  if (!isLocal && pose === 'combat') {
    nameCanvas = document.createElement('canvas');
    nameCanvas.width = 340;
    nameCanvas.height = 56;
    nameCtx = nameCanvas.getContext('2d')!;
    drawNameplate(nameCanvas, nameCtx, name, isBot, clanTag, clanColor);
    nameTex = new THREE.CanvasTexture(nameCanvas);
    nameTex.colorSpace = THREE.SRGBColorSpace;
    lastLabelKey = `${name}|${isBot ? 1 : 0}|${clanTag || ''}|${clanColor || ''}`;
    nameSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: nameTex, transparent: true, depthTest: true })
    );
    nameSprite.position.set(0, 2.26, 0);
    nameSprite.scale.set(2.35, 0.4, 1);
    group.add(nameSprite);
  }

  return {
    group,
    torso,
    head,
    armL,
    armR,
    legL,
    legR,
    kneeL,
    kneeR,
    weaponAnchor,
    muzzleFlash,
    geloProp,
    parachute,
    shadowPlane,
    nameSprite,
    nameCanvas,
    nameCtx,
    nameTex,
    lastLabelKey,
    currentWeaponId: initialWeaponId,
    currentFinish: app.weaponFinish,
    pose,
    walkPhase: 0,
    lastStepPhase: 0,
    geloAnimUntil: 0,
    parachuteScale: 0,
  };
}

function drawNameplate(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  name: string,
  isBot: boolean,
  clanTag?: string | null,
  clanColor?: string | null
): void {
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const cleanName = name.slice(0, 16);
  const cleanTag = clanTag ? `[${clanTag.slice(0, 5)}]` : '';
  const tagAccent = clanColor || '#f59e0b';

  ctx.font = 'bold 18px "Chakra Petch", sans-serif';
  const tagWidth = cleanTag ? ctx.measureText(cleanTag).width + 14 : 0;
  ctx.font = 'bold 21px "Chakra Petch", sans-serif';
  const nameWidth = ctx.measureText(cleanName).width;
  const gap = cleanTag ? 8 : 0;
  const contentWidth = tagWidth + gap + nameWidth;
  const boxWidth = Math.min(w - 16, Math.max(150, contentWidth + 30));
  const boxX = (w - boxWidth) * 0.5;

  // Rounded dark plate
  ctx.fillStyle = 'rgba(9, 12, 16, 0.78)';
  ctx.beginPath();
  ctx.roundRect(boxX, 8, boxWidth, 40, 10);
  ctx.fill();
  ctx.strokeStyle = cleanTag ? tagAccent : 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  let cursorX = (w - contentWidth) * 0.5;
  if (cleanTag) {
    ctx.fillStyle = tagAccent;
    ctx.beginPath();
    ctx.roundRect(cursorX, 14, tagWidth, 28, 6);
    ctx.fill();

    ctx.font = 'bold 17px "Chakra Petch", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#090c10';
    ctx.fillText(cleanTag, cursorX + tagWidth * 0.5, 29);
    cursorX += tagWidth + gap;
  }

  ctx.font = 'bold 21px "Chakra Petch", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isBot ? '#fca5a5' : '#38bdf8';
  ctx.fillText(cleanName, cursorX, 29);
}

export function updateCharacterNameplate(
  rig: CharacterRig,
  name: string,
  isBot: boolean,
  clanTag?: string | null,
  clanColor?: string | null
): void {
  if (!rig.nameSprite || !rig.nameCanvas || !rig.nameCtx || !rig.nameTex) return;
  const key = `${name}|${isBot ? 1 : 0}|${clanTag || ''}|${clanColor || ''}`;
  if (rig.lastLabelKey === key) return;
  drawNameplate(rig.nameCanvas, rig.nameCtx, name, isBot, clanTag, clanColor);
  rig.nameTex.needsUpdate = true;
  rig.lastLabelKey = key;
}

function rebuildCharacterWeapon(rig: CharacterRig, weaponId: WeaponId, finish: WeaponFinish, scope: ScopeId | null): void {
  const flash = rig.muzzleFlash;
  while (rig.weaponAnchor.children.length > 0) {
    rig.weaponAnchor.remove(rig.weaponAnchor.children[0]);
  }
  rig.currentScope = scope;
  const newWeapon = createWeaponModel(weaponId, finish, scope);
  rig.weaponAnchor.add(newWeapon);
  rig.weaponAnchor.add(flash);
}

export function swapCharacterWeapon(
  rig: CharacterRig,
  weaponId: WeaponId,
  finish: WeaponFinish = rig.currentFinish,
  scope: ScopeId | null = rig.currentScope ?? null
): void {
  if (rig.currentWeaponId === weaponId && rig.currentFinish === finish && (rig.currentScope ?? null) === scope) return;
  rig.currentWeaponId = weaponId;
  rig.currentFinish = finish;
  rebuildCharacterWeapon(rig, weaponId, finish, scope);
}

/** Recria a arma já equipada (usado quando o rifle GLB termina de carregar). */
export function refreshCharacterWeapon(rig: CharacterRig): void {
  rebuildCharacterWeapon(rig, rig.currentWeaponId, rig.currentFinish, rig.currentScope ?? null);
}

// ============================================================================
// Veículos GLB do GitHub — Kenney Starter-Kit-Racing (KenneyNL, CC0 1.0)
// Caminhões (vermelho/verde/amarelo) e moto, ~90-105 KB cada, ~2-3k tris,
// rodas separadas com nome (wheel-front-left, wheel-back, ...). Frente do
// modelo em +Z, igual ao veículo procedural do jogo. Arquivos em
// public/vehicle-truck-*.glb e public/vehicle-motorcycle.glb.
// Mapeamento: suv -> caminhão vermelho, sedan -> caminhão amarelo,
// jeep -> caminhão verde, buggy -> moto.
// ============================================================================

const VEHICLE_GLB_FILES: Record<VehicleType, string> = {
  suv: '/vehicle-truck-red.glb',
  sedan: '/vehicle-truck-yellow.glb',
  buggy: '/vehicle-motorcycle.glb',
  jeep: '/vehicle-truck-green.glb',
};
const VEHICLE_GLB_SCALE: Record<VehicleType, number> = {
  suv: 1.55,
  sedan: 1.5,
  buggy: 1.4,
  jeep: 1.55,
};
const VEHICLE_GLB_HP_Y: Record<VehicleType, number> = {
  suv: 2.6,
  sedan: 2.5,
  buggy: 2.2,
  jeep: 2.6,
};

const vehicleGlbTemplates = new Map<VehicleType, THREE.Group>();
let vehicleGlbLoadPromise: Promise<void> | null = null;

export function isVehicleGlbReady(type: VehicleType): boolean {
  return vehicleGlbTemplates.has(type);
}

export function loadVehicleGlbs(): Promise<void> {
  if (vehicleGlbLoadPromise) return vehicleGlbLoadPromise;
  const loader = new GLTFLoader();
  vehicleGlbLoadPromise = Promise.all(
    (Object.keys(VEHICLE_GLB_FILES) as VehicleType[]).map((type) =>
      loader
        .loadAsync(VEHICLE_GLB_FILES[type])
        .then((g) => {
          vehicleGlbTemplates.set(type, g.scene);
        })
        .catch((err) => {
          console.warn(`[Apex] veículo GLB ${type} não carregou — modelo procedural mantido`, err);
        })
    )
  ).then(() => undefined);
  return vehicleGlbLoadPromise;
}

/** Cria o rig de veículo a partir do GLB Kenney (ou null se não carregou). */
export function createVehicleGlbModel(
  type: VehicleType,
  contactShadowTex: THREE.Texture
): VehicleRig | null {
  const template = vehicleGlbTemplates.get(type);
  if (!template) return null;
  const spec = VEHICLE_SPECS[type];
  const scale = VEHICLE_GLB_SCALE[type];
  const group = new THREE.Group();
  const chassis = new THREE.Group();
  group.add(chassis);
  const clone = template.clone(true) as THREE.Group;
  clone.userData.glbClone = true;
  clone.scale.setScalar(scale);
  chassis.add(clone);

  // Rodas: cada malha wheel-* vira pivô de direção (Y) + pivô de giro (X).
  const wheels: THREE.Group[] = [];
  const frontSteerPivots: THREE.Group[] = [];
  const wheelMeshes: THREE.Mesh[] = [];
  clone.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && mesh.name.toLowerCase().startsWith('wheel-')) wheelMeshes.push(mesh);
  });
  for (const mesh of wheelMeshes) {
    const pos = mesh.position.clone();
    mesh.removeFromParent();
    mesh.position.set(0, 0, 0);
    const spin = new THREE.Group();
    spin.add(mesh);
    const steer = new THREE.Group();
    steer.position.copy(pos);
    steer.add(spin);
    clone.add(steer);
    wheels.push(spin);
    if (mesh.name.toLowerCase().includes('front')) frontSteerPivots.push(steer);
  }

  // Sombra de contato + barra de vida (criadas por rig, descartáveis).
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(spec.width + 1.4, spec.length + 1.4),
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, depthWrite: false, opacity: 0.58 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  shadow.userData.perRig = true;
  group.add(shadow);

  const hpY = VEHICLE_GLB_HP_Y[type];
  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 0.14),
    new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide })
  );
  hpBg.position.set(0, hpY, 0);
  const hpBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(1.56, 0.1),
    new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide })
  );
  hpBarFill.position.set(0, hpY, 0.01);
  hpBg.visible = false;
  hpBarFill.visible = false;
  hpBg.userData.perRig = true;
  hpBarFill.userData.perRig = true;
  group.add(hpBg, hpBarFill);

  clone.traverse((c) => {
    const mesh = c as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });

  // Material de freio (o engine ajusta a intensidade; sem malha própria
  // no GLB Kenney, fica como material avulso sem efeito visual direto).
  const brakeLights = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.9 });

  return { group, chassis, wheels, frontSteerPivots, brakeLights, hpBarFill, glb: true, glbClone: clone };
}

/** Descarte seguro de um rig de veículo GLB (não descarta o template). */
export function disposeVehicleRig(rig: VehicleRig): void {
  if (!rig.glb) {
    disposeObject3D(rig.group);
    return;
  }
  rig.group.traverse((o) => {
    if (!o.userData?.perRig) return;
    const mesh = o as THREE.Mesh;
    mesh.geometry?.dispose();
    const mat = mesh.material;
    if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
    else mat?.dispose();
  });
  rig.group.remove(rig.glbClone!);
  disposeObject3D(rig.group);
}

export function createVehicleModel(
  type: VehicleType,
  isSoftwareGl: boolean,
  contactShadowTex: THREE.Texture
): VehicleRig {
  // Modelo GLB Kenney do GitHub quando já carregou; senão o procedural.
  const glbRig = isVehicleGlbReady(type) ? createVehicleGlbModel(type, contactShadowTex) : null;
  if (glbRig) return glbRig;
  const spec = VEHICLE_SPECS[type];
  const group = new THREE.Group();
  const chassis = new THREE.Group();
  group.add(chassis);

  const paintMat = new THREE.MeshStandardMaterial({
    color: spec.primaryColor,
    metalness: 0.72,
    roughness: 0.24,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x181c22,
    roughness: 0.65,
    metalness: 0.35,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    metalness: 0.9,
    roughness: 0.16,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.85,
    roughness: 0.1,
    transparent: true,
    opacity: 0.68,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfef08a,
    emissiveIntensity: 1.4,
  });
  const brakeLights = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0x991b1b,
    emissiveIntensity: 0.9,
  });

  // Contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(spec.width + 1.4, spec.length + 1.4),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.58,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  // Lower Chassis Body
  const bodyH = type === 'sedan' ? 0.65 : type === 'buggy' ? 0.52 : 0.78;
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width, bodyH, spec.length),
    paintMat
  );
  body.position.y = 0.42 + bodyH * 0.5;
  chassis.add(body);

  // Bumpers
  const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width * 0.98, 0.24, 0.24),
    trimMat
  );
  frontBumper.position.set(0, 0.44, spec.length * 0.5 + 0.06);
  const rearBumper = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width * 0.98, 0.24, 0.24),
    trimMat
  );
  rearBumper.position.set(0, 0.44, -spec.length * 0.5 - 0.06);
  chassis.add(frontBumper, rearBumper);

  // Cabin / Canopy
  if (type === 'buggy') {
    // Tubular Roll Cage
    const cageGeo = new THREE.BoxGeometry(spec.width * 0.78, 0.7, spec.length * 0.52);
    const cageEdges = new THREE.EdgesGeometry(cageGeo);
    const cage = new THREE.LineSegments(
      cageEdges,
      new THREE.LineBasicMaterial({ color: 0x111827 })
    );
    cage.position.set(0, 1.25, -0.15);
    const roofPlate = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width * 0.76, 0.07, spec.length * 0.45),
      trimMat
    );
    roofPlate.position.set(0, 1.6, -0.15);
    chassis.add(cage, roofPlate);
  } else {
    const cabLen = type === 'sedan' ? spec.length * 0.52 : spec.length * 0.64;
    const cabH = type === 'sedan' ? 0.58 : 0.7;
    const cabZ = type === 'sedan' ? -0.18 : -0.25;
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width * 0.86, cabH, cabLen),
      paintMat
    );
    cabin.position.set(0, 0.42 + bodyH + cabH * 0.5 - 0.04, cabZ);
    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width * 0.82, cabH * 0.76, cabLen + 0.04),
      glassMat
    );
    windshield.position.copy(cabin.position);
    chassis.add(cabin, windshield);

    if (type === 'suv' || type === 'jeep') {
      const rack = new THREE.Mesh(
        new THREE.BoxGeometry(spec.width * 0.76, 0.08, cabLen * 0.8),
        trimMat
      );
      rack.position.set(0, cabin.position.y + cabH * 0.5 + 0.05, cabZ);
      chassis.add(rack);
    } else if (type === 'sedan') {
      const spoiler = new THREE.Mesh(
        new THREE.BoxGeometry(spec.width * 0.88, 0.06, 0.24),
        trimMat
      );
      spoiler.position.set(0, 0.42 + bodyH + 0.14, -spec.length * 0.46);
      chassis.add(spoiler);
    }
  }

  // Headlights, Front Grille, Side Mirrors & Taillights
  const grille = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width * 0.48, 0.22, 0.08),
    trimMat
  );
  grille.position.set(0, 0.72, spec.length * 0.5 + 0.02);
  chassis.add(grille);

  for (const side of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), headlightMat);
    hl.position.set(side * (spec.width * 0.34), 0.76, spec.length * 0.5 + 0.01);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.08), brakeLights);
    tl.position.set(side * (spec.width * 0.34), 0.78, -spec.length * 0.5 - 0.01);
    if (type !== 'buggy') {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.14), trimMat);
      mirror.position.set(side * (spec.width * 0.48), 0.42 + bodyH + 0.14, spec.length * 0.12);
      chassis.add(mirror);
    }
    chassis.add(hl, tl);
  }

  // Exhaust Pipe
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 10), chromeMat);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(spec.width * 0.32, 0.34, -spec.length * 0.5 - 0.12);
  chassis.add(exhaust);

  // 4 Articulated Wheels [FL, FR, RL, RR]
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    roughness: 0.9,
    metalness: 0.05,
  });
  const wheelRadius = type === 'sedan' ? 0.38 : 0.44;
  const wheelPositions: [number, number, number][] = [
    [-spec.width * 0.48, wheelRadius, spec.length * 0.33],
    [spec.width * 0.48, wheelRadius, spec.length * 0.33],
    [-spec.width * 0.48, wheelRadius, -spec.length * 0.33],
    [spec.width * 0.48, wheelRadius, -spec.length * 0.33],
  ];

  const wheels: THREE.Group[] = [];
  const frontSteerPivots: THREE.Group[] = [];

  wheelPositions.forEach(([wx, wy, wz], idx) => {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(wx, wy, wz);

    const wheelGroup = new THREE.Group();
    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.28, 18),
      tireMat
    );
    tire.rotation.z = Math.PI / 2;
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(wheelRadius * 0.58, wheelRadius * 0.58, 0.3, 12),
      chromeMat
    );
    rim.rotation.z = Math.PI / 2;

    wheelGroup.add(tire, rim);
    steerPivot.add(wheelGroup);
    group.add(steerPivot);

    wheels.push(wheelGroup);
    if (idx < 2) frontSteerPivots.push(steerPivot);
  });

  // Compact Roof Health Bar (hidden at full HP)
  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 0.14),
    new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide })
  );
  hpBg.position.set(0, 2.25, 0);
  const hpBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(1.56, 0.1),
    new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide })
  );
  hpBarFill.position.set(0, 2.25, 0.01);
  hpBg.visible = false;
  hpBarFill.visible = false;
  group.add(hpBg, hpBarFill);

  group.traverse((c) => {
    if ((c as THREE.Mesh).isMesh && c !== shadow && c !== hpBg && c !== hpBarFill) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });

  return {
    group,
    chassis,
    wheels,
    frontSteerPivots,
    brakeLights,
    hpBarFill,
  };
}

export function createEnterableHouse(
  h: HouseDef,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): THREE.Group {
  const group = new THREE.Group();
  const baseY = groundHeightAt(h.x, h.z);
  group.position.set(h.x, baseY, h.z);

  const isMetalBuilding = h.style === 'barracks' || h.style === 'warehouse';
  const wallMat = new THREE.MeshStandardMaterial({
    color: h.wallColor,
    map: isMetalBuilding ? textures.metalCorrugated : textures.stuccoWall,
    bumpMap: isMetalBuilding ? undefined : textures.wallBump,
    bumpScale: isMetalBuilding ? 0 : 0.04,
    roughness: h.style === 'warehouse' ? 0.52 : 0.86,
    metalness: h.style === 'warehouse' ? 0.45 : 0.04,
  });

  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: h.style === 'warehouse' || h.style === 'barracks' ? textures.concreteFloor : textures.woodFloor,
    roughness: 0.78,
    metalness: 0.05,
  });

  const roofMat = new THREE.MeshStandardMaterial({
    color: h.roofColor,
    map: h.style === 'warehouse' ? textures.metalCorrugated : textures.roofTiles,
    roughness: 0.65,
    metalness: h.style === 'warehouse' ? 0.45 : 0.1,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x52453b,
    roughness: 0.7,
    metalness: 0.12,
  });

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.12,
    metalness: 0.75,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });

  // 1. Foundation slab & Interior Floor (offset Y >= 0.04 so zero Z-fighting)
  const foundation = new THREE.Mesh(
    new THREE.BoxGeometry(h.width + 0.6, 0.32, h.depth + 0.6),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92 })
  );
  foundation.position.y = -0.11;
  foundation.receiveShadow = true;
  group.add(foundation);

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(h.width - 0.1, 0.08, h.depth - 0.1),
    floorMat
  );
  floor.position.y = 0.05;
  floor.receiveShadow = true;
  group.add(floor);

  // Helper to build wall with real door & window cutouts!
  const wallT = 0.42;
  const hw = h.width * 0.5;
  const hd = h.depth * 0.5;

  const buildSegmentedWall = (
    side: 'N' | 'S' | 'E' | 'W',
    length: number,
    fixedPos: number,
    horizontal: boolean
  ) => {
    const openings = [
      ...h.doors.filter((d) => d.side === side).map((d) => ({
        offset: d.offset,
        width: d.width,
        sill: 0,
        height: d.height,
        isDoor: true,
      })),
      ...h.windows.filter((w) => w.side === side).map((w) => ({
        offset: w.offset,
        width: w.width,
        sill: w.sillHeight,
        height: w.height,
        isDoor: false,
      })),
    ].sort((a, b) => a.offset - b.offset);

    const placePanel = (uStart: number, uEnd: number, yStart: number, yEnd: number, mat = wallMat) => {
      const segLen = uEnd - uStart;
      const segH = yEnd - yStart;
      if (segLen <= 0.02 || segH <= 0.02) return;
      const geo = horizontal
        ? new THREE.BoxGeometry(segLen, segH, wallT)
        : new THREE.BoxGeometry(wallT, segH, segLen);
      const mesh = new THREE.Mesh(geo, mat);
      const uMid = (uStart + uEnd) * 0.5;
      const yMid = (yStart + yEnd) * 0.5;
      if (horizontal) mesh.position.set(uMid, yMid, fixedPos);
      else mesh.position.set(fixedPos, yMid, uMid);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    };

    let cursor = -length * 0.5;
    for (const op of openings) {
      const gStart = op.offset - op.width * 0.5;
      const gEnd = op.offset + op.width * 0.5;

      // Full-height wall before opening
      placePanel(cursor, gStart, 0, h.wallHeight);

      // Lintel above opening
      placePanel(gStart, gEnd, op.sill + op.height, h.wallHeight);

      // Sill below window
      if (!op.isDoor && op.sill > 0) {
        placePanel(gStart, gEnd, 0, op.sill);
        // Window glass pane & frame
        const glassGeo = horizontal
          ? new THREE.BoxGeometry(op.width - 0.1, op.height - 0.1, 0.05)
          : new THREE.BoxGeometry(0.05, op.height - 0.1, op.width - 0.1);
        const glass = new THREE.Mesh(glassGeo, glassMat);
        glass.position.set(
          horizontal ? op.offset : fixedPos,
          op.sill + op.height * 0.5,
          horizontal ? fixedPos : op.offset
        );
        group.add(glass);

        const sillTrim = new THREE.Mesh(
          horizontal
            ? new THREE.BoxGeometry(op.width + 0.16, 0.08, wallT + 0.14)
            : new THREE.BoxGeometry(wallT + 0.14, 0.08, op.width + 0.16),
          trimMat
        );
        sillTrim.position.set(
          horizontal ? op.offset : fixedPos,
          op.sill,
          horizontal ? fixedPos : op.offset
        );
        // Window vertical mullion bar
        const mullion = new THREE.Mesh(
          horizontal
            ? new THREE.BoxGeometry(0.06, op.height, 0.1)
            : new THREE.BoxGeometry(0.1, op.height, 0.06),
          trimMat
        );
        mullion.position.set(
          horizontal ? op.offset : fixedPos,
          op.sill + op.height * 0.5,
          horizontal ? fixedPos : op.offset
        );
        group.add(sillTrim, mullion);
      } else if (op.isDoor) {
        // Doorframe jambs + porch step
        const step = new THREE.Mesh(
          horizontal
            ? new THREE.BoxGeometry(op.width + 0.4, 0.16, 0.7)
            : new THREE.BoxGeometry(0.7, 0.16, op.width + 0.4),
          trimMat
        );
        const outward = side === 'S' || side === 'E' ? 0.5 : -0.5;
        step.position.set(
          horizontal ? op.offset : fixedPos + outward,
          0.02,
          horizontal ? fixedPos + outward : op.offset
        );
        step.receiveShadow = true;

        for (const jSide of [-1, 1]) {
          const jambOffset = op.offset + jSide * (op.width * 0.5 - 0.04);
          const jamb = new THREE.Mesh(
            new THREE.BoxGeometry(0.09, op.height, wallT + 0.08),
            trimMat
          );
          if (!horizontal) jamb.rotation.y = Math.PI / 2;
          jamb.position.set(
            horizontal ? jambOffset : fixedPos,
            op.height * 0.5,
            horizontal ? fixedPos : jambOffset
          );
          group.add(jamb);
        }
        group.add(step);
      }

      cursor = Math.max(cursor, gEnd);
    }

    // Remaining wall after last opening
    placePanel(cursor, length * 0.5, 0, h.wallHeight);
  };

  buildSegmentedWall('N', h.width, -hd, true);
  buildSegmentedWall('S', h.width, hd, true);
  buildSegmentedWall('W', h.depth, -hw, false);
  buildSegmentedWall('E', h.depth, hw, false);

  // Interior divider with central doorway
  if (h.interiorDivider === 'x') {
    for (const segZ of [(-hd - 1.3) * 0.5, (hd + 1.3) * 0.5]) {
      const segLen = hd - 1.3;
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, h.wallHeight, segLen), wallMat);
      m.position.set(0, h.wallHeight * 0.5, segZ);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    }
  } else if (h.interiorDivider === 'z') {
    for (const segX of [(-hw - 1.3) * 0.5, (hw + 1.3) * 0.5]) {
      const segLen = hw - 1.3;
      const m = new THREE.Mesh(new THREE.BoxGeometry(segLen, h.wallHeight, 0.28), wallMat);
      m.position.set(segX, h.wallHeight * 0.5, 0);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    }
  }

  // Interior Furniture (Tactical Table + Supply Crate + Woven Rug + Ceiling Lamp)
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(h.width * 0.36, 0.02, h.depth * 0.34),
    new THREE.MeshStandardMaterial({
      color: h.style === 'villa' ? 0x7c2d12 : 0x334155,
      roughness: 0.95,
    })
  );
  rug.position.set(0, 0.1, 0);
  rug.receiveShadow = true;
  group.add(rug);

  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 1.0), trimMat);
  tableTop.position.set(-h.width * 0.22, 0.85, -h.depth * 0.18);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  const tableLeg = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.75, 0.7), trimMat);
  tableLeg.position.set(-h.width * 0.22, 0.42, -h.depth * 0.18);
  const crate = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.75, 0.85),
    new THREE.MeshStandardMaterial({ color: 0x4b5340, roughness: 0.85 })
  );
  crate.position.set(h.width * 0.26, 0.46, -h.depth * 0.24);
  crate.castShadow = true;
  crate.receiveShadow = true;
  group.add(tableTop, tableLeg, crate);

  const lamp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.35, 0.14, 12),
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfde047,
      emissiveIntensity: 1.5,
    })
  );
  lamp.position.set(0, h.wallHeight - 0.12, 0);
  group.add(lamp);

  // Roof (Pitched overhang roof)
  if (h.style === 'warehouse' || h.style === 'barracks') {
    const flatRoof = new THREE.Mesh(
      new THREE.BoxGeometry(h.width + 1.1, 0.35, h.depth + 1.1),
      roofMat
    );
    flatRoof.position.y = h.wallHeight + 0.15;
    flatRoof.castShadow = true;
    flatRoof.receiveShadow = true;
    group.add(flatRoof);
  } else {
    // Gabled / Pyramidal pitched roof
    const roofPeakH = 2.0;
    const roofCone = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(h.width, h.depth) * 0.78, roofPeakH, 4),
      roofMat
    );
    roofCone.rotation.y = Math.PI / 4;
    roofCone.scale.set(
      (h.width + 1.2) / Math.max(h.width, h.depth),
      1,
      (h.depth + 1.2) / Math.max(h.width, h.depth)
    );
    roofCone.position.y = h.wallHeight + roofPeakH * 0.5;
    roofCone.castShadow = true;
    roofCone.receiveShadow = true;
    group.add(roofCone);

    // Ceiling soffit underside so looking up inside looks clean
    const ceiling = new THREE.Mesh(
      new THREE.BoxGeometry(h.width + 0.6, 0.16, h.depth + 0.6),
      trimMat
    );
    ceiling.position.y = h.wallHeight;
    ceiling.receiveShadow = true;
    group.add(ceiling);
  }

  return group;
}

export function createLootModel(item: LootItemState): THREE.Group {
  const g = new THREE.Group();
  g.position.set(item.x, item.y, item.z);

  const glowColor =
    item.kind === 'weapon'
      ? new THREE.Color(WEAPONS[item.weaponId || 'm416'].color)
      : item.kind === 'medkit'
      ? new THREE.Color(0x22c55e)
      : item.kind === 'armor'
      ? new THREE.Color(0x38bdf8)
      : item.kind === 'gelo'
      ? new THREE.Color(0x06b6d4)
      : item.kind === 'frag'
      ? new THREE.Color(0xf97316)
      : item.kind === 'smoke'
      ? new THREE.Color(0x94a3b8)
      : item.kind === 'uav'
      ? new THREE.Color(0x22d3ee)
      : item.kind === 'deathbox'
      ? new THREE.Color(0xf59e0b)
      : new THREE.Color(0xeab308);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.62, 24),
    new THREE.MeshBasicMaterial({
      color: glowColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  g.add(ring);

  const inner = new THREE.Group();
  inner.position.y = 0.35;
  inner.name = 'lootBob';

  if (item.kind === 'weapon' && item.weaponId) {
    const wMesh = createWeaponModel(item.weaponId);
    wMesh.scale.setScalar(1.35);
    wMesh.rotation.z = 0.25;
    inner.add(wMesh);
  } else if (item.kind === 'medkit') {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.36, 0.42),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
    );
    const crossH = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.08, 0.44),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d, emissiveIntensity: 0.4 })
    );
    const crossV = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.24, 0.44),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d, emissiveIntensity: 0.4 })
    );
    inner.add(box, crossH, crossV);
  } else if (item.kind === 'armor') {
    const vest = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.56, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.4, roughness: 0.4 })
    );
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.38, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.7, roughness: 0.25 })
    );
    inner.add(vest, plate);
  } else if (item.kind === 'gelo') {
    const crystal = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.48, 0.24),
      new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x0284c7,
        emissiveIntensity: 0.35,
        roughness: 0.18,
        metalness: 0.25,
        transparent: true,
        opacity: 0.88,
      })
    );
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.2, 0),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.5 })
    );
    inner.add(crystal, core);
  } else if (item.kind === 'frag') {
    const body = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.21, 0),
      new THREE.MeshStandardMaterial({ color: 0x3f4f32, roughness: 0.45, metalness: 0.45 })
    );
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 0.06, 12),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x9a3412, emissiveIntensity: 0.55, roughness: 0.25 })
    );
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.09, 0.12, 8),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 })
    );
    cap.position.y = 0.2;
    const pin = new THREE.Mesh(
      new THREE.TorusGeometry(0.06, 0.014, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 })
    );
    pin.position.set(0.09, 0.22, 0);
    inner.add(body, band, cap, pin);
  } else if (item.kind === 'smoke') {
    const can = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.44, 14),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.6 })
    );
    const stripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.136, 0.136, 0.1, 14),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0x64748b, emissiveIntensity: 0.35, roughness: 0.25 })
    );
    const nozzle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 0.09, 10),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.25 })
    );
    nozzle.position.y = 0.25;
    inner.add(can, stripe, nozzle);
  } else if (item.kind === 'uav') {
    const hub = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.1, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.75, roughness: 0.25 })
    );
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.9, roughness: 0.1 })
    );
    eye.position.y = -0.05;
    inner.add(hub, eye);
    const armMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 });
    const rotorMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, side: THREE.DoubleSide, transparent: true, opacity: 0.72 });
    for (const [ax, az] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.045), armMat);
      arm.position.set(ax * 0.16, 0.02, az * 0.16);
      arm.rotation.y = Math.atan2(ax, az);
      const rotor = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.12, 12), rotorMat);
      rotor.rotation.x = -Math.PI / 2;
      rotor.position.set(ax * 0.26, 0.05, az * 0.26);
      inner.add(arm, rotor);
    }
  } else if (item.kind === 'deathbox') {
    inner.position.y = 0.22;
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.42, 0.56),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.62, roughness: 0.38 })
    );
    const lid = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.1, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.78, roughness: 0.24 })
    );
    lid.position.y = 0.23;
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(0.98, 0.06, 0.62),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.75, roughness: 0.2 })
    );
    trim.position.y = 0.16;
    const claspL = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.16, 0.62),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2 })
    );
    claspL.position.set(-0.28, 0.12, 0);
    const claspR = claspL.clone();
    claspR.position.x = 0.28;
    inner.add(base, lid, trim, claspL, claspR);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.22, 6.5, 8),
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.26,
        depthWrite: false,
      })
    );
    beam.position.y = 3.25;
    g.add(beam);
  } else {
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.32, 0.38),
      new THREE.MeshStandardMaterial({ color: 0x3f4a3c, metalness: 0.5, roughness: 0.5 })
    );
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.08, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.7, roughness: 0.3 })
    );
    inner.add(crate, band);
  }

  g.add(inner);
  return g;
}

export function createBarricadeModel(
  b: BarricadeState,
  textures: ProceduralTextureSet
): BarricadeRig {
  const group = new THREE.Group();
  group.position.set(b.x, b.y, b.z);
  group.rotation.y = b.yaw;

  const skinTex = textures.barricades[b.skin] || textures.barricades.apex_ice;
  const tintMap: Record<BarricadeSkinId, number> = {
    apex_ice: 0xbae6fd,
    ruby_ice: 0xfecaca,
    gold_ice: 0xfef08a,
    obsidian_ice: 0xddd6fe,
    crystal_ice: 0x67e8f9,
    ruptura_ice: 0xc084fc,
    mestre_ice: 0xfca5a5,
  };
  const edgeTint = tintMap[b.skin] || 0xbae6fd;

  const faceMat = new THREE.MeshStandardMaterial({
    map: skinTex,
    color: 0xffffff,
    roughness: 0.22,
    metalness: 0.18,
    transparent: true,
    opacity: 0.94,
  });

  const crystalEdgeMat = new THREE.MeshStandardMaterial({
    color: edgeTint,
    emissive: edgeTint,
    emissiveIntensity: 0.18,
    roughness: 0.16,
    metalness: 0.3,
    transparent: true,
    opacity: 0.85,
  });

  // Main textured center slab (both sides show "APEX DROP BR"!)
  const centerW = b.width * 0.58;
  const wingW = b.width * 0.26;
  const h = b.height;
  const thick = 0.28;

  const centerPanel = new THREE.Mesh(new THREE.BoxGeometry(centerW, h, thick), [
    crystalEdgeMat,
    crystalEdgeMat,
    crystalEdgeMat,
    crystalEdgeMat,
    faceMat,
    faceMat,
  ]);
  centerPanel.position.set(0, h * 0.5, 0);
  centerPanel.castShadow = true;
  centerPanel.receiveShadow = true;
  group.add(centerPanel);

  // Angled left & right wing ice shields wrapping forward slightly
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(wingW, h * 0.92, thick * 0.92), [
      crystalEdgeMat,
      crystalEdgeMat,
      crystalEdgeMat,
      crystalEdgeMat,
      faceMat,
      faceMat,
    ]);
    wing.position.set(side * (centerW * 0.5 + wingW * 0.42), h * 0.46, -0.2);
    wing.rotation.y = side * -0.42;
    wing.castShadow = true;
    wing.receiveShadow = true;
    group.add(wing);
  }

  // Faceted Ice Shard Crest along the top edge
  for (let i = -2; i <= 2; i++) {
    const shard = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 4), crystalEdgeMat);
    shard.position.set(i * (centerW * 0.22), h + 0.14, 0);
    shard.rotation.y = Math.PI * 0.25;
    group.add(shard);
  }

  // Compact Floating HP Bar
  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 0.12),
    new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide })
  );
  hpBg.position.set(0, h + 0.52, 0);
  const hpBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(1.44, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
  );
  hpBarFill.position.set(0, h + 0.52, 0.01);
  group.add(hpBg, hpBarFill);

  return { group, hpBarFill, skin: b.skin, spawnedAt: performance.now() };
}

export function createPingMarkerModel(callType: CallType): THREE.Group {
  const g = new THREE.Group();
  const colorMap: Record<CallType, number> = {
    enemy: 0xef4444,
    cover: 0x38bdf8,
    vehicle: 0xf59e0b,
    zone: 0x10b981,
    loot: 0xa855f7,
  };
  const col = colorMap[callType] || 0xf59e0b;

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.14, 16, 8),
    new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    })
  );
  beam.position.y = 8;

  const diamond = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.45, 0),
    new THREE.MeshBasicMaterial({ color: col })
  );
  diamond.position.y = 3.2;
  diamond.name = 'pingDiamond';

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.7, 0.95, 24),
    new THREE.MeshBasicMaterial({
      color: col,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.08;

  g.add(beam, diamond, ring);
  return g;
}

export function createHelicopterModel(): HelicopterRig {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x334139,
    roughness: 0.55,
    metalness: 0.42,
    flatShading: true,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.4,
    metalness: 0.72,
    flatShading: true,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.3,
    roughness: 0.14,
    metalness: 0.85,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.4,
    metalness: 0.35,
  });

  // Main fuselage cabin (+Z forward nose)
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.85, 5.4), hullMat);
  cabin.position.set(0, 0, 0);
  cabin.castShadow = true;

  // Sloped armored nose & tinted canopy
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.35, 1.8), hullMat);
  nose.position.set(0, -0.22, 3.2);
  nose.rotation.x = 0.24;

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.95, 1.5), glassMat);
  windshield.position.set(0, 0.42, 2.75);
  windshield.rotation.x = 0.56;

  // High-visibility stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.24, 4.2), accentMat);
  stripe.position.set(0, -0.2, 0.1);

  // Twin side engine turbine nacelles
  for (const side of [-1, 1]) {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 2.3, 8), trimMat);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(side * 1.15, 0.82, -0.1);
    body.add(pod);

    const skidLegF = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.12), trimMat);
    skidLegF.position.set(side * 1.1, -1.15, 1.4);
    skidLegF.rotation.z = side * -0.18;
    const skidLegR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.12), trimMat);
    skidLegR.position.set(side * 1.1, -1.15, -1.4);
    skidLegR.rotation.z = side * -0.18;
    const skidRail = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 4.9, 6), trimMat);
    skidRail.rotation.x = Math.PI / 2;
    skidRail.position.set(side * 1.2, -1.55, 0.15);
    body.add(skidLegF, skidLegR, skidRail);
  }

  // Tail boom & vertical stabilizer fin
  const boom = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 5.2), hullMat);
  boom.position.set(0, 0.28, -4.8);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.55, 1.15), accentMat);
  fin.position.set(0, 0.95, -7.1);
  fin.rotation.x = -0.35;

  // Blinking strobe beacon under belly
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 2.0,
  });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), beaconMat);
  beacon.position.set(0, -1.0, 0);

  // Main overhead 4-blade rotor
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 1.38, 0.15);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.42, 8), trimMat);
  mainRotor.add(hub);
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 5.4), trimMat);
    blade.rotation.y = (i * Math.PI) / 2;
    blade.position.set(Math.sin((i * Math.PI) / 2) * 2.75, 0.12, Math.cos((i * Math.PI) / 2) * 2.75);
    mainRotor.add(blade);
  }

  // Tail rotor
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.28, 1.15, -7.25);
  for (let i = 0; i < 2; i++) {
    const tBlade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.35, 0.18), accentMat);
    tBlade.rotation.x = (i * Math.PI) / 2;
    tailRotor.add(tBlade);
  }

  body.add(cabin, nose, windshield, stripe, boom, fin, beacon, mainRotor, tailRotor);
  return { group, body, mainRotor, tailRotor, beacon };
}

// --- AVIÃO DE VERDADE (2026-12-09) ---------------------------------------
// GLB: avião comercial do arquivo Poly by Google, licença CC BY 3.0,
// espelhado no GitHub em RR0/UfoAtHome (public/models/poly-google/
// airplane.glb). Nariz em +Z no modelo, igual à convenção do jogo.
// Sem o GLB (404 no GitHub), cai no avião procedural abaixo.
let airplaneTemplate: THREE.Group | null = null;
let airplaneLoadPromise: Promise<THREE.Group | null> | null = null;

export function isAirplaneGlbReady(): boolean {
  return airplaneTemplate !== null;
}

// Rifle GLB (Robin Lamb, CC0): usa só a malha "Gun" (as mãos ficam de fora,
// o personagem já tem as dele). Escala e posição alinhadas ao M416 procedural:
// cano em -Z, coronha em +Z, origem no centro da arma.
const RIFLE_GLB_SCALE = 0.078;
let rifleTemplate: THREE.Mesh | null = null;
let rifleLoadPromise: Promise<THREE.Mesh | null> | null = null;

export function isRifleGlbReady(): boolean {
  return rifleTemplate !== null;
}

export function loadRifleGlb(): Promise<THREE.Mesh | null> {
  if (rifleTemplate) return Promise.resolve(rifleTemplate);
  if (!rifleLoadPromise) {
    rifleLoadPromise = new GLTFLoader()
      .loadAsync('/rifle.glb')
      .then((g) => {
        const gun = g.scene.getObjectByName('Gun') as THREE.Mesh | undefined;
        rifleTemplate = gun ?? null;
        return rifleTemplate;
      })
      .catch((err) => {
        console.warn('[Apex] rifle.glb não carregou — arma procedural mantida', err);
        rifleLoadPromise = null;
        return null;
      });
  }
  return rifleLoadPromise;
}

export function loadAirplaneGlb(): Promise<THREE.Group | null> {
  if (airplaneTemplate) return Promise.resolve(airplaneTemplate);
  if (!airplaneLoadPromise) {
    airplaneLoadPromise = new GLTFLoader()
      .loadAsync('/airplane.glb')
      .then((g) => {
        airplaneTemplate = g.scene;
        return airplaneTemplate;
      })
      .catch((err) => {
        console.warn('[Apex] airplane.glb não carregou — avião procedural mantido', err);
        airplaneLoadPromise = null;
        return null;
      });
  }
  return airplaneLoadPromise;
}

/** Avião procedural (fallback): jato comercial com fuselagem, asas, cauda e 2 motores. */
function createProceduralAirplane(): AirplaneRig {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const hullMat = new THREE.MeshStandardMaterial({ color: 0xe8eef4, roughness: 0.45, metalness: 0.25, flatShading: true });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4, metalness: 0.35, flatShading: true });
  const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4, metalness: 0.35, flatShading: true });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x0c4a6e, emissiveIntensity: 0.4, roughness: 0.14, metalness: 0.85 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.6, flatShading: true });

  // Fuselagem (+Z é o nariz): cilindro ao longo de Z + nariz cônico
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 17, 12), hullMat);
  fuselage.rotation.x = Math.PI / 2;
  fuselage.castShadow = true;
  body.add(fuselage);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.4, 12), hullMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0, 10.2);
  nose.castShadow = true;
  body.add(nose);
  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.2, 12), hullMat);
  tailCone.rotation.x = -Math.PI / 2;
  tailCone.position.set(0, 0.3, -10.1);
  body.add(tailCone);
  // Faixa azul gelo + janelas
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.5, 15.5), accentMat);
  stripe.position.set(0, 0.25, -0.4);
  body.add(stripe);
  const windows = new THREE.Mesh(new THREE.BoxGeometry(3.06, 0.28, 14.5), glassMat);
  windows.position.set(0, 0.75, -0.4);
  body.add(windows);
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 1.6), glassMat);
  cockpit.position.set(0, 0.7, 8.6);
  cockpit.rotation.x = 0.3;
  body.add(cockpit);
  // Asas principais (enflechadas) + winglets âmbar
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(11, 0.28, 3.4), hullMat);
    wing.position.set(side * 6.2, -0.35, -0.6);
    wing.rotation.y = side * -0.22;
    wing.castShadow = true;
    body.add(wing);
    const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.6, 1.6), amberMat);
    winglet.position.set(side * 11.4, 0.4, -1.8);
    winglet.rotation.z = side * -0.25;
    body.add(winglet);
    // Motor a jato sob a asa
    const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.6, 10), darkMat);
    engine.rotation.x = Math.PI / 2;
    engine.position.set(side * 3.4, -1.15, 0.6);
    engine.castShadow = true;
    body.add(engine);
    const intake = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 10), glassMat);
    intake.rotation.x = Math.PI / 2;
    intake.position.set(side * 3.4, -1.15, 1.95);
    body.add(intake);
  }
  // Cauda: estabilizador vertical + horizontais
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.4, 3.2), accentMat);
  fin.position.set(0, 2.6, -10.6);
  fin.rotation.x = -0.25;
  fin.castShadow = true;
  body.add(fin);
  for (const side of [-1, 1]) {
    const stab = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.22, 1.8), hullMat);
    stab.position.set(side * 2.4, 0.9, -10.8);
    stab.rotation.y = side * -0.18;
    body.add(stab);
  }
  // Luz de navegação (beacon) no topo da cauda
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2 })
  );
  beacon.position.set(0, 1.9, -9.6);
  body.add(beacon);
  return { group, body, beacon };
}

export function createAirplaneModel(): AirplaneRig {
  if (airplaneTemplate) {
    // Normaliza o GLB: comprimento ~26 m, centrado na origem, nariz em +Z.
    const group = new THREE.Group();
    const body = new THREE.Group();
    group.add(body);
    const clone = airplaneTemplate.clone(true) as THREE.Group;
    clone.userData.glbClone = true;
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);
    const center = new THREE.Vector3();
    box.getCenter(center);
    const scale = size.z > 0 ? 26 / size.z : 0.015;
    clone.scale.setScalar(scale);
    clone.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    clone.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) { m.castShadow = true; }
    });
    body.add(clone);
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2 })
    );
    beacon.position.set(0, 1.9, -9.6);
    body.add(beacon);
    return { group, body, beacon, glb: true };
  }
  return createProceduralAirplane();
}

export function createAirdropModel(): AirdropRig {
  const group = new THREE.Group();
  const crate = new THREE.Group();
  group.add(crate);

  const crateMat = new THREE.MeshStandardMaterial({
    color: 0x2f4836,
    roughness: 0.65,
    metalness: 0.25,
    flatShading: true,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.42,
    metalness: 0.45,
    flatShading: true,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.35,
    metalness: 0.72,
    roughness: 0.28,
  });

  const box = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.28, 1.55), crateMat);
  box.position.y = 0.64;
  box.castShadow = true;
  box.receiveShadow = true;

  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.22, 1.66), trimMat);
  lid.position.y = 1.24;
  lid.castShadow = true;

  const bandA = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.16, 1.62), goldMat);
  bandA.position.y = 0.62;
  const tarpCross = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.34, 1.6), trimMat);
  tarpCross.position.y = 0.66;

  crate.add(box, lid, bandA, tarpCross);

  // Parachute canopy & 4 suspension shroud lines
  const parachute = new THREE.Group();
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.78,
    side: THREE.DoubleSide,
    flatShading: true,
  });
  const canopyTrimMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    roughness: 0.8,
    side: THREE.DoubleSide,
    flatShading: true,
  });
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.48),
    canopyMat
  );
  dome.position.y = 4.6;
  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(2.58, 2.65, 0.45, 12, 1, true),
    canopyTrimMat
  );
  skirt.position.y = 4.42;
  parachute.add(dome, skirt);

  const cordMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
  for (const [cx, cz] of [
    [-0.65, -0.65],
    [0.65, -0.65],
    [-0.65, 0.65],
    [0.65, 0.65],
  ]) {
    const start = new THREE.Vector3(cx, 1.32, cz);
    const end = new THREE.Vector3(cx * 3.1, 4.45, cz * 3.1);
    const len = start.distanceTo(end);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len, 4), cordMat);
    cord.position.copy(start).lerp(end, 0.5);
    cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
    parachute.add(cord);
  }
  group.add(parachute);

  // Supply Drop Smoke/Flare Beacon Column + Ground Ring
  const flareBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.42, 34, 10),
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    })
  );
  flareBeam.position.y = 17;
  flareBeam.visible = false;

  const flareRing = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 1.48, 24),
    new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.82,
    })
  );
  flareRing.rotation.x = -Math.PI / 2;
  flareRing.position.y = 0.08;
  group.add(flareBeam, flareRing);

  return { group, crate, parachute, flareBeam, flareRing };
}

export interface JumpPadRig {
  group: THREE.Group;
  energyRing: THREE.Mesh;
  coreDisk: THREE.Mesh;
}

export function createJumpPadModel(): JumpPadRig {
  const group = new THREE.Group();

  // Primary silhouette: octagonal armored base resting flush at y = 0
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.72,
    roughness: 0.34,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.02, 0.24, 8), baseMat);
  base.position.y = 0.12;
  base.receiveShadow = true;
  base.castShadow = true;
  group.add(base);

  // Secondary: beveled metallic collar ring
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    metalness: 0.82,
    roughness: 0.22,
  });
  const collar = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.14, 8, 16), collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.26;
  group.add(collar);

  // 4 hydraulic diagonal anchor struts
  const strutMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.5,
    roughness: 0.42,
  });
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.65), strutMat);
    strut.position.set(Math.cos(a) * 1.56, 0.18, Math.sin(a) * 1.56);
    strut.rotation.y = -a + Math.PI / 2;
    strut.rotation.x = 0.26;
    group.add(strut);
  }

  // Accent: glowing emerald-cyan propulsion pad core
  const coreDisk = new THREE.Mesh(
    new THREE.CylinderGeometry(1.32, 1.38, 0.08, 16),
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.15,
      roughness: 0.15,
      metalness: 0.15,
    })
  );
  coreDisk.position.y = 0.25;
  group.add(coreDisk);

  // Directional chevrons on top surface
  const chevMat = new THREE.MeshBasicMaterial({ color: 0xecfeff });
  for (let i = -1; i <= 1; i++) {
    const barL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.03, 0.1), chevMat);
    barL.position.set(-0.2, 0.3, i * 0.42 + 0.08);
    barL.rotation.y = 0.55;
    const barR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.03, 0.1), chevMat);
    barR.position.set(0.2, 0.3, i * 0.42 + 0.08);
    barR.rotation.y = -0.55;
    group.add(barL, barR);
  }

  // Floating animated lift halo ring
  const energyRing = new THREE.Mesh(
    new THREE.RingGeometry(1.05, 1.35, 24),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  energyRing.rotation.x = -Math.PI / 2;
  energyRing.position.y = 0.65;
  group.add(energyRing);

  // Soft updraft energy column
  const column = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.35, 2.8, 14, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    })
  );
  column.position.y = 1.65;
  group.add(column);

  return { group, energyRing, coreDisk };
}

export function createGrenadeProjectileModel(kind: 'frag' | 'smoke'): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    kind === 'frag'
      ? new THREE.DodecahedronGeometry(0.14, 0)
      : new THREE.CylinderGeometry(0.09, 0.09, 0.28, 10),
    new THREE.MeshStandardMaterial({
      color: kind === 'frag' ? 0x3f4f32 : 0x64748b,
      metalness: 0.55,
      roughness: 0.35,
    })
  );
  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 8, 8),
    new THREE.MeshBasicMaterial({
      color: kind === 'frag' ? 0xff3b1f : 0x38bdf8,
    })
  );
  led.name = 'grenadeLed';
  led.position.y = 0.14;
  g.add(body, led);
  return g;
}

export function createSmokeCloudModel(radius: number): THREE.Group {
  const g = new THREE.Group();
  const puffGeo = new THREE.IcosahedronGeometry(1, 1);
  const baseColors = [0xdbe3ec, 0xcbd5e1, 0xe2e8f0, 0xbec9d6];
  const offsets: [number, number, number, number][] = [
    [0, 1.9, 0, radius * 0.56],
    [radius * 0.42, 1.4, radius * 0.22, radius * 0.46],
    [-radius * 0.4, 1.5, radius * 0.26, radius * 0.48],
    [radius * 0.26, 1.6, -radius * 0.42, radius * 0.45],
    [-radius * 0.3, 1.35, -radius * 0.36, radius * 0.44],
    [0, 3.1, radius * 0.14, radius * 0.44],
    [radius * 0.56, 1.1, -radius * 0.18, radius * 0.38],
    [-radius * 0.56, 1.15, -radius * 0.08, radius * 0.39],
    [0.12, 1.2, radius * 0.56, radius * 0.4],
    [-0.18, 2.75, -radius * 0.24, radius * 0.39],
  ];
  offsets.forEach(([ox, oy, oz, s], idx) => {
    const mat = new THREE.MeshLambertMaterial({
      color: baseColors[idx % baseColors.length],
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
    });
    const puff = new THREE.Mesh(puffGeo, mat);
    puff.position.set(ox, oy, oz);
    puff.scale.set(s, s * 0.72, s);
    puff.rotation.set(idx * 0.7, idx * 1.1, idx * 0.4);
    g.add(puff);
  });
  return g;
}

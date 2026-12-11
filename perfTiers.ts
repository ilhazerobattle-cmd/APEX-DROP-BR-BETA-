// ============================================================================
// Níveis de Desempenho — Apex Drop BR (2026-12-09)
// ----------------------------------------------------------------------------
// Três níveis claros, numa tabela única. O engine (applyResolutionAndQuality),
// o seletor do lobby e a detecção automática leem daqui — nunca duplique
// estes números em outro arquivo.
//
//   Leve        → celular fraco (caminho barato; sombras OFF, pouco pixel)
//   Equilibrado → Moto G9 (Snapdragon 662, 4 GB RAM, Adreno 610) — TEM que
//                 rodar liso; é o nível detectado para o celular do Gilberto
//   Alto        → celular forte / PC (tudo no máximo, sombras 2K)
//
// A escolha MANUAL do jogador (localStorage) sempre prevalece sobre a
// detecção automática. O auto-degrade em partida só desce, no máximo, UM
// nível abaixo do nível inicial — nunca desce até o Leve sozinho se o
// jogador escolheu Alto, por exemplo.
// ============================================================================

import type { GraphicsQuality } from './protocol';

export type PerfTier = 'leve' | 'medio' | 'alto';

export interface PerfTierSpec {
  tier: PerfTier;
  /** Rótulo mostrado no lobby. */
  label: string;
  /** Descrição curta mostrada no lobby. */
  description: string;
  /** Qualidade do engine correspondente (GraphicsQuality existente). */
  quality: GraphicsQuality;
  /** Pixel ratio máximo (Leve usa valor fixo baixo; Médio idem). */
  maxPixelRatio: number;
  /** Escala de resolução interna (multiplica a resolução de render). */
  resScale: number;
  /** Resolução do mapa de sombra. 0 = sombras DESLIGADAS. */
  shadowMapSize: number;
  /** Multiplicador da quantidade de partículas (0.35 = 35% das partículas). */
  particleScale: number;
  /** Distância máxima de visão da câmera (far plane, em metros). */
  farPlane: number;
  /** Multiplicador da densidade da névoa (Leve usa névoa mais densa para
   *  esconder o far plane mais curto). */
  fogDensityMul: number;
  /** Filtro CSS de saturação (gráfico vívido estilo Free Fire). '' = sem
   *  filtro (Leve não paga o custo do filtro). */
  saturation: '' | 'saturate(1.06)' | 'saturate(1.12)' | 'saturate(1.16)';
  /** Intervalo mínimo entre atualizações do mapa de sombra (ms).
   *  Infinity = sem sombra, não atualiza. */
  shadowUpdateMs: number;
  /** Distância (m) além da qual barris/caixas/cones são escondidos.
   *  Infinity = sem culling (tudo sempre visível). O colisor continua
   *  ativo — só o desenho some; nada é removido do mapa. */
  propCullDistance: number;
  /** Distância (m) além da qual o loot no chão é escondido (só o desenho;
   *  pegar loot, minimapa e o aviso "perto" não dependem da visibilidade).
   *  Loot é pequeno e some na névoa longe mesmo — esconder além de 60 m
   *  no Leve corta ~200 meshes da cena. Infinity = sem culling. */
  lootCullDistance: number;
  /** Piso do dynamicScale (auto FPS) neste nível. */
  dynamicScaleFloor: number;
  /** Distância (m) além da qual personagens (bots) não são desenhados
   *  nem animados. Longe assim o personagem tem poucos pixels e some
   *  na névoa; o servidor continua simulando todos. */
  characterCullDistance: number;
  /** Distância (m) até onde árvores/palmeiras balançam com o vento
   *  (recalcular matrizes + reenviar o buffer instanciado todo frame).
   *  Além disso ficam paradas — o balanço é de ~1,5° e não se vê. */
  treeSwayDistance: number;
}

export const PERF_TIERS: Record<PerfTier, PerfTierSpec> = {
  // LEVE — o celular mais fraco que existe tem que rodar liso. Reforço
  // 2026-12-09 (pedido do Gilberto: "não travar em nenhum celular"):
  // resolução interna 0,50 (o jogo desenha ~1/4 dos pixels da tela;
  // a escala dinâmica pode baixar ainda mais sob carga), sem sombras,
  // sem MSAA, partículas 0,20×, visão 350 m com
  // névoa 2× (a névoa esconde o corte do far plane), props escondidos
  // além de 40 m e loot além de 60 m. Bonito fica para o Médio/Alto —
  // no Leve, rodar liso vem primeiro.
  leve: {
    tier: 'leve',
    label: 'Leve',
    description: 'Celular fraco · sem sombras · sem MSAA · máxima fluidez',
    quality: 'low',
    // DPR inicial 0,50 (1,0 × 0,50) — o mesmo que o piso antigo do
    // engine já impunha na prática. A diferença: agora a escala
    // dinâmica PODE descer abaixo disso (piso 0,68 → DPR 0,34) quando
    // o aparelho está sofrendo. Antes o piso de 0,5 do engine travava
    // o Leve no mesmo DPR do Equilibrado degradado (≈0,504): trocar
    // para Leve não mudava nem a nitidez nem o custo de pixel.
    maxPixelRatio: 1.0,
    resScale: 0.5,
    shadowMapSize: 0,
    particleScale: 0.2,
    farPlane: 350,
    fogDensityMul: 2.0,
    saturation: '',
    shadowUpdateMs: Infinity,
    propCullDistance: 40,
    lootCullDistance: 60,
    dynamicScaleFloor: 0.68,
    characterCullDistance: 120,
    treeSwayDistance: 55,
  },
  medio: {
    tier: 'medio',
    label: 'Equilibrado',
    description: 'Moto G9 e intermediários · sombras 1024 · vívido',
    quality: 'medium',
    maxPixelRatio: 0.95,
    resScale: 0.78,
    shadowMapSize: 1024,
    particleScale: 0.6,
    farPlane: 600,
    fogDensityMul: 1.0,
    saturation: 'saturate(1.06)',
    shadowUpdateMs: 250,
    propCullDistance: 60,
    lootCullDistance: 90,
    dynamicScaleFloor: 0.68,
    characterCullDistance: 170,
    treeSwayDistance: 85,
  },
  alto: {
    tier: 'alto',
    label: 'Alto',
    description: 'Celular forte / PC · sombras 2048 · vívido',
    quality: 'high',
    maxPixelRatio: 1.35,
    resScale: 0.9,
    shadowMapSize: 2048,
    particleScale: 0.9,
    farPlane: 650,
    fogDensityMul: 1.0,
    saturation: 'saturate(1.12)',
    shadowUpdateMs: 130,
    propCullDistance: Infinity,
    lootCullDistance: Infinity,
    dynamicScaleFloor: 0.68,
    characterCullDistance: 240,
    treeSwayDistance: 128,
  },
};

export const PERF_TIER_ORDER: PerfTier[] = ['leve', 'medio', 'alto'];

/**
 * Ultra (2026-12-11, pedido do Gilberto: "deixa o ultra com gráfico
 * bonito"): NÃO é nível de detecção automática — é escolha manual para
 * aparelho forte/PC. Usa a base de degrade do Alto, mas renderiza acima
 * dele em tudo: DPR cheio até 2,0 (Alto ≈1,22), sombra PCFSoft 3072
 * (Alto 2048; antes o Ultra caía para 1024/1536, PIOR que o Alto),
 * câmera de sombra mais apertada (texel mais fino), visão 800 m com
 * névoa mais leve, partículas 1,25×, saturação 1,16 e anisotropia 8.
 * Leve/Equilibrado/Alto não mudam nada.
 */
export const ULTRA_GRAPHICS = {
  maxPixelRatio: 2.0,
  shadowMapSize: 3072,
  shadowExtent: 72,
  shadowUpdateMs: 80,
  particleScale: 1.25,
  farPlane: 800,
  fogDensityMul: 0.82,
  saturation: 'saturate(1.16)' as const,
  anisotropy: 8,
  toneMappingExposure: 1.1,
  environmentIntensity: 1.18,
};

/**
 * SISTEMA ÚNICO de qualidade (2026-12-11, bug do vídeo do Gilberto):
 * lobby e painel da partida mostravam nomes diferentes para a mesma
 * coisa (lobby: Leve/Equilibrado/Alto/Ultra/Auto; partida:
 * Real/Ultra/Alto/Médio/Leve) e o Realista nem existia no lobby.
 * Agora os dois seletores leem DESTA lista — mesmos nomes, mesma
 * ordem, mesmos valores. 'Realista' é o antigo 'Real': reflexos PBR
 * e oceano mais espelhado, sombra 2048 (o Ultra ganha em resolução e
 * sombra 3072; são dois topos diferentes, os dois manuais).
 */
export const GRAPHICS_QUALITY_OPTIONS: {
  value: GraphicsQuality;
  label: string;
  description: string;
}[] = [
  { value: 'low', label: 'Leve', description: PERF_TIERS.leve.description },
  { value: 'medium', label: 'Equilibrado', description: PERF_TIERS.medio.description },
  { value: 'high', label: 'Alto', description: PERF_TIERS.alto.description },
  {
    value: 'ultra',
    label: 'Ultra',
    description:
      'Gráfico máximo: resolução cheia, sombras 3072, visão longa e cores vivas (aparelho forte / PC)',
  },
  {
    value: 'realistic',
    label: 'Realista',
    description:
      'Reflexos PBR e oceano espelhado, sombras soft 2048 (aparelho forte / PC)',
  },
];

/** Nome único da qualidade (lobby, partida e HUD leem daqui). */
export function graphicsQualityLabel(quality: GraphicsQuality): string {
  return GRAPHICS_QUALITY_OPTIONS.find((o) => o.value === quality)?.label ?? quality;
}

/** Nível abaixo do atual (para o auto-degrade). Leve não desce mais. */
export function lowerPerfTier(tier: PerfTier): PerfTier {
  const i = PERF_TIER_ORDER.indexOf(tier);
  return PERF_TIER_ORDER[Math.max(0, i - 1)];
}

/** Nível acima do atual. */
export function higherPerfTier(tier: PerfTier): PerfTier {
  const i = PERF_TIER_ORDER.indexOf(tier);
  return PERF_TIER_ORDER[Math.min(PERF_TIER_ORDER.length - 1, i + 1)];
}

/** Mapeia a qualidade antiga do engine para o nível correspondente.
 *  'ultra'/'realistic' continuam existindo, mas contam como Alto (o engine
 *  aplica os extras deles por cima da tabela). */
export function perfTierForQuality(quality: GraphicsQuality): PerfTier {
  if (quality === 'low') return 'leve';
  if (quality === 'medium') return 'medio';
  return 'alto';
}

// ---------------------------------------------------------------------------
// Detecção automática
// ---------------------------------------------------------------------------

export type GpuClass = 'software' | 'weak' | 'mid' | 'strong' | 'unknown';

/** Classifica a GPU pelo nome do renderer WebGL (não é perfeito, mas é o
 *  melhor sinal disponível sem benchmark). Adreno 610 → 'mid'. */
export function classifyGpu(renderer: string): GpuClass {
  const gpu = (renderer || '').toLowerCase();
  if (!gpu) return 'unknown';
  if (/swiftshader|llvmpipe|softpipe|software|basic render|angle \(google/i.test(gpu)) {
    return 'software';
  }
  // O nome real do WebGL vem como "Adreno (TM) 610" — o [^0-9]* pula o
  // "(tm)" e qualquer outro texto entre o nome e o número do modelo.
  // GPUs fracas: Adreno 3xx/4xx/5xx, Mali-T, Mali-G31/G51, PowerVR antigo.
  if (/adreno[^0-9]*[345]\d{2}|mali-t|mali-g3[01]|mali-g5[01]|powervr sgx|videocore/i.test(gpu)) {
    return 'weak';
  }
  // GPUs fortes: Adreno 7xx/8xx, Apple, Mali-G78+, desktop.
  if (
    /adreno[^0-9]*[78]\d{2}|apple|mali-g7[89]|mali-g8|mali-g9|nvidia|geforce|radeon|rtx|gtx|iris|arc\(tm\)/i.test(
      gpu
    )
  ) {
    return 'strong';
  }
  // Intermediárias: Adreno 6xx (610/612/618/619/620/640/650/660...), Mali-G52/G57/G72/G76.
  if (/adreno[^0-9]*6\d{2}|mali-g5[2-9]|mali-g7[0-6]|powervr rogue/i.test(gpu)) {
    return 'mid';
  }
  return 'unknown';
}

export interface PerfTierEnv {
  /** navigator.hardwareConcurrency (núcleos de CPU). */
  cores: number;
  /** navigator.deviceMemory (GB de RAM, quando o navegador informa). */
  memoryGB: number;
  /** Menor lado da tela em CSS px. */
  screenMinPx: number;
  /** Nome do renderer WebGL (WEBGL_debug_renderer_info) ou ''. */
  gpu: string;
  /** Aparelho de toque (celular/tablet). */
  touch: boolean;
}

export interface PerfTierDetection {
  tier: PerfTier;
  gpuClass: GpuClass;
  /** Motivos legíveis (mostrados no lobby e no teste). */
  reasons: string[];
}

/**
 * Regras de detecção (nesta ordem, a primeira que casa decide):
 *  1. GPU por software (SwiftShader/llvmpipe) → Leve.
 *  2. ≤ 4 núcleos OU ≤ 2 GB RAM → Leve.
 *  3. GPU fraca (Adreno 3xx/4xx/5xx, Mali-T...) → Leve.
 *  4. GPU intermediária (Adreno 6xx — inclui o Adreno 610 do Moto G9) → Equilibrado.
 *  5. GPU forte + ≥ 8 núcleos + ≥ 6 GB RAM → Alto.
 *  6. ≥ 8 núcleos + ≥ 6 GB RAM sem GPU conhecida → Alto (PC/emulador).
 *  7. Padrão → Equilibrado (meio-termo seguro).
 *  Moto G9 = 8 núcleos / 4 GB / Adreno 610 / 720×1600 → regra 4: Equilibrado.
 */
export function detectPerfTier(env: PerfTierEnv): PerfTierDetection {
  const gpuClass = classifyGpu(env.gpu);
  const reasons: string[] = [];
  if (env.gpu) reasons.push(`GPU: ${env.gpu} (${gpuClass})`);
  reasons.push(`${env.cores} núcleos · ${env.memoryGB} GB RAM · tela ${env.screenMinPx}px`);

  if (gpuClass === 'software') {
    reasons.push('Render por software → Leve');
    return { tier: 'leve', gpuClass, reasons };
  }
  if (env.cores <= 4 || env.memoryGB <= 2) {
    reasons.push('Poucos núcleos ou pouca RAM → Leve');
    return { tier: 'leve', gpuClass, reasons };
  }
  if (gpuClass === 'weak') {
    reasons.push('GPU fraca → Leve');
    return { tier: 'leve', gpuClass, reasons };
  }
  if (gpuClass === 'mid') {
    reasons.push('GPU intermediária (ex.: Adreno 610) → Equilibrado');
    return { tier: 'medio', gpuClass, reasons };
  }
  if (gpuClass === 'strong' && env.cores >= 8 && env.memoryGB >= 6) {
    reasons.push('GPU forte + 8 núcleos + 6 GB → Alto');
    return { tier: 'alto', gpuClass, reasons };
  }
  if (gpuClass === 'unknown' && env.cores >= 8 && env.memoryGB >= 6 && !env.touch) {
    reasons.push('PC/emulador forte sem GPU identificada → Alto');
    return { tier: 'alto', gpuClass, reasons };
  }
  reasons.push('Padrão seguro → Equilibrado');
  return { tier: 'medio', gpuClass, reasons };
}

/** Lê o ambiente real do navegador (hardwareConcurrency, deviceMemory,
 *  tela e renderer WebGL) e detecta o nível. Sem acesso ao WebGL, a GPU
 *  fica '' (unknown) e as outras regras decidem. */
export function detectPerfTierFromBrowser(): PerfTierDetection {
  let gpu = '';
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext
        ? ext.UNMASKED_RENDERER_WEBGL
        : (gl as WebGLRenderingContext).RENDERER;
      gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    gpu = '';
  }
  const cores =
    typeof navigator !== 'undefined' && navigator.hardwareConcurrency
      ? navigator.hardwareConcurrency
      : 8;
  const memoryGB =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8
      : 8;
  const screenMinPx =
    typeof window !== 'undefined'
      ? Math.min(window.innerWidth, window.innerHeight)
      : 800;
  const touch =
    typeof window !== 'undefined' &&
    ('ontouchstart' in window || navigator.maxTouchPoints > 0);
  return detectPerfTier({ cores, memoryGB, screenMinPx, gpu, touch });
}

// ---------------------------------------------------------------------------
// Escolha manual (localStorage) — prevalece sobre a detecção.
// ---------------------------------------------------------------------------

export const PERF_TIER_STORAGE_KEY = 'apex-perf-tier-v1';

export function loadManualPerfTier(): PerfTier | null {
  try {
    const saved = window.localStorage.getItem(PERF_TIER_STORAGE_KEY);
    if (saved === 'leve' || saved === 'medio' || saved === 'alto') return saved;
  } catch {
    // localStorage indisponível (navegação privada etc.) — segue detecção.
  }
  return null;
}

export function saveManualPerfTier(tier: PerfTier): void {
  try {
    window.localStorage.setItem(PERF_TIER_STORAGE_KEY, tier);
  } catch {
    // Sem persistência — a escolha vale só nesta sessão.
  }
}

export function clearManualPerfTier(): void {
  try {
    window.localStorage.removeItem(PERF_TIER_STORAGE_KEY);
  } catch {
    // Nada a fazer.
  }
}

/** Nível inicial do jogo: manual salvo > detecção automática. */
export function resolveInitialPerfTier(): {
  tier: PerfTier;
  source: 'manual' | 'auto';
  detected: PerfTierDetection;
} {
  const detected = detectPerfTierFromBrowser();
  const manual = loadManualPerfTier();
  if (manual) return { tier: manual, source: 'manual', detected };
  return { tier: detected.tier, source: 'auto', detected };
}

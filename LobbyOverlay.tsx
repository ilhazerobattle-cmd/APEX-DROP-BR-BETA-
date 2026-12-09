import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ChevronDown,
  ChevronUp,
  Coins,
  Crown,
  Download,
  Gamepad2,
  Gauge,
  Gem,
  Gift,
  Keyboard,
  Monitor,
  Move,
  Music,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Settings,
  ShoppingBag,
  Shuffle,
  SlidersHorizontal,
  Smartphone,
  Snowflake,
  Sparkles,
  Target,
  Ticket,
  Trophy,
  Users,
  Vibrate,
  Volume2,
  VolumeX,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import {
  LOBBY_MUSIC_VIBES,
  type AiLobbyTrack,
  type LobbyMusicVibe,
} from './lobbyMusicTypes.ts';
import {
  DEFAULT_APPEARANCE,
  FPS_PRESETS,
  MSI5_RESOLUTIONS,
  SCOPES,
  SCOPE_ORDER,
  type BackpackStyle,
  type BarricadeSkinId,
  type CharacterAppearance,
  type ControlScheme,
  type GraphicsQuality,
  type HelmetStyle,
  type MaskStyle,
  type MsiResolutionId,
  type OnlinePlayerInfo,
  type ScopeId,
  type SquadInvite,
  type SquadState,
  type TargetFps,
  type TeamMode,
  type WeaponFinish,
  type WeaponId,
} from './protocol.ts';
import { TEAM_MODES } from './protocol.ts';
import {
  MISSION_DEFINITIONS,
  PASSE_RUPTURA_TIERS,
  PASS_PRICE_DIAMONDS,
  getPassLevelInfo,
} from './battlePass.ts';
import {
  SHOP_ITEMS,
  todayDayKey,
  type PlayerStoreProfile,
  type ShopCategory,
  type ShopItem,
} from './shopCatalog.ts';
import type { FriendEntry } from './socialStorage.ts';
import { LobbyFriendsTab } from './LobbyFriendsTab.tsx';
import type { LobbyJumpTarget } from './PasseRupturaOverlay.tsx';
import { ScopeGraphic } from './ScopeOverlay.tsx';
import type { PcControlsConfig } from './controlsConfig.ts';

interface LobbyOverlayProps {
  playerName: string;
  setPlayerName: (v: string) => void;
  roomId: string;
  setRoomId: (v: string) => void;
  resolutionId: MsiResolutionId;
  setResolutionId: (v: MsiResolutionId) => void;
  quality: GraphicsQuality;
  setQuality: (v: GraphicsQuality) => void;
  targetFps: TargetFps;
  setTargetFps: (v: TargetFps) => void;
  autoOptimize: boolean;
  setAutoOptimize: (v: boolean) => void;
  controlScheme: ControlScheme;
  setControlScheme: (v: ControlScheme) => void;
  appearance: CharacterAppearance;
  setAppearance: (v: CharacterAppearance) => void;
  storeProfile: PlayerStoreProfile;
  onBuyShopItem: (item: ShopItem) => void;
  onEquipShopItem: (item: ShopItem) => void;
  onClaimDailyCrystals: () => void;
  onConvertCoinsToCrystals: () => void;
  onRotateCharacter: (dx: number) => void;
  onOpenPcControls: () => void;
  onOpenMobileHudEditor: () => void;
  pcControls: PcControlsConfig;
  onPcControlsChange: (c: PcControlsConfig) => void;
  onOpenGamepadControls: () => void;
  muted: boolean;
  onToggleMute: () => void;
  vibrationEnabled: boolean;
  onToggleVibration: () => void;
  onStartMatch: () => void;
  teamMode: TeamMode;
  onTeamModeChange: (mode: TeamMode) => void;
  selfUid: string;
  friends: FriendEntry[];
  onlinePlayers: OnlinePlayerInfo[];
  squad: SquadState | null;
  incomingInvites: SquadInvite[];
  socialConnected: boolean;
  socialFeedback: { kind: 'info' | 'error'; text: string } | null;
  onAddFriend: (uid: string, name?: string) => void;
  onRemoveFriend: (uid: string) => void;
  onInvitePlayer: (targetUid: string) => void;
  onRespondInvite: (inviteId: string, accept: boolean) => void;
  onLeaveSquad: () => void;
  onKickMember: (targetUid: string) => void;
  onToggleReady: (ready: boolean) => void;
  onSquadRoomChange: (roomId: string) => void;
  isOwnerSignedIn: boolean;
  ownerZipBusy: boolean;
  onOpenOwnerPanel: () => void;
  onSignInAsOwner: () => void;
  onQuickOwnerZip: () => void;
  onOpenPass: (section: 'passe' | 'missoes') => void;
  jumpTarget?: (LobbyJumpTarget & { seq: number }) | null;
  lobbyTrack: AiLobbyTrack;
  lobbyMusicEnabled: boolean;
  lobbyMusicVolume: number;
  lobbyMusicGenerating: boolean;
  lobbyMusicError: string | null;
  onToggleLobbyMusic: () => void;
  onChangeLobbyMusicVolume: (vol: number) => void;
  onGenerateAiLobbyMusic: (vibe: LobbyMusicVibe, customPrompt: string) => void;
  characterGlbFailed: boolean;
}

const COLOR_SWATCHES = {
  helmet: [
    { label: 'Areia', hex: '#d6c4a0' },
    { label: 'Obsidiana', hex: '#1e242b' },
    { label: 'Oliva', hex: '#4a5d46' },
    { label: 'Ártico', hex: '#e2e8f0' },
    { label: 'Carmesim', hex: '#991b1b' },
    { label: 'Aço', hex: '#475569' },
  ],
  visor: [
    { label: 'Azul Tático', hex: '#1a3b5c' },
    { label: 'Ouro', hex: '#d97706' },
    { label: 'Laser', hex: '#b91c1c' },
    { label: 'Preto', hex: '#0f172a' },
    { label: 'Esmeralda', hex: '#059669' },
  ],
  scarf: [
    { label: 'Laranja', hex: '#d94e28' },
    { label: 'Vermelho', hex: '#dc2626' },
    { label: 'Azul', hex: '#0284c7' },
    { label: 'Oliva', hex: '#4d7c0f' },
    { label: 'Preto', hex: '#171717' },
    { label: 'Areia', hex: '#d6c4a0' },
  ],
  suit: [
    { label: 'Deserto', hex: '#baa382' },
    { label: 'Urbano', hex: '#28303b' },
    { label: 'Selva', hex: '#3f523a' },
    { label: 'Neve', hex: '#cbd5e1' },
    { label: 'Marinho', hex: '#1e3a5f' },
    { label: 'Grafite', hex: '#474c54' },
  ],
  vest: [
    { label: 'Tan Ouro', hex: '#c4832b' },
    { label: 'Preto', hex: '#1a1e24' },
    { label: 'Oliva', hex: '#3b4a36' },
    { label: 'Chumbo', hex: '#475569' },
    { label: 'Carmesim', hex: '#881337' },
  ],
  glove: [
    { label: 'Âmbar', hex: '#c87d2e' },
    { label: 'Preto', hex: '#171717' },
    { label: 'Areia', hex: '#cbb692' },
    { label: 'Vermelho', hex: '#991b1b' },
  ],
};

function SwatchRow({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { label: string; hex: string }[];
  onChange: (hex: string) => void;
}) {
  return (
    <div>
      <span className="block text-[11px] font-medium text-slate-300 mb-1">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => (
          <button
            key={opt.hex}
            type="button"
            title={opt.label}
            onClick={() => onChange(opt.hex)}
            className={`h-6 w-6 rounded-md border transition-transform cursor-pointer ${
              value.toLowerCase() === opt.hex.toLowerCase()
                ? 'border-white scale-110 ring-2 ring-amber-400'
                : 'border-white/20 hover:scale-105'
            }`}
            style={{ backgroundColor: opt.hex }}
          />
        ))}
      </div>
    </div>
  );
}

function isItemEquipped(item: ShopItem, appearance: CharacterAppearance): boolean {
  const entries = Object.entries(item.patch) as [keyof CharacterAppearance, unknown][];
  return entries.every(([k, v]) => appearance[k] === v);
}

export function LobbyOverlay({
  playerName,
  setPlayerName,
  roomId,
  setRoomId,
  resolutionId,
  setResolutionId,
  quality,
  setQuality,
  targetFps,
  setTargetFps,
  autoOptimize,
  setAutoOptimize,
  controlScheme,
  setControlScheme,
  appearance,
  setAppearance,
  storeProfile,
  onBuyShopItem,
  onEquipShopItem,
  onClaimDailyCrystals,
  onConvertCoinsToCrystals,
  onRotateCharacter,
  onOpenPcControls,
  onOpenMobileHudEditor,
  pcControls,
  onPcControlsChange,
  onOpenGamepadControls,
  muted,
  onToggleMute,
  vibrationEnabled,
  onToggleVibration,
  onStartMatch,
  teamMode,
  onTeamModeChange,
  selfUid,
  friends,
  onlinePlayers,
  squad,
  incomingInvites,
  socialConnected,
  socialFeedback,
  onAddFriend,
  onRemoveFriend,
  onInvitePlayer,
  onRespondInvite,
  onLeaveSquad,
  onKickMember,
  onToggleReady,
  onSquadRoomChange,
  isOwnerSignedIn,
  ownerZipBusy,
  onOpenOwnerPanel,
  onSignInAsOwner,
  onQuickOwnerZip,
  onOpenPass,
  jumpTarget,
  lobbyTrack,
  lobbyMusicEnabled,
  lobbyMusicVolume,
  lobbyMusicGenerating,
  lobbyMusicError,
  onToggleLobbyMusic,
  onChangeLobbyMusicVolume,
  onGenerateAiLobbyMusic,
  characterGlbFailed,
}: LobbyOverlayProps) {
  const [tab, setTab] = useState<'match' | 'friends' | 'customize' | 'shop' | 'skins'>('match');
  const [configOpen, setConfigOpen] = useState(false);
  // Aviso do Rogue pode ser fechado na sessão (2026-12-09: no celular ele
  // cobria o meio do lobby e empurrava tudo para baixo).
  const [rogueBannerDismissed, setRogueBannerDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('apex-rogue-warning-dismissed') === '1';
    } catch {
      return false;
    }
  });
  const isSkinsTab = tab === 'skins';
  const [shopCat, setShopCat] = useState<ShopCategory>('roupas');
  const [panelCollapsedMobile, setPanelCollapsedMobile] = useState(false);
  // Sistema de lobby (2026-12-09, GitHub: UNOWebGame lista de jogadores por
  // sala + solid-journey ready/check-in + Brunnenkraut times): check-in
  // "Estou Pronto" local (os bots companheiros já entram prontos) e cópia
  // do código da sala. Não muda o servidor: a partida continua bots-only.
  const [lobbyReady, setLobbyReady] = useState<boolean>(() => {
    try {
      return localStorage.getItem('apex-lobby-ready') === '1';
    } catch {
      return false;
    }
  });
  const [roomCopied, setRoomCopied] = useState(false);
  // Relógio das Recompensas Diárias: conta até a meia-noite (reseta o bônus).
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const dailyCountdown = (() => {
    const now = new Date(nowMs);
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const ms = Math.max(0, midnight.getTime() - now.getTime());
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const sec = Math.floor((ms % 60000) / 1000);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(h)}:${pad(m)}:${pad(sec)}`;
  })();
  const [musicVibe, setMusicVibe] = useState<LobbyMusicVibe>(lobbyTrack.vibe);
  const [musicPrompt, setMusicPrompt] = useState('');
  const dragging = useRef(false);
  const lastX = useRef(0);

  useEffect(() => {
    if (!jumpTarget) return;
    setTab(jumpTarget.tab);
    if (jumpTarget.tab === 'shop' && jumpTarget.shopCat) {
      setShopCat(jumpTarget.shopCat);
    }
  }, [jumpTarget]);

  const passLevel = useMemo(() => getPassLevelInfo(storeProfile.passXp), [storeProfile.passXp]);
  const passAndMissionBadge = useMemo(() => {
    let count = 0;
    for (const tier of PASSE_RUPTURA_TIERS) {
      if (tier.level <= passLevel.level) {
        if (!storeProfile.claimedFreeLevels.includes(tier.level)) count++;
        if (storeProfile.passPremium && !storeProfile.claimedPremiumLevels.includes(tier.level)) count++;
      }
    }
    for (const m of MISSION_DEFINITIONS) {
      if (storeProfile.claimedMissionIds.includes(m.id)) continue;
      const map = m.scope === 'diaria' ? storeProfile.dailyMissionProgress : storeProfile.seasonMissionProgress;
      if ((map[m.metric] ?? 0) >= m.target) count++;
    }
    return count;
  }, [passLevel.level, storeProfile]);

  const isSquadMember = Boolean(squad && squad.leaderUid !== selfUid);
  const squadLeaderName = squad?.members.find((m) => m.isLeader)?.name || 'Líder';

  const activeRes = MSI5_RESOLUTIONS.find((r) => r.id === resolutionId) || MSI5_RESOLUTIONS[0];

  const updateApp = <K extends keyof CharacterAppearance>(key: K, val: CharacterAppearance[K]) => {
    setAppearance({ ...appearance, [key]: val });
  };

  const randomizeAppearance = () => {
    const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
    setAppearance({
      helmetStyle: pick(['tactical_nvg', 'dual_nvg', 'comms_cap', 'heavy_visor'] as const),
      helmetColor: pick(COLOR_SWATCHES.helmet).hex,
      visorColor: pick(COLOR_SWATCHES.visor).hex,
      maskStyle: pick(['v_respirator', 'full_balaclava', 'open_jaw'] as const),
      scarfColor: pick(COLOR_SWATCHES.scarf).hex,
      suitColor: pick(COLOR_SWATCHES.suit).hex,
      vestColor: pick(COLOR_SWATCHES.vest).hex,
      gloveColor: pick(COLOR_SWATCHES.glove).hex,
      backpackStyle: pick(['assault', 'radio', 'compact', 'none'] as const),
      holsters: Math.random() > 0.25,
      weaponFinish: pick(['classic', 'gold', 'cobalt', 'crimson', 'arctic'] as const),
      previewWeapon: pick(['m416', 'akm', 'vector', 'spas12', 'awm'] as const),
      barricadeSkin: appearance.barricadeSkin || 'apex_ice',
    });
  };

  const qualityLabel =
    quality === 'realistic'
      ? 'Realista 3D'
      : quality === 'ultra'
      ? 'Ultra 3D'
      : quality === 'high'
      ? 'Alto 3D'
      : quality === 'medium'
      ? 'Médio 3D'
      : 'Leve 3D';

  const filteredShop = SHOP_ITEMS.filter((it) => it.category === shopCat);

  // Menu da esquerda (2026-12-09, referência do Gilberto): LOJA, SKINS,
  // AMIGOS, PASSE — nessa ordem, como na imagem; Sala continua logo abaixo
  // (não some), com Operador e Missões como entradas menores.
  const leftNavMain = [
    { id: 'shop', label: 'Loja', icon: ShoppingBag },
    { id: 'skins', label: 'Skins', icon: Sparkles },
    { id: 'friends', label: 'Amigos', icon: Users },
    { id: 'passe', label: 'Passe', icon: Ticket },
  ] as const;
  const leftNavSecondary = [
    { id: 'match', label: 'Sala', icon: SlidersHorizontal },
    { id: 'customize', label: 'Operador', icon: Palette },
    { id: 'missoes', label: 'Missões', icon: Target },
  ] as const;
  const handleLeftNav = (id: string) => {
    if (id === 'passe') {
      onOpenPass('passe');
      return;
    }
    if (id === 'missoes') {
      onOpenPass('missoes');
      return;
    }
    if (id === 'skins') {
      setShopCat('skins');
      setTab('skins');
      return;
    }
    setTab(id as 'match' | 'friends' | 'customize' | 'shop');
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col gap-2 sm:gap-3 overflow-y-auto overscroll-contain p-3 sm:p-5 lg:p-8 bg-gradient-to-t lg:bg-gradient-to-r from-[#05090f]/95 via-[#05090f]/45 to-transparent">
      {/* Aviso se o personagem novo não carregou (ex.: o arquivo
          public/rogue-hooded.glb não foi subido no GitHub). Compacto e com
          X para fechar na sessão — antes ele cobria o meio do lobby. */}
      {characterGlbFailed && !rogueBannerDismissed && (
        <div className="pointer-events-auto z-40 flex shrink-0 items-center gap-2 rounded-lg border border-rose-400/60 bg-rose-950/90 px-2.5 py-1.5 text-[11px] sm:text-xs font-bold text-rose-100 shadow-xl">
          <span
            className="min-w-0 flex-1 truncate"
            title="Personagem novo (Rogue) não carregou — suba o arquivo public/rogue-hooded.glb no GitHub e faça Manual Deploy. Sem ele, o personagem antigo aparece."
          >
            ⚠ Personagem novo (Rogue) não carregou — suba public/rogue-hooded.glb no GitHub e faça Manual Deploy.
          </span>
          <button
            type="button"
            aria-label="Fechar aviso"
            onClick={() => {
              setRogueBannerDismissed(true);
              try {
                sessionStorage.setItem('apex-rogue-warning-dismissed', '1');
              } catch {
                // ignore
              }
            }}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-rose-400/40 bg-rose-950 text-rose-100 hover:bg-rose-800 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Top Bar */}
      <header className="pointer-events-auto flex shrink-0 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {/* Logo de gelo do Gilberto (2026-12-08): imagem apex-drop-ice.jpg */}
          <img
            src="/apex-drop-ice.jpg"
            alt="APEX DROP BR"
            className="h-9 w-auto shrink-0 sm:h-11 lg:h-14 rounded-xl border border-cyan-300/50 shadow-lg shadow-cyan-500/20 object-cover"
          />
          <div className="hidden lg:block min-w-0">
            <p className="mt-0.5 truncate text-xs font-medium text-slate-300">
              3D Online · Call, Barricadas de Gelo &amp; Loja
            </p>
          </div>
        </div>

        <div className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Career Coins & Diamantes (Dimas) */}
          <div className="flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-[#0b1018]/90 px-2.5 py-1.5 text-xs text-amber-300 shadow">
            <Coins className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span className="font-mono-hud font-bold">{storeProfile.coins}</span>
            <span className="hidden sm:inline text-[11px] text-amber-200/80">Ouro BR</span>
          </div>

          <button
            type="button"
            onClick={() => onOpenPass('missoes')}
            className="flex items-center gap-1.5 rounded-lg border border-sky-400/50 bg-[#0b1018]/90 px-2.5 py-1.5 text-xs text-sky-300 shadow hover:border-sky-300 cursor-pointer"
            title="Diamantes (Dimas) — clique para abrir Missões"
          >
            <Gem className="h-3.5 w-3.5 text-sky-400 shrink-0" />
            <span className="font-mono-hud font-bold">{storeProfile.crystals}</span>
            <span className="hidden sm:inline text-[11px] text-sky-200/85">Dimas</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenPass('passe')}
            className="relative hidden lg:flex items-center gap-1.5 rounded-lg border border-purple-400/65 bg-gradient-to-r from-purple-700/40 to-amber-500/25 px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-extrabold text-purple-100 hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-lg"
            title="Abrir Passe Ruptura — Temporada 01 (900 Dimas)"
          >
            <Ticket className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-300" />
            <span>Passe Ruptura</span>
            {passAndMissionBadge > 0 && (
              <span className="rounded bg-amber-400 px-1 font-mono-hud text-[9px] font-black text-slate-950">
                {passAndMissionBadge}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenPass('missoes')}
            className="hidden lg:flex items-center gap-1.5 rounded-lg border border-sky-400/50 bg-sky-500/15 px-2.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold text-sky-200 hover:bg-sky-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Missões para conseguir Diamantes"
          >
            <Target className="h-3.5 w-3.5 text-sky-300" />
            <span>Missões</span>
          </button>

          <div className="hidden xl:flex items-center gap-2 rounded-lg border border-white/12 bg-[#0b1018]/90 px-3 py-1.5 text-xs text-slate-200">
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
            <span className="font-mono-hud">{storeProfile.totalKills}</span>
            <span className="text-slate-400">Abates ·</span>
            <span className="font-mono-hud text-emerald-300">{storeProfile.totalWins}</span>
            <span className="text-slate-400">Vitórias</span>
          </div>

          <div className="hidden lg:flex items-center gap-2 rounded-lg border border-white/12 bg-[#0b1018]/90 px-3 py-1.5 text-xs text-slate-200">
            <Gauge className="h-3.5 w-3.5 text-emerald-400" />
            <span className="font-mono-hud font-bold text-emerald-300">{targetFps}+ FPS</span>
            <span className="text-slate-500">·</span>
            <span className="text-amber-300 font-medium">{qualityLabel}</span>
          </div>

          <button
            type="button"
            onClick={isOwnerSignedIn ? onOpenOwnerPanel : onSignInAsOwner}
            className={`hidden lg:flex items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isOwnerSignedIn
                ? 'border-amber-400/70 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                : 'border-white/15 bg-[#0b1018]/90 text-slate-200 hover:border-amber-400/50 hover:text-amber-200'
            }`}
            title="Entrar como Dono / Painel de Banimento"
          >
            <Crown className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${isOwnerSignedIn ? 'text-amber-300' : 'text-amber-400/80'}`} />
            <span>{isOwnerSignedIn ? 'Painel Dono' : 'Entrar como Dono'}</span>
          </button>

          <button
            type="button"
            disabled={ownerZipBusy}
            onClick={onQuickOwnerZip}
            className="hidden lg:flex items-center gap-1.5 rounded-lg border border-sky-400/55 bg-sky-500/18 px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold text-sky-100 hover:bg-sky-500/28 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            title="Baixar ZIP completo direto na raiz (código + deploy Node/Docker/VPS · Só Dono)"
          >
            <Download className={`h-3.5 w-3.5 sm:h-4 sm:w-4 text-sky-300 ${ownerZipBusy ? 'animate-bounce' : ''}`} />
            <span>{ownerZipBusy ? 'Gerando ZIP...' : 'Baixar ZIP'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLobbyMusic}
            className={`hidden lg:flex items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              lobbyMusicEnabled && !muted
                ? 'border-purple-400/55 bg-purple-500/20 text-purple-200 hover:bg-purple-500/30'
                : 'border-white/15 bg-[#0b1018]/90 text-slate-300 hover:border-purple-400/45'
            }`}
            title={`Música do Lobby: ${lobbyTrack.title}`}
          >
            <Music className={`h-4 w-4 ${lobbyMusicEnabled && !muted ? 'text-purple-300' : 'text-slate-400'}`} />
            <span className="hidden xl:inline max-w-[110px] truncate">{lobbyTrack.title}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0b1018]/90 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-medium text-slate-200 hover:border-amber-400/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-amber-400" />}
            <span className="hidden sm:inline">{muted ? 'Som Off' : 'Áudio'}</span>
          </button>

          {/* Configuração — canto superior direito (Sensibilidade, Gráfico,
              HUD Mobile, Teclado e Controle Bluetooth) */}
          <button
            type="button"
            onClick={() => setConfigOpen((v) => !v)}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              configOpen
                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                : 'border-white/15 bg-[#0b1018]/90 text-slate-200 hover:border-amber-400/50'
            }`}
            title="Configuração: sensibilidade, gráfico, HUD mobile, teclado e controle Bluetooth"
          >
            <Settings className="h-4 w-4 text-amber-400" />
            <span className="hidden sm:inline">Configuração</span>
          </button>
        </div>
      </header>

      {/* Painel Configuração (topo direito) */}
      {configOpen && (
        <>
          <div
            className="pointer-events-auto fixed inset-0 z-40 bg-black/50"
            onClick={() => setConfigOpen(false)}
          />
          <div className="pointer-events-auto fixed top-16 right-3 sm:right-6 z-50 w-[min(92vw,380px)] max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain rounded-2xl border border-amber-400/35 bg-[#0b1017]/98 p-4 shadow-2xl backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-bold text-white">
                <Settings className="h-4 w-4 text-amber-400" />
                Configuração
              </span>
              <button
                type="button"
                onClick={() => setConfigOpen(false)}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-[#161f2c] text-slate-300 hover:text-white cursor-pointer"
                title="Fechar"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Sensibilidade do mouse */}
            <div className="rounded-xl border border-white/10 bg-[#121822] p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white">Sensibilidade</span>
                <span className="font-mono-hud text-xs font-bold text-amber-300">
                  {pcControls.mouseSensitivity.toFixed(2)}x
                </span>
              </div>
              <input
                type="range"
                min={0.3}
                max={2.5}
                step={0.05}
                value={pcControls.mouseSensitivity}
                onChange={(e) =>
                  onPcControlsChange({
                    ...pcControls,
                    mouseSensitivity: parseFloat(e.target.value),
                  })
                }
                className="w-full accent-amber-400 cursor-pointer"
              />
              <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                <span>Lenta (0.30x)</span>
                <span>Padrão (1.00x)</span>
                <span>Rápida (2.50x)</span>
              </div>
            </div>

            {/* Gráfico */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-white">Gráfico</span>
                <span className="text-[11px] font-mono-hud text-amber-300">{qualityLabel}</span>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {(
                  [
                    { id: 'realistic', label: 'Realista' },
                    { id: 'ultra', label: 'Ultra' },
                    { id: 'high', label: 'Alto' },
                    { id: 'medium', label: 'Médio' },
                    { id: 'low', label: 'Leve' },
                  ] as const
                ).map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setQuality(q.id)}
                    className={`rounded-lg border px-1 py-2 text-[10px] sm:text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      quality === q.id
                        ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                        : 'border-white/12 bg-[#121820] text-slate-300 hover:border-white/30'
                    }`}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {FPS_PRESETS.map((fpsOpt) => (
                  <button
                    key={fpsOpt.value}
                    type="button"
                    onClick={() => setTargetFps(fpsOpt.value)}
                    className={`rounded-lg border px-1.5 py-1.5 text-center transition-colors cursor-pointer ${
                      targetFps === fpsOpt.value
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300'
                        : 'border-white/12 bg-[#121820] text-slate-300 hover:border-white/30'
                    }`}
                  >
                    <div className="font-mono-hud text-xs font-bold">{fpsOpt.value}</div>
                    <div className="text-[9px] opacity-80">{fpsOpt.tag}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* HUD Mobile / Teclado / Controle Bluetooth */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  setConfigOpen(false);
                  onOpenMobileHudEditor();
                }}
                className="flex w-full items-center justify-between rounded-xl border border-amber-400/45 bg-amber-500/10 px-3 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Move className="h-4 w-4 text-amber-300" />
                  HUD Mobile
                </span>
                <span className="rounded bg-amber-500/25 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                  Posição &amp; Tamanho
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfigOpen(false);
                  onOpenPcControls();
                }}
                className="flex w-full items-center justify-between rounded-xl border border-sky-400/45 bg-sky-500/10 px-3 py-2.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/20 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Keyboard className="h-4 w-4 text-sky-300" />
                  Configurar Teclado
                </span>
                <span className="rounded bg-sky-500/25 px-1.5 py-0.5 text-[10px] font-bold text-sky-200">
                  Teclas &amp; Mouse
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfigOpen(false);
                  onOpenGamepadControls();
                }}
                className="flex w-full items-center justify-between rounded-xl border border-cyan-400/45 bg-cyan-500/10 px-3 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Gamepad2 className="h-4 w-4 text-cyan-300" />
                  Configurar Controle Bluetooth
                </span>
                <span className="rounded bg-cyan-500/25 px-1.5 py-0.5 text-[10px] font-bold text-cyan-200">
                  Gamepad
                </span>
              </button>
            </div>

            {/* Dono (antes ficava no topo e estourava o cabeçalho no celular) */}
            <div className="rounded-xl border border-amber-400/30 bg-[#111722] p-3 space-y-2">
              <span className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Crown className="h-4 w-4" />
                Administração do Dono
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfigOpen(false);
                    if (isOwnerSignedIn) onOpenOwnerPanel();
                    else onSignInAsOwner();
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-amber-400/45 bg-amber-500/15 px-2 py-2 text-[11px] font-bold text-amber-200 hover:bg-amber-500/25 transition-colors cursor-pointer"
                >
                  <Crown className="h-3.5 w-3.5 shrink-0" />
                  <span>{isOwnerSignedIn ? 'Painel & Ban' : 'Entrar como Dono'}</span>
                </button>
                <button
                  type="button"
                  disabled={ownerZipBusy}
                  onClick={() => {
                    setConfigOpen(false);
                    onQuickOwnerZip();
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-sky-400/45 bg-sky-500/15 px-2 py-2 text-[11px] font-bold text-sky-200 hover:bg-sky-500/25 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Download className="h-3.5 w-3.5 shrink-0" />
                  <span>{ownerZipBusy ? 'Gerando...' : 'Baixar ZIP'}</span>
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Layout do lobby (2026-12-09, pedido do Gilberto): menu à esquerda
          (Loja, Sala, Amigos, Passe, Skins + Operador e Missões), jogar e
          modos à direita, Configuração no canto superior direito. No celular
          o menu vira uma linha no topo e o Jogar fica logo abaixo. */}
      <div className="flex flex-1 flex-col lg:flex-row items-stretch lg:items-center gap-3 lg:gap-6 min-h-0 py-1 lg:py-3">
        {/* ESQUERDA: menu vertical (PC) / linha horizontal (celular) */}
        <nav className="pointer-events-auto order-1 shrink-0 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 lg:w-[170px]">
          {leftNavMain.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            const badge =
              item.id === 'friends'
                ? incomingInvites.length
                : item.id === 'passe'
                  ? passAndMissionBadge
                  : 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLeftNav(item.id)}
                className={`relative flex shrink-0 lg:shrink items-center gap-2 rounded-xl border px-3 py-2 lg:py-2.5 text-xs lg:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-amber-400 bg-amber-500 text-slate-950 shadow'
                    : 'border-white/12 bg-[#0a0f18]/90 text-slate-200 hover:border-amber-400/50 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
                {badge > 0 && (
                  <span
                    className={`ml-auto rounded px-1.5 font-mono-hud text-[10px] font-black ${
                      active ? 'bg-slate-950 text-amber-400' : 'bg-amber-400 text-slate-950'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
          <div className="hidden lg:block h-px bg-white/10 my-1" />
          {leftNavSecondary.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLeftNav(item.id)}
                className={`flex shrink-0 lg:shrink items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-amber-400/70 bg-amber-500/15 text-amber-300'
                    : 'border-white/10 bg-[#0a0f18]/80 text-slate-300 hover:border-amber-400/40 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
          {/* CONFIGURAÇÕES no fim da coluna esquerda (PC), como na referência;
              no celular continua no topo, no botão Configuração. */}
          <button
            type="button"
            onClick={() => setConfigOpen((v) => !v)}
            className="hidden lg:flex mt-auto items-center gap-2 rounded-xl border border-emerald-400/50 bg-[#0a0f18]/90 px-3 py-2.5 text-sm font-bold text-white hover:border-emerald-300 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Settings className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>CONFIGURAÇÕES</span>
            <span className="ml-auto text-emerald-300">›</span>
          </button>
        </nav>

        {/* CENTRO: painel de conteúdo + zona 3D do operador */}
        <div className="order-3 lg:order-2 flex flex-1 flex-col-reverse lg:flex-row items-stretch lg:items-center gap-3 lg:gap-6 min-h-0">
        {/* Drawer Container */}
        <main className="pointer-events-auto flex w-full lg:flex-1 lg:min-w-0 lg:max-w-xl flex-col rounded-3xl border border-cyan-200/15 bg-[#0a0f18]/95 p-4 sm:p-5 lg:p-6 shadow-2xl shadow-cyan-500/5 backdrop-blur-md lg:max-h-[calc(100dvh-13rem)]">
          {/* Mobile Collapse Header */}
          <div className="flex items-center justify-between md:hidden mb-2">
            <span className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              {playerName || 'Operador'} · {targetFps} FPS
            </span>
            <button
              type="button"
              onClick={() => setPanelCollapsedMobile((v) => !v)}
              className="flex items-center gap-1 rounded-md border border-white/15 bg-[#121822] px-2.5 py-1 text-[11px] font-medium text-slate-200"
            >
              {panelCollapsedMobile ? (
                <>
                  <span>Abrir Painel</span>
                  <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  <span>Ver 3D</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>

          {!panelCollapsedMobile && (
            <>
              {/* Live Squad Invite Banner when browsing other tabs */}
              {incomingInvites.length > 0 && tab !== 'friends' && (
                <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-amber-400/55 bg-amber-500/12 px-2.5 py-2 shrink-0">
                  <div className="min-w-0">
                    <div className="truncate text-[11px] font-bold text-amber-200">
                      Convite de {incomingInvites[0].fromName}
                    </div>
                    <div className="font-mono-hud text-[10px] text-slate-300">
                      Sala {incomingInvites[0].roomId} · {incomingInvites[0].memberCount}/4
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onRespondInvite(incomingInvites[0].id, true);
                        setTab('friends');
                      }}
                      className="flex items-center gap-1 rounded-md bg-emerald-500 px-2 py-1 text-[10px] font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                    >
                      <Check className="h-3 w-3" />
                      <span>Aceitar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRespondInvite(incomingInvites[0].id, false)}
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-white/15 bg-[#121820] text-slate-300 hover:text-rose-300 cursor-pointer"
                      title="Recusar"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              )}

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-5 min-h-0">
                {tab === 'friends' ? (
                  <LobbyFriendsTab
                    selfUid={selfUid}
                    selfName={playerName}
                    friends={friends}
                    onlinePlayers={onlinePlayers}
                    squad={squad}
                    incomingInvites={incomingInvites}
                    feedback={socialFeedback}
                    connected={socialConnected}
                    onAddFriend={onAddFriend}
                    onRemoveFriend={onRemoveFriend}
                    onInvitePlayer={onInvitePlayer}
                    onRespondInvite={onRespondInvite}
                    onLeaveSquad={onLeaveSquad}
                    onKickMember={onKickMember}
                    onToggleReady={onToggleReady}
                  />
                ) : tab === 'shop' || tab === 'skins' ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h2 className="font-display text-sm sm:text-base font-bold text-white">
                          {isSkinsTab ? 'Skins APEX DROP BR' : 'Loja Tática APEX DROP BR'}
                        </h2>
                        <p className="text-[11px] text-slate-400">
                          {isSkinsTab
                            ? 'Skins de arma e de gelo — as que o jogo já vende, num só lugar'
                            : 'Abates (+4~12), Airdrops (+15), Vitórias (+40) e Missões rendem Diamantes'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-500/10 px-2 py-1 font-mono-hud text-xs font-bold text-amber-300">
                          <Coins className="h-3.5 w-3.5" />
                          {storeProfile.coins}
                        </div>
                        <div className="flex items-center gap-1 rounded-lg border border-sky-400/45 bg-sky-500/12 px-2 py-1 font-mono-hud text-xs font-bold text-sky-300">
                          <Gem className="h-3.5 w-3.5" />
                          {storeProfile.crystals}
                        </div>
                      </div>
                    </div>

                    {/* Banco de Diamantes: Bônus Diário & Missões */}
                    <div className="rounded-xl border border-sky-400/35 bg-[#0e1722] p-2.5 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="flex items-center gap-1.5 font-bold text-sky-200">
                          <Gem className="h-3.5 w-3.5 text-sky-400" />
                          Banco de Diamantes (Dimas)
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenPass('missoes')}
                          className="text-[10px] font-bold text-amber-300 hover:underline cursor-pointer"
                        >
                          Ver Missões →
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={onClaimDailyCrystals}
                          disabled={storeProfile.lastCrystalClaimDay === todayDayKey()}
                          className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors ${
                            storeProfile.lastCrystalClaimDay === todayDayKey()
                              ? 'border-white/10 bg-[#121820] text-slate-500 cursor-default'
                              : 'border-sky-400/60 bg-sky-500/20 text-sky-200 hover:bg-sky-500/30 cursor-pointer'
                          }`}
                        >
                          <Gift className="h-3.5 w-3.5" />
                          <span>
                            {storeProfile.lastCrystalClaimDay === todayDayKey()
                              ? 'Diário Resgatado'
                              : 'Bônus +10 Dimas'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={onConvertCoinsToCrystals}
                          disabled={storeProfile.coins < 100}
                          className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors ${
                            storeProfile.coins >= 100
                              ? 'border-amber-400/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25 cursor-pointer'
                              : 'border-white/10 bg-[#121820] text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          <Coins className="h-3 w-3 text-amber-400" />
                          <span>100 → +5</span>
                          <Gem className="h-3 w-3 text-sky-400" />
                        </button>
                      </div>
                    </div>

                    {/* Shop Categories — no modo Skins só Armas e Gelo */}
                    <div className={`grid gap-1.5 ${isSkinsTab ? 'grid-cols-2' : 'grid-cols-3'}`}>
                      {(isSkinsTab
                        ? ([
                            { id: 'skins', label: 'Armas' },
                            { id: 'barricadas', label: 'Gelo APEX' },
                          ] as const)
                        : ([
                            { id: 'roupas', label: 'Roupas' },
                            { id: 'skins', label: 'Skins Arma' },
                            { id: 'barricadas', label: 'Gelo APEX' },
                          ] as const)
                      ).map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setShopCat(cat.id)}
                          className={`rounded-lg border py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                            shopCat === cat.id
                              ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                              : 'border-white/12 bg-[#121820] text-slate-300 hover:border-white/30'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    {/* Shop Item List */}
                    <div className="space-y-2">
                      {filteredShop.map((item) => {
                        const unlocked = storeProfile.unlockedIds.includes(item.id) || item.price === 0;
                        const equipped = isItemEquipped(item, appearance);
                        const isCrystalItem = item.currency === 'crystals';
                        const canAfford = isCrystalItem
                          ? storeProfile.crystals >= item.price
                          : storeProfile.coins >= item.price;

                        return (
                          <div
                            key={item.id}
                            className={`flex items-center justify-between gap-2.5 rounded-xl border p-2.5 transition-colors ${
                              equipped
                                ? 'border-emerald-400/60 bg-emerald-500/10'
                                : isCrystalItem
                                ? 'border-cyan-400/35 bg-[#101924]'
                                : 'border-white/12 bg-[#121820]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {/* Visual Preview Swatch / Mini Barricade Badge */}
                              {item.category === 'barricadas' ? (
                                <div
                                  className="flex h-11 w-14 shrink-0 flex-col items-center justify-center rounded-lg border-2 text-center shadow-inner"
                                  style={{
                                    backgroundColor: item.previewHex,
                                    borderColor: item.accentHex || '#ffffff',
                                  }}
                                >
                                  <Snowflake className="h-3 w-3 text-slate-950/80" />
                                  <span className="text-[7px] font-black leading-tight text-slate-950 tracking-tighter">
                                    APEX DROP BR
                                  </span>
                                </div>
                              ) : (
                                <div
                                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/25 shadow-inner"
                                  style={{
                                    background: `linear-gradient(135deg, ${item.previewHex} 55%, ${item.accentHex || item.previewHex} 55%)`,
                                  }}
                                />
                              )}

                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate text-xs font-bold text-white">
                                    {item.name}
                                  </span>
                                  {isCrystalItem && (
                                    <span className="shrink-0 rounded bg-sky-500/20 px-1 py-0.5 text-[9px] font-bold text-sky-300 border border-sky-400/35">
                                      Dimas
                                    </span>
                                  )}
                                </div>
                                <div className="line-clamp-2 text-[10px] text-slate-400 leading-snug">
                                  {item.description}
                                </div>
                              </div>
                            </div>

                            {unlocked ? (
                              <button
                                type="button"
                                onClick={() => onEquipShopItem(item)}
                                disabled={equipped}
                                className={`shrink-0 flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
                                  equipped
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 cursor-default'
                                    : 'bg-sky-500 text-slate-950 hover:bg-sky-400 cursor-pointer'
                                }`}
                              >
                                {equipped && <Check className="h-3 w-3" />}
                                <span>{equipped ? 'Equipado' : 'Equipar'}</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onBuyShopItem(item)}
                                disabled={!canAfford}
                                className={`shrink-0 flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono-hud text-[11px] font-bold transition-colors whitespace-nowrap ${
                                  canAfford
                                    ? isCrystalItem
                                      ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300 cursor-pointer'
                                      : 'bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer'
                                    : 'bg-slate-800 text-slate-500 border border-white/10 cursor-not-allowed'
                                }`}
                              >
                                {isCrystalItem ? (
                                  <Gem className="h-3 w-3" />
                                ) : (
                                  <Coins className="h-3 w-3" />
                                )}
                                <span>{item.price}</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : tab === 'customize' ? (
                  <>
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-sm sm:text-base font-bold text-white">
                        Customizar Tudo no Operador
                      </h2>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={randomizeAppearance}
                          className="flex items-center gap-1 rounded border border-white/15 bg-[#121820] px-2 py-1 text-[11px] font-medium text-slate-200 hover:border-amber-400/50 cursor-pointer"
                          title="Aleatório"
                        >
                          <Shuffle className="h-3 w-3 text-amber-400" />
                          <span>Aleatório</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setAppearance({ ...DEFAULT_APPEARANCE })}
                          className="flex items-center gap-1 rounded border border-white/15 bg-[#121820] px-2 py-1 text-[11px] font-medium text-slate-200 hover:border-amber-400/50 cursor-pointer"
                          title="Visual Padrão"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Padrão</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-300 mb-1">
                          Capacete
                        </label>
                        <select
                          value={appearance.helmetStyle}
                          onChange={(e) => updateApp('helmetStyle', e.target.value as HelmetStyle)}
                          className="w-full rounded-lg border border-white/15 bg-[#121820] px-2.5 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                        >
                          <option value="tactical_nvg">Tático NVG</option>
                          <option value="dual_nvg">Visão Noturna Dupla</option>
                          <option value="comms_cap">Boné Comms</option>
                          <option value="heavy_visor">Blindado Pesado</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-slate-300 mb-1">
                          Máscara Facial
                        </label>
                        <select
                          value={appearance.maskStyle}
                          onChange={(e) => updateApp('maskStyle', e.target.value as MaskStyle)}
                          className="w-full rounded-lg border border-white/15 bg-[#121820] px-2.5 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                        >
                          <option value="v_respirator">Respirador em V</option>
                          <option value="full_balaclava">Balaclava Completa</option>
                          <option value="open_jaw">Rosto Aberto</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <SwatchRow
                        label="Cor do Capacete"
                        value={appearance.helmetColor}
                        options={COLOR_SWATCHES.helmet}
                        onChange={(hex) => updateApp('helmetColor', hex)}
                      />
                      <SwatchRow
                        label="Lente do Visor"
                        value={appearance.visorColor}
                        options={COLOR_SWATCHES.visor}
                        onChange={(hex) => updateApp('visorColor', hex)}
                      />
                      <SwatchRow
                        label="Lenço no Pescoço"
                        value={appearance.scarfColor}
                        options={COLOR_SWATCHES.scarf}
                        onChange={(hex) => updateApp('scarfColor', hex)}
                      />
                      <SwatchRow
                        label="Cor do Colete"
                        value={appearance.vestColor}
                        options={COLOR_SWATCHES.vest}
                        onChange={(hex) => updateApp('vestColor', hex)}
                      />
                      <SwatchRow
                        label="Uniforme Tático"
                        value={appearance.suitColor}
                        options={COLOR_SWATCHES.suit}
                        onChange={(hex) => updateApp('suitColor', hex)}
                      />
                      <SwatchRow
                        label="Cor das Luvas"
                        value={appearance.gloveColor}
                        options={COLOR_SWATCHES.glove}
                        onChange={(hex) => updateApp('gloveColor', hex)}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 items-end">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-300 mb-1">
                          Mochila
                        </label>
                        <select
                          value={appearance.backpackStyle}
                          onChange={(e) => updateApp('backpackStyle', e.target.value as BackpackStyle)}
                          className="w-full rounded-lg border border-white/15 bg-[#121820] px-2.5 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                        >
                          <option value="assault">Mochila Assalto</option>
                          <option value="radio">Rádio Tático</option>
                          <option value="compact">Compacta</option>
                          <option value="none">Sem Mochila</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={() => updateApp('holsters', !appearance.holsters)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          appearance.holsters
                            ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                            : 'border-white/15 bg-[#121820] text-slate-400'
                        }`}
                      >
                        Coldres Coxa: {appearance.holsters ? 'Sim' : 'Não'}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-300 mb-1">
                          Arma em Mãos
                        </label>
                        <select
                          value={appearance.previewWeapon}
                          onChange={(e) => updateApp('previewWeapon', e.target.value as WeaponId)}
                          className="w-full rounded-lg border border-white/15 bg-[#121820] px-2.5 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                        >
                          <option value="m416">M416 Carabina</option>
                          <option value="akm">AKM 7.62</option>
                          <option value="vector">Vector .45</option>
                          <option value="spas12">SPAS-12 Tática</option>
                          <option value="awm">AWM .338 Sniper</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-slate-300 mb-1">
                          Pintura da Arma
                        </label>
                        <select
                          value={appearance.weaponFinish}
                          onChange={(e) => updateApp('weaponFinish', e.target.value as WeaponFinish)}
                          className="w-full rounded-lg border border-white/15 bg-[#121820] px-2.5 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                        >
                          <option value="classic">Preto Tático</option>
                          <option value="gold">Ouro Real</option>
                          <option value="cobalt">Azul Cobalto</option>
                          <option value="crimson">Carmesim</option>
                          <option value="arctic">Branco Ártico</option>
                          <option value="emerald">Esmeralda</option>
                          <option value="cyber">Ciber Violeta</option>
                          {storeProfile.unlockedIds.includes('skin_crystal') && (
                            <option value="crystal">Prisma Ápex Ciano</option>
                          )}
                          {storeProfile.unlockedIds.includes('skin_ruptura_cyan') && (
                            <option value="ruptura_cyan">Rifle Ruptura Azul</option>
                          )}
                          {storeProfile.unlockedIds.includes('skin_ruptura_violet') && (
                            <option value="ruptura_violet">Rifle Ruptura Violeta</option>
                          )}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-300 mb-1">
                        Barricada de Gelo Equipada (Textura APEX DROP BR)
                      </label>
                      <select
                        value={appearance.barricadeSkin}
                        onChange={(e) => updateApp('barricadeSkin', e.target.value as BarricadeSkinId)}
                        className="w-full rounded-lg border border-sky-400/35 bg-[#121820] px-2.5 py-1.5 text-xs text-sky-200 focus:border-sky-400 focus:outline-none"
                      >
                        <option value="apex_ice">Gelo Cristalino APEX DROP BR</option>
                        {storeProfile.unlockedIds.includes('gelo_crystal') && (
                          <option value="crystal_ice">Gelo Prisma Ápex (Dimas)</option>
                        )}
                        {storeProfile.unlockedIds.includes('gelo_ruptura') && (
                          <option value="ruptura_ice">Gelo Ruptura Violeta (Passe)</option>
                        )}
                        {storeProfile.unlockedIds.includes('gelo_ruby') && (
                          <option value="ruby_ice">Gelo Rubi APEX DROP BR</option>
                        )}
                        {storeProfile.unlockedIds.includes('gelo_gold') && (
                          <option value="gold_ice">Gelo Ouro APEX DROP BR</option>
                        )}
                        {storeProfile.unlockedIds.includes('gelo_obsidian') && (
                          <option value="obsidian_ice">Gelo Obsidiana APEX DROP BR</option>
                        )}
                      </select>
                    </div>

                    {/* Mira Tática Equipada (Red Dot / 2x / 4x / 6x Térmica) */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] font-medium text-slate-300">
                          Mira Tática Inicial (Tecla B na Partida)
                        </span>
                        <span className="text-[10px] font-bold text-amber-300">
                          {SCOPES[appearance.scopeId || 'red_dot'].zoomLabel}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {SCOPE_ORDER.map((sid: ScopeId) => {
                          const sp = SCOPES[sid];
                          const active = (appearance.scopeId || 'red_dot') === sid;
                          return (
                            <button
                              key={sid}
                              type="button"
                              onClick={() => updateApp('scopeId', sid)}
                              className={`flex items-center gap-2 rounded-xl border p-2 text-left transition-colors cursor-pointer ${
                                active
                                  ? 'border-amber-400 bg-amber-500/15'
                                  : 'border-white/12 bg-[#121820] hover:border-white/30'
                              }`}
                            >
                              <ScopeGraphic scopeId={sid} sizeClass="h-10 w-10 shrink-0" />
                              <div className="min-w-0">
                                <div className="truncate text-[11px] font-bold text-white">
                                  {sp.shortLabel}
                                </div>
                                <div className="font-mono-hud text-[10px]" style={{ color: sp.accentHex }}>
                                  Zoom {sp.zoomLabel}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Compact Passe Ruptura Banner inside Sala tab */}
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-purple-400/45 bg-gradient-to-r from-[#1a0f2e] to-[#0f172a] p-2.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-purple-200">
                          <Ticket className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                          <span className="truncate">PASSE RUPTURA · Nv.{passLevel.level}</span>
                        </div>
                        <div className="text-[10px] text-slate-300">
                          {storeProfile.passPremium
                            ? 'Passe Premium Ativo · Veja suas recompensas'
                            : `Passe Completo: ${PASS_PRICE_DIAMONDS} Dimas · Faça Missões`}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenPass('missoes')}
                          className="rounded-lg border border-sky-400/50 bg-sky-500/20 px-2 py-1 text-[10px] font-bold text-sky-200 hover:bg-sky-500/30 cursor-pointer"
                        >
                          Missões
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenPass('passe')}
                          className="rounded-lg bg-amber-400 px-2.5 py-1 text-[10px] font-black text-slate-950 hover:bg-amber-300 cursor-pointer"
                        >
                          Abrir Passe
                        </button>
                      </div>
                    </div>

                    {/* Player & Room */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-300 mb-1">
                          Nome do Operador
                        </label>
                        <input
                          type="text"
                          maxLength={18}
                          value={playerName}
                          onChange={(e) => setPlayerName(e.target.value)}
                          placeholder="Seu nick"
                          className="w-full rounded-lg border border-white/15 bg-[#121820] px-3 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-300 mb-1">
                          Sala Online · Código para convidar
                        </label>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            maxLength={14}
                            disabled={isSquadMember}
                            value={squad ? squad.roomId : roomId}
                            onChange={(e) => {
                              const next = e.target.value.toUpperCase();
                              setRoomId(next);
                              onSquadRoomChange(next);
                            }}
                            placeholder="BR-ALPHA"
                            className="w-full min-w-0 rounded-lg border border-white/15 bg-[#121820] px-3 py-2 font-mono-hud text-xs sm:text-sm text-amber-300 placeholder-slate-500 focus:border-amber-400 focus:outline-none disabled:opacity-60"
                          />
                          <button
                            type="button"
                            title="Copiar código da sala"
                            onClick={() => {
                              const code = squad ? squad.roomId : roomId;
                              const done = () => {
                                setRoomCopied(true);
                                setTimeout(() => setRoomCopied(false), 2000);
                              };
                              if (navigator.clipboard?.writeText) {
                                navigator.clipboard.writeText(code).then(done).catch(done);
                              } else {
                                done();
                              }
                            }}
                            className={`flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-2 text-[11px] font-bold transition-colors cursor-pointer ${
                              roomCopied
                                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                                : 'border-white/15 bg-[#121820] text-slate-200 hover:border-amber-400/50'
                            }`}
                          >
                            {roomCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                            <span>{roomCopied ? 'Copiado!' : 'Copiar'}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Control Platform */}
                    <div>
                      <span className="block text-[11px] font-medium text-slate-300 mb-1">
                        Plataforma e Controles
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setControlScheme('mobile')}
                          className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            controlScheme === 'mobile'
                              ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                              : 'border-white/12 bg-[#121820] text-slate-300 hover:border-white/30'
                          }`}
                        >
                          <Smartphone className="h-4 w-4 shrink-0" />
                          <span>Mobile (Celular)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setControlScheme('emulator')}
                          className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            controlScheme === 'emulator'
                              ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                              : 'border-white/12 bg-[#121820] text-slate-300 hover:border-white/30'
                          }`}
                        >
                          <Monitor className="h-4 w-4 shrink-0" />
                          <span>Emulador MSI 5</span>
                        </button>
                      </div>

                      {/* Platform-specific Controls Customizer */}
                      {controlScheme === 'emulator' ? (
                        <button
                          type="button"
                          onClick={onOpenPcControls}
                          className="mt-2 flex w-full items-center justify-between rounded-xl border border-sky-400/45 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/20 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Keyboard className="h-4 w-4 text-sky-300" />
                            Configurar Teclado (Só PC)
                          </span>
                          <span className="rounded bg-sky-500/25 px-1.5 py-0.5 text-[10px] font-bold text-sky-200">
                            Teclas &amp; Mouse
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={onOpenMobileHudEditor}
                          className="mt-2 flex w-full items-center justify-between rounded-xl border border-amber-400/45 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Move className="h-4 w-4 text-amber-300" />
                            Personalizar HUD Mobile
                          </span>
                          <span className="rounded bg-amber-500/25 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                            Posição &amp; Tamanho
                          </span>
                        </button>
                      )}

                      {/* Tactical Damage Vibration Toggle */}
                      <button
                        type="button"
                        onClick={onToggleVibration}
                        className={`mt-2 flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                          vibrationEnabled
                            ? 'border-amber-400/55 bg-amber-500/12 text-amber-200'
                            : 'border-white/12 bg-[#121820] text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Vibrate className={`h-4 w-4 shrink-0 ${vibrationEnabled ? 'text-amber-300' : 'text-slate-400'}`} />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">Vibração ao Sofrer Dano</div>
                            <div className="text-[10px] text-slate-400 truncate">
                              Feedback tátil no celular ao receber tiros ou dano da zona
                            </div>
                          </div>
                        </div>
                        <span
                          className={`ml-2 shrink-0 rounded-md px-2 py-0.5 font-mono-hud text-[11px] font-bold ${
                            vibrationEnabled ? 'bg-amber-500 text-slate-950' : 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          {vibrationEnabled ? 'ON' : 'OFF'}
                        </span>
                      </button>
                    </div>

                    {/* 200+ / 240 FPS Selector (Mobile + PC) */}
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                        <span className="text-[11px] font-medium text-slate-300">
                          Taxa de Quadros (FPS Mobile &amp; PC)
                        </span>
                        <span className="text-[11px] font-mono-hud font-semibold text-emerald-400">
                          Até 240 FPS
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                        {FPS_PRESETS.map((fpsOpt) => (
                          <button
                            key={fpsOpt.value}
                            type="button"
                            onClick={() => setTargetFps(fpsOpt.value)}
                            className={`rounded-lg border px-1.5 py-1.5 text-center transition-colors cursor-pointer ${
                              targetFps === fpsOpt.value
                                ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300'
                                : 'border-white/12 bg-[#121820] text-slate-300 hover:border-white/30'
                            }`}
                          >
                            <div className="font-mono-hud text-xs font-bold">{fpsOpt.value}</div>
                            <div className="text-[9px] opacity-80">{fpsOpt.tag}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Graphics Quality (Works on Mobile & PC!) */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-medium text-slate-300">
                          Gráficos (Celular e Emulador)
                        </span>
                        {quality === 'realistic' && (
                          <span className="text-[10px] font-bold text-amber-300">
                            Sombras Soft 2K + Reflexos PBR
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-1">
                        {(
                          [
                            { id: 'realistic', label: 'Realista' },
                            { id: 'ultra', label: 'Ultra' },
                            { id: 'high', label: 'Alto' },
                            { id: 'medium', label: 'Médio' },
                            { id: 'low', label: 'Leve' },
                          ] as const
                        ).map((q) => (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => setQuality(q.id)}
                            className={`rounded-lg border px-1 py-2 text-[10px] sm:text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                              quality === q.id
                                ? q.id === 'realistic'
                                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/50'
                                  : 'border-amber-400 bg-amber-500/15 text-amber-300'
                                : 'border-white/12 bg-[#121820] text-slate-300 hover:border-white/30'
                            }`}
                          >
                            {q.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Turbo Auto Optimization Toggle */}
                    <button
                      type="button"
                      onClick={() => setAutoOptimize(!autoOptimize)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                        autoOptimize
                          ? 'border-emerald-400/70 bg-emerald-500/12 text-emerald-200'
                          : 'border-white/12 bg-[#121820] text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Zap className={`h-4 w-4 shrink-0 ${autoOptimize ? 'text-emerald-400' : 'text-slate-400'}`} />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate">Otimização Turbo (Auto FPS)</div>
                          <div className="text-[10px] text-slate-400 truncate">
                            Ajusta resolução dinâmica e sombras para manter FPS alto
                          </div>
                        </div>
                      </div>
                      <span
                        className={`ml-2 shrink-0 rounded-md px-2 py-0.5 font-mono-hud text-[11px] font-bold ${
                          autoOptimize ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {autoOptimize ? 'ON' : 'OFF'}
                      </span>
                    </button>

                    {/* MSI 5 Resolution Preset */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] font-medium text-slate-300">
                          Resolução MSI App Player 5
                        </label>
                        <span className="text-[11px] font-mono-hud text-amber-400">
                          {activeRes.dpiLabel}
                        </span>
                      </div>
                      <select
                        value={resolutionId}
                        onChange={(e) => setResolutionId(e.target.value as MsiResolutionId)}
                        className="w-full rounded-lg border border-white/15 bg-[#121820] px-3 py-2 text-xs sm:text-sm text-white focus:border-amber-400 focus:outline-none"
                      >
                        {MSI5_RESOLUTIONS.map((preset) => (
                          <option key={preset.id} value={preset.id}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Música do Lobby + Criador com Inteligência Artificial */}
                    <div className="rounded-xl border border-purple-400/40 bg-gradient-to-br from-[#131124] to-[#0d1420] p-2.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Music className="h-3.5 w-3.5 text-purple-300 shrink-0" />
                          <span className="text-[11px] font-bold text-purple-100 truncate">
                            Música do Lobby
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[9px] font-bold shrink-0 ${
                              lobbyTrack.generatedByAi
                                ? 'bg-purple-500/30 text-purple-200 border border-purple-400/50'
                                : 'bg-slate-700/70 text-slate-300'
                            }`}
                          >
                            {lobbyTrack.generatedByAi ? 'IA Gemini' : 'Padrão'}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={onToggleLobbyMusic}
                          className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold transition-colors cursor-pointer shrink-0 ${
                            lobbyMusicEnabled && !muted
                              ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                              : 'border-white/15 bg-[#121820] text-slate-300'
                          }`}
                        >
                          {lobbyMusicEnabled && !muted ? (
                            <>
                              <Pause className="h-3 w-3" />
                              <span>Tocando</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3 w-3" />
                              <span>Tocar</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="rounded-lg border border-white/10 bg-[#0b1018]/80 px-2.5 py-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-bold text-white">
                            {lobbyTrack.title}
                          </span>
                          <span className="font-mono-hud text-[10px] text-amber-300 shrink-0">
                            {lobbyTrack.bpm} BPM
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-[10px] text-slate-400">
                          {lobbyTrack.styleLabel} · {lobbyTrack.moodDescription}
                        </div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <Volume2 className="h-3 w-3 text-purple-300 shrink-0" />
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={lobbyMusicVolume}
                            onChange={(e) => onChangeLobbyMusicVolume(parseFloat(e.target.value))}
                            className="w-full accent-purple-400 cursor-pointer h-1.5"
                            title="Volume da Música do Lobby"
                          />
                          <span className="font-mono-hud text-[10px] text-slate-300 w-8 text-right">
                            {Math.round(lobbyMusicVolume * 100)}%
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        {LOBBY_MUSIC_VIBES.map((v) => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => setMusicVibe(v.id)}
                            className={`rounded-lg border px-2 py-1 text-[10px] font-semibold text-left transition-colors cursor-pointer truncate ${
                              musicVibe === v.id
                                ? 'border-purple-400 bg-purple-500/25 text-purple-100'
                                : 'border-white/12 bg-[#121820] text-slate-300 hover:border-white/30'
                            }`}
                            title={v.hint}
                          >
                            {v.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          maxLength={120}
                          value={musicPrompt}
                          onChange={(e) => setMusicPrompt(e.target.value)}
                          placeholder="Tema opcional (ex: batida sombria de sniper)"
                          className="flex-1 min-w-0 rounded-lg border border-white/15 bg-[#101620] px-2.5 py-1.5 text-[11px] text-white placeholder-slate-500 focus:border-purple-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={lobbyMusicGenerating}
                          onClick={() => onGenerateAiLobbyMusic(musicVibe, musicPrompt)}
                          className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-purple-500 to-sky-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:brightness-110 transition-all cursor-pointer disabled:opacity-60 shrink-0 whitespace-nowrap"
                        >
                          <Wand2 className="h-3.5 w-3.5" />
                          <span>{lobbyMusicGenerating ? 'Criando...' : 'Criar com IA'}</span>
                        </button>
                      </div>

                      {lobbyMusicError && (
                        <div className="rounded-lg border border-rose-500/45 bg-rose-950/50 px-2.5 py-1.5 text-[10px] text-rose-200 leading-snug">
                          {lobbyMusicError}
                        </div>
                      )}
                    </div>

                    {/* Owner Login & Owner-Only ZIP Controls inside Sala tab */}
                    <div className="rounded-xl border border-amber-400/30 bg-[#111722] p-2.5 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-amber-300 flex items-center gap-1.5">
                          <Crown className="h-3.5 w-3.5" />
                          <span>Administração do Dono</span>
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {isOwnerSignedIn ? 'Dono Conectado' : 'Exclusivo do Dono'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={isOwnerSignedIn ? onOpenOwnerPanel : onSignInAsOwner}
                          className="flex items-center justify-center gap-1.5 rounded-lg border border-amber-400/45 bg-amber-500/15 px-2.5 py-2 text-[11px] font-bold text-amber-200 hover:bg-amber-500/25 transition-colors cursor-pointer"
                        >
                          <Crown className="h-3.5 w-3.5 shrink-0" />
                          <span>{isOwnerSignedIn ? 'Painel & Ban' : 'Entrar como Dono'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={ownerZipBusy}
                          onClick={onQuickOwnerZip}
                          className="flex items-center justify-center gap-1.5 rounded-lg border border-sky-400/45 bg-sky-500/15 px-2.5 py-2 text-[11px] font-bold text-sky-200 hover:bg-sky-500/25 transition-colors cursor-pointer disabled:opacity-60"
                        >
                          <Download className="h-3.5 w-3.5 shrink-0" />
                          <span>{ownerZipBusy ? 'Gerando...' : 'Baixar ZIP'}</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </>
          )}

        </main>

        {/* Interactive 3D Character Spin Zone (works on BOTH Mobile & Desktop!) */}
        <div
          className="pointer-events-auto flex shrink-0 h-[150px] sm:h-[180px] lg:flex-1 lg:h-full lg:min-h-[120px] items-end justify-center pb-2 lg:pb-4 cursor-grab active:cursor-grabbing"
          onMouseDown={(e) => {
            dragging.current = true;
            lastX.current = e.clientX;
          }}
          onMouseMove={(e) => {
            if (!dragging.current) return;
            const dx = e.clientX - lastX.current;
            lastX.current = e.clientX;
            onRotateCharacter(dx);
          }}
          onMouseUp={() => {
            dragging.current = false;
          }}
          onMouseLeave={() => {
            dragging.current = false;
          }}
          onTouchStart={(e) => {
            if (e.touches[0]) lastX.current = e.touches[0].clientX;
          }}
          onTouchMove={(e) => {
            if (!e.touches[0]) return;
            const dx = e.touches[0].clientX - lastX.current;
            lastX.current = e.touches[0].clientX;
            onRotateCharacter(dx);
          }}
        >
          <span className="rounded-lg bg-[#0a0e15]/80 border border-white/12 px-3 py-1 text-[11px] text-slate-200 shadow">
            Arraste aqui para girar o operador 360°
          </span>
        </div>
        </div>

        {/* DIREITA: modos + Minha Equipe + Jogar Online */}
        <aside className="pointer-events-auto order-2 lg:order-3 shrink-0 w-full lg:w-[300px] flex flex-col gap-3">
        {/* DIREITA (referência): EVENTOS, RECOMPENSAS DIÁRIAS e o cartão
            BATTLE ROYALE — Ilha Aurora, o mapa do jogo. */}
        <button
          type="button"
          onClick={() => onOpenPass('passe')}
          className="flex items-center gap-3 rounded-2xl border border-amber-400/50 bg-gradient-to-r from-[#141007]/95 to-[#0d1622]/95 p-3 text-left shadow-xl hover:border-amber-300 transition-colors cursor-pointer"
        >
          <span className="flex flex-col items-center gap-0.5 shrink-0">
            <Gift className="h-5 w-5 text-amber-300" />
            <span className="text-[10px] font-black tracking-wide text-white">EVENTOS</span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-bold text-amber-200">Passe Ruptura · Temporada 01</span>
            <span className="block truncate text-[11px] text-slate-300">
              {passAndMissionBadge > 0
                ? `${passAndMissionBadge} recompensa(s) para resgatar`
                : 'Recompensas do passe e missões'}
            </span>
          </span>
          {/* Baú dourado (CSS, sem imagem externa) */}
          <span className="relative flex h-11 w-14 shrink-0 items-center justify-center rounded-lg bg-gradient-to-b from-amber-300 via-amber-500 to-amber-700 shadow-lg shadow-amber-500/40">
            <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-amber-200/80" />
            <span className="absolute left-1/2 top-0 h-full w-2 -translate-x-1/2 bg-amber-200/70" />
            <Gift className="relative h-5 w-5 text-amber-950" />
          </span>
        </button>

        <div className="rounded-2xl border border-amber-400/50 bg-[#0d1622]/95 p-3 shadow-xl">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-400/40">
              <Gift className="h-5 w-5 text-amber-300" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-black tracking-wide text-white">RECOMPENSAS DIÁRIAS</div>
              <div className="font-mono-hud text-[11px] font-bold text-amber-300">
                Reseta em {dailyCountdown}
              </div>
            </div>
            <button
              type="button"
              onClick={onClaimDailyCrystals}
              disabled={storeProfile.lastCrystalClaimDay === todayDayKey()}
              className={`shrink-0 rounded-lg border px-3 py-2 text-[11px] font-black transition-colors ${
                storeProfile.lastCrystalClaimDay === todayDayKey()
                  ? 'border-white/10 bg-[#121820] text-slate-500 cursor-default'
                  : 'border-amber-400 bg-amber-400 text-slate-950 hover:bg-amber-300 cursor-pointer'
              }`}
            >
              {storeProfile.lastCrystalClaimDay === todayDayKey() ? 'Resgatado ✓' : 'Resgatar +10 Dimas'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setTab('match')}
          className="flex items-center gap-3 overflow-hidden rounded-2xl border border-amber-400/50 bg-[#0d1622]/95 p-0 text-left shadow-xl hover:border-amber-300 transition-colors cursor-pointer"
          title="Battle Royale — Ilha Aurora: abrir a Sala"
        >
          <span className="flex min-w-0 flex-1 items-center gap-3 p-3">
            <Users className="h-6 w-6 shrink-0 text-amber-300" />
            <span className="min-w-0">
              <span className="block truncate font-display text-sm font-black tracking-wide text-amber-300">
                BATTLE ROYALE
              </span>
              <span className="block truncate text-xs text-slate-200">
                Ilha Aurora · {teamMode === 'solo' ? 'Solo' : `${TEAM_MODES.find((m) => m.id === teamMode)?.size}v${TEAM_MODES.find((m) => m.id === teamMode)?.size}`} · 30 bots
              </span>
            </span>
          </span>
          <img
            src="/apex-drop-br-512.png"
            alt="Ilha Aurora — mapa do Apex Drop BR"
            className="h-[64px] w-[104px] shrink-0 object-cover"
          />
        </button>

        {/* DIREITA: modos de equipe — Solo, 2v2, 3v3, 4v4 */}
        <div className="rounded-2xl border border-cyan-400/35 bg-[#0d1622]/95 p-4 space-y-2.5 shadow-xl">
          <span className="flex items-center gap-2 text-sm font-bold text-white">
            <Users className="h-4 w-4 text-cyan-300 shrink-0" />
            Modo de Equipe
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {TEAM_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onTeamModeChange(m.id)}
                title={m.desc}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-lg border px-1 py-2.5 transition-colors cursor-pointer ${
                  teamMode === m.id
                    ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                    : 'border-white/12 bg-[#121820] text-slate-300 hover:border-white/30'
                }`}
              >
                <span className="text-sm font-black leading-none">
                  {m.id === 'solo' ? 'Solo' : `${m.size}v${m.size}`}
                </span>
                <span className="text-[10px] leading-none">
                  {m.label} · {m.short}
                </span>
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            {TEAM_MODES.find((m) => m.id === teamMode)?.desc} · Sem fogo amigo · Vence o
            último time em pé — mesmo que você caia, seus bots podem ganhar.
          </p>
        </div>

                    {/* Minha Equipe + Pronto — sistema de lobby (2026-12-09,
                        GitHub: UNOWebGame lista de jogadores por sala +
                        solid-journey ready/check-in + Brunnenkraut times).
                        Você + bots companheiros (sempre prontos); o check-in
                        é local e destaca o botão de jogar. */}
                    <div className="rounded-2xl border border-cyan-400/35 bg-[#0d1622] p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-sm font-bold text-white">
                          <Users className="h-4 w-4 text-cyan-300 shrink-0" />
                          Minha Equipe
                        </span>
                        <span className="rounded-full bg-cyan-500/15 px-2.5 py-1 font-mono-hud text-[10px] font-bold text-cyan-200">
                          {TEAM_MODES.find((m) => m.id === teamMode)?.size ?? 1}
                          /{TEAM_MODES.find((m) => m.id === teamMode)?.size ?? 1} na sala
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/10 px-3 py-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400 font-display text-xs font-black text-slate-950">
                            {(playerName || 'O').slice(0, 1).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-white">{playerName || 'Operador'}</div>
                            <div className="text-[10px] font-semibold text-amber-300">Você · Líder</div>
                          </div>
                          <span className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-[10px] font-black ${lobbyReady ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-slate-300'}`}>
                            {lobbyReady ? 'PRONTO ✓' : 'AGUARDANDO'}
                          </span>
                        </div>
                        {Array.from({ length: (TEAM_MODES.find((m) => m.id === teamMode)?.size ?? 1) - 1 }).map((_, i) => (
                          <div key={i} className="flex items-center gap-2 rounded-xl border border-white/12 bg-[#121820] px-3 py-2.5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cyan-500/25 font-display text-xs font-black text-cyan-200">
                              B
                            </span>
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-white">Companheiro BOT {['Alfa', 'Bravo', 'Charlie'][i] ?? i + 1}</div>
                              <div className="text-[10px] font-semibold text-cyan-300">Bot do seu time</div>
                            </div>
                            <span className="ml-auto shrink-0 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-black text-slate-950">
                              PRONTO ✓
                            </span>
                          </div>
                        ))}
                        {(TEAM_MODES.find((m) => m.id === teamMode)?.size ?? 1) === 1 && (
                          <div className="flex items-center rounded-xl border border-dashed border-white/15 px-3 py-2.5 text-[11px] text-slate-400">
                            Solo — sem companheiros. Troque o modo acima para jogar em dupla, trio ou esquadrão.
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const next = !lobbyReady;
                          setLobbyReady(next);
                          try {
                            localStorage.setItem('apex-lobby-ready', next ? '1' : '0');
                          } catch {
                            // ignore
                          }
                        }}
                        className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-display text-sm font-bold transition-all cursor-pointer ${
                          lobbyReady
                            ? 'border border-emerald-400/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                            : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400 shadow-lg shadow-cyan-500/30'
                        }`}
                      >
                        <Check className="h-5 w-5" />
                        <span>{lobbyReady ? 'Você está PRONTO ✓ — toque para cancelar' : 'Confirmar: ESTOU PRONTO'}</span>
                      </button>
                    </div>

          {/* Squad Summary Strip & Start CTA pinned at bottom of panel */}
          {squad && (
            <div className="mt-2.5 flex items-center justify-between rounded-lg border border-sky-400/35 bg-sky-500/10 px-3 py-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => setTab('friends')}
                className="flex items-center gap-1.5 font-semibold text-sky-200 hover:text-white cursor-pointer"
              >
                <Users className="h-3.5 w-3.5 text-sky-300" />
                <span>Esquadrão {squad.members.length}/4 · Sala {squad.roomId}</span>
              </button>
              <button
                type="button"
                onClick={onLeaveSquad}
                className="text-[10px] font-semibold text-rose-300 hover:underline cursor-pointer"
              >
                Sair Squad
              </button>
            </div>
          )}

          {isSquadMember ? (
            <button
              type="button"
              onClick={() => {
                const me = squad?.members.find((m) => m.uid === selfUid);
                onToggleReady(!(me?.ready ?? false));
              }}
              className={`mt-2.5 flex w-full shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 font-display text-sm sm:text-base font-bold transition-all shadow-lg cursor-pointer ${
                squad?.members.find((m) => m.uid === selfUid)?.ready
                  ? 'border border-emerald-400/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                  : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
              }`}
            >
              <Users className="h-5 w-5" />
              <span>
                {squad?.members.find((m) => m.uid === selfUid)?.ready
                  ? `Pronto · Aguardando ${squadLeaderName}`
                  : 'Confirmar Pronto no Esquadrão'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartMatch}
              className={`mt-2.5 flex w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 px-5 py-4 sm:py-5 font-display text-lg sm:text-2xl font-black italic tracking-wide text-slate-950 hover:brightness-110 active:scale-[0.99] transition-all shadow-xl shadow-amber-500/50 cursor-pointer ${
                lobbyReady ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-[#0a0f18]' : ''
              }`}
            >
              <span>
                {squad
                  ? `JOGAR ONLINE » (${squad.members.length}/4)`
                  : lobbyReady
                    ? 'JOGAR ONLINE » · PRONTO ✓'
                    : 'JOGAR ONLINE »'}
              </span>
            </button>
          )}
        </aside>
      </div>

      {/* Quiet Footer */}
      <footer className="hidden lg:flex shrink-0 items-center justify-between text-xs text-slate-300">
        <span>Modo Battle Royale · Call de Voz &amp; Rádio · Barricadas APEX DROP BR</span>
        <span className="font-mono-hud">{activeRes.shortLabel} · {targetFps} FPS</span>
      </footer>
    </div>
  );
}

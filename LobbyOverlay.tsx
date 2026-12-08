import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Coins,
  Crown,
  Download,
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
  type WeaponFinish,
  type WeaponId,
} from './protocol.ts';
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
  muted: boolean;
  onToggleMute: () => void;
  vibrationEnabled: boolean;
  onToggleVibration: () => void;
  onStartMatch: () => void;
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
  muted,
  onToggleMute,
  vibrationEnabled,
  onToggleVibration,
  onStartMatch,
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
}: LobbyOverlayProps) {
  const [activeDrawer, setActiveDrawer] = useState<'match' | 'friends' | 'customize' | 'shop' | null>(null);
  const [shopCat, setShopCat] = useState<ShopCategory>('roupas');
  const [musicVibe, setMusicVibe] = useState<LobbyMusicVibe>(lobbyTrack.vibe);
  const [musicPrompt, setMusicPrompt] = useState('');
  const dragging = useRef(false);
  const lastX = useRef(0);

  useEffect(() => {
    if (!jumpTarget) return;
    setActiveDrawer(jumpTarget.tab);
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

  const toggleDrawer = (target: 'match' | 'friends' | 'customize' | 'shop') => {
    setActiveDrawer((prev) => (prev === target ? null : target));
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between p-2.5 sm:p-4 bg-gradient-to-t from-[#05090f]/80 via-transparent to-[#05090f]/60">
      {/* Top Bar — Estilo Free Fire: Perfil/Logo + Moedas + Passe + Controles Rápidos */}
      <header className="pointer-events-auto flex items-center justify-between gap-2">
        {/* Perfil & Logo APEX DROP BR */}
        <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#090e17]/90 px-2.5 py-1.5 backdrop-blur-md shadow-lg">
          <img
            src="/apex-drop-ice.jpg"
            alt="APEX DROP BR"
            className="h-9 w-9 sm:h-11 sm:w-11 rounded-lg border border-cyan-300/60 shadow shadow-cyan-500/20 object-cover shrink-0"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-xs sm:text-sm font-black tracking-wide text-white truncate max-w-[110px] sm:max-w-[160px]">
                {playerName || 'OPERADOR'}
              </span>
              <span className="rounded bg-amber-400/20 border border-amber-400/40 px-1.5 py-0.2 font-mono-hud text-[9px] font-bold text-amber-300">
                Nv.{passLevel.level}
              </span>
            </div>
            <p className="text-[10px] text-slate-400 truncate">
              APEX DROP BR · {squad ? `Squad ${squad.members.length}/4` : `Sala ${roomId || 'BR-ALPHA'}`}
            </p>
          </div>
        </div>

        {/* Moedas, Passe, Missões e Ações Rápidas */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
          {/* Ouro BR */}
          <div className="flex items-center gap-1 rounded-lg border border-amber-400/40 bg-[#0b1018]/90 px-2 py-1.5 text-xs text-amber-300 shadow shrink-0">
            <Coins className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span className="font-mono-hud font-bold">{storeProfile.coins}</span>
            <span className="hidden md:inline text-[10px] text-amber-200/80">Ouro</span>
          </div>

          {/* Dimas */}
          <button
            type="button"
            onClick={() => onOpenPass('missoes')}
            className="flex items-center gap-1 rounded-lg border border-sky-400/50 bg-[#0b1018]/90 px-2 py-1.5 text-xs text-sky-300 shadow hover:border-sky-300 cursor-pointer shrink-0"
            title="Diamantes (Dimas)"
          >
            <Gem className="h-3.5 w-3.5 text-sky-400 shrink-0" />
            <span className="font-mono-hud font-bold">{storeProfile.crystals}</span>
            <span className="hidden md:inline text-[10px] text-sky-200/85">Dimas</span>
          </button>

          {/* Passe Ruptura */}
          <button
            type="button"
            onClick={() => onOpenPass('passe')}
            className="relative flex items-center gap-1 rounded-lg border border-purple-400/65 bg-gradient-to-r from-purple-700/50 to-amber-500/30 px-2.5 py-1.5 text-[11px] font-extrabold text-purple-100 hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer shadow"
          >
            <Ticket className="h-3.5 w-3.5 text-amber-300" />
            <span>Passe</span>
            {passAndMissionBadge > 0 && (
              <span className="rounded bg-amber-400 px-1 font-mono-hud text-[9px] font-black text-slate-950">
                {passAndMissionBadge}
              </span>
            )}
          </button>

          {/* Missões */}
          <button
            type="button"
            onClick={() => onOpenPass('missoes')}
            className="flex items-center gap-1 rounded-lg border border-sky-400/50 bg-sky-500/15 px-2.5 py-1.5 text-[11px] font-bold text-sky-200 hover:bg-sky-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Target className="h-3.5 w-3.5 text-sky-300" />
            <span className="hidden sm:inline">Missões</span>
          </button>

          {/* Dono */}
          <button
            type="button"
            onClick={isOwnerSignedIn ? onOpenOwnerPanel : onSignInAsOwner}
            className={`flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isOwnerSignedIn
                ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                : 'border-white/15 bg-[#0b1018]/90 text-slate-200 hover:border-amber-400/50'
            }`}
            title="Painel do Dono"
          >
            <Crown className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden lg:inline">{isOwnerSignedIn ? 'Painel Dono' : 'Dono'}</span>
          </button>

          {/* Música */}
          <button
            type="button"
            onClick={onToggleLobbyMusic}
            className={`flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors shrink-0 cursor-pointer ${
              lobbyMusicEnabled && !muted
                ? 'border-purple-400/55 bg-purple-500/20 text-purple-200'
                : 'border-white/15 bg-[#0b1018]/90 text-slate-300'
            }`}
            title={`Música: ${lobbyTrack.title}`}
          >
            <Music className="h-3.5 w-3.5" />
          </button>

          {/* Áudio Geral */}
          <button
            type="button"
            onClick={onToggleMute}
            className="flex items-center gap-1 rounded-lg border border-white/15 bg-[#0b1018]/90 px-2 py-1.5 text-xs text-slate-200 hover:border-amber-400/50 shrink-0 cursor-pointer"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5 text-rose-400" /> : <Volume2 className="h-3.5 w-3.5 text-amber-400" />}
          </button>
        </div>
      </header>

      {/* Área Central: Personagem 3D no centro + Gaveta Flutuante à Esquerda quando aberta */}
      <div className="relative my-auto flex flex-1 items-center justify-between min-h-0 py-2">
        {/* Gaveta Flutuante (Só abre ao clicar em Loja, Operador, Amigos ou Sala) */}
        {activeDrawer !== null && (
          <aside className="pointer-events-auto z-20 flex w-full sm:w-[390px] max-h-[62vh] sm:max-h-[70vh] flex-col rounded-2xl border border-cyan-300/25 bg-[#090e17]/95 p-3.5 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2.5 shrink-0">
              <span className="font-display text-xs sm:text-sm font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                {activeDrawer === 'shop' && <><ShoppingBag className="h-4 w-4" /> Loja Tática</>}
                {activeDrawer === 'customize' && <><Palette className="h-4 w-4" /> Customizar Operador</>}
                {activeDrawer === 'friends' && <><Users className="h-4 w-4" /> Amigos &amp; Esquadrão</>}
                {activeDrawer === 'match' && <><SlidersHorizontal className="h-4 w-4" /> Sala &amp; Configurações</>}
              </span>
              <button
                type="button"
                onClick={() => setActiveDrawer(null)}
                className="flex items-center gap-1 rounded-lg border border-white/15 bg-[#121822] px-2 py-1 text-[11px] font-semibold text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>Fechar</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 space-y-3 min-h-0">
              {activeDrawer === 'friends' && (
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
              )}

              {activeDrawer === 'shop' && (
                <>
                  {/* Banco de Diamantes */}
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
                        Missões →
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
                            ? 'Diário OK'
                            : '+10 Dimas Grátis'}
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

                  {/* Categorias da Loja */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'roupas', label: 'Roupas' },
                        { id: 'skins', label: 'Skins Arma' },
                        { id: 'barricadas', label: 'Gelo APEX' },
                      ] as const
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

                  {/* Itens */}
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
                          className={`flex items-center justify-between gap-2 rounded-xl border p-2 transition-colors ${
                            equipped
                              ? 'border-emerald-400/60 bg-emerald-500/10'
                              : isCrystalItem
                              ? 'border-cyan-400/35 bg-[#101924]'
                              : 'border-white/12 bg-[#121820]'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {item.category === 'barricadas' ? (
                              <div
                                className="flex h-10 w-12 shrink-0 flex-col items-center justify-center rounded-lg border-2 text-center shadow-inner"
                                style={{
                                  backgroundColor: item.previewHex,
                                  borderColor: item.accentHex || '#ffffff',
                                }}
                              >
                                <Snowflake className="h-3 w-3 text-slate-950/80" />
                                <span className="text-[6.5px] font-black leading-tight text-slate-950">
                                  APEX BR
                                </span>
                              </div>
                            ) : (
                              <div
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/25 shadow-inner"
                                style={{
                                  background: `linear-gradient(135deg, ${item.previewHex} 55%, ${item.accentHex || item.previewHex} 55%)`,
                                }}
                              />
                            )}

                            <div className="min-w-0">
                              <div className="flex items-center gap-1">
                                <span className="truncate text-xs font-bold text-white">
                                  {item.name}
                                </span>
                                {isCrystalItem && (
                                  <span className="shrink-0 rounded bg-sky-500/20 px-1 py-0.5 text-[9px] font-bold text-sky-300 border border-sky-400/35">
                                    Dimas
                                  </span>
                                )}
                              </div>
                              <div className="line-clamp-1 text-[10px] text-slate-400">
                                {item.description}
                              </div>
                            </div>
                          </div>

                          {unlocked ? (
                            <button
                              type="button"
                              onClick={() => onEquipShopItem(item)}
                              disabled={equipped}
                              className={`shrink-0 flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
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
                              className={`shrink-0 flex items-center gap-1 rounded-lg px-2 py-1.5 font-mono-hud text-[11px] font-bold transition-colors whitespace-nowrap ${
                                canAfford
                                  ? isCrystalItem
                                    ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300 cursor-pointer'
                                    : 'bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer'
                                  : 'bg-slate-800 text-slate-500 border border-white/10 cursor-not-allowed'
                              }`}
                            >
                              {isCrystalItem ? <Gem className="h-3 w-3" /> : <Coins className="h-3 w-3" />}
                              <span>{item.price}</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {activeDrawer === 'customize' && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-300">Aparência do Soldado</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={randomizeAppearance}
                        className="flex items-center gap-1 rounded border border-white/15 bg-[#121820] px-2 py-1 text-[11px] font-medium text-slate-200 hover:border-amber-400/50 cursor-pointer"
                      >
                        <Shuffle className="h-3 w-3 text-amber-400" />
                        <span>Aleatório</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setAppearance({ ...DEFAULT_APPEARANCE })}
                        className="flex items-center gap-1 rounded border border-white/15 bg-[#121820] px-2 py-1 text-[11px] font-medium text-slate-200 hover:border-amber-400/50 cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Padrão</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-300 mb-1">Capacete</label>
                      <select
                        value={appearance.helmetStyle}
                        onChange={(e) => updateApp('helmetStyle', e.target.value as HelmetStyle)}
                        className="w-full rounded-lg border border-white/15 bg-[#121820] px-2 py-1.5 text-xs text-white"
                      >
                        <option value="tactical_nvg">Tático NVG</option>
                        <option value="dual_nvg">Visão Noturna Dupla</option>
                        <option value="comms_cap">Boné Comms</option>
                        <option value="heavy_visor">Blindado Pesado</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-300 mb-1">Máscara</label>
                      <select
                        value={appearance.maskStyle}
                        onChange={(e) => updateApp('maskStyle', e.target.value as MaskStyle)}
                        className="w-full rounded-lg border border-white/15 bg-[#121820] px-2 py-1.5 text-xs text-white"
                      >
                        <option value="v_respirator">Respirador em V</option>
                        <option value="full_balaclava">Balaclava Completa</option>
                        <option value="open_jaw">Rosto Aberto</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <SwatchRow
                      label="Capacete"
                      value={appearance.helmetColor}
                      options={COLOR_SWATCHES.helmet}
                      onChange={(hex) => updateApp('helmetColor', hex)}
                    />
                    <SwatchRow
                      label="Visor"
                      value={appearance.visorColor}
                      options={COLOR_SWATCHES.visor}
                      onChange={(hex) => updateApp('visorColor', hex)}
                    />
                    <SwatchRow
                      label="Lenço"
                      value={appearance.scarfColor}
                      options={COLOR_SWATCHES.scarf}
                      onChange={(hex) => updateApp('scarfColor', hex)}
                    />
                    <SwatchRow
                      label="Colete"
                      value={appearance.vestColor}
                      options={COLOR_SWATCHES.vest}
                      onChange={(hex) => updateApp('vestColor', hex)}
                    />
                    <SwatchRow
                      label="Uniforme"
                      value={appearance.suitColor}
                      options={COLOR_SWATCHES.suit}
                      onChange={(hex) => updateApp('suitColor', hex)}
                    />
                    <SwatchRow
                      label="Luvas"
                      value={appearance.gloveColor}
                      options={COLOR_SWATCHES.glove}
                      onChange={(hex) => updateApp('gloveColor', hex)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 items-end">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-300 mb-1">Mochila</label>
                      <select
                        value={appearance.backpackStyle}
                        onChange={(e) => updateApp('backpackStyle', e.target.value as BackpackStyle)}
                        className="w-full rounded-lg border border-white/15 bg-[#121820] px-2 py-1.5 text-xs text-white"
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
                      className={`rounded-lg border px-2 py-1.5 text-xs font-semibold cursor-pointer ${
                        appearance.holsters
                          ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                          : 'border-white/15 bg-[#121820] text-slate-400'
                      }`}
                    >
                      Coldres: {appearance.holsters ? 'Sim' : 'Não'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-300 mb-1">Arma em Mãos</label>
                      <select
                        value={appearance.previewWeapon}
                        onChange={(e) => updateApp('previewWeapon', e.target.value as WeaponId)}
                        className="w-full rounded-lg border border-white/15 bg-[#121820] px-2 py-1.5 text-xs text-white"
                      >
                        <option value="m416">M416 Carabina</option>
                        <option value="akm">AKM 7.62</option>
                        <option value="vector">Vector .45</option>
                        <option value="spas12">SPAS-12 Tática</option>
                        <option value="awm">AWM .338 Sniper</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-300 mb-1">Pintura Arma</label>
                      <select
                        value={appearance.weaponFinish}
                        onChange={(e) => updateApp('weaponFinish', e.target.value as WeaponFinish)}
                        className="w-full rounded-lg border border-white/15 bg-[#121820] px-2 py-1.5 text-xs text-white"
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
                      Barricada de Gelo Equipada
                    </label>
                    <select
                      value={appearance.barricadeSkin}
                      onChange={(e) => updateApp('barricadeSkin', e.target.value as BarricadeSkinId)}
                      className="w-full rounded-lg border border-sky-400/35 bg-[#121820] px-2 py-1.5 text-xs text-sky-200"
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

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-medium text-slate-300">Mira Tática Inicial</span>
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
                            className={`flex items-center gap-2 rounded-xl border p-1.5 text-left transition-colors cursor-pointer ${
                              active
                                ? 'border-amber-400 bg-amber-500/15'
                                : 'border-white/12 bg-[#121820] hover:border-white/30'
                            }`}
                          >
                            <ScopeGraphic scopeId={sid} sizeClass="h-8 w-8 shrink-0" />
                            <div className="min-w-0">
                              <div className="truncate text-[11px] font-bold text-white">{sp.shortLabel}</div>
                              <div className="font-mono-hud text-[10px]" style={{ color: sp.accentHex }}>
                                {sp.zoomLabel}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {activeDrawer === 'match' && (
                <>
                  {/* Nome & Sala */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-300 mb-1">Nick</label>
                      <input
                        type="text"
                        maxLength={18}
                        value={playerName}
                        onChange={(e) => setPlayerName(e.target.value)}
                        placeholder="Seu nick"
                        className="w-full rounded-lg border border-white/15 bg-[#121820] px-2.5 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-300 mb-1">Sala Online</label>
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
                        className="w-full rounded-lg border border-white/15 bg-[#121820] px-2.5 py-1.5 font-mono-hud text-xs text-amber-300 focus:border-amber-400 focus:outline-none disabled:opacity-60"
                      />
                    </div>
                  </div>

                  {/* Plataforma */}
                  <div>
                    <span className="block text-[11px] font-medium text-slate-300 mb-1">Controles</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setControlScheme('mobile')}
                        className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-semibold cursor-pointer ${
                          controlScheme === 'mobile'
                            ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                            : 'border-white/12 bg-[#121820] text-slate-300'
                        }`}
                      >
                        <Smartphone className="h-3.5 w-3.5" />
                        <span>Mobile</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setControlScheme('emulator')}
                        className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-semibold cursor-pointer ${
                          controlScheme === 'emulator'
                            ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                            : 'border-white/12 bg-[#121820] text-slate-300'
                        }`}
                      >
                        <Monitor className="h-3.5 w-3.5" />
                        <span>Emulador</span>
                      </button>
                    </div>

                    {controlScheme === 'emulator' ? (
                      <button
                        type="button"
                        onClick={onOpenPcControls}
                        className="mt-1.5 flex w-full items-center justify-between rounded-lg border border-sky-400/45 bg-sky-500/10 px-2.5 py-1.5 text-xs font-semibold text-sky-200 cursor-pointer"
                      >
                        <span className="flex items-center gap-1.5">
                          <Keyboard className="h-3.5 w-3.5 text-sky-300" />
                          Configurar Teclado PC
                        </span>
                        <span className="text-[10px] font-bold">Editar</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onOpenMobileHudEditor}
                        className="mt-1.5 flex w-full items-center justify-between rounded-lg border border-amber-400/45 bg-amber-500/10 px-2.5 py-1.5 text-xs font-semibold text-amber-200 cursor-pointer"
                      >
                        <span className="flex items-center gap-1.5">
                          <Move className="h-3.5 w-3.5 text-amber-300" />
                          Personalizar HUD Touch
                        </span>
                        <span className="text-[10px] font-bold">Editar</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={onToggleVibration}
                      className={`mt-1.5 flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${
                        vibrationEnabled
                          ? 'border-amber-400/55 bg-amber-500/12 text-amber-200'
                          : 'border-white/12 bg-[#121820] text-slate-300'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 font-semibold">
                        <Vibrate className="h-3.5 w-3.5" />
                        Vibração ao Sofrer Dano
                      </span>
                      <span className="font-mono-hud text-[10px] font-bold">
                        {vibrationEnabled ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>

                  {/* FPS */}
                  <div>
                    <span className="block text-[11px] font-medium text-slate-300 mb-1">FPS</span>
                    <div className="grid grid-cols-4 gap-1">
                      {FPS_PRESETS.map((fpsOpt) => (
                        <button
                          key={fpsOpt.value}
                          type="button"
                          onClick={() => setTargetFps(fpsOpt.value)}
                          className={`rounded-lg border py-1 text-center cursor-pointer ${
                            targetFps === fpsOpt.value
                              ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300'
                              : 'border-white/12 bg-[#121820] text-slate-300'
                          }`}
                        >
                          <div className="font-mono-hud text-xs font-bold">{fpsOpt.value}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Gráficos */}
                  <div>
                    <span className="block text-[11px] font-medium text-slate-300 mb-1">
                      Gráficos ({qualityLabel})
                    </span>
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
                          className={`rounded-lg border py-1.5 text-[10px] font-semibold cursor-pointer ${
                            quality === q.id
                              ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                              : 'border-white/12 bg-[#121820] text-slate-300'
                          }`}
                        >
                          {q.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Resolução MSI 5 */}
                  <div>
                    <label className="block text-[11px] font-medium text-slate-300 mb-1">
                      Resolução MSI 5 ({activeRes.dpiLabel})
                    </label>
                    <select
                      value={resolutionId}
                      onChange={(e) => setResolutionId(e.target.value as MsiResolutionId)}
                      className="w-full rounded-lg border border-white/15 bg-[#121820] px-2.5 py-1.5 text-xs text-white"
                    >
                      {MSI5_RESOLUTIONS.map((preset) => (
                        <option key={preset.id} value={preset.id}>
                          {preset.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Música IA */}
                  <div className="rounded-xl border border-purple-400/35 bg-[#131124] p-2 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-purple-200 truncate">{lobbyTrack.title}</span>
                      <button
                        type="button"
                        onClick={onToggleLobbyMusic}
                        className="rounded border border-white/15 px-2 py-0.5 text-[10px] font-bold text-slate-200 cursor-pointer"
                      >
                        {lobbyMusicEnabled && !muted ? 'Pausar' : 'Tocar'}
                      </button>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={lobbyMusicVolume}
                      onChange={(e) => onChangeLobbyMusicVolume(parseFloat(e.target.value))}
                      className="w-full accent-purple-400 h-1.5 cursor-pointer"
                    />
                    <div className="grid grid-cols-2 gap-1">
                      {LOBBY_MUSIC_VIBES.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setMusicVibe(v.id)}
                          className={`rounded border px-1.5 py-1 text-[10px] truncate cursor-pointer ${
                            musicVibe === v.id
                              ? 'border-purple-400 bg-purple-500/25 text-purple-100'
                              : 'border-white/10 bg-[#121820] text-slate-300'
                          }`}
                        >
                          {v.label}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        maxLength={120}
                        value={musicPrompt}
                        onChange={(e) => setMusicPrompt(e.target.value)}
                        placeholder="Tema opcional..."
                        className="flex-1 min-w-0 rounded border border-white/15 bg-[#101620] px-2 py-1 text-[11px] text-white"
                      />
                      <button
                        type="button"
                        disabled={lobbyMusicGenerating}
                        onClick={() => onGenerateAiLobbyMusic(musicVibe, musicPrompt)}
                        className="flex items-center gap-1 rounded bg-purple-500 px-2 py-1 text-[10px] font-bold text-slate-950 cursor-pointer"
                      >
                        <Wand2 className="h-3 w-3" />
                        <span>{lobbyMusicGenerating ? '...' : 'IA'}</span>
                      </button>
                    </div>
                    {lobbyMusicError && (
                      <div className="text-[10px] text-rose-300">{lobbyMusicError}</div>
                    )}
                  </div>

                  {/* ZIP Dono */}
                  <button
                    type="button"
                    disabled={ownerZipBusy}
                    onClick={onQuickOwnerZip}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-sky-400/45 bg-sky-500/15 py-1.5 text-[11px] font-bold text-sky-200 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{ownerZipBusy ? 'Gerando ZIP...' : 'Baixar ZIP do Projeto'}</span>
                  </button>
                </>
              )}
            </div>
          </aside>
        )}

        {/* Zona Livre Central para Girar o Soldado 3D 360° */}
        <div
          className="pointer-events-auto flex flex-1 h-full items-end justify-center pb-2 cursor-grab active:cursor-grabbing"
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
          <span className="rounded-full bg-[#0a0e15]/75 border border-white/15 px-3 py-1 text-[10px] sm:text-[11px] text-slate-200 backdrop-blur-sm">
            Arraste para girar o soldado 360°
          </span>
        </div>
      </div>

      {/* Banner de Convite de Esquadrão Flutuante */}
      {incomingInvites.length > 0 && (
        <div className="pointer-events-auto mb-2 self-start flex items-center gap-2 rounded-xl border border-amber-400/60 bg-[#0d131f]/95 px-3 py-1.5 shadow-lg">
          <span className="text-[11px] font-bold text-amber-200">
            Convite de {incomingInvites[0].fromName} ({incomingInvites[0].roomId})
          </span>
          <button
            type="button"
            onClick={() => {
              onRespondInvite(incomingInvites[0].id, true);
              setActiveDrawer('friends');
            }}
            className="rounded bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-slate-950 cursor-pointer"
          >
            Aceitar
          </button>
          <button
            type="button"
            onClick={() => onRespondInvite(incomingInvites[0].id, false)}
            className="rounded border border-white/15 px-1.5 py-0.5 text-[10px] text-slate-300 cursor-pointer"
          >
            X
          </button>
        </div>
      )}

      {/* Barra Inferior Estilo Free Fire: Loja + Menus na Esquerda | Botão Entrar na Partida na Direita */}
      <footer className="pointer-events-auto flex flex-wrap items-end justify-between gap-2 sm:gap-3">
        {/* Esquerda: Loja + Operador + Amigos + Sala + Auto FPS */}
        <div className="flex flex-col gap-1.5">
          {/* Linha de botões compactos na esquerda */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/15 bg-[#090e17]/90 p-1.5 backdrop-blur-md shadow-xl">
            <button
              type="button"
              onClick={() => toggleDrawer('shop')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                activeDrawer === 'shop'
                  ? 'bg-sky-400 text-slate-950 shadow'
                  : 'bg-[#131b29] text-sky-200 border border-sky-400/35 hover:bg-sky-500/20'
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Loja</span>
            </button>

            <button
              type="button"
              onClick={() => toggleDrawer('customize')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                activeDrawer === 'customize'
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              <span>Operador</span>
            </button>

            <button
              type="button"
              onClick={() => toggleDrawer('friends')}
              className={`relative flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                activeDrawer === 'friends'
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Amigos</span>
              {incomingInvites.length > 0 && (
                <span className="rounded bg-emerald-500 px-1 font-mono-hud text-[9px] font-bold text-slate-950">
                  {incomingInvites.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleDrawer('match')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                activeDrawer === 'match'
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Sala</span>
            </button>
          </div>

          {/* Barra compacta Otimização Turbo (Auto FPS) */}
          <button
            type="button"
            onClick={() => setAutoOptimize(!autoOptimize)}
            className={`flex items-center justify-between gap-3 rounded-lg border px-2.5 py-1 text-left transition-colors cursor-pointer backdrop-blur-md ${
              autoOptimize
                ? 'border-emerald-400/55 bg-[#091714]/90 text-emerald-200'
                : 'border-white/12 bg-[#090e17]/85 text-slate-300'
            }`}
          >
            <span className="flex items-center gap-1.5 text-[11px] font-semibold">
              <Zap className={`h-3.5 w-3.5 ${autoOptimize ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span>Otimização Turbo (Auto FPS)</span>
            </span>
            <span
              className={`rounded px-1.5 py-0.5 font-mono-hud text-[10px] font-bold ${
                autoOptimize ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-300'
              }`}
            >
              {autoOptimize ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>

        {/* Direita: Seletor rápido de Sala + Botão Entrar na Partida Online */}
        <div className="flex flex-col items-end gap-1.5 ml-auto">
          {/* Mini seletor de sala + status Squad */}
          <div className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#090e17]/90 px-2.5 py-1 backdrop-blur-md">
            <span className="text-[10px] font-semibold text-slate-400">SALA:</span>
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
              className="w-20 sm:w-24 bg-transparent font-mono-hud text-xs font-bold text-amber-300 focus:outline-none disabled:opacity-70"
            />
            <span className="text-[10px] text-slate-500">|</span>
            <span className="font-mono-hud text-[10px] font-bold text-emerald-300">
              {targetFps} FPS
            </span>
            {squad && (
              <>
                <span className="text-[10px] text-slate-500">|</span>
                <button
                  type="button"
                  onClick={onLeaveSquad}
                  className="text-[10px] font-bold text-rose-300 hover:underline cursor-pointer"
                >
                  Sair Squad
                </button>
              </>
            )}
          </div>

          {/* Botão Principal Compacto na Direita */}
          {isSquadMember ? (
            <button
              type="button"
              onClick={() => {
                const me = squad?.members.find((m) => m.uid === selfUid);
                onToggleReady(!(me?.ready ?? false));
              }}
              className={`flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-display text-xs sm:text-sm font-black uppercase tracking-wide transition-all shadow-lg cursor-pointer ${
                squad?.members.find((m) => m.uid === selfUid)?.ready
                  ? 'border border-emerald-400/70 bg-emerald-500/25 text-emerald-200'
                  : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
              }`}
            >
              <Users className="h-4 w-4" />
              <span>
                {squad?.members.find((m) => m.uid === selfUid)?.ready
                  ? `Pronto · Aguardando ${squadLeaderName}`
                  : 'Confirmar Pronto'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartMatch}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 px-5 sm:px-6 py-2.5 sm:py-3 font-display text-xs sm:text-sm font-black uppercase tracking-wide text-slate-950 hover:brightness-110 active:scale-[0.98] transition-all shadow-lg shadow-amber-500/35 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>
                {squad
                  ? `Iniciar Squad (${squad.members.length}/4)`
                  : 'Entrar na Partida Online'}
              </span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

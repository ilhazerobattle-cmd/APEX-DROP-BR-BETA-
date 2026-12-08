// terrain.js — GERADO a partir de src/shared/worldData.ts (transpilado com tsc).
// É o terreno EXATO do jogo (colinas, estradas, base das casas, costa).
// Não editar à mão: se o mapa mudar, gere de novo a partir de worldData.ts.
// O server.js importa daqui groundHeightAt() e HOUSES para posicionar
// bots, veículos e loot no chão e para o teste de linha de visão dos bots.
export const ISLAND_RADIUS = 218;
export const WATER_LEVEL = -1.6;
export const HOUSES = [
    {
        id: 'house_villa_center',
        name: 'Vila Central',
        style: 'villa',
        x: -16,
        z: 10,
        width: 14,
        depth: 11,
        wallHeight: 3.8,
        wallColor: 0xe6dcc8,
        roofColor: 0x8c3b2b,
        floorColor: 0x6b4c35,
        doors: [
            { side: 'S', offset: 0, width: 2.4, height: 2.6 },
            { side: 'E', offset: -1.5, width: 2.2, height: 2.6 },
        ],
        windows: [
            { side: 'N', offset: -3.2, width: 2.2, sillHeight: 1.0, height: 1.4 },
            { side: 'N', offset: 3.2, width: 2.2, sillHeight: 1.0, height: 1.4 },
            { side: 'W', offset: 0, width: 2.4, sillHeight: 1.0, height: 1.4 },
        ],
        interiorDivider: 'x',
    },
    {
        id: 'house_cafe_center',
        name: 'Armazém Urbano',
        style: 'warehouse',
        x: 18,
        z: -12,
        width: 13,
        depth: 10,
        wallHeight: 4.1,
        wallColor: 0x9aa5b1,
        roofColor: 0x334155,
        floorColor: 0x525866,
        doors: [
            { side: 'W', offset: 0, width: 2.8, height: 2.8 },
            { side: 'S', offset: 2.5, width: 2.4, height: 2.7 },
        ],
        windows: [
            { side: 'N', offset: 0, width: 3.0, sillHeight: 1.2, height: 1.3 },
            { side: 'E', offset: 0, width: 2.6, sillHeight: 1.2, height: 1.3 },
        ],
    },
    {
        id: 'house_barracks_north',
        name: 'Base Militar Norte',
        style: 'barracks',
        x: -4,
        z: -108,
        width: 16,
        depth: 11,
        wallHeight: 3.9,
        wallColor: 0x6b7265,
        roofColor: 0x2f362d,
        floorColor: 0x4b524a,
        doors: [
            { side: 'S', offset: -3.5, width: 2.5, height: 2.7 },
            { side: 'S', offset: 3.5, width: 2.5, height: 2.7 },
            { side: 'N', offset: 0, width: 2.5, height: 2.7 },
        ],
        windows: [
            { side: 'E', offset: 0, width: 2.6, sillHeight: 1.1, height: 1.3 },
            { side: 'W', offset: 0, width: 2.6, sillHeight: 1.1, height: 1.3 },
        ],
        interiorDivider: 'z',
    },
    {
        id: 'house_harbor_south',
        name: 'Porto Sul',
        style: 'warehouse',
        x: 16,
        z: 116,
        width: 15,
        depth: 12,
        wallHeight: 4.2,
        wallColor: 0x7c8a99,
        roofColor: 0x1e3a5f,
        floorColor: 0x475569,
        doors: [
            { side: 'N', offset: 0, width: 3.0, height: 2.8 },
            { side: 'W', offset: 2.0, width: 2.5, height: 2.7 },
        ],
        windows: [
            { side: 'S', offset: -3.0, width: 2.4, sillHeight: 1.1, height: 1.3 },
            { side: 'S', offset: 3.0, width: 2.4, sillHeight: 1.1, height: 1.3 },
            { side: 'E', offset: 0, width: 2.4, sillHeight: 1.1, height: 1.3 },
        ],
    },
    {
        id: 'house_farm_west',
        name: 'Fazenda Oeste',
        style: 'cabin',
        x: -112,
        z: -14,
        width: 12,
        depth: 10,
        wallHeight: 3.6,
        wallColor: 0x8b6343,
        roofColor: 0x5c2e1f,
        floorColor: 0x5c4028,
        doors: [
            { side: 'E', offset: 0, width: 2.4, height: 2.6 },
            { side: 'S', offset: -2.0, width: 2.2, height: 2.6 },
        ],
        windows: [
            { side: 'N', offset: 0, width: 2.4, sillHeight: 1.0, height: 1.3 },
            { side: 'W', offset: 0, width: 2.4, sillHeight: 1.0, height: 1.3 },
        ],
    },
    {
        id: 'house_east_outpost',
        name: 'Posto Leste',
        style: 'villa',
        x: 112,
        z: 18,
        width: 12,
        depth: 10,
        wallHeight: 3.7,
        wallColor: 0xd9cdb8,
        roofColor: 0x7a3324,
        floorColor: 0x6b4c35,
        doors: [
            { side: 'W', offset: 0, width: 2.4, height: 2.6 },
            { side: 'N', offset: 2.0, width: 2.2, height: 2.6 },
        ],
        windows: [
            { side: 'E', offset: 0, width: 2.4, sillHeight: 1.0, height: 1.3 },
            { side: 'S', offset: 0, width: 2.4, sillHeight: 1.0, height: 1.3 },
        ],
    },
    {
        id: 'house_hill_cabin',
        name: 'Mirante Colina',
        style: 'cabin',
        x: 78,
        z: -86,
        width: 11,
        depth: 9,
        wallHeight: 3.6,
        wallColor: 0x7c583a,
        roofColor: 0x3b2f2f,
        floorColor: 0x593d25,
        doors: [
            { side: 'S', offset: 0, width: 2.3, height: 2.6 },
        ],
        windows: [
            { side: 'N', offset: 0, width: 2.2, sillHeight: 1.0, height: 1.3 },
            { side: 'E', offset: 0, width: 2.0, sillHeight: 1.0, height: 1.3 },
            { side: 'W', offset: 0, width: 2.0, sillHeight: 1.0, height: 1.3 },
        ],
    },
];
export const ROADS = [
    { x1: 0, z1: -145, x2: 0, z2: 145, width: 8.5 },
    { x1: -145, z1: 0, x2: 145, z2: 0, width: 8.5 },
    { x1: 0, z1: -86, x2: 78, z2: -86, width: 6.5 },
    { x1: 0, z1: 116, x2: 16, z2: 116, width: 6.5 },
];
export const INITIAL_VEHICLES = [
    { id: 'veh_suv_center', type: 'suv', x: 6, z: 12, yaw: -Math.PI * 0.25 },
    { id: 'veh_sedan_north', type: 'sedan', x: -8, z: -84, yaw: Math.PI },
    { id: 'veh_buggy_east', type: 'buggy', x: 88, z: 6, yaw: -Math.PI * 0.5 },
    { id: 'veh_jeep_west', type: 'jeep', x: -86, z: -6, yaw: Math.PI * 0.5 },
    { id: 'veh_buggy_south', type: 'buggy', x: -6, z: 96, yaw: 0 },
];
export const LOOT_SPAWNS = [
    // Vila Central (-16, 10)
    { id: 'loot_1', x: -19, z: 9, insideHouseId: 'house_villa_center', kind: 'weapon', weaponId: 'm416' },
    { id: 'loot_2', x: -13, z: 12, insideHouseId: 'house_villa_center', kind: 'medkit' },
    { id: 'loot_3', x: -15, z: 7, insideHouseId: 'house_villa_center', kind: 'armor' },
    { id: 'loot_gelo_1', x: -18, z: 12, insideHouseId: 'house_villa_center', kind: 'gelo' },
    { id: 'loot_frag_1', x: -12, z: 9, insideHouseId: 'house_villa_center', kind: 'frag' },
    // Café Central (18, -12)
    { id: 'loot_4', x: 16, z: -13, insideHouseId: 'house_cafe_center', kind: 'weapon', weaponId: 'spas12' },
    { id: 'loot_5', x: 21, z: -10, insideHouseId: 'house_cafe_center', kind: 'weapon', weaponId: 'vector' },
    { id: 'loot_6', x: 18, z: -14, insideHouseId: 'house_cafe_center', kind: 'ammo' },
    { id: 'loot_smoke_1', x: 15, z: -10, insideHouseId: 'house_cafe_center', kind: 'smoke' },
    { id: 'loot_uav_1', x: 20, z: -14, insideHouseId: 'house_cafe_center', kind: 'uav' },
    // Quartel Norte (-4, -108)
    { id: 'loot_7', x: -8, z: -108, insideHouseId: 'house_barracks_north', kind: 'weapon', weaponId: 'akm' },
    { id: 'loot_8', x: 0, z: -108, insideHouseId: 'house_barracks_north', kind: 'weapon', weaponId: 'awm' },
    { id: 'loot_9', x: -4, z: -105, insideHouseId: 'house_barracks_north', kind: 'armor' },
    { id: 'loot_10', x: -4, z: -111, insideHouseId: 'house_barracks_north', kind: 'medkit' },
    { id: 'loot_gelo_2', x: -1, z: -111, insideHouseId: 'house_barracks_north', kind: 'gelo' },
    { id: 'loot_frag_2', x: -8, z: -105, insideHouseId: 'house_barracks_north', kind: 'frag' },
    { id: 'loot_uav_2', x: 1, z: -105, insideHouseId: 'house_barracks_north', kind: 'uav' },
    // Porto Sul (16, 116)
    { id: 'loot_11', x: 13, z: 116, insideHouseId: 'house_harbor_south', kind: 'weapon', weaponId: 'm416' },
    { id: 'loot_12', x: 19, z: 118, insideHouseId: 'house_harbor_south', kind: 'weapon', weaponId: 'spas12' },
    { id: 'loot_13', x: 16, z: 113, insideHouseId: 'house_harbor_south', kind: 'medkit' },
    { id: 'loot_14', x: 18, z: 113, insideHouseId: 'house_harbor_south', kind: 'armor' },
    { id: 'loot_smoke_2', x: 13, z: 119, insideHouseId: 'house_harbor_south', kind: 'smoke' },
    // Fazenda Oeste (-112, -14)
    { id: 'loot_15', x: -114, z: -14, insideHouseId: 'house_farm_west', kind: 'weapon', weaponId: 'akm' },
    { id: 'loot_16', x: -109, z: -12, insideHouseId: 'house_farm_west', kind: 'armor' },
    { id: 'loot_17', x: -111, z: -16, insideHouseId: 'house_farm_west', kind: 'medkit' },
    { id: 'loot_gelo_3', x: -114, z: -11, insideHouseId: 'house_farm_west', kind: 'gelo' },
    { id: 'loot_frag_3', x: -109, z: -16, insideHouseId: 'house_farm_west', kind: 'frag' },
    // Posto Leste (112, 18)
    { id: 'loot_18', x: 110, z: 18, insideHouseId: 'house_east_outpost', kind: 'weapon', weaponId: 'vector' },
    { id: 'loot_19', x: 114, z: 20, insideHouseId: 'house_east_outpost', kind: 'medkit' },
    { id: 'loot_20', x: 112, z: 16, insideHouseId: 'house_east_outpost', kind: 'ammo' },
    { id: 'loot_smoke_3', x: 115, z: 16, insideHouseId: 'house_east_outpost', kind: 'smoke' },
    { id: 'loot_uav_3', x: 109, z: 20, insideHouseId: 'house_east_outpost', kind: 'uav' },
    // Mirante Colina (78, -86)
    { id: 'loot_21', x: 78, z: -86, insideHouseId: 'house_hill_cabin', kind: 'weapon', weaponId: 'awm' },
    { id: 'loot_22', x: 75, z: -84, insideHouseId: 'house_hill_cabin', kind: 'medkit' },
    { id: 'loot_gelo_4', x: 80, z: -88, insideHouseId: 'house_hill_cabin', kind: 'gelo' },
    { id: 'loot_frag_4', x: 76, z: -88, insideHouseId: 'house_hill_cabin', kind: 'frag' },
    // Caches externos táticos
    { id: 'loot_23', x: 8, z: -48, kind: 'weapon', weaponId: 'vector' },
    { id: 'loot_24', x: -52, z: 6, kind: 'weapon', weaponId: 'm416' },
    { id: 'loot_25', x: 54, z: -6, kind: 'medkit' },
    { id: 'loot_26', x: -8, z: 58, kind: 'armor' },
    { id: 'loot_27', x: -64, z: -62, kind: 'weapon', weaponId: 'akm' },
    { id: 'loot_28', x: 64, z: 62, kind: 'weapon', weaponId: 'spas12' },
    { id: 'loot_gelo_5', x: 5, z: 6, kind: 'gelo' },
    { id: 'loot_frag_5', x: -6, z: -8, kind: 'frag' },
    { id: 'loot_smoke_4', x: 42, z: 42, kind: 'smoke' },
    { id: 'loot_uav_4', x: -46, z: 46, kind: 'uav' },
];
export const JUMP_PADS = [
    { id: 'jpad_center_n', x: 6, z: -26, yaw: 0, label: 'Jump Pad Central' },
    { id: 'jpad_center_s', x: -8, z: 32, yaw: Math.PI, label: 'Jump Pad Sul' },
    { id: 'jpad_north', x: 18, z: -96, yaw: Math.PI * 0.8, label: 'Jump Pad Quartel' },
    { id: 'jpad_south', x: -16, z: 102, yaw: -Math.PI * 0.15, label: 'Jump Pad Porto' },
    { id: 'jpad_west', x: -88, z: 22, yaw: -Math.PI * 0.5, label: 'Jump Pad Oeste' },
    { id: 'jpad_east', x: 86, z: -24, yaw: Math.PI * 0.5, label: 'Jump Pad Leste' },
];
export const CANYON_HOUSES = [
    {
        id: 'canyon_oasis_station',
        name: 'Estação Oásis',
        style: 'villa',
        x: -14,
        z: -18,
        width: 14,
        depth: 11,
        wallHeight: 3.8,
        wallColor: 0xdfb98f,
        roofColor: 0x9a3412,
        floorColor: 0x7c5a3e,
        doors: [
            { side: 'S', offset: 0, width: 2.5, height: 2.6 },
            { side: 'E', offset: 1.0, width: 2.3, height: 2.6 },
        ],
        windows: [
            { side: 'N', offset: -3.0, width: 2.2, sillHeight: 1.0, height: 1.4 },
            { side: 'N', offset: 3.0, width: 2.2, sillHeight: 1.0, height: 1.4 },
            { side: 'W', offset: 0, width: 2.4, sillHeight: 1.0, height: 1.4 },
        ],
        interiorDivider: 'x',
    },
    {
        id: 'canyon_east_hangar',
        name: 'Hangar Cânion',
        style: 'warehouse',
        x: 24,
        z: 24,
        width: 15,
        depth: 11,
        wallHeight: 4.2,
        wallColor: 0xc29b70,
        roofColor: 0x78350f,
        floorColor: 0x57534e,
        doors: [
            { side: 'W', offset: 0, width: 3.0, height: 2.8 },
            { side: 'N', offset: -2.5, width: 2.5, height: 2.7 },
        ],
        windows: [
            { side: 'S', offset: 0, width: 3.0, sillHeight: 1.2, height: 1.3 },
            { side: 'E', offset: 0, width: 2.6, sillHeight: 1.2, height: 1.3 },
        ],
    },
    {
        id: 'canyon_refinery',
        name: 'Refinaria Norte',
        style: 'warehouse',
        x: 6,
        z: -104,
        width: 16,
        depth: 12,
        wallHeight: 4.3,
        wallColor: 0x9c7860,
        roofColor: 0x451a03,
        floorColor: 0x44403c,
        doors: [
            { side: 'S', offset: -3.2, width: 2.6, height: 2.8 },
            { side: 'S', offset: 3.2, width: 2.6, height: 2.8 },
            { side: 'W', offset: 0, width: 2.5, height: 2.7 },
        ],
        windows: [
            { side: 'N', offset: 0, width: 3.0, sillHeight: 1.2, height: 1.3 },
            { side: 'E', offset: 0, width: 2.6, sillHeight: 1.2, height: 1.3 },
        ],
    },
    {
        id: 'canyon_south_bunker',
        name: 'Bunker Sul',
        style: 'barracks',
        x: -12,
        z: 112,
        width: 15,
        depth: 11,
        wallHeight: 3.9,
        wallColor: 0xa89178,
        roofColor: 0x574c41,
        floorColor: 0x44403c,
        doors: [
            { side: 'N', offset: 0, width: 2.8, height: 2.7 },
            { side: 'E', offset: 0, width: 2.4, height: 2.7 },
        ],
        windows: [
            { side: 'S', offset: -3.0, width: 2.4, sillHeight: 1.1, height: 1.3 },
            { side: 'S', offset: 3.0, width: 2.4, sillHeight: 1.1, height: 1.3 },
            { side: 'W', offset: 0, width: 2.4, sillHeight: 1.1, height: 1.3 },
        ],
        interiorDivider: 'z',
    },
    {
        id: 'canyon_fort_rubro',
        name: 'Forte Rubro',
        style: 'barracks',
        x: 112,
        z: -16,
        width: 15,
        depth: 11,
        wallHeight: 4.0,
        wallColor: 0xb4533c,
        roofColor: 0x431407,
        floorColor: 0x5c4033,
        doors: [
            { side: 'W', offset: -2.0, width: 2.5, height: 2.7 },
            { side: 'W', offset: 2.2, width: 2.5, height: 2.7 },
            { side: 'S', offset: 0, width: 2.4, height: 2.7 },
        ],
        windows: [
            { side: 'N', offset: 0, width: 2.8, sillHeight: 1.1, height: 1.3 },
            { side: 'E', offset: 0, width: 2.6, sillHeight: 1.1, height: 1.3 },
        ],
        interiorDivider: 'z',
    },
    {
        id: 'canyon_dune_outpost',
        name: 'Posto Duna',
        style: 'cabin',
        x: -110,
        z: 16,
        width: 12,
        depth: 10,
        wallHeight: 3.6,
        wallColor: 0xb68657,
        roofColor: 0x713f12,
        floorColor: 0x6b4c35,
        doors: [
            { side: 'E', offset: 0, width: 2.4, height: 2.6 },
            { side: 'N', offset: -2.0, width: 2.2, height: 2.6 },
        ],
        windows: [
            { side: 'S', offset: 0, width: 2.4, sillHeight: 1.0, height: 1.3 },
            { side: 'W', offset: 0, width: 2.4, sillHeight: 1.0, height: 1.3 },
        ],
    },
    {
        id: 'canyon_mesa_lookout',
        name: 'Mirante Mesa',
        style: 'villa',
        x: -82,
        z: -78,
        width: 12,
        depth: 10,
        wallHeight: 3.7,
        wallColor: 0xd6b08c,
        roofColor: 0x7c2d12,
        floorColor: 0x78553a,
        doors: [
            { side: 'S', offset: 0, width: 2.4, height: 2.6 },
            { side: 'E', offset: 0, width: 2.2, height: 2.6 },
        ],
        windows: [
            { side: 'N', offset: 0, width: 2.4, sillHeight: 1.0, height: 1.3 },
            { side: 'W', offset: 0, width: 2.4, sillHeight: 1.0, height: 1.3 },
        ],
    },
];
export const CANYON_ROADS = [
    { x1: 0, z1: -142, x2: 0, z2: 142, width: 8.5 },
    { x1: -142, z1: 0, x2: 142, z2: 0, width: 8.5 },
    { x1: 0, z1: -78, x2: -82, z2: -78, width: 6.5 },
    { x1: 0, z1: 24, x2: 24, z2: 24, width: 6.5 },
];
export const CANYON_VEHICLES = [
    { id: 'cveh_buggy_center', type: 'buggy', x: 7, z: -12, yaw: Math.PI * 0.25 },
    { id: 'cveh_jeep_east', type: 'jeep', x: 88, z: -6, yaw: -Math.PI * 0.5 },
    { id: 'cveh_suv_west', type: 'suv', x: -88, z: 6, yaw: Math.PI * 0.5 },
    { id: 'cveh_sedan_north', type: 'sedan', x: -8, z: -88, yaw: Math.PI },
    { id: 'cveh_buggy_south', type: 'buggy', x: 8, z: 96, yaw: 0 },
];
export const CANYON_LOOT_SPAWNS = [
    // Estação Oásis
    { id: 'cloot_1', x: -17, z: -18, insideHouseId: 'canyon_oasis_station', kind: 'weapon', weaponId: 'm416' },
    { id: 'cloot_2', x: -11, z: -20, insideHouseId: 'canyon_oasis_station', kind: 'medkit' },
    { id: 'cloot_3', x: -13, z: -15, insideHouseId: 'canyon_oasis_station', kind: 'armor' },
    { id: 'cloot_gelo_1', x: -15, z: -14, insideHouseId: 'canyon_oasis_station', kind: 'gelo' },
    // Hangar Cânion
    { id: 'cloot_4', x: 24, z: 24, insideHouseId: 'canyon_east_hangar', kind: 'weapon', weaponId: 'spas12' },
    { id: 'cloot_5', x: 27, z: 26, insideHouseId: 'canyon_east_hangar', kind: 'weapon', weaponId: 'vector' },
    { id: 'cloot_6', x: 21, z: 22, insideHouseId: 'canyon_east_hangar', kind: 'ammo' },
    { id: 'cloot_gelo_2', x: 23, z: 27, insideHouseId: 'canyon_east_hangar', kind: 'gelo' },
    // Refinaria Norte
    { id: 'cloot_7', x: 3, z: -104, insideHouseId: 'canyon_refinery', kind: 'weapon', weaponId: 'akm' },
    { id: 'cloot_8', x: 9, z: -104, insideHouseId: 'canyon_refinery', kind: 'weapon', weaponId: 'awm' },
    { id: 'cloot_9', x: 6, z: -101, insideHouseId: 'canyon_refinery', kind: 'armor' },
    { id: 'cloot_10', x: 6, z: -107, insideHouseId: 'canyon_refinery', kind: 'medkit' },
    { id: 'cloot_gelo_3', x: 9, z: -107, insideHouseId: 'canyon_refinery', kind: 'gelo' },
    // Bunker Sul
    { id: 'cloot_11', x: -12, z: 112, insideHouseId: 'canyon_south_bunker', kind: 'weapon', weaponId: 'm416' },
    { id: 'cloot_12', x: -15, z: 114, insideHouseId: 'canyon_south_bunker', kind: 'weapon', weaponId: 'spas12' },
    { id: 'cloot_13', x: -9, z: 110, insideHouseId: 'canyon_south_bunker', kind: 'medkit' },
    { id: 'cloot_14', x: -14, z: 109, insideHouseId: 'canyon_south_bunker', kind: 'armor' },
    // Forte Rubro
    { id: 'cloot_15', x: 112, z: -16, insideHouseId: 'canyon_fort_rubro', kind: 'weapon', weaponId: 'akm' },
    { id: 'cloot_16', x: 115, z: -14, insideHouseId: 'canyon_fort_rubro', kind: 'armor' },
    { id: 'cloot_17', x: 109, z: -18, insideHouseId: 'canyon_fort_rubro', kind: 'medkit' },
    { id: 'cloot_gelo_4', x: 112, z: -19, insideHouseId: 'canyon_fort_rubro', kind: 'gelo' },
    // Posto Duna
    { id: 'cloot_18', x: -110, z: 16, insideHouseId: 'canyon_dune_outpost', kind: 'weapon', weaponId: 'vector' },
    { id: 'cloot_19', x: -112, z: 18, insideHouseId: 'canyon_dune_outpost', kind: 'medkit' },
    { id: 'cloot_20', x: -108, z: 14, insideHouseId: 'canyon_dune_outpost', kind: 'ammo' },
    // Mirante Mesa
    { id: 'cloot_21', x: -82, z: -78, insideHouseId: 'canyon_mesa_lookout', kind: 'weapon', weaponId: 'awm' },
    { id: 'cloot_22', x: -84, z: -76, insideHouseId: 'canyon_mesa_lookout', kind: 'medkit' },
    { id: 'cloot_gelo_5', x: -80, z: -80, insideHouseId: 'canyon_mesa_lookout', kind: 'gelo' },
    // Outdoor canyon caches
    { id: 'cloot_23', x: 6, z: -48, kind: 'weapon', weaponId: 'vector' },
    { id: 'cloot_24', x: -52, z: -6, kind: 'weapon', weaponId: 'm416' },
    { id: 'cloot_25', x: 54, z: 6, kind: 'medkit' },
    { id: 'cloot_26', x: 8, z: 58, kind: 'armor' },
    { id: 'cloot_27', x: 62, z: -58, kind: 'weapon', weaponId: 'akm' },
    { id: 'cloot_28', x: -62, z: 62, kind: 'weapon', weaponId: 'spas12' },
    { id: 'cloot_gelo_6', x: -6, z: 12, kind: 'gelo' },
    { id: 'cloot_frag_1', x: -12, z: -17, insideHouseId: 'canyon_oasis_station', kind: 'frag' },
    { id: 'cloot_smoke_1', x: 25, z: 21, insideHouseId: 'canyon_east_hangar', kind: 'smoke' },
    { id: 'cloot_uav_1', x: 4, z: -107, insideHouseId: 'canyon_refinery', kind: 'uav' },
    { id: 'cloot_frag_2', x: 114, z: -17, insideHouseId: 'canyon_fort_rubro', kind: 'frag' },
    { id: 'cloot_smoke_2', x: -10, z: 114, insideHouseId: 'canyon_south_bunker', kind: 'smoke' },
    { id: 'cloot_uav_2', x: -83, z: -80, insideHouseId: 'canyon_mesa_lookout', kind: 'uav' },
    { id: 'cloot_frag_3', x: 14, z: -4, kind: 'frag' },
    { id: 'cloot_smoke_3', x: -34, z: 28, kind: 'smoke' },
];
export const CANYON_JUMP_PADS = [
    { id: 'cjpad_center', x: 12, z: -22, yaw: 0, label: 'Jump Pad Oásis' },
    { id: 'cjpad_south', x: -14, z: 38, yaw: Math.PI, label: 'Jump Pad Sul' },
    { id: 'cjpad_north', x: -18, z: -92, yaw: Math.PI * 0.85, label: 'Jump Pad Refinaria' },
    { id: 'cjpad_bunker', x: 20, z: 98, yaw: -Math.PI * 0.2, label: 'Jump Pad Bunker' },
    { id: 'cjpad_west', x: -86, z: -14, yaw: -Math.PI * 0.5, label: 'Jump Pad Duna' },
    { id: 'cjpad_east', x: 84, z: 22, yaw: Math.PI * 0.5, label: 'Jump Pad Forte' },
];
export function getMapHouses(mapId = 'ilha_aurora') {
    return mapId === 'canyon_rubro' ? CANYON_HOUSES : HOUSES;
}
export function getMapRoads(mapId = 'ilha_aurora') {
    return mapId === 'canyon_rubro' ? CANYON_ROADS : ROADS;
}
export function getMapJumpPads(mapId = 'ilha_aurora') {
    return mapId === 'canyon_rubro' ? CANYON_JUMP_PADS : JUMP_PADS;
}
function distToSegment(px, pz, x1, z1, x2, z2) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const lenSq = dx * dx + dz * dz;
    if (lenSq === 0)
        return Math.hypot(px - x1, pz - z1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / lenSq));
    return Math.hypot(px - (x1 + t * dx), pz - (z1 + t * dz));
}
export function canyonOasisChannelZ(x) {
    return Math.sin(x * 0.021) * 28 + x * 0.24 + 8;
}
export function isOnRoad(x, z, mapId = 'ilha_aurora') {
    const roads = getMapRoads(mapId);
    for (const r of roads) {
        if (distToSegment(x, z, r.x1, r.z1, r.x2, r.z2) <= r.width * 0.5) {
            return true;
        }
    }
    return false;
}
export function isInsideHousePad(x, z, pad = 4, mapId = 'ilha_aurora') {
    const houses = getMapHouses(mapId);
    for (const h of houses) {
        if (Math.abs(x - h.x) <= h.width * 0.5 + pad &&
            Math.abs(z - h.z) <= h.depth * 0.5 + pad) {
            return h;
        }
    }
    return null;
}
/**
 * Determines the exact walkable surface at world (x, z) for contextual footstep audio.
 */
export function surfaceAt(x, z, mapId = 'ilha_aurora') {
    const houses = getMapHouses(mapId);
    for (const h of houses) {
        if (Math.abs(x - h.x) <= h.width * 0.5 &&
            Math.abs(z - h.z) <= h.depth * 0.5) {
            return h.style === 'villa' || h.style === 'cabin' ? 'wood' : 'indoor_concrete';
        }
    }
    const gy = groundHeightAt(x, z, mapId);
    if (WATER_LEVEL - gy > 0.08) {
        return 'water';
    }
    if (isOnRoad(x, z, mapId)) {
        return 'asphalt';
    }
    if (mapId === 'canyon_rubro') {
        return 'sand';
    }
    if (gy < -0.45) {
        return 'sand';
    }
    return 'grass';
}
function groundHeightCanyon(x, z) {
    const r = Math.hypot(x, z);
    // Rolling desert dunes and stratified rock ridges
    let h = Math.sin(x * 0.025 + 0.6) * Math.cos(z * 0.024) * 2.6 +
        Math.cos(x * 0.052 - z * 0.036) * 1.15 +
        0.85;
    // Northwest red-rock Mesa plateau (Mirante Mesa)
    const nwMesaDist = Math.hypot(x + 82, z + 78);
    if (nwMesaDist < 48) {
        const t = 1 - nwMesaDist / 48;
        const flatPlateau = Math.min(1, t * 1.45);
        h += flatPlateau * flatPlateau * 4.8;
    }
    // Southeast sandstone ridge
    const seMesaDist = Math.hypot(x - 94, z - 86);
    if (seMesaDist < 46) {
        const t = 1 - seMesaDist / 46;
        h += t * t * 3.8;
    }
    // Central winding Oasis Gorge channel (drops below WATER_LEVEL away from bridges)
    const riverZ = canyonOasisChannelZ(x);
    const riverDist = Math.abs(z - riverZ);
    if (riverDist < 17) {
        const rt = 1 - riverDist / 17;
        h -= rt * rt * 3.8;
    }
    // Smoothly flatten & bridge roads so highways are drivable across the canyon & oasis
    let roadFactor = 1;
    for (const road of CANYON_ROADS) {
        const d = distToSegment(x, z, road.x1, road.z1, road.x2, road.z2);
        if (d < road.width * 0.5 + 8) {
            const f = Math.max(0, (d - road.width * 0.5) / 8);
            roadFactor = Math.min(roadFactor, f * f * (3 - 2 * f));
        }
    }
    const roadBridgeBase = 0.65;
    h = roadBridgeBase * (1 - roadFactor) + h * roadFactor;
    // Flatten completely around each canyon compound pad
    for (const house of CANYON_HOUSES) {
        const dx = Math.max(0, Math.abs(x - house.x) - house.width * 0.5 - 3);
        const dz = Math.max(0, Math.abs(z - house.z) - house.depth * 0.5 - 3);
        const d = Math.hypot(dx, dz);
        if (d < 10) {
            const baseElev = house.id === 'canyon_mesa_lookout' ? 5.2 : 0.45;
            const blend = d / 10;
            const smooth = blend * blend * (3 - 2 * blend);
            h = baseElev * (1 - smooth) + h * smooth;
        }
    }
    // Towering Red-Rock Canyon Perimeter Cliffs surrounding the desert basin
    if (r > 176) {
        const t = Math.min(1, (r - 176) / 38);
        const rise = t * t * (3 - 2 * t);
        const cliffNoise = Math.sin(x * 0.08) * Math.cos(z * 0.08) * 1.4;
        h = h * (1 - rise) + (11.5 + cliffNoise) * rise;
    }
    return h;
}
/**
 * Deterministic terrain elevation used by both Three.js terrain mesh and server/client physics.
 * Flattened smoothly around houses and roads so houses sit flush on level foundations.
 */
export function groundHeightAt(x, z, mapId = 'ilha_aurora') {
    if (mapId === 'canyon_rubro') {
        return groundHeightCanyon(x, z);
    }
    const r = Math.hypot(x, z);
    // Rolling hills using smooth harmonic waves
    let h = Math.sin(x * 0.022) * Math.cos(z * 0.022) * 3.4 +
        Math.sin(x * 0.048 + 1.2) * Math.sin(z * 0.042 + 0.5) * 1.3 +
        Math.cos((x + z) * 0.015) * 1.6;
    // Elevate northeast hill for Mirante Colina
    const hillDist = Math.hypot(x - 78, z + 86);
    if (hillDist < 48) {
        const t = 1 - hillDist / 48;
        h += t * t * 4.5;
    }
    // Smoothly flatten near roads
    let roadFactor = 1;
    for (const road of ROADS) {
        const d = distToSegment(x, z, road.x1, road.z1, road.x2, road.z2);
        if (d < road.width * 0.5 + 8) {
            const f = Math.max(0, (d - road.width * 0.5) / 8);
            roadFactor = Math.min(roadFactor, f * f * (3 - 2 * f));
        }
    }
    h *= 0.25 + 0.75 * roadFactor;
    // Flatten completely around each house pad to its deterministic base elevation
    for (const house of HOUSES) {
        const dx = Math.max(0, Math.abs(x - house.x) - house.width * 0.5 - 3);
        const dz = Math.max(0, Math.abs(z - house.z) - house.depth * 0.5 - 3);
        const d = Math.hypot(dx, dz);
        if (d < 10) {
            const baseElev = house.id === 'house_hill_cabin' ? 4.2 : 0.25;
            const blend = d / 10;
            const smooth = blend * blend * (3 - 2 * blend);
            h = baseElev * (1 - smooth) + h * smooth;
        }
    }
    // Coastal beach & ocean drop-off at island perimeter (deep enough for swimming & sinking vehicles)
    if (r > 170) {
        const t = Math.min(1, (r - 170) / 36);
        const drop = t * t * (3 - 2 * t);
        h = h * (1 - drop) + -3.5 * drop;
    }
    return h;
}
/**
 * Generates exact AABB wall colliders for every house with doorway gaps!
 * Used identically by server physics/LOS and client collision resolution.
 */
export function buildHouseWallColliders(houses = HOUSES, mapId = 'ilha_aurora') {
    const colliders = [];
    const wallT = 0.44;
    for (const h of houses) {
        const baseY = groundHeightAt(h.x, h.z, mapId);
        const hw = h.width * 0.5;
        const hd = h.depth * 0.5;
        const minY = baseY - 0.3;
        const topY = baseY + h.wallHeight + 0.08;
        const addSegmentedWall = (side, length, fixedCoord, isHorizontal) => {
            const doors = h.doors
                .filter((d) => d.side === side)
                .sort((a, b) => a.offset - b.offset);
            const startPad = isHorizontal ? wallT * 0.5 : 0;
            let cursor = -length * 0.5 - startPad;
            const endLimit = length * 0.5 + startPad;
            for (const door of doors) {
                const gapStart = door.offset - door.width * 0.5;
                const gapEnd = door.offset + door.width * 0.5;
                if (gapStart > cursor + 0.05) {
                    if (isHorizontal) {
                        colliders.push({
                            minX: h.x + cursor,
                            maxX: h.x + gapStart,
                            minZ: fixedCoord - wallT * 0.5,
                            maxZ: fixedCoord + wallT * 0.5,
                            minY,
                            maxY: topY,
                        });
                    }
                    else {
                        colliders.push({
                            minX: fixedCoord - wallT * 0.5,
                            maxX: fixedCoord + wallT * 0.5,
                            minZ: h.z + cursor,
                            maxZ: h.z + gapStart,
                            minY,
                            maxY: topY,
                        });
                    }
                }
                cursor = Math.max(cursor, gapEnd);
            }
            if (cursor < endLimit - 0.05) {
                if (isHorizontal) {
                    colliders.push({
                        minX: h.x + cursor,
                        maxX: h.x + endLimit,
                        minZ: fixedCoord - wallT * 0.5,
                        maxZ: fixedCoord + wallT * 0.5,
                        minY,
                        maxY: topY,
                    });
                }
                else {
                    colliders.push({
                        minX: fixedCoord - wallT * 0.5,
                        maxX: fixedCoord + wallT * 0.5,
                        minZ: h.z + cursor,
                        maxZ: h.z + endLimit,
                        minY,
                        maxY: topY,
                    });
                }
            }
        };
        addSegmentedWall('N', h.width, h.z - hd, true);
        addSegmentedWall('S', h.width, h.z + hd, true);
        addSegmentedWall('W', h.depth, h.x - hw, false);
        addSegmentedWall('E', h.depth, h.x + hw, false);
        // Interior divider with central doorway
        if (h.interiorDivider === 'x') {
            colliders.push({
                minX: h.x - wallT * 0.42,
                maxX: h.x + wallT * 0.42,
                minZ: h.z - hd,
                maxZ: h.z - 1.3,
                minY,
                maxY: topY,
            });
            colliders.push({
                minX: h.x - wallT * 0.42,
                maxX: h.x + wallT * 0.42,
                minZ: h.z + 1.3,
                maxZ: h.z + hd,
                minY,
                maxY: topY,
            });
        }
        else if (h.interiorDivider === 'z') {
            colliders.push({
                minX: h.x - hw,
                maxX: h.x - 1.3,
                minZ: h.z - wallT * 0.42,
                maxZ: h.z + wallT * 0.42,
                minY,
                maxY: topY,
            });
            colliders.push({
                minX: h.x + 1.3,
                maxX: h.x + hw,
                minZ: h.z - wallT * 0.42,
                maxZ: h.z + wallT * 0.42,
                minY,
                maxY: topY,
            });
        }
    }
    return colliders;
}
/**
 * Generates bullet-only house colliders (door lintels, ceilings, roofs, and floor slabs)
 * so projectiles and sightlines cannot pierce roofs or upper doorways while players walk freely.
 */
export function buildHouseBulletColliders(houses = HOUSES, mapId = 'ilha_aurora') {
    const colliders = [];
    const wallT = 0.44;
    for (const h of houses) {
        const baseY = groundHeightAt(h.x, h.z, mapId);
        const hw = h.width * 0.5;
        const hd = h.depth * 0.5;
        const topY = baseY + h.wallHeight;
        // Doorway upper wall lintels
        for (const door of h.doors) {
            const lintelMinY = baseY + door.height;
            if (lintelMinY >= topY - 0.05)
                continue;
            if (door.side === 'N' || door.side === 'S') {
                const zPos = door.side === 'N' ? h.z - hd : h.z + hd;
                colliders.push({
                    minX: h.x + door.offset - door.width * 0.5,
                    maxX: h.x + door.offset + door.width * 0.5,
                    minZ: zPos - wallT * 0.5,
                    maxZ: zPos + wallT * 0.5,
                    minY: lintelMinY,
                    maxY: topY + 0.12,
                });
            }
            else {
                const xPos = door.side === 'W' ? h.x - hw : h.x + hw;
                colliders.push({
                    minX: xPos - wallT * 0.5,
                    maxX: xPos + wallT * 0.5,
                    minZ: h.z + door.offset - door.width * 0.5,
                    maxZ: h.z + door.offset + door.width * 0.5,
                    minY: lintelMinY,
                    maxY: topY + 0.12,
                });
            }
        }
        // Interior divider doorway lintel
        if (h.interiorDivider === 'x') {
            colliders.push({
                minX: h.x - wallT * 0.42,
                maxX: h.x + wallT * 0.42,
                minZ: h.z - 1.3,
                maxZ: h.z + 1.3,
                minY: baseY + 2.6,
                maxY: topY + 0.1,
            });
        }
        else if (h.interiorDivider === 'z') {
            colliders.push({
                minX: h.x - 1.3,
                maxX: h.x + 1.3,
                minZ: h.z - wallT * 0.42,
                maxZ: h.z + wallT * 0.42,
                minY: baseY + 2.6,
                maxY: topY + 0.1,
            });
        }
        // Roof / Ceiling overhang slab
        colliders.push({
            minX: h.x - hw - 0.55,
            maxX: h.x + hw + 0.55,
            minZ: h.z - hd - 0.55,
            maxZ: h.z + hd + 0.55,
            minY: topY - 0.08,
            maxY: topY + (h.style === 'warehouse' || h.style === 'barracks' ? 0.45 : 0.72),
        });
        // Upper pitched roof ridge tier for villas & cabins
        if (h.style !== 'warehouse' && h.style !== 'barracks') {
            colliders.push({
                minX: h.x - hw * 0.56,
                maxX: h.x + hw * 0.56,
                minZ: h.z - hd * 0.56,
                maxZ: h.z + hd * 0.56,
                minY: topY + 0.72,
                maxY: topY + 1.65,
            });
        }
        // Solid interior foundation slab
        colliders.push({
            minX: h.x - hw - 0.25,
            maxX: h.x + hw + 0.25,
            minZ: h.z - hd - 0.25,
            maxZ: h.z + hd + 0.25,
            minY: baseY - 0.35,
            maxY: baseY + 0.12,
        });
    }
    return colliders;
}
export const HOUSE_WALL_COLLIDERS = buildHouseWallColliders(HOUSES, 'ilha_aurora');
export const HOUSE_BULLET_COLLIDERS = buildHouseBulletColliders(HOUSES, 'ilha_aurora');
export function isPointUnderHouseRoof(x, y, z, mapId = 'ilha_aurora') {
    const houses = getMapHouses(mapId);
    for (const h of houses) {
        if (Math.abs(x - h.x) <= h.width * 0.5 + 0.35 && Math.abs(z - h.z) <= h.depth * 0.5 + 0.35) {
            const baseY = groundHeightAt(h.x, h.z, mapId);
            if (y >= baseY - 0.5 && y <= baseY + h.wallHeight + 0.4) {
                return true;
            }
        }
    }
    return false;
}
function seededRand(seed) {
    let s = seed >>> 0;
    return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
    };
}
export function generateFoliageAndRocks(mapId = 'ilha_aurora') {
    const rand = seededRand(mapId === 'canyon_rubro' ? 20269911 : 20261120);
    const trees = [];
    const rocks = [];
    if (mapId === 'canyon_rubro') {
        // Oasis palms along river banks & hardy desert pines on plateaus
        for (let i = 0; i < 165; i++) {
            const angle = rand() * Math.PI * 2;
            const dist = 20 + rand() * 150;
            const x = Math.cos(angle) * dist;
            const z = Math.sin(angle) * dist;
            if (isOnRoad(x, z, mapId))
                continue;
            if (isInsideHousePad(x, z, 6, mapId))
                continue;
            const y = groundHeightAt(x, z, mapId);
            if (y < WATER_LEVEL + 0.25)
                continue;
            const riverDist = Math.abs(z - canyonOasisChannelZ(x));
            if (riverDist < 22) {
                trees.push({ x, z, scale: 0.9 + rand() * 0.42, kind: 'palm' });
            }
            else if (rand() > 0.35) {
                trees.push({ x, z, scale: 0.75 + rand() * 0.38, kind: 'pine' });
            }
        }
        // Prominent sandstone boulders across canyon floor & mesa slopes
        for (let i = 0; i < 130; i++) {
            const angle = rand() * Math.PI * 2;
            const dist = 18 + rand() * 158;
            const x = Math.cos(angle) * dist;
            const z = Math.sin(angle) * dist;
            if (isOnRoad(x, z, mapId))
                continue;
            if (isInsideHousePad(x, z, 5, mapId))
                continue;
            const y = groundHeightAt(x, z, mapId);
            if (y < WATER_LEVEL + 0.15)
                continue;
            rocks.push({
                x,
                z,
                scale: 0.85 + rand() * 1.65,
                rotY: rand() * Math.PI * 2,
            });
        }
        return { trees, rocks };
    }
    for (let i = 0; i < 240; i++) {
        const angle = rand() * Math.PI * 2;
        const dist = 24 + rand() * 165;
        const x = Math.cos(angle) * dist;
        const z = Math.sin(angle) * dist;
        if (isOnRoad(x, z, mapId))
            continue;
        if (isInsideHousePad(x, z, 6, mapId))
            continue;
        const y = groundHeightAt(x, z, mapId);
        if (y < 0.2)
            continue;
        const kind = dist > 152 ? 'palm' : y > 2.2 ? 'pine' : rand() > 0.45 ? 'oak' : 'pine';
        trees.push({
            x,
            z,
            scale: 0.85 + rand() * 0.45,
            kind,
        });
    }
    for (let i = 0; i < 95; i++) {
        const angle = rand() * Math.PI * 2;
        const dist = 20 + rand() * 175;
        const x = Math.cos(angle) * dist;
        const z = Math.sin(angle) * dist;
        if (isOnRoad(x, z, mapId))
            continue;
        if (isInsideHousePad(x, z, 5, mapId))
            continue;
        rocks.push({
            x,
            z,
            scale: 0.7 + rand() * 1.4,
            rotY: rand() * Math.PI * 2,
        });
    }
    return { trees, rocks };
}
export function generateMovableProps(mapId = 'ilha_aurora') {
    const rand = seededRand(mapId === 'canyon_rubro' ? 774411 : 998877);
    const props = [];
    const kinds = ['barrel', 'crate', 'cone'];
    // Scatter around road shoulders and house yards
    for (let i = 0; i < 64; i++) {
        const angle = rand() * Math.PI * 2;
        const dist = 10 + rand() * 145;
        const x = Math.cos(angle) * dist;
        const z = Math.sin(angle) * dist;
        if (isInsideHousePad(x, z, 1.2, mapId))
            continue;
        const y = groundHeightAt(x, z, mapId);
        if (y < 0.1)
            continue;
        props.push({
            x,
            z,
            kind: isOnRoad(x, z, mapId) ? 'cone' : kinds[i % 2],
        });
    }
    if (mapId === 'ilha_aurora') {
        // Highlight props near central plaza & helipad
        props.push({ x: 4.5, z: 22.5, kind: 'barrel' }, { x: -3.2, z: 22.8, kind: 'crate' }, { x: 3.4, z: 12.0, kind: 'cone' }, { x: -3.4, z: -12.0, kind: 'cone' }, { x: -11.0, z: 16.5, kind: 'barrel' }, { x: 12.0, z: -6.5, kind: 'crate' });
    }
    else {
        props.push({ x: -8.5, z: -11.5, kind: 'barrel' }, { x: 15.0, z: 18.0, kind: 'crate' }, { x: 3.6, z: -28.0, kind: 'cone' }, { x: -3.6, z: 32.0, kind: 'cone' });
    }
    return props;
}
export const WORLD_PROPS = generateFoliageAndRocks('ilha_aurora');
export const PROP_SPAWNS = generateMovableProps('ilha_aurora');
export const MAP_WORLDS = {
    ilha_aurora: {
        mapId: 'ilha_aurora',
        houses: HOUSES,
        roads: ROADS,
        jumpPads: JUMP_PADS,
        initialVehicles: INITIAL_VEHICLES,
        lootSpawns: LOOT_SPAWNS,
        worldProps: WORLD_PROPS,
        propSpawns: PROP_SPAWNS,
        wallColliders: HOUSE_WALL_COLLIDERS,
        bulletColliders: HOUSE_BULLET_COLLIDERS,
        boundsRadius: 212,
    },
    canyon_rubro: {
        mapId: 'canyon_rubro',
        houses: CANYON_HOUSES,
        roads: CANYON_ROADS,
        jumpPads: CANYON_JUMP_PADS,
        initialVehicles: CANYON_VEHICLES,
        lootSpawns: CANYON_LOOT_SPAWNS,
        worldProps: generateFoliageAndRocks('canyon_rubro'),
        propSpawns: generateMovableProps('canyon_rubro'),
        wallColliders: buildHouseWallColliders(CANYON_HOUSES, 'canyon_rubro'),
        bulletColliders: buildHouseBulletColliders(CANYON_HOUSES, 'canyon_rubro'),
        boundsRadius: 188,
    },
};
export function getMapWorld(mapId = 'ilha_aurora') {
    return MAP_WORLDS[mapId] ?? MAP_WORLDS.ilha_aurora;
}
export function resolveCircleWallCollision(x, z, radius, isVehicle = false, mapId = 'ilha_aurora') {
    const world = getMapWorld(mapId);
    let rx = x;
    let rz = z;
    for (const w of world.wallColliders) {
        const closestX = Math.max(w.minX, Math.min(rx, w.maxX));
        const closestZ = Math.max(w.minZ, Math.min(rz, w.maxZ));
        const dx = rx - closestX;
        const dz = rz - closestZ;
        const distSq = dx * dx + dz * dz;
        if (distSq < radius * radius) {
            const dist = Math.sqrt(distSq);
            if (dist > 0.0001) {
                const push = radius - dist;
                rx += (dx / dist) * push;
                rz += (dz / dist) * push;
            }
            else {
                const penLeft = Math.abs(rx - w.minX);
                const penRight = Math.abs(w.maxX - rx);
                const penTop = Math.abs(rz - w.minZ);
                const penBot = Math.abs(w.maxZ - rz);
                const minPen = Math.min(penLeft, penRight, penTop, penBot);
                if (minPen === penLeft)
                    rx = w.minX - radius;
                else if (minPen === penRight)
                    rx = w.maxX + radius;
                else if (minPen === penTop)
                    rz = w.minZ - radius;
                else
                    rz = w.maxZ + radius;
            }
        }
    }
    // Rock boulder collisions
    for (const rk of world.worldProps.rocks) {
        const minDist = radius + rk.scale * 0.85;
        const dx = rx - rk.x;
        const dz = rz - rk.z;
        const distSq = dx * dx + dz * dz;
        if (distSq < minDist * minDist && distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const push = minDist - dist;
            rx += (dx / dist) * push;
            rz += (dz / dist) * push;
        }
    }
    // Tree trunk collisions (vehicles only get deflected by thicker mature trunks)
    for (const t of world.worldProps.trees) {
        if (isVehicle && t.scale < 1.05)
            continue;
        const trunkR = t.scale * (t.kind === 'palm' ? 0.25 : 0.34);
        const minDist = radius + trunkR;
        const dx = rx - t.x;
        const dz = rz - t.z;
        const distSq = dx * dx + dz * dz;
        if (distSq < minDist * minDist && distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const push = minDist - dist;
            rx += (dx / dist) * push;
            rz += (dz / dist) * push;
        }
    }
    // Clamp inside playable perimeter (coastline on Ilha Aurora / sandstone canyon rim on Cânion Rubro)
    const r = Math.hypot(rx, rz);
    if (r > world.boundsRadius) {
        rx = (rx / r) * world.boundsRadius;
        rz = (rz / r) * world.boundsRadius;
    }
    return { x: rx, z: rz };
}
export function resolveCircleBarricades(x, z, radius, barricades) {
    let rx = x;
    let rz = z;
    for (const b of barricades) {
        if (b.hp <= 0)
            continue;
        const cos = Math.cos(b.yaw);
        const sin = Math.sin(b.yaw);
        const dx = rx - b.x;
        const dz = rz - b.z;
        // Transform into barricade local space (Three.js rotation.y: localX = cos*dx - sin*dz, localZ = sin*dx + cos*dz)
        const lx = dx * cos - dz * sin;
        const lz = dx * sin + dz * cos;
        const halfW = b.width * 0.5;
        const halfT = 0.28;
        const cx = Math.max(-halfW, Math.min(lx, halfW));
        const cz = Math.max(-halfT, Math.min(lz, halfT));
        const ox = lx - cx;
        const oz = lz - cz;
        const distSq = ox * ox + oz * oz;
        if (distSq < radius * radius) {
            let pushX = 0;
            let pushZ = 0;
            const dist = Math.sqrt(distSq);
            if (dist > 0.0001) {
                const push = radius - dist;
                pushX = (ox / dist) * push;
                pushZ = (oz / dist) * push;
            }
            else {
                const pW = halfW - Math.abs(lx);
                const pT = halfT - Math.abs(lz);
                if (pT <= pW) {
                    pushZ = (lz >= 0 ? 1 : -1) * (pT + radius);
                }
                else {
                    pushX = (lx >= 0 ? 1 : -1) * (pW + radius);
                }
            }
            // Rotate push back to world space
            rx += pushX * cos + pushZ * sin;
            rz += -pushX * sin + pushZ * cos;
        }
    }
    return { x: rx, z: rz };
}
export function rayBarricadeIntersect(ox, oy, oz, dx, dy, dz, b, maxDist) {
    if (b.hp <= 0)
        return null;
    const cos = Math.cos(b.yaw);
    const sin = Math.sin(b.yaw);
    const rx0 = ox - b.x;
    const rz0 = oz - b.z;
    const lox = rx0 * cos - rz0 * sin;
    const loz = rx0 * sin + rz0 * cos;
    const ldx = dx * cos - dz * sin;
    const ldz = dx * sin + dz * cos;
    const halfW = b.width * 0.5;
    const halfT = 0.28;
    let tmin = 0;
    let tmax = maxDist;
    const axes = [
        [lox, ldx, -halfW, halfW],
        [oy, dy, b.y, b.y + b.height],
        [loz, ldz, -halfT, halfT],
    ];
    for (const [o, d, minB, maxB] of axes) {
        if (Math.abs(d) < 1e-6) {
            if (o < minB || o > maxB)
                return null;
        }
        else {
            let t1 = (minB - o) / d;
            let t2 = (maxB - o) / d;
            if (t1 > t2) {
                const tmp = t1;
                t1 = t2;
                t2 = tmp;
            }
            tmin = Math.max(tmin, t1);
            tmax = Math.min(tmax, t2);
            if (tmin > tmax)
                return null;
        }
    }
    return tmin >= 0 && tmin <= maxDist ? tmin : null;
}
export function rayAABBIntersect(ox, oy, oz, dx, dy, dz, minX, maxX, minY, maxY, minZ, maxZ, maxDist) {
    let tmin = 0;
    let tmax = maxDist;
    if (Math.abs(dx) < 1e-6) {
        if (ox < minX || ox > maxX)
            return null;
    }
    else {
        let t1 = (minX - ox) / dx;
        let t2 = (maxX - ox) / dx;
        if (t1 > t2) {
            const tmp = t1;
            t1 = t2;
            t2 = tmp;
        }
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax)
            return null;
    }
    if (Math.abs(dy) < 1e-6) {
        if (oy < minY || oy > maxY)
            return null;
    }
    else {
        let t1 = (minY - oy) / dy;
        let t2 = (maxY - oy) / dy;
        if (t1 > t2) {
            const tmp = t1;
            t1 = t2;
            t2 = tmp;
        }
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax)
            return null;
    }
    if (Math.abs(dz) < 1e-6) {
        if (oz < minZ || oz > maxZ)
            return null;
    }
    else {
        let t1 = (minZ - oz) / dz;
        let t2 = (maxZ - oz) / dz;
        if (t1 > t2) {
            const tmp = t1;
            t1 = t2;
            t2 = tmp;
        }
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax)
            return null;
    }
    return tmin >= 0 && tmin <= maxDist ? tmin : null;
}
function raySphereIntersect(ox, oy, oz, dx, dy, dz, cx, cy, cz, radius, maxDist) {
    const vx = ox - cx;
    const vy = oy - cy;
    const vz = oz - cz;
    const b = vx * dx + vy * dy + vz * dz;
    const c = vx * vx + vy * vy + vz * vz - radius * radius;
    if (c <= 0)
        return 0;
    if (b > 0)
        return null;
    const disc = b * b - c;
    if (disc < 0)
        return null;
    const t = -b - Math.sqrt(disc);
    return t >= 0 && t <= maxDist ? t : null;
}
/**
 * Raycasts against all solid house walls, door lintels, house roofs/floors, and solid rock boulders.
 * Returns the nearest hit distance <= maxDist, or null if unobstructed.
 */
export function rayHouseStructureIntersect(ox, oy, oz, dx, dy, dz, maxDist, mapId = 'ilha_aurora') {
    const world = getMapWorld(mapId);
    let best = null;
    let limit = maxDist;
    for (let i = 0; i < world.wallColliders.length; i++) {
        const w = world.wallColliders[i];
        const t = rayAABBIntersect(ox, oy, oz, dx, dy, dz, w.minX, w.maxX, w.minY, w.maxY, w.minZ, w.maxZ, limit);
        if (t !== null && t < limit) {
            limit = t;
            best = t;
        }
    }
    for (let i = 0; i < world.bulletColliders.length; i++) {
        const w = world.bulletColliders[i];
        const t = rayAABBIntersect(ox, oy, oz, dx, dy, dz, w.minX, w.maxX, w.minY, w.maxY, w.minZ, w.maxZ, limit);
        if (t !== null && t < limit) {
            limit = t;
            best = t;
        }
    }
    for (let i = 0; i < world.worldProps.rocks.length; i++) {
        const rk = world.worldProps.rocks[i];
        const cy = groundHeightAt(rk.x, rk.z, mapId) + rk.scale * 0.42;
        const t = raySphereIntersect(ox, oy, oz, dx, dy, dz, rk.x, cy, rk.z, rk.scale * 0.88, limit);
        if (t !== null && t < limit) {
            limit = t;
            best = t;
        }
    }
    return best;
}

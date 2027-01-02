export const Config = {
  visuals: {
    useAssetModels: false,
    playerModel: 'tsukimiGlb',
    playerModelHeight: 2.25,
    playerModelYaw: 0,
    playerGlbAxisFix: 'zUpToYUp',
    playerMatteRoughness: 0.72,
    playerMaterialEnvIntensity: 0.28,
    playerMaterialSpecularIntensity: 0.32,
    playerMaterialReflectivity: 0.18,
    playerContactShadow: true,
    playerContactShadowOpacity: 0.32,
    playerContactShadowColor: 0x060807,
    playerUnderLightIntensity: 0.24,
    playerUnderLightRange: 8.0,
    playerUnderLightDecay: 1.25,
    playerGlowOutline: false,
    playerUseUnlitMaterial: false,
    playerUnlitColor: 0xb8b4ad,
    birdModelLength: 2.05,
    birdModelYaw: 0,
    birdModelPitch: Math.PI * 0.5,
    fishModelLength: 2.4,
    fishModelPitch: Math.PI * 0.5,
    droneModelHeight: 0.28,
    motherEggModelHeight: 4.2,
    // Tripo で作った新種とボスの体（2026-11-09、assets/enemies/tripo/*_anim.glb）。足跡・群れ鳥・割れ殻・鳴き・手・吸水根と
    // 白蓮の核・花弁を、色違いの仮の体から置き換える。false（または URL に ?tripoEnemies=0）で元の仮の体に戻る。
    tripoEnemyModels: true,
    // 水の章の岸と島の石（2026-11-23、B1-6。Blender で手作り、scripts/blender/build_shore_rocks.py）。
    // false（または URL に ?shoreRocks=0）で元の岩（obj_008_rtp.glb）に戻る。
    handmadeShoreRocks: true,
    // 水の章の睡蓮の葉と浅瀬の小石（2026-12-11、B1-6 の続き。src/waterShoreDecor.js、見た目だけで当たり判定なし）。
    // false（または URL に ?lilyPads=0）で置かない。
    waterLilyPads: true,
    // 強化アイコンの手直し版（2026-11-11 seeds の切り残しを消した版、2026-11-15 speed・pierce を太く描き直した版）。false で元の絵に戻る。
    cleanedUpgradeIcons: true,
    // 章のクリア後に選ぶ引き継ぎ強化のアイコン（2026-11-18、B4-2。新しい 6 個は scripts/assets/draw-reward-icons.py、
    // 残り 9 個は強化アイコンの流用）。false で元の文字だけの選択肢に戻る。
    carryOverIcons: true,
    // 第1章の戦場に置く給水ポンプ（B1-7、2026-11-16。Blender で手作り、scripts/blender/build_chapter1_pump.py）。
    // 見た目だけの目印で、当たり判定も耐久値も無い（ポンプの耐久は A9 で保留中）。false（または URL に ?pump=0）で置かない。
    chapterPump: true,
    usePlayerFbxAnimations: true,
    useEmbeddedPlayerAnimation: false,
    useProceduralPlayerBones: false,
    playerAnimationFade: 0.16,
    playerIdleAnimationSpeed: 1,
    playerRunAnimationSpeed: 1.08,
    playerReactAnimationSpeed: 1.25,
    playerDyingAnimationSpeed: 0.95,
    playerBurstAnimationSpeed: 1,
    playerDeathResultDelay: 0.45,
    playerDeathBlackoutSeconds: 10,
    useFloorTexture: true,
    useBackgroundObjects: true,
    usePrimitiveDecor: false,
    floorTileSize: 16,
    waterStageTileSize: 14,
    useToneMapping: true,
    useUnlitGround: false,
    useUnlitBackgroundModels: false,
    seedGlowOutline: false,
    seedEmissiveIntensity: 0,
    droneOrbitSpeed: 1.9,
    droneSpinSpeed: 2.4,
    droneFallGravity: 5.8,
    droneFallTumbleSpeed: 4.8,
    droneGroundY: 0.02,
    renderExposure: 1.18,
    ambientLightIntensity: 0.78,
    sunLightIntensity: 2.55,
    fillLightIntensity: 0.48,
    environmentLightIntensity: 0.32,
    floorTextureTint: 0xffffff,
    backgroundModelBrightness: 1.08
  },
  // Game feel (A3, 2026-11-09): hit stop (the world slows for a few frames), small camera shakes and a red screen edge
  // when hurt. enabled: false (or ?feel=0 in the URL) turns all three off and keeps the old shakes.
  feel: {
    enabled: true,
    hitStop: {
      timeScale: 0.05, // world speed while stopped
      enemyKill: 0.025,
      bigKill: 0.06, // spawner, shadow
      eggBreak: 0.03,
      playerHit: 0.07,
      minGap: 0.12, // game seconds between kill/egg stops (a burst kills many at once)
      maxSeconds: 0.09
    },
    shake: {
      scale: 1, // multiplies the shakes below (0 = none)
      enemyKill: 0.07,
      bigKill: 0.16,
      eggBreak: 0.1,
      playerHit: 0.26 // the old fixed value was 0.18
    },
    damageEdge: {
      enabled: true,
      strength: 0.75, // opacity right after a hit
      seconds: 0.5, // fade out
      lowHpRatio: 0.3, // below this HP ratio the edge pulses faintly
      lowHpStrength: 0.28
    }
  },
  // A19: 画面中央のメッセージの優先度（普通・大事な説明・警告）。低いものは高いものを上書きしない。
  // 警告で途切れた説明は、警告のあとに残りの時間だけ出し直す。
  // priority: false か URL の ?messagePriority=0 で、元の「後から来たものが常に上書き」に戻る。
  messages: {
    priority: true,
    resumeMinSeconds: 0.8 // 途切れた説明の残りがこれより短ければ出し直さない
  },
  // A4: 撃破の破片、経験値の吸い込み、経験値バーとレベルアップ直前の予告。
  // enabled: false か URL の ?feedbackFx=0 で、すべて消えて元の見た目に戻る。
  feedbackFx: {
    enabled: true,
    shards: {
      count: 5, // 普通の敵
      bigCount: 9, // 湧き手・影法師・守り手
      size: 0.17,
      speed: 4.2, // 横に飛ぶ速さの上限
      lift: 4.5, // 上に飛ぶ速さの上限
      life: 0.6,
      fadeFrom: 0.55, // 寿命のこの割合から縮んで消える
      maxActive: 16 // 同時に出す破片の組の上限（バーストで一度に倒しても重くしない）
    },
    xpPull: {
      accel: 2.4, // 吸い寄せられて1秒ごとに速さ +240%
      maxBoost: 2.2, // 速さは最大で 3.2 倍
      shrinkFrom: 1.6, // この距離より近づくと小さくなる
      minScale: 0.45
    },
    xpBar: {
      nearRatio: 0.85 // 経験値がこの割合を超えたら、バーが光って「まもなく」と出る
    }
  },
  performance: {
    maxPixelRatio: 1,
    renderScale: 0.9,
    antialias: false,
    enableShadows: false,
    enemyLights: false,
    eggLights: false,
    decorMultiplier: 0.45,
    backgroundObjectMultiplier: 0.55,
    particleMultiplier: 0.45,
    groundSegments: 72,
    effectSegments: 24,
    useEnemyLod: true,
    enemyLodDistance: 36,
    enemyHideDistance: 76,
    enemyFarUpdateDistance: 24,
    enemyFarUpdateInterval: 0.08,
    enemyVeryFarUpdateDistance: 44,
    enemyVeryFarUpdateInterval: 0.16,
    enemyAvoidanceDistance: 34,
    enemyHpBarDistance: 20,
    useEggLod: true,
    eggLodDistance: 46,
    eggDetailDistance: 44,
    usePrimitiveXp: true,
    xpGlowDistance: 22
  },
  audio: {
    bgmVolume: 0.42,
    // 2026-11-29「magnificMCP…これでBGMも作ってもらいたい」: a track for each scene (title, story, land battle,
    // water battle, boss, ending), made with Magnific (Google Lyria 3 Pro). Third take, techno + smooth jazz: 「やっぱり、BGMはテクノとスムースジャズっぽい感じで。」 (earlier AOR / game-score takes are in assets_src). false or ?bgmSet=0 = the single bgm.mp3, battle only.
    bgmSet: true,
    // Seconds to fade from one scene's track to the next.
    bgmFadeSeconds: 1.2,
    sfxVolume: 0.58,
    voiceVolume: 0.72,
    // Battle-start line when the stage begins and a last line after the dying scream (false = previous voice set).
    battleVoices: true,
    // Pause between the end of the dying scream and the last line.
    deathVoiceGap: 1.2,
    // 縛り蔓の声（捕まった瞬間・連打中の力み・振りほどいたとき）。false で出さない（捕まったときは被弾の声になる）。
    vineVoices: true,
    // Sounds added 2026-10-27 (item pickup chime, thirst mother drain). false = reuse xp_pickup / mother_charge as before.
    // 2026-11-03: crier's cry, hand grab, rootsucker rooting (false = mother_release for the cry, no sound for the other two).
    // 2026-11-17: egg hatching nearby, a horn when the boss appears, ticks and a gong when little time is left (false = no sound, as before).
    // 2026-11-24: swarm birds' cry when they notice a bird-form player (false = no sound, as before).
    newSfx: true,
    // A soft click when the menu cursor moves (gamepad, Tab / arrow keys) and when the story turns a page
    // (2026-11-24; false = silent, as before). Needs newSfx too.
    menuSfx: true,
    // The bird's dive (B2-3, 2027-01-02): a whoosh as it drops, a gulp after an egg cracks, a thump on a boss that takes
    // the full hit. false or ?diveSfx=0 = silent, as before (only the egg's crack). Needs newSfx too.
    diveSfx: true,
    // An egg's hatching is heard only within this distance of the player.
    eggHatchSfxRange: 24,
    // Seconds left on the clock when the time warning sounds, if the boss still stands (0 = never).
    timeWarningSeconds: 30,
    // 2026-11-29「magnific で　elevenslabで敵の鳴き声を作って」: a death cry for each enemy family, on top of enemy_die
    // (src/enemyCries.js). false or ?enemyCries=0 = no cries, as before.
    enemyCries: true,
    enemyCryVolume: 0.6,
    // Seconds before the same family can cry again (many enemies die at once in a burst).
    enemyCryCooldown: 0.22,
    // Effect files with loudness matched by role (assets/audio/sfx-normalized, 2026-11-01). false = original files.
    normalizedSfx: true,
    // One-liners added 2026-10-30 when the boss appears, on level-up and at one minute left (false = none, as before).
    cueVoices: true,
    // Level-ups come often; the line plays at most once per this many seconds of battle time.
    levelUpVoiceCooldown: 25,
    // One-liner when the chapter boss is destroyed (added 2026-11-06; false = none, as before).
    bossDownVoice: true,
    // One-liner when HP first drops below lowHpVoiceRatio, instead of the hit cry (added 2026-11-13; false = none, as before).
    lowHpVoice: true,
    lowHpVoiceRatio: 0.3,
    lowHpVoiceCooldown: 40,
    // One-liner when the burst becomes ready (B3-10, added 2026-11-20). Turned on 2026-12-01 in the daily cycle
    // (the user let the cycle decide); false or ?burstReadyVoice=0 = none, as before.
    // At most once per burstReadyVoiceCooldown seconds of battle time.
    burstReadyVoice: true,
    burstReadyVoiceCooldown: 30,
    // If another line is playing when the burst becomes ready, wait up to this many seconds for it (then skip).
    burstReadyVoiceWait: 3,
    // One-liner when hits keep coming (B3-10, added 2026-11-27): hurtStreakHits hits within hurtStreakWindow seconds,
    // in place of that hit's cry. Turned on 2026-12-01; false or ?hurtStreakVoice=0 = none, as before.
    hurtStreakVoice: true,
    hurtStreakHits: 4,
    hurtStreakWindow: 3,
    hurtStreakVoiceCooldown: 30,
    // One-liner when the player turns into a bird (B3-11, added 2026-12-15; the fish form in water stays quiet).
    // At most once per birdFormVoiceCooldown seconds of battle time, and skipped if another line played within
    // voiceLineGap seconds. false or ?birdFormVoice=0 = none, as before.
    birdFormVoice: true,
    birdFormVoiceCooldown: 40,
    // B3-10 (2026-12-01): the burst-ready line waits voiceLineGap seconds after any other line (not hit cries),
    // any other line (burst, level up...) cuts the burst-ready line short, and hit cries stay quiet while the hurt-streak line plays.
    // false or ?voiceGuard=0 = lines may overlap, as before.
    voiceOverlapGuard: true,
    voiceLineGap: 1.6
  },
  // A5: 敵の出現の緩急（波と小休止）。計算は src/pacing.js。
  // enabled: false か URL の ?pacing=0 で、元の出方（stageBeats だけ、孵る速さは一定の伸び）に戻る。
  pacing: {
    enabled: true,
    // 静かな谷を埋める小さな波（balance-report 2026-11-08: 最初の 60 秒、50–60 秒、140–150 秒）。上限は元のまま。
    ripples: [
      { at: 18, enemies: ['chaser', 'chaser'], eggs: 1 },
      { at: 55, enemies: ['chaser', 'shooter'], eggs: 1 },
      { at: 140, enemies: ['chaser', 'chaser', 'shooter'], eggs: 1 }
    ],
    surgeSeconds: 8, // 波の直後、卵が早く孵る時間
    surgeHatchScale: 1.5,
    lullSeconds: 7, // そのあとの小休止
    lullHatchScale: 0.5,
    untilSeconds: 180, // ボスが出たあとは緩急をつけない（ボス戦は元のまま）
    announce: true, // 元からある大きな波（35・70・110・150 秒）で一言出す。ほかの説明が出ている間は出さない
    announceText: '敵の波が来る'
  },
  // A6: 強化の相乗効果。2 つの強化を両方持つと働く。計算は src/synergies.js。
  // enabled: false か URL の ?synergy=0 で、相乗効果もカードのヒントも出ない（元のまま）。
  synergy: {
    enabled: true,
    hints: true, // 強化の選択肢に「◯◯と合わせると…」を出す
    list: [
      { id: 'piercingRain', title: '貫く雨', parts: ['seeds', 'pierce'], body: '弾が敵を貫くたびに威力＋25％' },
      { id: 'fallingPulse', title: '落ちる鼓動', parts: ['dive', 'pulse'], body: '急降下の着地で範囲パルスが出る' },
      { id: 'fullWater', title: '満ちる水', parts: ['mp', 'regen'], body: 'MPが8割以上のあいだ自動攻撃の威力＋20％' }
    ],
    piercingRain: { gain: 0.25 },
    fallingPulse: { damageScale: 1, rangeScale: 1 }, // 着地のパルスの威力・範囲（普通のパルスに掛ける）
    fullWater: { mpRatio: 0.8, damageScale: 1.2 }
  },
  // A7: 結果画面の成績と、やり直しを短くする。計算は src/run-stats.js。
  // enabled: false か URL の ?results=0 で、成績の表も R キーも出撃前会話の省略も無い（元のまま）。
  results: {
    enabled: true,
    streakWindow: 1.5, // 前の撃破からこの秒数以内なら「連続」
    quickRetry: true // 倒れたあとの「この章をやり直す」で出撃前の会話を飛ばす（クリア後の「次の章へ」はそのまま）
  },
  story: {
    // 会話画面の立ち絵を動くアバターにする（false で静止画のみ）。
    avatarPortraits: true,
    // 'rig': Anime2.5DRig（assets/avatars/rig/、2026-11-05〜）。'mesh': Mesh Avatar Studio（assets/avatars/*.mavatar）。
    avatarEngine: 'rig',
    // 'mesh' のときだけ使う。'normal': 通常の表情の台詞だけアバター、ほかの表情は描き分けた静止画。'all': すべてアバターで、表情は変形で付ける。
    // 'rig' は通常の表情だけアバターで、ほかは描き分けた静止画（src/story-avatars.js）。
    avatarExpressions: 'all'
  },
  map: {
    radius: 72,
    safeRadius: 7,
    playSeconds: 240,
    motherSpawnSeconds: 180,
    eggMax: 90,
    enemyMax: 120,
    initialEggs: 4,
    initialEnemies: 2,
    initialEggCap: 10,
    initialEnemyCap: 14,
    stageBeats: [
      { at: 35, enemies: ['chaser', 'shooter'], eggs: 1, eggCap: 18, enemyCap: 25 },
      { at: 70, enemies: ['spawner', 'chaser', 'shooter'], eggs: 1, eggCap: 32, enemyCap: 42 },
      { at: 110, enemies: ['chaser', 'guardian'], eggs: 3, eggCap: 48, enemyCap: 60 },
      { at: 150, enemies: ['shooter', 'shooter', 'guardian', 'chaser'], eggs: 1, eggCap: 64, enemyCap: 78 },
      { at: 180, enemies: ['sniper', 'guardian', 'spawner', 'chaser'], eggs: 2, eggCap: 72, enemyCap: 88 },
      { at: 195, enemies: ['sniper', 'shooter', 'guardian', 'chaser'], eggs: 1, eggCap: 78, enemyCap: 96 },
      { at: 210, enemies: ['sniper', 'sniper', 'shooter', 'guardian', 'chaser', 'chaser'], eggs: 2, eggCap: 84, enemyCap: 108 },
      { at: 225, enemies: ['sniper', 'sniper', 'shooter', 'guardian', 'spawner', 'chaser', 'chaser'], eggs: 1, eggCap: 90, enemyCap: 120 }
    ],
    spawnCapPauseSeconds: 40,
    // A61（2026-12-16）: 卵から孵る補充の速さの上限（src/refillLimit.js）。1 秒に perSecond 体分ずつ溜まり、burst 体分まで溜めておける。
    // 押し寄せ（Config.pacing の surge）の間は surgeScale 倍で溜まる。2026-12-17 ボット（第1〜6章を各 3 回）で比べて既定で入れた
    // （勝ち 11/18 → 14/18、被ダメージは 4 章で減った）。前のとおりにするには enabled: false か URL の ?refillLimit=0
    refillLimit: { enabled: true, perSecond: 1.5, burst: 6, surgeScale: 1.5 },
    spawnCapResumeBudget: 1,
    hatchAcceleration: 0.85,
    hatchRateMultiplier: 1.8,
    hatchLateCurve: 1.35,
    hatchPressureEggs: 36,
    hatchDestroyReliefEggs: 30,
    hatchDestroyMaxSlow: 0.24,
    hatchDestroyReliefFade: 0.7,
    hatchMinAccelerationScale: 0.25,
    hatchLateMinAccelerationScale: 0.65,
    buildingCollisionMinHeight: 2.2,
    buildingCollisionRadiusScale: 0.42,
    buildingCollisionMinRadius: 1.1,
    buildingCollisionMaxRadius: 3.4,
    buildingHp: 34,
    buildingCollapseSeconds: 0.72
  },
  player: {
    // 全キャラ共通の被ダメージ倍率。1 で調整前（2026-10-21 以前）と同じ。
    // 2026-11-16 ユーザー「難易度は bot がクリアできるくらいまで下げましょう」で 0.9 → 0.8
    damageTakenScale: 0.8,
    maxHp: 120,
    maxMp: 100,
    humanSpeed: 6.72,
    birdSpeed: 14.78,
    birdTurnRate: Math.PI * 0.82,
    birdBoundaryTurnRate: Math.PI * 1.2,
    humanRegenMp: 6,
    // 鳥形態で毎秒減る MP。2026-11-19 ユーザー「鳥形態をあまり使っていないように見える」「鳥のMPを見直して」で 14 → 10
    // （14 だと満タンからでも 7 秒ほどで落ちる）。14 で元どおり。
    birdMpCost: 10,
    // Fish form swims forward on its own like the bird and turns toward the stick at fishTurnRate (tighter than the
    // bird). Land fishShoreLookahead ahead turns it back toward open water at fishShoreTurnRate, and it never swims
    // onto land. An egg eaten as a fish restores fishFeedMpRatio of max MP (the bird's feedMpRatio is less).
    fishSpeed: 8.4,
    fishTurnRate: Math.PI * 1.7,
    fishShoreTurnRate: Math.PI * 2.2,
    fishShoreLookahead: 1.8,
    fishMpCost: 9,
    fishEggRange: 3.2,
    fishBiteCooldown: 0.34,
    fishFeedMpRatio: 0.2,
    radius: 0.72,
    invincibleAfterBird: 1.2,
    phaseAfterBird: 1.2,
    attackLockAfterBird: 0.25,
    modelYaw: Math.PI * 0.5,
    humanHeight: 0,
    birdHeight: 8.5,
    birdFloatSpeed: 11,
    autoInterval: 0.75,
    autoDamage: 10,
    autoRange: 12,
    autoProjectileSpeed: 18,
    specialEggRange: 6,
    specialInterval: 0.42,
    specialDamage: 2.2,
    specialProjectileSpeed: 23,
    burstMax: 100,
    burstEnemyDamage: 100,
    burstEggDamage: 50,
    burstMotherDamageCap: 28,
    // 2026-11-16 ユーザー「バーストはもっとボスに対してダメージはいってもいい」: バーストがボス（母卵・各章のボスの体）に与えるダメージの倍率。1 で元どおり
    burstBossDamageScale: 2,
    burstRange: 12,
    burstInvincible: 1,
    burstCooldown: 8,
    burstGainEnemy: 6,
    burstGainEgg: 14,
    burstGainSpawner: 24,
    tsukimiBeamLength: 120,
    tsukimiBeamWidth: 4.2,
    tsukimiBeamDuration: 2,
    tsukimiBeamTickInterval: 0.12,
    tsukimiBeamEnemyDamage: 16,
    tsukimiBeamEggDamage: 9,
    tsukimiBeamMotherDamage: 3.2,
    kiichigoSlashCount: 3,
    kiichigoSlashInterval: 0.16,
    kiichigoSlashRange: 13,
    kiichigoSlashArc: Math.PI * 0.42,
    kiichigoSlashEnemyDamage: 46,
    kiichigoSlashEggDamage: 24,
    kiichigoSlashMotherDamage: 13,
    birdEggDetectRange: 4.5,
    birdMotherDetectRange: 5.4,
    birdDiveCooldown: 0.72,
    birdDiveWarn: 0.55,
    birdDiveDuration: 0.28,
    birdDiveReturn: 0.26,
    birdDiveDamage: 90,
    birdMotherDiveDamage: 34,
    feedHpRatio: 0.035,
    feedMpRatio: 0.1
  },
  characters: {
    tsukimi: {},
    akame: {
      maxHp: 170,
      maxMp: 90,
      humanSpeed: 5.71,
      birdSpeed: 13.55,
      autoDamage: 12,
      damageTakenMultiplier: 0.78,
      radius: 0.82
    },
    kiichigo: {
      maxHp: 88,
      maxMp: 112,
      humanSpeed: 8.29,
      birdSpeed: 16.13,
      autoInterval: 0.62,
      specialInterval: 0.34,
      damageTakenMultiplier: 1.08,
      radius: 0.62
    }
  },
  camera: {    human: {
      height: 3.2,
      distance: 10.5,
      fov: 48,
      pitch: 0.38
    },
    bird: {
      height: 34,
      distance: 12,
      fov: 58,
      pitch: 1.22
    },
    fish: { height: 1.1, distance: 5.2, fov: 43, pitch: 0.22 },
    transitionSeconds: 0.6,
    // A49 (2026-12-02): while the floodgate mother is stunned (surfaced) and within range of the player, the camera
    // looks ratio of the way toward it (at most maxOffset), easing in and out at rate per second, so the stunned
    // mother stays on screen while the player shoots from the shore. Not in bird form (its camera is already wide).
    // false (or URL ?stunCam=0) for the old camera that always centres the player.
    stunFocus: {
      enabled: true,
      range: 18,
      ratio: 0.5,
      maxOffset: 6,
      rate: 3
    }
  },
  // On clearing a chapter, carry one upgrade taken that chapter and one of three chapter rewards into the
  // following chapters (src/campaign.js keeps the choices). enabled: false hides the picker and ignores saved choices.
  carryOver: {
    enabled: true
  },
  // Morning hatch forecast (src/forecast.js): after the pre-sortie dialogue, one card with the chapter's new species
  // and boss before the battle starts. enabled: false goes straight from the dialogue to the battle.
  // Off since 2026-10-27 (user: not needed for now). true brings the card back.
  forecast: {
    enabled: false
  },
  // Per-boss tuning (src/bosses.js). Chapter 5's thirst mother tethers nearby eggs and heals by the eggs still alive
  // when the drain ends; breaking them first (bird dive on land, fish bite in water) denies the heal. Set the stage's boss to 'motherEgg' to remove it.
  boss: {
    // 2026-11-29 A54（自分で決めた）: 衝撃波の警告に、ほかの知らせと同じくボスの名前（getBossName）を出す。
    // false か ?warningName=0 で、どのボスでも「母卵の衝撃波」
    warningUsesBossName: true,
    thirstMother: {
      // 2026-12-03 A47: 7 → 2 秒・12 → 8 秒。ボスが短命で吸い込みが 1 戦 1.6 回しか起きず、取り合いにならなかった
      // （ボット第5章 5 回ずつ: 1.6 → 2.8 回、勝ちは 2/5 のまま）。?thirstFirst=7&thirstInterval=12 で元どおり
      firstDelay: 2,
      interval: 8,
      retryDelay: 2.5,
      // 2026-11-19 A20: 3.4 秒では吸われる卵（ボスから 20〜30）に鳥でも間に合わなかったので 5 秒に。
      // 範囲を 14 に狭めると、ボスのそばの卵はすぐ無くなり、吸い込み自体がほとんど起きなかったので 22 のまま。
      drainSeconds: 5,
      range: 22,
      count: 4,
      healRatioPerEgg: 0.035,
      // 2026-11-19 A20: 吸っている間、鳥の急降下はボスより先に吸われている卵を狙う。false で前の「ボス優先」に戻る。
      diveAtDrainedEggs: true
    },
    // Chapter 2's pursuer walks after the player and stops every layInterval seconds to lay an egg behind it.
    // Only while laying is its shell open (openDamageScale); otherwise hits do closedDamageScale. Touching it hurts
    // unless the player is in bird form. Set chapter 2's boss to 'motherEgg' to remove it.
    pursuer: {
      speed: 2.5,
      // 2026-11-19 1.6 → 2.9: Tripo の体（長首翼獣）は中心から頭の先まで約 2.7 あり、1.6 ではプレイヤーに頭がめり込んでいた。
      // 触れるとダメージ（contactRadius 3.1）より内側なので、立ち止まっていれば今までどおり当たる
      stopDistance: 2.9,
      bodyRadius: 2.2,
      mapMargin: 6,
      firstLayDelay: 5,
      layInterval: 5, // 2026-11-16 6.5 → 5（殻が開く回数を増やす）
      // 2026-11-16 ユーザー「bot がクリアできるくらいまで」: 開いている時間 2.8 → 3.5 秒、閉じているときの効き 0.3 → 0.5
      layDuration: 3.5,
      openDamageScale: 1.8,
      closedDamageScale: 0.5,
      // 2026-12-04 A50: 閉じた殻に当たると、殻の表面から撃った側へ白い火花が弾かれ、低い「カン」が鳴る（間隔 0.2 秒まで）。
      // 最初の数発で「殻が閉じていて効きにくい」を一度だけ出す。false か ?shellClank=0 で前の灰色の火花だけに戻る。
      // 音は 2026-12-05（B2-1）から専用の shell_clank.wav（Stable Audio 3）。false か ?shellClankSfx=0 で
      // 前の仮の音（projectile_hit を 0.55 倍の速さで低く再生）に戻る。Config.audio.newSfx が false でも仮の音
      closedHitFeedback: true,
      dedicatedClankSfx: true,
      closedHitInterval: 0.2,
      closedHintAfterHits: 4,
      contactRadius: 3.1,
      contactDamage: 20,
      contactCooldown: 1.1
    },
    // Chapter 3's floodgate mother sits in the water. While submerged hits do submergedDamageScale and it sends a line
    // of tadpoles toward the player every streamInterval seconds. Three fish-form bites make it surface, stunned, for
    // stunSeconds, taking surfacedDamageScale. Set chapter 3's boss to 'motherEgg' to remove it.
    floodgateMother: {
      bitesToSurface: 3,
      biteReach: 2.4,
      biteCooldown: 0.8,
      stunSeconds: 7,
      submergedDamageScale: 0,
      surfacedDamageScale: 1.6,
      firstStreamDelay: 4,
      streamInterval: 7.5,
      streamAfterSubmerge: 2,
      streamCount: 5,
      streamStart: 3,
      streamSpacing: 1.5,
      streamSpeed: 5.5,
      streamSeconds: 3.2,
      streamDamage: 9,
      streamLinger: 5,
      shoreMargin: 1.35,
      // A24 (2026-11-23): while it is stunned, the auto shot aims at it first if it is within
      // stunFocusRange (the auto shot otherwise only hits enemies, so a 7-second stun did almost nothing).
      // Auto shots aimed at it do stunFocusAutoScale of their damage; stunFocusEggShot also turns the egg shot to it.
      // false (or URL ?stunFocus=0) for the old aim.
      stunFocus: true,
      stunFocusRange: 10,
      stunFocusAutoScale: 0.25,
      stunFocusEggShot: false,
      // A24 (2026-12-06): a tadpole line was hard to see (small, dark fish on dark water). When a line is sent,
      // a pale strip shows its whole route on the water for the time it swims, and each swimming tadpole drags
      // a white wake. false (or URL ?tadpoleLine=0) for the old look (only the ring at the mother).
      streamTelegraph: true,
      streamTelegraphWidth: 1.3,
      streamTelegraphOpacity: 0.42
    },
    // Chapter 4's swarm mother is three sisters joined by threads of light, each with hpShare of a mother's HP.
    // A sister brought to 0 only falls down; unless the rest fall within reviveSeconds she stands up again with
    // reviveHpRatio of her HP. Only one standing sister at a time charges the shockwave, taking turns.
    // Set chapter 4's boss to 'motherEgg' to remove it.
    // On water stages (chapters 3, 5, 6) every boss also raises a great wave over the whole map every interval
    // seconds after a warning seconds countdown. Only a player swimming in fish form is safe; anything else takes
    // damage. It waits shockwaveGap seconds around the mother's ground shockwave so the two never overlap, and a
    // floodgate mother that surfaces (stunned) calls it off. enabled: false removes it.
    // 2026-12-25 ユーザー「ギミックを少なめに」で止めている（true で元どおり）。
    tide: {
      enabled: false,
      firstDelay: 14,
      interval: 26,
      warning: 3.6,
      retryDelay: 1.5,
      shockwaveGap: 1.2,
      damage: 40
    },
    swarmMother: {
      count: 3,
      spread: 6.5,
      hpShare: 0.3, // 2026-11-16 0.45 → 0.3
      // 2026-11-16 ユーザー「bot がクリアできるくらいまで」: 起き上がりまで 10 → 25 秒、起き上がりの HP 0.6 → 0.3
      // 2026-11-29 A55（自分で決めた）: 25 秒ではボス戦のほぼ全体より長く、起き上がりが見えない（ボット 12 戦で 3 回）。
      // 15 秒ならボット 4/6 勝で「まとめて落とさないと戻る」が見える。?swarmRevive=25 で元の秒
      reviveSeconds: 15,
      reviveHpRatio: 0.3,
      handoverDelay: 3,
      // 彼岸花の体（Tripo）を地面から浮かせる高さ。倒れている間は地面まで沈む
      hoverHeight: 1.2
    },
    // Final chapter's white lotus core (E15 phases 1-2, E16 phase 3). Six petals ring the core (petalSpread away), each with
    // petalHpShare of the stage's mother HP. Every petal keeps hatching one earlier chapter's new species
    // (petalSpecies, in order; a disabled species falls back to a chaser) every petalSpawnSeconds, up to
    // petalMaxAlive of its own at once. While closed the core cannot be targeted. Breaking openAfterPetals
    // petals opens it (phase 2): it then alternates the ground shockwave (dodge in bird form) and an inhale
    // that pulls the player in for inhaleSeconds (bird form is pulled at inhalePullBird, human form only at
    // inhalePullHuman). Touching the core during the inhale (inhaleBiteRadius) costs inhaleDamage every
    // inhaleBiteInterval. Set chapter 6's boss to 'motherEgg' to remove it.
    whiteLotusCore: {
      coreHpShare: 0.45, // 2026-11-16 1 → 0.45
      petalCount: 6,
      petalSpread: 8,
      petalHpShare: 0.08, // 2026-11-16 0.14 → 0.08
      petalScale: 0.5,
      petalSpecies: ['footprint', 'swarmbird', 'splitshell', 'crier', 'hand', 'rootsucker'],
      petalFirstSpawnSeconds: 3,
      petalSpawnSeconds: 11,
      petalMaxAlive: 2,
      openAfterPetals: 2, // 2026-11-16 4 → 2（核を開くのに要る花弁）
      openRestSeconds: 2.5,
      restSeconds: 4.5,
      shockwaveWarning: 1.6,
      // 2026-12-25 ユーザー「ギミックを少なめに」で吸い込みを止めている（true で元どおり、衝撃波と交互に出る）。
      // 止めている間は衝撃波だけを出し、次の予兆まで shockwaveOnlyRestSeconds 空ける（母卵と同じ約 10 秒おき）。
      inhaleEnabled: false,
      shockwaveOnlyRestSeconds: 8.4,
      inhaleWarning: 1.4,
      inhaleSeconds: 3,
      inhaleRadius: 30,
      inhalePullBird: 7.5,
      inhalePullHuman: 1.4,
      inhaleBiteRadius: 4,
      inhaleDamage: 8,
      inhaleBiteInterval: 0.6,
      // Phase 3 (E16): with shadowAtRemaining seconds left the core hatches the shadow (Config.enemy.shadow) once.
      // While the shadow lives, the core takes shadowCoreDamageScale of the damage (1 = no guard).
      shadowAtRemaining: 30,
      shadowCoreDamageScale: 0.5
    }
  },
  egg: {
    hp: 38,
    // 2026-11-16 ユーザー「難易度は bot がクリアできるくらいまで」で 300 → 150（各章の motherHpScale がこれに掛かる）
    motherHp: 150,
    motherShockwaveFirstDelay: 4.5,
    motherShockwaveInterval: 10,
    motherShockwaveWarning: 1.6,
    motherShockwaveDuration: 0.95,
    motherShockwaveRange: 24,
    motherShockwaveDamage: 68,
    // Warning cues for dodging by bird form: an outline at the exact range and a ring closing in until impact.
    motherShockwaveTimingRing: true,
    // 2027-01-01 A13（自分で決めた）: 水の中で魚形態になっていれば、ボスの衝撃波は当たらない（陸の鳥形態と同じ）。
    // false か ?fishDodge=0 で、前のとおり鳥形態だけが避けられる
    fishDodgesShockwave: true,
    // 骨のない母卵（母卵・渇きの母の繭）の拍動。ふだんはゆっくり縮んで膨らみ、技の溜め（衝撃波の予告・卵を吸う間）は
    // 速く大きくなる。衝撃波を放つ瞬間は大きく膨らむ（releaseSwell）。rate は 1 秒あたりの拍数、amount は縮む割合。
    motherBeat: { rate: 0.9, chargeRate: 3.6, amount: 0.035, chargeAmount: 0.1, releaseSwell: 0.16 },
    matureSeconds: 8,
    hatchMin: 9.5,
    hatchMax: 14,
    reproduceSeconds: 14,
    childMinDistance: 4,
    childMaxDistance: 10,
    spacing: 3.1,
    xp: 8,
    healOnBreakRatio: 0.05,
    // Mimic eggs (chapter 5+, a late-game type): look like normal eggs but pulse faster. Eating one in bird form bursts it and
    // roots the player briefly; shooting it in human form is safe. enabled: false removes them.
    mimic: {
      enabled: true,
      fromChapter: 5,
      chance: 0.14,
      stunSeconds: 1.5,
      stunMarker: true, // 硬直中、頭上に紫の結晶を回す（false で足元の輪だけ）
      normalPulseHz: 0.8,
      mimicPulseHz: 2.1,
      normalPulseScale: 0.03,
      mimicPulseScale: 0.06
    }
  },
  enemy: {
    // GLB に idle / walk / attack / hit / die を持つ敵の共通設定。種類ごとの値があればそちらを優先する
    animation: {
      fade: 0.15,
      walkThreshold: 0.35,
      walkTimeScaleMin: 0.6,
      walkTimeScaleMax: 1.8,
      corpseLingerSeconds: 0.6,
      corpseSinkSeconds: 0.5,
      corpseSinkDepth: 0.7
    },
    // 2026-11-29「バーストで敵を倒したら吹っ飛ぶようにする」: an enemy killed by a burst skill is thrown away from the
    // burst (the player, or the slash point), tumbles, bounces once and sinks (src/burstLaunch.js).
    // false or ?burstLaunch=0 = the enemy dies in place, as before.
    burstLaunch: {
      enabled: true,
      speedMin: 10,
      speedMax: 14,
      upMin: 10,
      upMax: 13,
      gravity: 30,
      // Share of the speed kept by the one bounce.
      bounce: 0.3,
      // Turns per second while flying (radians), slowed by the bounce.
      spinMin: 9,
      spinMax: 15,
      // Height of the point the body spins around.
      pivotHeight: 0.6,
      // Big enemies (spawner, guardian, frog, crier, shadow) fly lower, shorter and spin slower.
      heavyScale: 0.65,
      lingerSeconds: 0.3,
      sinkSeconds: 0.45,
      sinkDepth: 0.8,
      maxSeconds: 3,
      // More flying bodies than this at once die in place instead (a big burst can kill dozens).
      maxActive: 40
    },
    chaser: { hp: 28, speed: 3.32, damage: 12, xp: 5, walkAnimationSpeed: 2.2 },
    shooter: {
      hp: 24,
      speed: 2.46,
      damage: 7,
      xp: 7,
      range: 13,
      fireInterval: 2.1,
      bulletSpeed: 10,
      fireWindup: 0.2,
      animationFade: 0.08,
      walkAnimationSpeed: 2.0
    },
    sniper: {
      hp: 24,
      speed: 2.46,
      damage: 10,
      xp: 9,
      animationFade: 0.08,
      walkAnimationSpeed: 2.0,
      hpBarHeight: 2.3,
      range: 21,
      fireInterval: 3.6,
      warningSeconds: 1.15,
      warningLockSeconds: 0.25,
      warningTurnRate: 4.5,
      groundTrackingLagSeconds: 0.45,
      bulletSpeed: 30,
      bulletRadius: 0.26,
      bulletLife: 2.2,
      homingTurnRate: 4.5,
      birdHitBonus: 0.65,
      // 2026-11-16 ユーザー「狙撃タイプは一体まで」: 同時にいる狙撃手は 1 体まで（元は 2 と、210 秒からは 6）
      maxAliveBeforeRush: 1,
      maxAliveDuringRush: 1,
      // A35（2026-11-16 ユーザー「狙撃タイプは一体まで」）: ボスが出ている間、同時に予告・発射できる狙撃手の数。0 で制限なし（元の動き）
      maxFiringDuringBoss: 1
    },
    guardian: { hp: 72, speed: 2.14, damage: 15, xp: 10, walkAnimationSpeed: 1.8, corpseSinkDepth: 0.9 },
    spawner: {
      hp: 48,
      speed: 8.77,
      damage: 5,
      xp: 13,
      walkAnimationSpeed: 5.5,
      corpseSinkDepth: 1.1,
      lifeSeconds: 58,
      layMin: 5,
      layMax: 8.3,
      fleeRange: 10,
      nearEggLimit: 3,
      eggCheckRange: 11,
      destinationSeconds: 4.8
    },
    // 縛り蔓（第4章から）: 近づくと人間形態の足元に緑の輪を出し、輪が閉じると地面から細いツタが伸びて数秒しばる。
    // 鳥形態と水の上は地面から届かないので捕まらない。しばっている間は本体が地面に潜って撃てないので、
    // 移動キー・スティック・ボタンの連打で振りほどく（予兆の間に倒せば出てこない）。enabled: false で出なくなる。
    vine: {
      enabled: true,
      fromChapter: 1,
      speed: 2.6,
      damage: 6,
      xp: 9,
      trackSeconds: 0.5, // 予兆の最初のこの時間だけ、輪がプレイヤーを少し遅れて追う。残りは止まる
      trackLag: 0.3,
      grabRadius: 1.5,
      regrabImmunity: 2.5, // ほどけた直後、この時間は捕まらない
      burrowDepth: 1.5, // しばっている間、本体が地面に沈む深さ（ツタの先だけ地上に残る）
      limpSeconds: 1.6, // 捕まったまま倒れたとき、ぐったりしてから結果へ進むまでの時間（倒れるアニメーションの代わり）
      // 試合の中でも、同時に出る数は introAt から fullAt にかけて 1 体から maxAlive まで増える。
      fullAt: 180,
      // 章ごとの強さ（第1章から順に。上の共通の値に重ねる）。第1章はめったに出ず、数回の連打ですぐ抜けられる。
      //   hp・cooldown（次の輪までの秒）・range（輪を出す距離）・windupSeconds（輪が閉じるまで）・
      //   leadMax（先読みする距離。小さいほど、まっすぐ走っていてもよけやすい）・
      //   bindSeconds（何もしなければしばられる時間）・mashSeconds（連打1回で縮む時間）・bindDamage・
      //   spawnChance（卵から追跡型が孵るとき、代わりに縛り蔓になる割合）・maxAlive・introAt（この時刻に1体を近くへ出して見せる）
      chapters: [
        { hp: 40, cooldown: 7.5, range: 9, windupSeconds: 1.45, leadMax: 1.5, bindSeconds: 1.5, mashSeconds: 0.3, bindDamage: 2, spawnChance: 0.05, maxAlive: 1, introAt: 60 },
        { hp: 44, cooldown: 6.5, range: 9, windupSeconds: 1.3, leadMax: 2.5, bindSeconds: 2.0, mashSeconds: 0.27, bindDamage: 3, spawnChance: 0.09, maxAlive: 2, introAt: 50 },
        { hp: 48, cooldown: 5.5, range: 9.5, windupSeconds: 1.2, leadMax: 3, bindSeconds: 2.5, mashSeconds: 0.24, bindDamage: 4, spawnChance: 0.13, maxAlive: 2, introAt: 45 },
        { hp: 52, cooldown: 5, range: 10, windupSeconds: 1.1, leadMax: 3.5, bindSeconds: 3.0, mashSeconds: 0.22, bindDamage: 5, spawnChance: 0.17, maxAlive: 3, introAt: 40 },
        { hp: 56, cooldown: 4.5, range: 10, windupSeconds: 1.0, leadMax: 4, bindSeconds: 3.5, mashSeconds: 0.2, bindDamage: 6, spawnChance: 0.22, maxAlive: 4, introAt: 35 },
        { hp: 62, cooldown: 4, range: 10.5, windupSeconds: 0.95, leadMax: 4.5, bindSeconds: 4.0, mashSeconds: 0.18, bindDamage: 7, spawnChance: 0.26, maxAlive: 5, introAt: 30 }
      ]
    },
    dragonflyLarva: { hp: 18, speed: 1.82, damage: 3, xp: 4, matureSeconds: 28 },
    tadpole: { hp: 15, speed: 1.5, damage: 2, xp: 4, matureSeconds: 32 },
    // hoverHeight: 地面から浮かせる高さ（翼獣のモデルは羽ばたきながら飛ぶ）
    dragonfly: { hp: 46, speed: 7.27, damage: 15, birdDamageMultiplier: 2.2, xp: 10, hoverHeight: 0.85, walkAnimationSpeed: 7.0, hpBarHeight: 2.75, corpseSinkDepth: 0.6 },
    frog: { hp: 92, speed: 1.55, damage: 34, jumpInterval: 3.2, jumpRange: 7.5, xp: 13, walkAnimationSpeed: 1.4, hpBarHeight: 2.35, corpseSinkDepth: 0.9 },
    // 足跡（E8、第2章の新種）。プレイヤーの通った道を delaySeconds 遅れでなぞる（src/footprints.js）。
    // 鳥形態で飛んだ区間は道が途切れ、そこに来た足跡は見失って lostSpeed でゆっくり寄ってくる。
    // 卵から孵る敵の chance がこの種類になる。enabled: false で出なくなる。
    footprint: {
      enabled: true,
      fromChapter: 2,
      fromElapsed: 30,
      chance: 0.16,
      maxAlive: 6,
      hp: 30,
      speed: 7.6,
      lostSpeed: 1.6,
      damage: 10,
      xp: 7,
      walkAnimationSpeed: 2.6,
      delaySeconds: 2.6,
      // 1 体ごとの遅れの散らばり（A23、2026-11-20）。2.6〜5.6 秒になり、半径 6 くらいまでの円を回ると挟まれる。
      // 0 で元どおり（全員 2.6 秒遅れで、後ろに一列に並ぶ）。確かめ方: node scripts/sim-footprint.mjs --count 3
      delaySpread: 3,
      catchUpRate: 1.3,
      joinRadius: 6,
      reachDistance: 1.5,
      rejoinInterval: 0.5,
      trailSeconds: 14,
      trailSampleInterval: 0.1,
      // プレイヤーの足元に、足跡がなぞる道を薄い印で残す（足跡が場にいるときだけ）
      showTrail: true,
      trailMarkInterval: 0.32,
      trailMarkSeconds: 3.4,
      // 印を、場にいる足跡のうち一番遅れの長いものが踏むまで残す（A59、2026-12-13）。遅れは最長 5.6 秒なので、
      // 3.4 秒では遅い足跡が印の消えた道を歩いてきた。印は遅れ + trailMarkMargin 秒残る（短い遅れだけなら 3.4 秒のまま）。
      // false か URL の ?trailMatch=0 で元どおり（いつも 3.4 秒）
      trailMarkMatchDelay: true,
      trailMarkMargin: 0.4
    },
    // 鳴き（E10、第4章の新種）。動かず、cryInterval ごとに swellSeconds かけて膨らみ、鳴いて
    // cryRadius 以内の卵の孵化を hatchAdvanceSeconds 早める（まだ若い卵は maturityAdvanceSeconds 育てる）。
    // 鳥形態の急降下は近くの卵より鳴きを先に狙い、一撃で潰す（birdDiveTarget）。
    // 卵から孵る敵の chance がこの種類になる。enabled: false で出なくなる。
    crier: {
      enabled: true,
      fromChapter: 4,
      fromElapsed: 40,
      chance: 0.1,
      maxAlive: 3,
      hp: 44,
      speed: 0,
      damage: 6,
      xp: 9,
      walkAnimationSpeed: 1,
      cryInterval: 6,
      swellSeconds: 1.4,
      swellScale: 0.5,
      cryRadius: 9,
      hatchAdvanceSeconds: 3,
      maturityAdvanceSeconds: 4,
      birdDiveTarget: true,
      // 鳴くたびに、輪の中の熟した卵を hatchCount 個その場で孵す（A52、2026-12-09）。敵の数の上限（stageBeats の enemyCap）で
      // 孵るはずの卵の 9 割が止まっていて、早めるだけでは何も起きなかったので、この分だけ上限を超えて出る（enemyMax は守る）。
      // プレイヤーが hatchPlayerRange 以内のときだけ、同時に hatchMaxAlive 体まで。0 か URL の ?crierHatch=0 で元どおり
      hatchCount: 1,
      hatchPlayerRange: 24,
      hatchMaxAlive: 6,
      // 膨らむあいだの輪（A26、2026-11-25）。true: 最初から半径 cryRadius の太い輪が濃くなっていく。
      // false: 元の、中心から広がりながら薄れる細い輪（いっぱいに広がる頃には消えていて範囲が読みにくかった）。
      fixedSwellRing: true,
      swellRingOpacity: 0.55,
      swellRingWidth: 0.35
    },
    // 手（E11、第4章の新種）。ゆっくり近づき、reach 以内に入ると windupSeconds かけて腕を伸ばし（予兆）、
    // 伸ばしきったときに人間形態のプレイヤーが届く所にいれば掴む。掴まれると移動が grabSlow 倍になり、
    // holdSeconds たつか、手を倒すか、鳥（魚）形態に変身すると離れる。空振り・離したあとは cooldown 秒休む。
    // 卵から孵る敵の chance がこの種類になる。enabled: false で出なくなる。
    // 2026-12-25 ユーザー「シンプルに遊んでもらいたいので、ギミックを少なめに」で止めている（true で元どおり）。
    hand: {
      enabled: false,
      fromChapter: 4,
      fromElapsed: 55,
      chance: 0.1,
      maxAlive: 3,
      hp: 52,
      speed: 1.9,
      damage: 7,
      xp: 9,
      walkAnimationSpeed: 1.2,
      reach: 5,
      // 予兆の秒数。A53（2026-12-10）で 0.8 → 1.0。反応の遅れをつけた試験（scripts/check-hand-reaction.mjs）で、
      // 0.8 秒だと横を通り過ぎるときに 0.5 秒で反応しても必ず掴まれた（人の反応はふつう 0.4〜0.6 秒）。
      // 1.0 秒なら 0.5 秒の反応で逃げられ、止まっているか正面から歩いて突っ込んだときだけ掴まれる。
      // 0.8 で元どおり。URL の ?handWindup=0.8 でも比べられる。
      windupSeconds: 1.0,
      holdSeconds: 3.5,
      grabSlow: 0.35,
      grabDamage: 5,
      cooldown: 4,
      firstCooldown: 1.5,
      // 押し返されにくさ（A27、2026-11-27）。射撃のノックバックに掛ける倍率。approach: 近づいている間、
      // windup: 腕を伸ばしている（予兆の）間と掴んでいる間。元はどちらも 1 で、自動射撃に押し返されて
      // ボット 6 戦で予兆 2 回・掴み 0 回だった。1 / 1 で元どおり。URL の ?handKnock=1 でも元に戻せる。
      approachKnockbackScale: 0.35,
      windupKnockbackScale: 0
    },
    // 吸水根（E13、第5章の新種）。動かず、孵って rootSeconds たつと根を張り、足元に乾いた円を作る。
    // 円の半径は dryRadiusStart から growSeconds かけて dryRadiusMax まで広がる。円の中にいる人間形態の
    // プレイヤーは MP の回復が dryRegenScale 倍になる（0 で止まる）。倒すと円は消える。
    // 卵から孵る敵の chance がこの種類になる。enabled: false で出なくなる。
    // 2026-12-25 ユーザー「シンプルに遊んでもらいたいので、ギミックを少なめに」で止めている（true で元どおり）。
    rootsucker: {
      enabled: false,
      fromChapter: 5,
      fromElapsed: 45,
      chance: 0.08,
      maxAlive: 3,
      hp: 60,
      speed: 0,
      damage: 6,
      xp: 10,
      walkAnimationSpeed: 1,
      rootSeconds: 1.5,
      dryRadiusStart: 3.5,
      dryRadiusMax: 8,
      growSeconds: 25,
      dryRegenScale: 0,
      // A30（2026-12-20）: 0 より大きいと、プレイヤーからこの距離の中の卵だけが吸水根になる（試すときは URL の ?rootNear=18）。
      // 今は遠くで孵った根が最後まで残り、同時に出られる 3 体の枠をふさいで、円をほとんど踏まない（ボット 11 回で円の中は 0〜3.6 秒）。
      // ただ 18 にしても、ボット 8 回で円の中は 0〜3.4 秒のままで、勝ちと被ダメージも変わらなかったので、既定は 0（どこの卵からでも孵る）。
      // 近くの卵だけにすると孵る数が 1 戦 3〜6 体から 0〜2 体に減るので、そのときは nearChance（0.2）を使う。
      hatchNearPlayer: 0,
      nearChance: 0.2
    },
    // 割れ殻（E14 の片方。第3章から）。普通に近づいてくる殻をかぶった敵。バースト技で倒すと
    // splitCount 体の「半分」に割れる（半分は HP・経験値が halfScale 倍で、もう割れない）。
    // 半分は割れてから halfBurstImmuneSeconds のあいだバースト技を受けない（続くビームや斬撃でまとめて消えないように）。
    // 普通の射撃・パルス・急降下で倒せば割れない。卵から孵る敵の chance がこの種類になる。enabled: false で出なくなる。
    // 2026-12-25 ユーザー「シンプルに遊んでもらいたいので、ギミックを少なめに」で止めている（true で元どおり）。
    splitshell: {
      enabled: false,
      fromChapter: 3,
      fromElapsed: 40,
      chance: 0.1,
      maxAlive: 4,
      hp: 46,
      speed: 2.2,
      damage: 8,
      xp: 8,
      walkAnimationSpeed: 1.1,
      splitCount: 2,
      halfScale: 0.5,
      halfBurstImmuneSeconds: 0.9,
      halfSpread: 1.6,
      // A31（2026-12-21）: 半分の歩く速さの倍率。1 で今までどおり。試すときは URL の ?shellHalfSpeed=1.8
      halfSpeedScale: 1
    },
    // 群れ鳥（E14 のもう片方。出す章は判断待ちで、今は第2章から）。卵1つから flockSize 羽の小さな群れが孵る。
    // プレイヤーが人間形態の間は、半径 orbitRadius・高さ orbitHeight で遠巻きに回るだけで襲わない（自動射撃で落とせる）。
    // 鳥形態になると noticeSeconds で気づき、diveSpeed で鳥の高さまで上がって集中して襲う（鳥形態でも当たる）。
    // 人間形態に戻ると、また遠巻きに戻る。卵から孵る敵の chance が群れになる。enabled: false で出なくなる。
    // burstClearRange: バーストを撃った瞬間、この半径の中の群れ鳥を一掃する（3 キャラ共通、0 で元どおり）。
    // 2026-11-19 ユーザー「群れ鳥はバーストを使うと一蹴できるようにする」。遠巻きに回る半径 orbitRadius より広くしてある。
    // 2026-12-25 ユーザー「シンプルに遊んでもらいたいので、ギミックを少なめに」で止めている（true で元どおり）。
    swarmbird: {
      enabled: false,
      burstClearRange: 24,
      fromChapter: 2,
      fromElapsed: 60,
      chance: 0.08,
      maxFlocks: 2,
      flockSize: 4,
      hp: 18,
      speed: 5.2,
      diveSpeed: 15.5,
      climbSpeed: 7,
      damage: 2,
      contactCooldown: 1.2,
      xp: 3,
      orbitRadius: 9,
      orbitHeight: 3.2,
      orbitTurnSpeed: 0.45,
      noticeSeconds: 0.6,
      // 襲っている間の体の大きさの倍率（見た目だけ。当たる距離は変わらない）。鳥形態の高いカメラで見えるようにする（A32、2026-12-23。元は 1.625）
      huntScale: 2.8
    },
    // Shadow (E16, final chapter only): the white lotus core hatches a black copy of the chosen character when
    // shadowAtRemaining seconds are left (Config.boss.whiteLotusCore). It copies the player's form mirrorDelay seconds
    // late. Same form as the player: it can hit the player and takes no damage. Different form (just after the
    // player switched): it cannot hit and takes damage (shots while it flies, a bird dive while it walks).
    // Set enabled: false to remove it.
    // 2026-11-19 ユーザー「影法師は一旦いらないかな」で false（コードは残してあり、true で戻る）。
    shadow: {
      enabled: false,
      hp: 260,
      speed: 6.1,
      birdSpeed: 12.4,
      climbSpeed: 9,
      mirrorDelay: 1.4,
      damage: 14,
      contactCooldown: 0.9,
      diveDamageScale: 1,
      diveDetectRange: 7,
      xp: 40,
      healOnDefeatRatio: 0.15
    }
  },
  xp: {
    firstLevel: 18,
    growth: 1.22,
    rewardMultiplier: 1.4,
    openingMagnetRange: 12,
    openingMagnetSeconds: 25,
    magnetRange: 2.7,
    pickupRange: 0.9,
    orbSpeed: 9
  },
  pickups: {
    // Meshes for dropped items (PICKUP_MODELS in src/main.js; see docs/dev-cycle/asset-ledger.md). The Hunyuan3D meshes
    // (2026-10-26/29) were removed on 2026-10-29 over its license; since 2026-11-19 they are hand-built in Blender.
    // enabled: false (or ?pickupModels=0) keeps the old primitives.
    models: {
      enabled: true,
      size: 0.72,
      // B1-2 (2026-12-26): a faceted crystal (24 triangles) for the experience orb instead of the flat octahedron.
      // Off until it has been seen in the running game; true (or ?xpModel=1) turns it on.
      xpEnabled: false,
      xpSize: 0.62
    },
    spawnOffsetRadius: 1.35,
    pickupRange: 0.95,
    baseMagnetRange: 5.2,
    baseMagnetSpeed: 10.5,
    magnetItemRange: 52,
    magnetItemSpeed: 34,
    magnetItemDuration: 7.5,
    hpHealRatio: 0.28,
    mpRestoreRatio: 0.38,
    burstValue: 20,
    shieldMaxCharges: 2,
    speedBoostDuration: 6,
    speedBoostMultiplier: 1.32,
    dropChance: {
      enemy: 0.13,
      spawner: 0.22,
      egg: 0.28
    },
    dropWeights: {
      enemy: [
        { type: 'mp', weight: 15 },
        { type: 'burst', weight: 22 },
        { type: 'speed', weight: 6 },
        { type: 'shield', weight: 2 },
        { type: 'magnet', weight: 2 }
      ],
      spawner: [
        { type: 'mp', weight: 13 },
        { type: 'burst', weight: 26 },
        { type: 'speed', weight: 7 },
        { type: 'shield', weight: 3 },
        { type: 'magnet', weight: 3 }
      ],
      egg: [
        { type: 'mp', weight: 17 },
        { type: 'burst', weight: 16 },
        { type: 'speed', weight: 5 },
        { type: 'shield', weight: 2 },
        { type: 'magnet', weight: 2 }
      ]
    }
  },
  skill: {
    pulseInterval: 5.6,
    pulseRange: 7.5,
    pulseDamage: 18
  },
  assets: {
    player: '/models/Tsuyukusa_003rig.glb',
    seed: '/models/seed_001_ritpo.glb',
    egg: '/kenney/graveyard/pumpkin-tall.glb',
    motherEgg: '/kenney/graveyard/pumpkin-tall-carved.glb',
    zombie: '/kenney/graveyard/character-zombie.glb',
    ghost: '/kenney/graveyard/character-ghost.glb',
    skeleton: '/kenney/graveyard/character-skeleton.glb',
    vampire: '/kenney/graveyard/character-vampire.glb',
    trees: [
      '/kenney/nature/tree_pineTallA.glb',
      '/kenney/nature/tree_pineTallB.glb',
      '/kenney/nature/tree_oak.glb',
      '/kenney/nature/tree_default.glb'
    ],
    rocks: [
      '/kenney/nature/rock_smallA.glb',
      '/kenney/nature/rock_smallB.glb',
      '/kenney/nature/rock_largeA.glb'
    ],
    grass: [
      '/kenney/nature/grass.glb',
      '/kenney/nature/grass_large.glb',
      '/kenney/nature/plant_bush.glb'
    ]
  }
};

export const UpgradePool = [
  {
    id: 'damage',
    title: '攻撃力',
    body: '自動攻撃の威力＋3。卵を狙う弾も強くなる。',
    apply(game) {
      game.player.autoDamage += 3;
      game.player.specialDamage += 0.35;
    }
  },
  {
    id: 'speed',
    title: '攻撃速度',
    body: '自動攻撃の間隔が約12％短くなる。',
    apply(game) {
      game.player.autoInterval = Math.max(0.32, game.player.autoInterval * 0.88);
      game.player.specialInterval = Math.max(0.22, game.player.specialInterval * 0.92);
    }
  },
  {
    id: 'seeds',
    title: '発射弾数',
    body: '周りに浮く種が１つ増え、同時に撃つ弾が増える。',
    apply(game) {
      game.player.seedCount = Math.min(6, game.player.seedCount + 1);
      game.player.syncSeeds();
    }
  },
  {
    id: 'pierce',
    title: '貫通',
    body: '自動で撃つ弾が、さらに１体の敵を貫く。',
    apply(game) {
      game.player.pierce += 1;
    }
  },
  {
    id: 'move',
    title: '移動速度',
    body: '人間形態と鳥形態の移動が速くなる。',
    apply(game) {
      game.player.humanSpeed += 0.55;
      game.player.birdSpeed += 0.8;
    }
  },
  {
    id: 'hp',
    title: '最大HP',
    body: '最大HP＋20。今のHPも20回復する。',
    apply(game) {
      game.player.maxHp += 20;
      game.player.hp = Math.min(game.player.maxHp, game.player.hp + 20);
    }
  },
  {
    id: 'mp',
    title: '最大MP',
    body: '最大MP＋18。鳥形態で長く飛べる。',
    apply(game) {
      game.player.maxMp += 18;
      game.player.mp = Math.min(game.player.maxMp, game.player.mp + 18);
    }
  },
  {
    id: 'regen',
    title: 'MP回復',
    body: '人間形態でのMP回復量が毎秒＋1.7。',
    apply(game) {
      game.player.humanRegenMp += 1.7;
    }
  },
  {
    id: 'birdCost',
    title: '鳥MP消費軽減',
    body: '鳥形態のMP消費が毎秒1.5少なくなる。',
    apply(game) {
      game.player.birdMpCost = Math.max(6, game.player.birdMpCost - 1.5);
    }
  },
  {
    id: 'dive',
    title: '急降下強化',
    body: '鳥形態の急降下で、卵に与えるダメージが上がる。',
    apply(game) {
      game.player.birdDiveBonus += 18;
      game.player.birdMotherDiveBonus += 8;
    }
  },
  {
    id: 'pulse',
    title: '範囲パルス',
    body: '一定間隔で周囲を自動攻撃。取得済みなら威力と範囲が上がる。',
    apply(game) {
      game.player.pulseLevel += 1;
      game.player.pulseDamage += 8;
      game.player.pulseRange += 0.6;
    }
  },
  {
    id: 'pickupMagnet',
    title: '引き寄せ力',
    body: '経験値やアイテムを、遠くから素早く引き寄せる。',
    apply(game) {
      game.player.pickupMagnetRange += 1.8;
      game.player.pickupMagnetSpeed += 2.6;
    }
  }
];

const UPGRADE_BY_ID = Object.fromEntries(UpgradePool.map(upgrade => [upgrade.id, upgrade]));
export const getUpgrade = id => UPGRADE_BY_ID[id] ?? null;

// Three carry-over rewards per chapter (chapters 1-5; the final chapter ends the campaign).
export const ChapterRewards = {
  1: [
    { id: 'pumpGuard', title: 'ポンプの守り', body: '防護膜2枚を張った状態で出撃する。', apply(game) { game.player.shieldCharges += 2; } },
    { id: 'waterLine', title: '給水の列', body: '最大HP＋40。', apply(game) { game.player.maxHp += 40; game.player.hp += 40; } },
    { id: 'patrolSteps', title: '見回りの足', body: '人間形態の移動速度＋10％。', apply(game) { game.player.humanSpeed *= 1.1; } }
  ],
  2: [
    { id: 'shirayuriRecord', title: 'シラユリの記録', body: 'バーストゲージが半分たまった状態で出撃する。', apply(game) { game.player.addBurst(Config.player.burstMax * 0.5); } },
    { id: 'leftProcedure', title: '残された手順', body: 'バーストの再使用時間－25％。', apply(game) { game.player.burstCooldownScale *= 0.75; } },
    { id: 'sharpSeeds', title: '研いだ種', body: '自動攻撃の威力＋15％。', apply(game) { game.player.autoDamage *= 1.15; } }
  ],
  3: [
    { id: 'deepBreath', title: '水底の息', body: '鳥形態・魚形態のMP消費－20％。', apply(game) { game.player.formMpCostScale *= 0.8; } },
    { id: 'longBreath', title: '深い呼吸', body: '最大MP＋30。', apply(game) { game.player.maxMp += 30; game.player.mp += 30; } },
    { id: 'breakSurface', title: '水面を割る', body: '急降下のダメージ＋30％。', apply(game) { game.player.diveDamageScale *= 1.3; } }
  ],
  4: [
    { id: 'rootOath', title: '根の誓い', body: '鳥形態・魚形態で卵を食べたときの回復が2倍になる。', apply(game) { game.player.eggHealScale *= 2; } },
    { id: 'nightPulse', title: '夜の鼓動', body: '範囲パルスLv1を持って出撃する。', apply(game) { getUpgrade('pulse').apply(game); } },
    { id: 'buddingSeed', title: '芽吹く種', body: '周りに浮く種が1つ増え、同時に撃つ弾が増える。', apply(game) { getUpgrade('seeds').apply(game); } }
  ],
  5: [
    { id: 'carriedWater', title: '運ばれた水', body: '母卵へのダメージ＋20％。', apply(game) { game.player.motherDamageScale *= 1.2; } },
    { id: 'firmSteps', title: '踏みしめる足', body: '母卵の衝撃波のダメージ－30％。', apply(game) { game.player.shockwaveDamageScale *= 0.7; } },
    { id: 'seeingEye', title: '見分ける目', body: '擬態卵を食べたときに動けない時間が半分になる。', apply(game) { game.player.mimicStunScale *= 0.5; } }
  ]
};

export const getChapterReward = (chapter, id) => ChapterRewards[chapter]?.find(reward => reward.id === id) ?? null;

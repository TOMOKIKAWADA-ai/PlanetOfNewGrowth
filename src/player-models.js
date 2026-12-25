const TSUKIMI_GLB_URL = new URL('../assets/player/tsukimi_v2_mix3.glb', import.meta.url).href;
const TSUKIMI_FBX_URL = new URL('../assets/player/tsukimi_mix.fbx', import.meta.url).href;
const AKAME_FBX_URL = new URL('../assets/player/akame_001_rtp.fbx', import.meta.url).href;
const AKAME_GLB_URL = new URL('../assets/player/akame_002_rtp.glb', import.meta.url).href;
const KIICHIGO_GLB_URL = new URL('../assets/player/kiichigo_BLD.glb', import.meta.url).href;
const PLAYER_IDLE_FBX_URL = new URL('../assets/player/Idle_mix.fbx', import.meta.url).href;
const PLAYER_RUN_FBX_URL = new URL('../assets/player/Run_mix.fbx', import.meta.url).href;
const PLAYER_REACT_FBX_URL = new URL('../assets/player/React.fbx', import.meta.url).href;
const PLAYER_DYING_FBX_URL = new URL('../assets/player/Dying.fbx', import.meta.url).href;
const AKAME_IDLE_FBX_URL = new URL('../assets/player/akame_idle.fbx', import.meta.url).href;
const AKAME_RUN_FBX_URL = new URL('../assets/player/akame_run.fbx', import.meta.url).href;
const AKAME_REACT_FBX_URL = new URL('../assets/player/akame_react.fbx', import.meta.url).href;
const AKAME_DYING_FBX_URL = new URL('../assets/player/akame_dying.fbx', import.meta.url).href;
const KIICHIGO_RUN_FBX_URL = new URL('../assets/player/kiichigo_run.fbx', import.meta.url).href;
const KIICHIGO_REACT_FBX_URL = new URL('../assets/player/kiichigo_react.fbx', import.meta.url).href;
const KIICHIGO_DYING_FBX_URL = new URL('../assets/player/kiichigo_dying.fbx', import.meta.url).href;
const KIICHIGO_BURST_VRMA_URL = new URL('../assets/player/kiichigo_spinning_kick.vrma', import.meta.url).href;
const TSUKIMI_BIRD_GLB_URL = new URL('../assets/player/birds/tsukimi_bird.glb', import.meta.url).href;
const AKAME_BIRD_GLB_URL = new URL('../assets/player/birds/akame_bird.glb', import.meta.url).href;
const KIICHIGO_BIRD_GLB_URL = new URL('../assets/player/birds/kiichigo_bird.glb', import.meta.url).href;
const TSUKIMI_FISH_GLB_URL = new URL('../assets/player/fish/tsukimi_fish.glb', import.meta.url).href;
const AKAME_FISH_GLB_URL = new URL('../assets/player/fish/akame_fish.glb', import.meta.url).href;
const KIICHIGO_FISH_GLB_URL = new URL('../assets/player/fish/kiichigo_fish.glb', import.meta.url).href;
export const DEFAULT_FBX_ANIMATIONS = {
  idle: PLAYER_IDLE_FBX_URL,
  run: PLAYER_RUN_FBX_URL,
  react: PLAYER_REACT_FBX_URL,
  dying: PLAYER_DYING_FBX_URL
};
const AKAME_FBX_ANIMATIONS = {
  idle: AKAME_IDLE_FBX_URL,
  run: AKAME_RUN_FBX_URL,
  react: AKAME_REACT_FBX_URL,
  dying: AKAME_DYING_FBX_URL
};
const KIICHIGO_FBX_ANIMATIONS = {
  idle: AKAME_IDLE_FBX_URL,
  run: AKAME_RUN_FBX_URL,
  react: KIICHIGO_REACT_FBX_URL,
  dying: KIICHIGO_DYING_FBX_URL
};
export const VRMA_TO_MIXAMO_BONES = {
  J_hips: 'mixamorigHips',
  J_spine: 'mixamorigSpine',
  J_chest: 'mixamorigSpine1',
  J_upperChest: 'mixamorigSpine2',
  J_neck: 'mixamorigNeck',
  J_head: 'mixamorigHead',
  J_leftShoulder: 'mixamorigLeftShoulder',
  J_leftUpperArm: 'mixamorigLeftArm',
  J_leftLowerArm: 'mixamorigLeftForeArm',
  J_leftHand: 'mixamorigLeftHand',
  J_rightShoulder: 'mixamorigRightShoulder',
  J_rightUpperArm: 'mixamorigRightArm',
  J_rightLowerArm: 'mixamorigRightForeArm',
  J_rightHand: 'mixamorigRightHand',
  J_leftUpperLeg: 'mixamorigLeftUpLeg',
  J_leftLowerLeg: 'mixamorigLeftLeg',
  J_leftFoot: 'mixamorigLeftFoot',
  J_rightUpperLeg: 'mixamorigRightUpLeg',
  J_rightLowerLeg: 'mixamorigRightLeg',
  J_rightFoot: 'mixamorigRightFoot',
  J_leftIndexProximal: 'mixamorigLeftHandIndex1',
  J_leftIndexIntermediate: 'mixamorigLeftHandIndex2',
  J_leftIndexDistal: 'mixamorigLeftHandIndex3',
  J_leftMiddleProximal: 'mixamorigLeftHandMiddle1',
  J_leftMiddleIntermediate: 'mixamorigLeftHandMiddle2',
  J_leftMiddleDistal: 'mixamorigLeftHandMiddle3',
  J_leftRingProximal: 'mixamorigLeftHandRing1',
  J_leftRingIntermediate: 'mixamorigLeftHandRing2',
  J_leftRingDistal: 'mixamorigLeftHandRing3',
  J_leftLittleProximal: 'mixamorigLeftHandPinky1',
  J_leftLittleIntermediate: 'mixamorigLeftHandPinky2',
  J_leftLittleDistal: 'mixamorigLeftHandPinky3',
  J_rightIndexProximal: 'mixamorigRightHandIndex1',
  J_rightIndexIntermediate: 'mixamorigRightHandIndex2',
  J_rightIndexDistal: 'mixamorigRightHandIndex3',
  J_rightMiddleProximal: 'mixamorigRightHandMiddle1',
  J_rightMiddleIntermediate: 'mixamorigRightHandMiddle2',
  J_rightMiddleDistal: 'mixamorigRightHandMiddle3',
  J_rightRingProximal: 'mixamorigRightHandRing1',
  J_rightRingIntermediate: 'mixamorigRightHandRing2',
  J_rightRingDistal: 'mixamorigRightHandRing3',
  J_rightLittleProximal: 'mixamorigRightHandPinky1',
  J_rightLittleIntermediate: 'mixamorigRightHandPinky2',
  J_rightLittleDistal: 'mixamorigRightHandPinky3'
};
export const VRMA_STABLE_HEAD_BONES = new Set(['J_neck', 'J_head']);
export const PLAYER_VISUALS = {
  tsukimiFbx: {
    type: 'fbx',
    url: TSUKIMI_FBX_URL,
    name: 'TsukimiPlayerFbx',
    birdUrl: TSUKIMI_BIRD_GLB_URL,
    fishUrl: TSUKIMI_FISH_GLB_URL,
    droneModel: 'tsukimiDrone'
  },
  tsukimiGlb: {
    type: 'gltf',
    url: TSUKIMI_GLB_URL,
    name: 'TsukimiPlayer',
    axisFix: 'zUpToYUp',
    birdUrl: TSUKIMI_BIRD_GLB_URL,
    fishUrl: TSUKIMI_FISH_GLB_URL,
    droneModel: 'tsukimiDrone'
  },
  akameFbx: {
    type: 'fbx',
    url: AKAME_FBX_URL,
    name: 'AkamePlayerFbx',
    fbxAnimations: AKAME_FBX_ANIMATIONS,
    birdUrl: AKAME_BIRD_GLB_URL,
    fishUrl: AKAME_FISH_GLB_URL
  },
  akameGlb: {
    type: 'gltf',
    url: AKAME_GLB_URL,
    name: 'AkamePlayerGlb',
    axisFix: 'zUpToYUp',
    birdUrl: AKAME_BIRD_GLB_URL,
    fishUrl: AKAME_FISH_GLB_URL,
    fbxAnimations: AKAME_FBX_ANIMATIONS,
    useFbxAnimations: true,
    useEmbeddedAnimation: false
  },
  kiichigoGlb: {
    type: 'gltf',
    url: KIICHIGO_GLB_URL,
    name: 'KiichigoPlayerGlb',
    axisFix: 'zUpToYUp',
    birdUrl: KIICHIGO_BIRD_GLB_URL,
    fishUrl: KIICHIGO_FISH_GLB_URL,
    droneModel: 'kiichigoDrone',
    fbxAnimations: KIICHIGO_FBX_ANIMATIONS,
    burstVrmaUrl: KIICHIGO_BURST_VRMA_URL,
    useFbxAnimations: true,
    useEmbeddedAnimation: false
  }
};

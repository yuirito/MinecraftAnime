import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';

// 全局变量
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let mixer: THREE.AnimationMixer | null = null;
let clock: THREE.Clock;
let gltfModel: GLTF | null = null;
let animationSpeed = 1.0;

// 角色骨骼引用
interface CharacterBones {
  head?: THREE.Object3D;
  body?: THREE.Object3D;
  rightArm?: THREE.Object3D;
  leftArm?: THREE.Object3D;
  rightLeg?: THREE.Object3D;
  leftLeg?: THREE.Object3D;
  waist?: THREE.Object3D;
}

const characters: Map<string, CharacterBones> = new Map();
let currentCharacter = '角色1';
let currentAnimation: string | null = null;
let animationTime = 0;

// 初始化场景
function init() {
  // 创建场景
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a1a2e);

  // 创建相机
  camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.set(0, 2, 5);

  // 创建渲染器
  const container = document.getElementById('canvas-container');
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container?.appendChild(renderer.domElement);

  // 创建控制器
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.target.set(0, 1, 0);
  controls.update();

  // 添加灯光
  setupLights();

  // 创建时钟
  clock = new THREE.Clock();

  // 加载glTF模型
  loadModel();

  // 窗口大小改变
  window.addEventListener('resize', onWindowResize);

  // 开始渲染循环
  animate();
}

// 设置灯光
function setupLights() {
  // 强环境光 - 整体提亮
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
  scene.add(ambientLight);

  // 半球光 - 模拟天空和地面的反射
  const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1.0);
  hemisphereLight.position.set(0, 20, 0);
  scene.add(hemisphereLight);

  // 主方向光 - 从正前上方照射
  const mainLight = new THREE.DirectionalLight(0xffffff, 1.5);
  mainLight.position.set(0, 10, 10);
  mainLight.castShadow = true;
  mainLight.shadow.mapSize.width = 2048;
  mainLight.shadow.mapSize.height = 2048;
  mainLight.shadow.camera.near = 0.5;
  mainLight.shadow.camera.far = 50;
  mainLight.shadow.camera.left = -10;
  mainLight.shadow.camera.right = 10;
  mainLight.shadow.camera.top = 10;
  mainLight.shadow.camera.bottom = -10;
  scene.add(mainLight);

  // 左侧补光
  const leftLight = new THREE.DirectionalLight(0x88ccff, 0.8);
  leftLight.position.set(-10, 8, 5);
  scene.add(leftLight);

  // 右侧补光
  const rightLight = new THREE.DirectionalLight(0xffcc88, 0.8);
  rightLight.position.set(10, 8, 5);
  scene.add(rightLight);

  // 背光 - 勾勒轮廓
  const backLight = new THREE.DirectionalLight(0xffffff, 0.6);
  backLight.position.set(0, 5, -10);
  scene.add(backLight);

  // 底部补光 - 减少底部阴影
  const bottomLight = new THREE.DirectionalLight(0xffffff, 0.4);
  bottomLight.position.set(0, -5, 0);
  scene.add(bottomLight);

  // 点光源 - 增加立体感
  const pointLight1 = new THREE.PointLight(0xffffff, 0.5, 20);
  pointLight1.position.set(5, 5, 5);
  scene.add(pointLight1);

  const pointLight2 = new THREE.PointLight(0xffffff, 0.5, 20);
  pointLight2.position.set(-5, 5, 5);
  scene.add(pointLight2);
}

// 加载glTF模型
function loadModel() {
  const loader = new GLTFLoader();
  
  loader.load(
    '/glTF/演播室.gltf',
    (gltf) => {
      gltfModel = gltf;
      console.log('模型加载成功:', gltf);
      
      // 添加模型到场景
      scene.add(gltf.scene);
      
      // 遍历模型节点，找到角色骨骼
      gltf.scene.traverse((node) => {
        console.log('Node:', node.name, node.type);
        
        // 启用阴影
        if ((node as THREE.Mesh).isMesh) {
          node.castShadow = true;
          node.receiveShadow = true;
        }
      });
      
      // 解析角色骨骼
      parseCharacterBones(gltf.scene);
      
      // 如果有动画，设置动画混合器
      if (gltf.animations && gltf.animations.length > 0) {
        mixer = new THREE.AnimationMixer(gltf.scene);
        
        // 填充动画选择下拉框
        const select = document.getElementById('scene-animation-select') as HTMLSelectElement;
        gltf.animations.forEach((clip, index) => {
          const option = document.createElement('option');
          option.value = index.toString();
          option.textContent = clip.name || `动画 ${index + 1}`;
          select.appendChild(option);
        });
      }
      
      // 隐藏加载提示
      document.getElementById('loading')?.classList.add('hidden');
      
      // 调整相机位置以适应模型
      fitCameraToModel(gltf.scene);
    },
    (progress) => {
      const percent = (progress.loaded / progress.total * 100).toFixed(1);
      console.log(`加载进度: ${percent}%`);
    },
    (error) => {
      console.error('模型加载失败:', error);
      document.getElementById('loading')!.innerHTML = `
        <p style="color: #ff6b6b;">加载失败</p>
        <p style="font-size: 12px; color: #888;">${error}</p>
      `;
    }
  );
}

// 解析角色骨骼
function parseCharacterBones(model: THREE.Object3D) {
  // 角色1的骨骼
  const char1Bones: CharacterBones = {};
  const char2Bones: CharacterBones = {};
  
  model.traverse((node) => {
    const name = node.name;
    
    // 角色1骨骼
    if (name === 'Head') char1Bones.head = node;
    if (name === 'Body') char1Bones.body = node;
    if (name === 'Right Arm') char1Bones.rightArm = node;
    if (name === 'Left Arm') char1Bones.leftArm = node;
    if (name === 'Right Leg') char1Bones.rightLeg = node;
    if (name === 'Left Leg') char1Bones.leftLeg = node;
    if (name === 'Waist') char1Bones.waist = node;
    
    // 角色2骨骼
    if (name === 'Head2') char2Bones.head = node;
    if (name === 'Body2') char2Bones.body = node;
    if (name === 'Right_Arm2') char2Bones.rightArm = node;
    if (name === 'Left_Arm2') char2Bones.leftArm = node;
    if (name === 'Right_Leg2') char2Bones.rightLeg = node;
    if (name === 'Left_Leg2') char2Bones.leftLeg = node;
    if (name === 'Waist2') char2Bones.waist = node;
  });
  
  characters.set('角色1', char1Bones);
  characters.set('角色2', char2Bones);
  
  console.log('角色1骨骼:', char1Bones);
  console.log('角色2骨骼:', char2Bones);
}

// 调整相机以适应模型
function fitCameraToModel(model: THREE.Object3D) {
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  
  const maxDim = Math.max(size.x, size.y, size.z);
  const fov = camera.fov * (Math.PI / 180);
  let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
  
  camera.position.set(center.x, center.y + size.y * 0.3, center.z + cameraZ * 1.5);
  controls.target.copy(center);
  controls.update();
}

// 窗口大小改变处理
function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// FPS计算
let frameCount = 0;
let lastTime = performance.now();

// 动画循环
function animate() {
  requestAnimationFrame(animate);
  
  const delta = clock.getDelta();
  
  // 更新控制器
  controls.update();
  
  // 更新glTF动画
  if (mixer) {
    mixer.update(delta * animationSpeed);
  }
  
  // 更新自定义动画
  if (currentAnimation) {
    animationTime += delta * animationSpeed;
    updateCustomAnimation(currentAnimation, animationTime);
  }
  
  // 渲染
  renderer.render(scene, camera);
  
  // 计算FPS
  frameCount++;
  const currentTime = performance.now();
  if (currentTime - lastTime >= 1000) {
    const fps = Math.round(frameCount * 1000 / (currentTime - lastTime));
    document.getElementById('fps')!.textContent = `FPS: ${fps}`;
    frameCount = 0;
    lastTime = currentTime;
  }
}

// 播放自定义动画
function playAnimation(animName: string) {
  currentAnimation = animName;
  animationTime = 0;
  console.log(`播放动画: ${animName}, 角色: ${currentCharacter}`);
}

// 更新自定义动画
function updateCustomAnimation(animName: string, time: number) {
  const bones = characters.get(currentCharacter);
  if (!bones) return;
  
  switch (animName) {
    case 'idle':
      animateIdle(bones, time);
      break;
    case 'wave':
      animateWave(bones, time);
      break;
    case 'nod':
      animateNod(bones, time);
      break;
    case 'clap':
      animateClap(bones, time);
      break;
    case 'think':
      animateThink(bones, time);
      break;
  }
}

// 待机动画
function animateIdle(bones: CharacterBones, time: number) {
  if (bones.body) {
    bones.body.position.y = 0.75 + Math.sin(time * 2) * 0.02;
  }
  if (bones.head) {
    bones.head.rotation.x = 0.05 + Math.sin(time * 0.5) * 0.02;
  }
}

// 挥手动画
function animateWave(bones: CharacterBones, time: number) {
  if (bones.rightArm) {
    bones.rightArm.rotation.x = -2.8;
    bones.rightArm.rotation.z = -0.3 + Math.sin(time * 6) * 0.5;
    bones.rightArm.rotation.y = 0.2;
  }
  if (bones.head) {
    bones.head.rotation.y = -0.2;
  }
}

// 点头动画
function animateNod(bones: CharacterBones, time: number) {
  if (bones.head) {
    const cycle = (time * 2) % 1;
    bones.head.rotation.x = 0.05 + 0.4 * Math.sin(cycle * Math.PI);
  }
}

// 拍手动画
function animateClap(bones: CharacterBones, time: number) {
  const t = time * 1.2;
  const cycle = t % 1;
  
  const easeInOut = (t: number) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  
  const midX = -1.0;
  const midZ = 0;
  const spreadX = 0.5;
  const spreadZ = 0.8;
  
  if (bones.leftArm && bones.rightArm) {
    if (cycle < 0.5) {
      const progress = easeInOut(cycle * 2);
      bones.leftArm.rotation.x = midX - spreadX * progress;
      bones.leftArm.rotation.z = midZ - spreadZ * progress;
      bones.rightArm.rotation.x = midX + spreadX * progress;
      bones.rightArm.rotation.z = midZ + spreadZ * progress;
    } else {
      const progress = easeInOut((cycle - 0.5) * 2);
      bones.leftArm.rotation.x = midX - spreadX * (1 - progress);
      bones.leftArm.rotation.z = midZ - spreadZ * (1 - progress);
      bones.rightArm.rotation.x = midX + spreadX * (1 - progress);
      bones.rightArm.rotation.z = midZ + spreadZ * (1 - progress);
    }
  }
}

// 思考动画
function animateThink(bones: CharacterBones, time: number) {
  if (bones.head) {
    bones.head.rotation.x = 0.1 + Math.sin(time * 0.5) * 0.02;
    bones.head.rotation.z = 0.05;
  }
  if (bones.rightArm) {
    bones.rightArm.rotation.x = -1.3;
    bones.rightArm.rotation.z = -0.3;
  }
  if (bones.leftArm) {
    bones.leftArm.rotation.x = -0.6;
    bones.leftArm.rotation.z = -0.8;
  }
}

// 播放场景动画
function playSceneAnimation() {
  if (!mixer || !gltfModel) return;
  
  const select = document.getElementById('scene-animation-select') as HTMLSelectElement;
  const index = parseInt(select.value);
  
  if (isNaN(index) || !gltfModel.animations[index]) return;
  
  // 停止所有动画
  mixer.stopAllAction();
  
  // 播放选中的动画
  const clip = gltfModel.animations[index];
  const action = mixer.clipAction(clip);
  action.reset();
  action.play();
  
  console.log(`播放场景动画: ${clip.name}`);
}

// 停止场景动画
function stopSceneAnimation() {
  if (mixer) {
    mixer.stopAllAction();
  }
  currentAnimation = null;
  
  // 重置角色姿势
  resetCharacterPose();
}

// 重置角色姿势
function resetCharacterPose() {
  characters.forEach((bones) => {
    if (bones.head) {
      bones.head.rotation.set(0.05, 0, 0);
    }
    if (bones.rightArm) {
      bones.rightArm.rotation.set(0.31, 0, 0);
    }
    if (bones.leftArm) {
      bones.leftArm.rotation.set(0.31, 0, 0);
    }
  });
}

// 设置相机视角
function setCameraView(view: string) {
  const box = gltfModel ? new THREE.Box3().setFromObject(gltfModel.scene) : new THREE.Box3();
  const center = box.getCenter(new THREE.Vector3());
  
  switch (view) {
    case 'front':
      camera.position.set(center.x, center.y + 1, center.z + 5);
      break;
    case 'side':
      camera.position.set(center.x + 5, center.y + 1, center.z);
      break;
    case 'top':
      camera.position.set(center.x, center.y + 8, center.z + 0.1);
      break;
  }
  
  controls.target.copy(center);
  controls.update();
}

// 重置相机
function resetCamera() {
  if (gltfModel) {
    fitCameraToModel(gltfModel.scene);
  }
}

// 设置动画速度
function setAnimationSpeed(speed: string) {
  animationSpeed = parseFloat(speed);
  document.getElementById('speed-value')!.textContent = animationSpeed.toFixed(1);
}

// 暴露函数到全局
declare global {
  interface Window {
    playAnimation: (name: string) => void;
    playSceneAnimation: () => void;
    stopSceneAnimation: () => void;
    setCameraView: (view: string) => void;
    resetCamera: () => void;
    setAnimationSpeed: (speed: string) => void;
  }
}

window.playAnimation = playAnimation;
window.playSceneAnimation = playSceneAnimation;
window.stopSceneAnimation = stopSceneAnimation;
window.setCameraView = setCameraView;
window.resetCamera = resetCamera;
window.setAnimationSpeed = setAnimationSpeed;

// 角色选择事件
document.getElementById('character-select')?.addEventListener('change', (e) => {
  currentCharacter = (e.target as HTMLSelectElement).value;
  console.log('切换角色:', currentCharacter);
});

// 启动
init();

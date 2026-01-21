import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { BlockbenchLoader } from './scene/BlockbenchLoader';

// 场景、相机、渲染器
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let model: THREE.Group | null = null;

// 初始化
async function init() {
  console.log('Initializing Model Preview...');

  // 创建场景
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a1a2e);

  // 创建相机
  const canvas = document.getElementById('preview-canvas') as HTMLCanvasElement;
  camera = new THREE.PerspectiveCamera(
    60,
    canvas.clientWidth / canvas.clientHeight,
    0.1,
    1000
  );
  camera.position.set(30, 20, 30);

  // 创建渲染器
  renderer = new THREE.WebGLRenderer({ 
    canvas, 
    antialias: true 
  });
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  renderer.setPixelRatio(window.devicePixelRatio);

  // 创建轨道控制器
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.minDistance = 10;
  controls.maxDistance = 200;

  // 设置灯光
  setupLighting();

  // 添加网格辅助线
  addHelpers();

  // 加载模型
  await loadModel();

  // 设置事件监听
  setupEventListeners();

  // 开始渲染循环
  animate();

  console.log('Model Preview initialized!');
}

function setupLighting() {
  // 环境光
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  // 主光源
  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(20, 30, 20);
  directionalLight.castShadow = true;
  scene.add(directionalLight);

  // 填充光
  const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
  fillLight.position.set(-20, 10, -20);
  scene.add(fillLight);

  // 底部补光
  const bottomLight = new THREE.DirectionalLight(0x4488ff, 0.2);
  bottomLight.position.set(0, -20, 0);
  scene.add(bottomLight);
}

function addHelpers() {
  // 网格辅助线
  const gridHelper = new THREE.GridHelper(100, 50, 0x444444, 0x333333);
  gridHelper.position.y = -10;
  scene.add(gridHelper);

  // 坐标轴辅助线
  const axesHelper = new THREE.AxesHelper(20);
  scene.add(axesHelper);
}

async function loadModel() {
  const loader = new BlockbenchLoader();
  
  const statusEl = document.getElementById('status');
  if (statusEl) {
    statusEl.textContent = '加载中...';
  }

  try {
    model = await loader.load(
      '/scense/d1882d56-21d3-464b-8757-5a211d591227.json',
      '/scense/28aac11a-1770-4e45-b38d-44978b1c78ab.png'
    );

    // 调整模型缩放和位置
    model.scale.set(1, 1, 1);
    model.position.y = 0;

    scene.add(model);

    // 计算模型边界并调整相机
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    // 更新控制器目标点
    controls.target.copy(center);
    
    // 调整相机位置以适应模型大小
    const maxDim = Math.max(size.x, size.y, size.z);
    camera.position.set(
      center.x + maxDim * 1.5,
      center.y + maxDim,
      center.z + maxDim * 1.5
    );

    if (statusEl) {
      statusEl.textContent = `模型加载成功！尺寸: ${size.x.toFixed(1)} x ${size.y.toFixed(1)} x ${size.z.toFixed(1)}`;
    }

    console.log('Model loaded successfully');
    console.log('Model size:', size);
    console.log('Model center:', center);

  } catch (error) {
    console.error('Failed to load model:', error);
    if (statusEl) {
      statusEl.textContent = '模型加载失败！';
      statusEl.style.color = '#ff6b6b';
    }
  }
}

function setupEventListeners() {
  // 窗口大小调整
  window.addEventListener('resize', onWindowResize);

  // 重置视角按钮
  const resetBtn = document.getElementById('reset-view');
  if (resetBtn) {
    resetBtn.addEventListener('click', resetView);
  }

  // 自动旋转按钮
  const autoRotateBtn = document.getElementById('auto-rotate');
  if (autoRotateBtn) {
    autoRotateBtn.addEventListener('click', toggleAutoRotate);
  }

  // 线框模式按钮
  const wireframeBtn = document.getElementById('wireframe');
  if (wireframeBtn) {
    wireframeBtn.addEventListener('click', toggleWireframe);
  }

  // 缩放滑块
  const scaleSlider = document.getElementById('model-scale') as HTMLInputElement;
  if (scaleSlider) {
    scaleSlider.addEventListener('input', (e) => {
      const scale = parseFloat((e.target as HTMLInputElement).value);
      if (model) {
        model.scale.setScalar(scale);
      }
      const scaleValue = document.getElementById('scale-value');
      if (scaleValue) {
        scaleValue.textContent = scale.toFixed(1);
      }
    });
  }
}

function onWindowResize() {
  const canvas = renderer.domElement;
  const container = canvas.parentElement;
  if (!container) return;

  const width = container.clientWidth;
  const height = container.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

function resetView() {
  if (model) {
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);

    controls.target.copy(center);
    camera.position.set(
      center.x + maxDim * 1.5,
      center.y + maxDim,
      center.z + maxDim * 1.5
    );
  }
}

function toggleAutoRotate() {
  controls.autoRotate = !controls.autoRotate;
  controls.autoRotateSpeed = 2.0;
  
  const btn = document.getElementById('auto-rotate');
  if (btn) {
    btn.classList.toggle('active', controls.autoRotate);
  }
}

let wireframeMode = false;
function toggleWireframe() {
  wireframeMode = !wireframeMode;
  
  if (model) {
    model.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        if (Array.isArray(child.material)) {
          child.material.forEach((mat) => {
            if (mat instanceof THREE.MeshLambertMaterial || mat instanceof THREE.MeshBasicMaterial) {
              mat.wireframe = wireframeMode;
            }
          });
        } else if (child.material instanceof THREE.MeshLambertMaterial || child.material instanceof THREE.MeshBasicMaterial) {
          child.material.wireframe = wireframeMode;
        }
      }
    });
  }

  const btn = document.getElementById('wireframe');
  if (btn) {
    btn.classList.toggle('active', wireframeMode);
  }
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);

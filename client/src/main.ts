import { SceneManager } from './scene/SceneManager';
import { AnimationAction } from './animation/AnimationController';

declare global {
  interface Window {
    testTalk: (characterId: string) => void;
    testWave: (characterId: string) => void;
    testNod: (characterId: string) => void;
    testShake: (characterId: string) => void;
    testClap: (characterId: string) => void;
    testSalute: (characterId: string) => void;
    testStretch: (characterId: string) => void;
    testCrossArms: (characterId: string) => void;
    testThink: (characterId: string) => void;
    testSurprise: (characterId: string) => void;
    testHappy: (characterId: string) => void;
    testSad: (characterId: string) => void;
    testAngry: (characterId: string) => void;
    testPoint: (characterId: string) => void;
    testYsmWalk: (characterId: string) => void;
    testYsmIdle: (characterId: string) => void;
    testYsmTurn: (characterId: string) => void;
    testYsmWave: (characterId: string) => void;
    testNaturalIdle: (characterId: string) => void;
    testNaturalWalk: (characterId: string) => void;
    testNaturalWave: (characterId: string) => void;
    changeBackground: (bgType: string) => void;
    toggleSettings: () => void;
    selectCharacter: (charId: string) => void;
    updateCharScale: (scale: string) => void;
    updateBoxOpacity: (opacity: string) => void;
    updateCharPosition: (axis: 'x' | 'y', value: string) => void;
    resetCharacterLayout: () => void;
    setInteractionMode: (mode: 'drag' | 'rotate') => void;
    ws: WebSocket;
  }
}

let sceneManager: SceneManager;

async function init() {
  console.log('Starting Minecraft Animation System...');
  
  // 创建场景管理器
  sceneManager = new SceneManager();
  
  // 添加主持人和嘉宾角色
  const hostCanvas = document.createElement('canvas');
  hostCanvas.id = 'character1';
  hostCanvas.width = 400;
  hostCanvas.height = 600;
  
  const guestCanvas = document.createElement('canvas');
  guestCanvas.id = 'character2';
  guestCanvas.width = 400;
  guestCanvas.height = 600;
  
  // 将canvas添加到页面中
  const container = document.getElementById('main-container');
  if (container) {
    // 创建主持人容器
    const hostContainer = document.createElement('div');
    hostContainer.id = 'host-container';
    hostContainer.className = 'character-drag-container';
    hostContainer.style.cssText = `
      position: absolute;
      left: 10%;
      top: 10%;
      width: 300px;
      height: 450px;
      z-index: 10;
      cursor: grab;
    `;
    hostCanvas.style.width = '100%';
    hostCanvas.style.height = '100%';
    hostContainer.appendChild(hostCanvas);
    container.appendChild(hostContainer);
    
    // 创建嘉宾容器
    const guestContainer = document.createElement('div');
    guestContainer.id = 'guest-container';
    guestContainer.className = 'character-drag-container';
    guestContainer.style.cssText = `
      position: absolute;
      right: 10%;
      top: 10%;
      width: 300px;
      height: 450px;
      z-index: 10;
      cursor: grab;
    `;
    guestCanvas.style.width = '100%';
    guestCanvas.style.height = '100%';
    guestContainer.appendChild(guestCanvas);
    container.appendChild(guestContainer);
  }
  
  // 添加主持人 - 使用本地皮肤
  sceneManager.addCharacter({
    id: 'character1',
    name: '主持人',
    skin: '/skins/frontman.png',
    canvas: hostCanvas
  });
  
  // 添加嘉宾 - 使用本地皮肤
  sceneManager.addCharacter({
    id: 'character2',
    name: '嘉宾',
    skin: '/skins/guest.png',
    canvas: guestCanvas
  });
  
  // 初始化WebSocket连接
  initWebSocket();
  
  // 暴露全局函数供控制面板使用
  exposeGlobalFunctions();
  
  // 启用角色拖动功能
  enableCharacterDrag();
  
  // 设置默认为拖拽模式
  setInteractionMode('drag');
  
  console.log('Minecraft Animation System initialized successfully!');
}

function initWebSocket() {
  // 创建WebSocket连接
  const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${wsProtocol}//${window.location.host}/ws`;
  
  const ws = new WebSocket(wsUrl);
  
  ws.onopen = () => {
    console.log('WebSocket连接已建立');
  };
  
  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      console.log('收到消息:', data);
      
      switch(data.type) {
        case 'animate':
          sceneManager.playAnimation(data.characterId, data.action, data.params);
          break;
        case 'dialogue':
          showDialogue(data.speaker, data.text);
          break;
        case 'scene':
          // 处理场景变更
          if (data.background) {
            sceneManager.setBackground(data.background);
          }
          if (data.lighting) {
            sceneManager.setLighting(data.lighting);
          }
          break;
      }
    } catch (error) {
      console.error('处理WebSocket消息时出错:', error);
    }
  };
  
  ws.onclose = () => {
    console.log('WebSocket连接已关闭');
  };
  
  ws.onerror = (error) => {
    console.error('WebSocket错误:', error);
  };
  
  // 将WebSocket实例挂载到全局，便于调试
  window.ws = ws;
}

function showDialogue(speaker: string, text: string) {
  const dialogueBox = document.getElementById('dialogue-box');
  const speakerEl = document.getElementById('dialogue-speaker');
  const textEl = document.getElementById('dialogue-text');
  
  if (speakerEl && textEl && dialogueBox) {
    speakerEl.textContent = speaker;
    textEl.textContent = text;
    dialogueBox.classList.add('visible');
    
    // 3秒后自动隐藏
    setTimeout(() => {
      dialogueBox.classList.remove('visible');
    }, 3000);
  }
}

function changeBackground(bgType: string) {
  console.log('Changing background to:', bgType);
  
  // 移除现有的视频背景
  const existingVideo = document.getElementById('video-background');
  if (existingVideo) {
    existingVideo.remove();
  }
  
  // 移除现有的图片/GIF背景
  document.body.style.backgroundImage = '';
  
  // 处理预置背景
  if (bgType.startsWith('preset-img:')) {
    const filename = bgType.replace('preset-img:', '');
    setImageBackground(`/backgrounds/${filename}`);
    return;
  }
  
  if (bgType.startsWith('preset-gif:')) {
    const filename = bgType.replace('preset-gif:', '');
    setImageBackground(`/backgrounds/${filename}`);
    return;
  }
  
  if (bgType.startsWith('preset-video:')) {
    const filename = bgType.replace('preset-video:', '');
    setVideoBackground(`/backgrounds/${filename}`);
    return;
  }
  
  switch(bgType) {
    case 'default':
      document.body.style.background = 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)';
      break;
    case 'custom':
      selectCustomBackground('image');
      break;
    case 'custom-gif':
      selectCustomBackground('gif');
      break;
    case 'custom-video':
      selectCustomBackground('video');
      break;
  }
}

// 选择自定义背景文件
function selectCustomBackground(type: 'image' | 'gif' | 'video') {
  const input = document.createElement('input');
  input.type = 'file';
  
  if (type === 'video') {
    input.accept = 'video/mp4,video/webm,video/ogg';
  } else if (type === 'gif') {
    input.accept = 'image/gif';
  } else {
    input.accept = 'image/png,image/jpeg,image/jpg,image/webp';
  }
  
  input.onchange = (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    
    const url = URL.createObjectURL(file);
    
    if (type === 'video') {
      setVideoBackground(url);
    } else {
      setImageBackground(url);
    }
  };
  
  input.click();
}

// 设置图片/GIF背景
function setImageBackground(url: string) {
  // 移除视频背景
  const existingVideo = document.getElementById('video-background');
  if (existingVideo) {
    existingVideo.remove();
  }
  
  document.body.style.background = `url('${url}') center/cover no-repeat fixed`;
  console.log('背景图片已设置');
}

// 设置视频背景
function setVideoBackground(url: string) {
  // 移除现有视频
  const existingVideo = document.getElementById('video-background');
  if (existingVideo) {
    existingVideo.remove();
  }
  
  // 创建视频元素
  const video = document.createElement('video');
  video.id = 'video-background';
  video.src = url;
  video.autoplay = true;
  video.loop = true;
  video.muted = true;
  video.playsInline = true;
  
  // 设置视频样式
  video.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: -1;
    pointer-events: none;
  `;
  
  // 添加到页面
  document.body.insertBefore(video, document.body.firstChild);
  
  // 移除body背景色
  document.body.style.background = 'transparent';
  
  video.play().catch(err => {
    console.error('视频播放失败:', err);
  });
  
  console.log('视频背景已设置');
}

function exposeGlobalFunctions() {
  console.log('Exposing global functions...');
  
  // 基础动画测试函数
  window.testTalk = (characterId: string) => {
    console.log(`testTalk called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'talk', { duration: 3000 });
  };

  window.testWave = (characterId: string) => {
    console.log(`testWave called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'wave', { hand: 'right', duration: 2000 });
  };

  window.testNod = (characterId: string) => {
    console.log(`testNod called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'nod', { duration: 1500 });
  };

  window.testShake = (characterId: string) => {
    console.log(`testShake called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'shake', { duration: 1500 });
  };

  window.testClap = (characterId: string) => {
    console.log(`testClap called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'clap', { duration: 2000 });
  };

  window.testSalute = (characterId: string) => {
    console.log(`testSalute called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'salute', { duration: 2000 });
  };

  window.testStretch = (characterId: string) => {
    console.log(`testStretch called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'stretch', { duration: 3000 });
  };

  window.testCrossArms = (characterId: string) => {
    console.log(`testCrossArms called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'crossarms', { duration: 3000 });
  };

  window.testThink = (characterId: string) => {
    console.log(`testThink called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'think', { duration: 3000 });
  };

  window.testSurprise = (characterId: string) => {
    console.log(`testSurprise called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'surprise', { duration: 2000 });
  };

  window.testHappy = (characterId: string) => {
    console.log(`testHappy called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'happy', { duration: 3000 });
  };

  window.testSad = (characterId: string) => {
    console.log(`testSad called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'sad', { duration: 3000 });
  };

  window.testAngry = (characterId: string) => {
    console.log(`testAngry called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'angry', { duration: 2000 });
  };

  window.testPoint = (characterId: string) => {
    console.log(`testPoint called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'point', { duration: 2000 });
  };

  // YSM风格动画测试函数
  window.testYsmWalk = (characterId: string) => {
    console.log(`testYsmWalk called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'ysm_walk', { duration: 3000, intensity: 1 });
  };

  window.testYsmIdle = (characterId: string) => {
    console.log(`testYsmIdle called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'ysm_idle', { duration: 3000 });
  };

  window.testYsmTurn = (characterId: string) => {
    console.log(`testYsmTurn called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'ysm_turn', { target: { x: 0, y: 1.0, z: 0 } });
  };

  window.testYsmWave = (characterId: string) => {
    console.log(`testYsmWave called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'ysm_wave', { hand: 'right', duration: 2000 });
  };

  // 自然动画测试函数
  window.testNaturalIdle = (characterId: string) => {
    console.log(`testNaturalIdle called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'natural_idle', { duration: 3000 });
  };

  window.testNaturalWalk = (characterId: string) => {
    console.log(`testNaturalWalk called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'natural_walk', { duration: 3000, intensity: 1 });
  };

  window.testNaturalWave = (characterId: string) => {
    console.log(`testNaturalWave called for ${characterId}`);
    sceneManager.playAnimation(characterId, 'natural_wave', { hand: 'right', duration: 2000 });
  };

  // 其他功能函数
  window.changeBackground = changeBackground;
  window.toggleSettings = toggleSettings;
  window.selectCharacter = selectCharacter;
  window.updateCharScale = updateCharScale;
  window.updateBoxOpacity = updateBoxOpacity;
  window.updateCharPosition = updateCharPosition;
  window.resetCharacterLayout = resetCharacterLayout;
  window.setInteractionMode = setInteractionMode;
  
  console.log('Global functions exposed successfully!');
}

// 设置面板相关函数
function toggleSettings() {
  const panel = document.getElementById('settings-panel');
  const toggleBtn = document.querySelector('.panel-toggle');
  
  if (panel && toggleBtn) {
    if (panel.classList.contains('collapsed')) {
      panel.classList.remove('collapsed');
      (toggleBtn as HTMLElement).textContent = '⚙️ 设置';
    } else {
      panel.classList.add('collapsed');
      (toggleBtn as HTMLElement).textContent = '⚙️';
    }
  }
}

let selectedCharacter = 'character1';
let interactionMode: 'drag' | 'rotate' = 'drag';

function setInteractionMode(mode: 'drag' | 'rotate') {
  interactionMode = mode;
  console.log('Interaction mode set to:', mode);
  
  // 更新按钮状态
  const dragBtn = document.getElementById('drag-mode-btn');
  const rotateBtn = document.getElementById('rotate-mode-btn');
  
  if (dragBtn && rotateBtn) {
    if (mode === 'drag') {
      dragBtn.classList.add('active');
      rotateBtn.classList.remove('active');
    } else {
      dragBtn.classList.remove('active');
      rotateBtn.classList.add('active');
    }
  }
  
  // 更新canvas的交互状态
  const hostCanvas = document.getElementById('character1') as HTMLCanvasElement;
  const guestCanvas = document.getElementById('character2') as HTMLCanvasElement;
  const hostContainer = document.getElementById('host-container');
  const guestContainer = document.getElementById('guest-container');
  
  if (mode === 'rotate') {
    // 旋转模式：canvas响应鼠标事件，容器不响应
    if (hostCanvas) hostCanvas.style.pointerEvents = 'auto';
    if (guestCanvas) guestCanvas.style.pointerEvents = 'auto';
    if (hostContainer) hostContainer.style.cursor = 'default';
    if (guestContainer) guestContainer.style.cursor = 'default';
  } else {
    // 拖拽模式：canvas不响应鼠标事件，容器响应
    if (hostCanvas) hostCanvas.style.pointerEvents = 'none';
    if (guestCanvas) guestCanvas.style.pointerEvents = 'none';
    if (hostContainer) hostContainer.style.cursor = 'grab';
    if (guestContainer) guestContainer.style.cursor = 'grab';
  }
}

function selectCharacter(charId: string) {
  selectedCharacter = charId;
  console.log('Selected character:', charId);
  
  // 获取对应的容器
  const containerId = charId === 'character1' ? 'host-container' : 'guest-container';
  const charContainer = document.getElementById(containerId);
  
  if (charContainer) {
    const rect = charContainer.getBoundingClientRect();
    const mainContainer = document.getElementById('main-container');
    
    if (mainContainer) {
      const containerRect = mainContainer.getBoundingClientRect();
      const xPercent = ((rect.left - containerRect.left) / containerRect.width) * 100;
      const yPercent = ((rect.top - containerRect.top) / containerRect.height) * 100;
      
      const xSlider = document.getElementById('char-x') as HTMLInputElement;
      const ySlider = document.getElementById('char-y') as HTMLInputElement;
      
      if (xSlider) xSlider.value = String(Math.round(xPercent));
      if (ySlider) ySlider.value = String(Math.round(yPercent));
    }
  }
}

function updateCharScale(scale: string) {
  const scaleValue = document.getElementById('scale-value');
  if (scaleValue) {
    scaleValue.textContent = scale;
  }
  
  // 实际更新角色大小
  const containerId = selectedCharacter === 'character1' ? 'host-container' : 'guest-container';
  const charContainer = document.getElementById(containerId);
  if (charContainer) {
    const scaleNum = parseInt(scale) / 100;
    charContainer.style.transform = `scale(${scaleNum})`;
    charContainer.style.transformOrigin = 'center center';
  }
  console.log('Updating character scale to:', scale);
}

function updateBoxOpacity(opacity: string) {
  const opacityValue = document.getElementById('opacity-value');
  if (opacityValue) {
    opacityValue.textContent = opacity;
  }
  
  // 实际更新角色透明度
  const containerId = selectedCharacter === 'character1' ? 'host-container' : 'guest-container';
  const charContainer = document.getElementById(containerId);
  if (charContainer) {
    charContainer.style.opacity = String(parseInt(opacity) / 100);
  }
  console.log('Updating box opacity to:', opacity);
}

function updateCharPosition(axis: 'x' | 'y', value: string) {
  console.log(`Updating character position ${axis} to:`, value);
  
  // 实际更新角色位置
  const containerId = selectedCharacter === 'character1' ? 'host-container' : 'guest-container';
  const charContainer = document.getElementById(containerId);
  if (charContainer) {
    if (axis === 'x') {
      charContainer.style.left = `${value}%`;
      charContainer.style.right = 'auto';
    } else {
      charContainer.style.top = `${value}%`;
    }
  }
}

function resetCharacterLayout() {
  console.log('Resetting character layout');
  
  // 重置所有布局相关的设置
  const scaleSlider = document.getElementById('char-scale') as HTMLInputElement;
  const opacitySlider = document.getElementById('box-opacity') as HTMLInputElement;
  const xSlider = document.getElementById('char-x') as HTMLInputElement;
  const ySlider = document.getElementById('char-y') as HTMLInputElement;
  
  if (scaleSlider) scaleSlider.value = '100';
  if (opacitySlider) opacitySlider.value = '100';
  if (xSlider) xSlider.value = '10';
  if (ySlider) ySlider.value = '10';
  
  // 重置主持人位置
  const hostContainer = document.getElementById('host-container');
  if (hostContainer) {
    hostContainer.style.left = '10%';
    hostContainer.style.right = 'auto';
    hostContainer.style.top = '10%';
    hostContainer.style.transform = 'scale(1)';
    hostContainer.style.opacity = '1';
  }
  
  // 重置嘉宾位置
  const guestContainer = document.getElementById('guest-container');
  if (guestContainer) {
    guestContainer.style.right = '10%';
    guestContainer.style.left = 'auto';
    guestContainer.style.top = '10%';
    guestContainer.style.transform = 'scale(1)';
    guestContainer.style.opacity = '1';
  }
  
  // 更新显示值
  const scaleValue = document.getElementById('scale-value');
  const opacityValue = document.getElementById('opacity-value');
  if (scaleValue) scaleValue.textContent = '100';
  if (opacityValue) opacityValue.textContent = '100';
}

// 启用角色拖动功能
function enableCharacterDrag() {
  const containers = [
    { id: 'host-container', charId: 'character1' },
    { id: 'guest-container', charId: 'character2' }
  ];
  
  containers.forEach(({ id, charId }) => {
    const container = document.getElementById(id);
    if (!container) return;
    
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let initialLeft = 0;
    let initialTop = 0;
    
    container.addEventListener('mousedown', (e) => {
      isDragging = true;
      container.style.cursor = 'grabbing';
      startX = e.clientX;
      startY = e.clientY;
      
      const rect = container.getBoundingClientRect();
      initialLeft = rect.left;
      initialTop = rect.top;
      
      // 选中当前角色
      selectedCharacter = charId;
      
      e.preventDefault();
      e.stopPropagation();
    });
    
    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      
      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;
      
      const mainContainer = document.getElementById('main-container');
      if (!mainContainer) return;
      
      const containerRect = mainContainer.getBoundingClientRect();
      const newLeft = initialLeft + deltaX - containerRect.left;
      const newTop = initialTop + deltaY - containerRect.top;
      
      // 转换为百分比
      const leftPercent = (newLeft / containerRect.width) * 100;
      const topPercent = (newTop / containerRect.height) * 100;
      
      // 限制范围
      const clampedLeft = Math.max(0, Math.min(80, leftPercent));
      const clampedTop = Math.max(0, Math.min(70, topPercent));
      
      container.style.left = `${clampedLeft}%`;
      container.style.right = 'auto';
      container.style.top = `${clampedTop}%`;
    });
    
    document.addEventListener('mouseup', () => {
      if (isDragging) {
        isDragging = false;
        container.style.cursor = 'grab';
      }
    });
  });
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);

// 处理窗口大小变化
window.addEventListener('resize', () => {
  // 如果有场景管理器，可以在这里通知它调整大小
});

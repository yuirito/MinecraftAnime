# 方案1：Three.js + MC风格Web渲染

## 概述

本方案通过Web技术栈实现Minecraft风格的3D角色动画渲染，无需运行真正的Minecraft服务器。通过HTTP API接收播客系统的指令，实时驱动角色动画。

## 技术架构

```
┌─────────────────────────────────────────────────────────────────┐
│                        客户端 (Browser)                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │  Three.js    │  │  skinview3d  │  │    Animation Engine  │  │
│  │  3D渲染引擎   │  │  MC皮肤渲染   │  │    动画控制器        │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ▲
                              │ WebSocket / SSE
                              │ (实时动画指令)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     服务端 (Node.js + Express)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │  HTTP API    │  │  动画队列    │  │    状态管理器        │  │
│  │  接收指令     │  │  Animation   │  │    Character State   │  │
│  │              │  │  Queue       │  │                      │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ▲
                              │ HTTP POST
                              │
┌─────────────────────────────────────────────────────────────────┐
│                       播客系统 (外部)                            │
│  ┌──────────────┐  ┌──────────────┐                            │
│  │   Agent A    │  │   Agent B    │                            │
│  │   对话/语音   │  │   对话/语音   │                            │
│  └──────────────┘  └──────────────┘                            │
└─────────────────────────────────────────────────────────────────┘
```

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端渲染 | Three.js | 3D场景渲染引擎 |
| MC皮肤 | skinview3d | Minecraft皮肤和角色模型渲染 |
| 前端框架 | React / Vue (可选) | UI组件管理 |
| 通信 | WebSocket / SSE | 实时动画指令推送 |
| 后端 | Node.js + Express | HTTP API服务 |
| 状态管理 | Redis (可选) | 角色状态持久化 |

## 核心依赖库

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "ws": "^8.14.2",
    "cors": "^2.8.5",
    "three": "^0.160.0",
    "skinview3d": "^3.0.0"
  }
}
```

## API设计

### 基础信息

- **Base URL**: `http://localhost:3000/api`
- **Content-Type**: `application/json`
- **通信协议**: HTTP REST + WebSocket

---

### 1. 角色管理

#### 1.1 创建/初始化角色

```http
POST /api/characters
```

**请求体**:
```json
{
  "id": "agent1",
  "name": "小明",
  "skin": "https://example.com/skin1.png",
  "position": { "x": -2, "y": 0, "z": 0 },
  "rotation": { "y": 45 }
}
```

**响应**:
```json
{
  "success": true,
  "character": {
    "id": "agent1",
    "name": "小明",
    "status": "idle"
  }
}
```

#### 1.2 获取角色状态

```http
GET /api/characters/:id
```

#### 1.3 更新角色属性

```http
PATCH /api/characters/:id
```

---

### 2. 动画控制

#### 2.1 播放动画

```http
POST /api/animate
```

**请求体**:
```json
{
  "characterId": "agent1",
  "action": "talk",
  "params": {
    "duration": 3000,
    "intensity": 0.8
  },
  "sync": false
}
```

**支持的动作类型**:

| action | 说明 | 参数 |
|--------|------|------|
| `idle` | 待机状态 | - |
| `talk` | 说话动画 | `duration`, `intensity` |
| `wave` | 挥手 | `hand`: "left" \| "right" |
| `nod` | 点头 | `count`: 次数 |
| `shake` | 摇头 | `count`: 次数 |
| `walk` | 行走 | `target`: {x, y, z} |
| `look` | 看向 | `target`: 角色ID 或 {x, y, z} |
| `jump` | 跳跃 | `height`: 高度 |
| `think` | 思考 | `duration` |
| `celebrate` | 庆祝 | - |

#### 2.2 批量动画指令

```http
POST /api/animate/batch
```

**请求体**:
```json
{
  "animations": [
    {
      "characterId": "agent1",
      "action": "talk",
      "params": { "duration": 2000 },
      "delay": 0
    },
    {
      "characterId": "agent2",
      "action": "nod",
      "params": { "count": 2 },
      "delay": 500
    }
  ]
}
```

#### 2.3 停止动画

```http
POST /api/animate/stop
```

**请求体**:
```json
{
  "characterId": "agent1",
  "immediate": true
}
```

---

### 3. 场景控制

#### 3.1 设置场景

```http
POST /api/scene
```

**请求体**:
```json
{
  "background": "living_room",
  "lighting": "warm",
  "camera": {
    "position": { "x": 0, "y": 2, "z": 5 },
    "target": { "x": 0, "y": 1, "z": 0 }
  }
}
```

**预设场景**:
- `living_room` - 客厅
- `studio` - 录音棚
- `outdoor` - 户外
- `office` - 办公室
- `custom` - 自定义

#### 3.2 相机控制

```http
POST /api/scene/camera
```

**请求体**:
```json
{
  "action": "focus",
  "target": "agent1",
  "transition": 1000
}
```

---

### 4. 对话同步

#### 4.1 对话事件

```http
POST /api/dialogue
```

**请求体**:
```json
{
  "speaker": "agent1",
  "text": "你好，今天我们来聊聊AI技术的发展",
  "emotion": "happy",
  "duration": 5000
}
```

**emotion 类型**:
- `neutral` - 平静
- `happy` - 开心
- `sad` - 悲伤
- `excited` - 兴奋
- `thinking` - 思考
- `surprised` - 惊讶

---

### 5. WebSocket 实时通信

#### 连接

```javascript
const ws = new WebSocket('ws://localhost:3000/ws');
```

#### 服务端推送消息类型

```json
// 动画状态更新
{
  "type": "animation_state",
  "characterId": "agent1",
  "action": "talk",
  "progress": 0.5
}

// 角色状态变化
{
  "type": "character_update",
  "characterId": "agent1",
  "state": "talking"
}
```

---

## 项目结构

```
minecraft-animation/
├── server/                    # 后端服务
│   ├── src/
│   │   ├── index.ts          # 入口文件
│   │   ├── routes/
│   │   │   ├── characters.ts # 角色API
│   │   │   ├── animate.ts    # 动画API
│   │   │   ├── scene.ts      # 场景API
│   │   │   └── dialogue.ts   # 对话API
│   │   ├── services/
│   │   │   ├── AnimationService.ts
│   │   │   ├── CharacterService.ts
│   │   │   └── WebSocketService.ts
│   │   └── types/
│   │       └── index.ts
│   ├── package.json
│   └── tsconfig.json
│
├── client/                    # 前端渲染
│   ├── src/
│   │   ├── main.ts           # 入口
│   │   ├── scene/
│   │   │   ├── SceneManager.ts
│   │   │   ├── CharacterRenderer.ts
│   │   │   └── CameraController.ts
│   │   ├── animation/
│   │   │   ├── AnimationController.ts
│   │   │   ├── TalkAnimation.ts
│   │   │   ├── GestureAnimation.ts
│   │   │   └── WalkAnimation.ts
│   │   └── utils/
│   │       └── WebSocketClient.ts
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
│
├── shared/                    # 共享类型定义
│   └── types.ts
│
└── docs/                      # 文档
    └── API.md
```

## 核心代码示例

### 服务端 - 动画控制器

```typescript
// server/src/services/AnimationService.ts
import { WebSocketService } from './WebSocketService';

interface AnimationCommand {
  characterId: string;
  action: string;
  params?: Record<string, any>;
  delay?: number;
}

export class AnimationService {
  private wsService: WebSocketService;
  private animationQueue: Map<string, AnimationCommand[]> = new Map();

  constructor(wsService: WebSocketService) {
    this.wsService = wsService;
  }

  async playAnimation(command: AnimationCommand): Promise<void> {
    // 推送动画指令到前端
    this.wsService.broadcast({
      type: 'animation_command',
      ...command
    });

    // 更新角色状态
    this.wsService.broadcast({
      type: 'character_update',
      characterId: command.characterId,
      state: command.action
    });
  }

  async playBatch(commands: AnimationCommand[]): Promise<void> {
    for (const command of commands) {
      if (command.delay) {
        await this.delay(command.delay);
      }
      await this.playAnimation(command);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

### 客户端 - 角色渲染器

```typescript
// client/src/scene/CharacterRenderer.ts
import * as skinview3d from 'skinview3d';

export class CharacterRenderer {
  private viewer: skinview3d.SkinViewer;
  private animations: Map<string, skinview3d.Animation> = new Map();

  constructor(canvas: HTMLCanvasElement, skinUrl: string) {
    this.viewer = new skinview3d.SkinViewer({
      canvas: canvas,
      width: 300,
      height: 400,
      skin: skinUrl
    });

    this.setupDefaultAnimations();
  }

  private setupDefaultAnimations(): void {
    // 待机动画
    this.viewer.animation = new skinview3d.IdleAnimation();
  }

  playTalk(duration: number, intensity: number = 0.8): void {
    // 自定义说话动画 - 头部轻微晃动 + 手臂摆动
    const talkAnim = new TalkAnimation(intensity);
    this.viewer.animation = talkAnim;
    
    setTimeout(() => {
      this.viewer.animation = new skinview3d.IdleAnimation();
    }, duration);
  }

  playWave(hand: 'left' | 'right'): void {
    const waveAnim = new WaveAnimation(hand);
    this.viewer.animation = waveAnim;
  }

  lookAt(target: { x: number; y: number; z: number }): void {
    // 计算角度并旋转头部
    const angle = Math.atan2(target.x, target.z);
    this.viewer.playerObject.skin.head.rotation.y = angle;
  }
}

// 自定义说话动画
class TalkAnimation extends skinview3d.Animation {
  private intensity: number;

  constructor(intensity: number) {
    super();
    this.intensity = intensity;
  }

  animate(player: skinview3d.PlayerObject, time: number): void {
    // 头部轻微晃动
    player.skin.head.rotation.y = Math.sin(time * 8) * 0.1 * this.intensity;
    player.skin.head.rotation.x = Math.sin(time * 6) * 0.05 * this.intensity;
    
    // 手臂摆动
    player.skin.rightArm.rotation.x = Math.sin(time * 4) * 0.2 * this.intensity;
  }
}
```

### 客户端 - WebSocket通信

```typescript
// client/src/utils/WebSocketClient.ts
export class WebSocketClient {
  private ws: WebSocket;
  private handlers: Map<string, Function[]> = new Map();

  constructor(url: string) {
    this.ws = new WebSocket(url);
    this.ws.onmessage = (event) => this.handleMessage(event);
  }

  private handleMessage(event: MessageEvent): void {
    const data = JSON.parse(event.data);
    const handlers = this.handlers.get(data.type) || [];
    handlers.forEach(handler => handler(data));
  }

  on(type: string, handler: Function): void {
    if (!this.handlers.has(type)) {
      this.handlers.set(type, []);
    }
    this.handlers.get(type)!.push(handler);
  }
}

// 使用示例
const wsClient = new WebSocketClient('ws://localhost:3000/ws');

wsClient.on('animation_command', (data) => {
  const character = characterManager.get(data.characterId);
  switch (data.action) {
    case 'talk':
      character.playTalk(data.params.duration, data.params.intensity);
      break;
    case 'wave':
      character.playWave(data.params.hand);
      break;
    // ... 其他动作
  }
});
```

## 播客系统集成示例

```python
# 播客系统调用示例 (Python)
import requests
import time

API_BASE = "http://localhost:3000/api"

def init_characters():
    """初始化两个播客角色"""
    requests.post(f"{API_BASE}/characters", json={
        "id": "host",
        "name": "主持人",
        "skin": "https://example.com/host_skin.png",
        "position": {"x": -1.5, "y": 0, "z": 0}
    })
    
    requests.post(f"{API_BASE}/characters", json={
        "id": "guest",
        "name": "嘉宾",
        "skin": "https://example.com/guest_skin.png",
        "position": {"x": 1.5, "y": 0, "z": 0}
    })

def on_agent_speak(agent_id: str, text: str, duration_ms: int):
    """当Agent开始说话时调用"""
    character_id = "host" if agent_id == "agent1" else "guest"
    
    # 发送对话事件
    requests.post(f"{API_BASE}/dialogue", json={
        "speaker": character_id,
        "text": text,
        "duration": duration_ms
    })
    
    # 触发说话动画
    requests.post(f"{API_BASE}/animate", json={
        "characterId": character_id,
        "action": "talk",
        "params": {
            "duration": duration_ms,
            "intensity": 0.8
        }
    })
    
    # 另一个角色看向说话者
    other_id = "guest" if character_id == "host" else "host"
    requests.post(f"{API_BASE}/animate", json={
        "characterId": other_id,
        "action": "look",
        "params": {"target": character_id}
    })

def on_agent_react(agent_id: str, reaction: str):
    """Agent反应动画"""
    character_id = "host" if agent_id == "agent1" else "guest"
    
    action_map = {
        "agree": "nod",
        "disagree": "shake",
        "excited": "jump",
        "thinking": "think"
    }
    
    requests.post(f"{API_BASE}/animate", json={
        "characterId": character_id,
        "action": action_map.get(reaction, "idle")
    })
```

## 优点

1. **无需Minecraft环境** - 纯Web技术，部署简单
2. **实时响应** - WebSocket保证低延迟
3. **高度可定制** - 可自由定义动画和场景
4. **易于集成** - 标准HTTP API，支持任何编程语言调用
5. **跨平台** - 浏览器即可运行，支持嵌入到任何网页
6. **资源消耗低** - 相比运行MC服务器，资源占用极小

## 缺点

1. **动画需自行实现** - 需要编写各种动画效果
2. **场景有限** - 不如真实MC丰富
3. **学习成本** - 需要熟悉Three.js和skinview3d

## 扩展可能

1. **表情系统** - 可以更换角色皮肤的脸部贴图实现表情
2. **粒子效果** - 添加说话时的气泡、情绪特效
3. **音频可视化** - 根据音频波形调整动画强度
4. **录制功能** - 将动画导出为视频
5. **多人场景** - 支持更多角色的群聊场景

## 实施步骤

1. 搭建Node.js服务端，实现基础API
2. 创建前端项目，集成Three.js和skinview3d
3. 实现基础角色渲染和动画系统
4. 添加WebSocket实时通信
5. 逐步丰富动画类型
6. 与播客系统对接测试
7. 优化和调整动画效果

# 方案2：Mineflayer + 实际Minecraft服务器

## 概述

本方案通过运行真实的Minecraft服务器，使用Mineflayer库创建Bot来控制游戏内角色，再通过Prismarine-viewer或OBS等工具捕获画面，实现真实MC环境下的动画效果。

## 技术架构

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           视频输出层                                     │
│  ┌────────────────────┐  ┌────────────────────┐                        │
│  │  prismarine-viewer │  │  OBS + MC客户端     │                        │
│  │  (Web渲染器)        │  │  (录屏/推流)        │                        │
│  │  ↓                 │  │  ↓                 │                        │
│  │  WebSocket Stream  │  │  RTMP/HLS Stream   │                        │
│  └────────────────────┘  └────────────────────┘                        │
└─────────────────────────────────────────────────────────────────────────┘
                              ▲
                              │ 游戏画面
                              │
┌─────────────────────────────────────────────────────────────────────────┐
│                      Minecraft Server (Paper/Spigot)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐          │
│  │   Bot 1      │  │   Bot 2      │  │    观察者客户端       │          │
│  │  (Agent A)   │  │  (Agent B)   │  │   (Spectator Mode)   │          │
│  └──────────────┘  └──────────────┘  └──────────────────────┘          │
└─────────────────────────────────────────────────────────────────────────┘
                              ▲
                              │ Mineflayer 控制
                              │
┌─────────────────────────────────────────────────────────────────────────┐
│                      控制服务层 (Node.js)                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐          │
│  │  HTTP API    │  │  Bot Manager │  │    Animation Engine  │          │
│  │  接口服务     │  │  Bot连接管理  │  │    动作序列编排       │          │
│  └──────────────┘  └──────────────┘  └──────────────────────┘          │
└─────────────────────────────────────────────────────────────────────────┘
                              ▲
                              │ HTTP POST
                              │
┌─────────────────────────────────────────────────────────────────────────┐
│                          播客系统 (外部)                                 │
│  ┌──────────────┐  ┌──────────────┐                                    │
│  │   Agent A    │  │   Agent B    │                                    │
│  │   对话/语音   │  │   对话/语音   │                                    │
│  └──────────────┘  └──────────────┘                                    │
└─────────────────────────────────────────────────────────────────────────┘
```

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| MC服务器 | Paper / Spigot / Vanilla | Minecraft服务端 |
| Bot控制 | Mineflayer | Node.js MC Bot框架 |
| 物理引擎 | prismarine-physics | Bot移动和物理模拟 |
| 路径规划 | mineflayer-pathfinder | Bot寻路 |
| 视图渲染 | prismarine-viewer | Web端MC渲染器 |
| 视频捕获 | OBS / FFmpeg | 画面录制/推流 |
| API服务 | Node.js + Express | HTTP接口 |

## 核心依赖库

```json
{
  "dependencies": {
    "mineflayer": "^4.14.0",
    "mineflayer-pathfinder": "^2.4.4",
    "prismarine-viewer": "^1.28.0",
    "prismarine-physics": "^1.8.0",
    "express": "^4.18.2",
    "ws": "^8.14.2",
    "cors": "^2.8.5",
    "vec3": "^0.1.10"
  }
}
```

## 环境要求

### 软件要求

| 软件 | 版本 | 说明 |
|------|------|------|
| Node.js | >= 18.x | 运行Bot控制服务 |
| Java | 17+ | 运行MC服务器 |
| Minecraft Server | 1.20.x | Paper/Spigot推荐 |

### 硬件要求

| 资源 | 最低配置 | 推荐配置 |
|------|----------|----------|
| CPU | 4核 | 8核 |
| 内存 | 8GB | 16GB |
| 存储 | 10GB SSD | 50GB SSD |
| 网络 | 本地环回 | 本地环回 |

## API设计

### 基础信息

- **Base URL**: `http://localhost:3001/api`
- **Content-Type**: `application/json`
- **MC服务器**: `localhost:25565`

---

### 1. 服务管理

#### 1.1 启动服务

```http
POST /api/service/start
```

**响应**:
```json
{
  "success": true,
  "message": "MC服务器和Bot已启动",
  "server": {
    "host": "localhost",
    "port": 25565,
    "version": "1.20.4"
  },
  "viewer": {
    "url": "http://localhost:3007"
  }
}
```

#### 1.2 获取服务状态

```http
GET /api/service/status
```

**响应**:
```json
{
  "server": {
    "online": true,
    "players": 2,
    "tps": 20.0
  },
  "bots": [
    { "id": "agent1", "status": "connected", "health": 20 },
    { "id": "agent2", "status": "connected", "health": 20 }
  ],
  "viewer": {
    "active": true,
    "url": "http://localhost:3007"
  }
}
```

#### 1.3 停止服务

```http
POST /api/service/stop
```

---

### 2. Bot管理

#### 2.1 创建Bot

```http
POST /api/bots
```

**请求体**:
```json
{
  "id": "agent1",
  "username": "PodcastHost",
  "skin": "https://example.com/skin.png",
  "position": {
    "x": 100,
    "y": 64,
    "z": 100
  }
}
```

**响应**:
```json
{
  "success": true,
  "bot": {
    "id": "agent1",
    "username": "PodcastHost",
    "status": "spawned",
    "position": { "x": 100, "y": 64, "z": 100 }
  }
}
```

#### 2.2 获取Bot列表

```http
GET /api/bots
```

#### 2.3 获取Bot详情

```http
GET /api/bots/:id
```

#### 2.4 移除Bot

```http
DELETE /api/bots/:id
```

---

### 3. 动作控制

#### 3.1 执行动作

```http
POST /api/bots/:id/action
```

**请求体示例**:

##### 移动到指定位置
```json
{
  "action": "moveTo",
  "params": {
    "x": 105,
    "y": 64,
    "z": 100
  }
}
```

##### 看向目标
```json
{
  "action": "lookAt",
  "params": {
    "target": "agent2"
  }
}
```

##### 看向坐标
```json
{
  "action": "lookAt",
  "params": {
    "x": 110,
    "y": 65,
    "z": 100
  }
}
```

##### 挥手（手臂摆动）
```json
{
  "action": "swing",
  "params": {
    "hand": "main"
  }
}
```

##### 潜行
```json
{
  "action": "sneak",
  "params": {
    "enabled": true
  }
}
```

##### 跳跃
```json
{
  "action": "jump"
}
```

##### 发送聊天消息
```json
{
  "action": "chat",
  "params": {
    "message": "Hello, World!"
  }
}
```

##### 使用物品
```json
{
  "action": "useItem",
  "params": {
    "hand": "main"
  }
}
```

**支持的动作列表**:

| action | 说明 | 参数 |
|--------|------|------|
| `moveTo` | 移动到坐标 | `x`, `y`, `z` |
| `lookAt` | 看向目标 | `target` (botId) 或 `x`, `y`, `z` |
| `swing` | 挥动手臂 | `hand`: "main" \| "off" |
| `sneak` | 潜行 | `enabled`: boolean |
| `jump` | 跳跃 | - |
| `chat` | 发送消息 | `message`: string |
| `useItem` | 使用物品 | `hand`: "main" \| "off" |
| `attack` | 攻击 | - |
| `stopAll` | 停止所有动作 | - |

---

### 4. 动画序列

#### 4.1 播放动画序列

```http
POST /api/animation/sequence
```

**请求体**:
```json
{
  "botId": "agent1",
  "sequence": [
    { "action": "lookAt", "params": { "target": "agent2" }, "delay": 0 },
    { "action": "swing", "params": { "hand": "main" }, "delay": 500 },
    { "action": "jump", "delay": 1000 },
    { "action": "chat", "params": { "message": "你好！" }, "delay": 1500 }
  ]
}
```

#### 4.2 预设动画

```http
POST /api/animation/preset
```

**请求体**:
```json
{
  "botId": "agent1",
  "preset": "greeting",
  "target": "agent2"
}
```

**预设动画类型**:

| preset | 说明 | 动作序列 |
|--------|------|----------|
| `greeting` | 打招呼 | 看向目标 → 挥手 → 跳跃 |
| `talking` | 说话中 | 看向目标 → 周期性挥手/点头 |
| `listening` | 倾听 | 看向目标 → 轻微移动 |
| `thinking` | 思考 | 低头 → 来回走动 |
| `excited` | 兴奋 | 跳跃 × 3 → 挥手 |
| `agree` | 同意 | 看向目标 → 点头（潜行切换） |
| `disagree` | 不同意 | 看向目标 → 摇头（左右看） |

---

### 5. 对话同步

#### 5.1 开始说话

```http
POST /api/dialogue/speak
```

**请求体**:
```json
{
  "speakerId": "agent1",
  "listenerId": "agent2",
  "text": "今天我们来聊聊人工智能",
  "duration": 5000,
  "showInChat": true
}
```

**效果**:
- 说话者Bot面向听众
- 说话者执行周期性"说话"动画（挥手模拟）
- 听众Bot看向说话者
- （可选）在游戏聊天中显示文字

#### 5.2 反应动画

```http
POST /api/dialogue/react
```

**请求体**:
```json
{
  "botId": "agent2",
  "reaction": "agree",
  "intensity": 1
}
```

---

### 6. 相机/观察者控制

#### 6.1 设置观察视角

```http
POST /api/viewer/camera
```

**请求体**:
```json
{
  "mode": "follow",
  "target": "agent1",
  "distance": 5,
  "angle": 45
}
```

**模式**:
- `follow` - 跟随某个Bot
- `fixed` - 固定位置
- `orbit` - 环绕旋转
- `switch` - 在多个Bot间切换

#### 6.2 获取观察器URL

```http
GET /api/viewer/url
```

**响应**:
```json
{
  "url": "http://localhost:3007",
  "type": "prismarine-viewer"
}
```

---

### 7. 场景控制

#### 7.1 设置场景

```http
POST /api/scene/setup
```

**请求体**:
```json
{
  "world": "podcast_studio",
  "time": 6000,
  "weather": "clear",
  "spawnPoint": { "x": 100, "y": 64, "z": 100 }
}
```

#### 7.2 放置装饰方块

```http
POST /api/scene/blocks
```

**请求体**:
```json
{
  "blocks": [
    { "x": 98, "y": 64, "z": 98, "type": "minecraft:oak_planks" },
    { "x": 99, "y": 64, "z": 98, "type": "minecraft:bookshelf" }
  ]
}
```

---

## 项目结构

```
minecraft-animation-mineflayer/
├── server/                          # MC服务器相关
│   ├── paper-1.20.4.jar            # MC服务端
│   ├── server.properties           # 服务器配置
│   ├── eula.txt
│   └── worlds/
│       └── podcast_studio/         # 预设场景世界
│
├── controller/                      # Bot控制服务
│   ├── src/
│   │   ├── index.ts                # 入口
│   │   ├── routes/
│   │   │   ├── service.ts          # 服务管理API
│   │   │   ├── bots.ts             # Bot管理API
│   │   │   ├── animation.ts        # 动画API
│   │   │   ├── dialogue.ts         # 对话API
│   │   │   └── viewer.ts           # 观察器API
│   │   ├── services/
│   │   │   ├── BotManager.ts       # Bot连接管理
│   │   │   ├── AnimationEngine.ts  # 动画引擎
│   │   │   ├── ViewerService.ts    # 视图服务
│   │   │   └── MCServerManager.ts  # 服务器管理
│   │   ├── animations/
│   │   │   ├── presets.ts          # 预设动画
│   │   │   └── sequences.ts        # 动画序列
│   │   └── types/
│   │       └── index.ts
│   ├── package.json
│   └── tsconfig.json
│
├── viewer/                          # 可选：自定义观察器
│   └── ...
│
├── scripts/
│   ├── start-server.sh             # 启动MC服务器
│   ├── start-controller.sh         # 启动控制服务
│   └── setup-world.sh              # 初始化世界
│
└── docs/
    └── API.md
```

## 核心代码示例

### Bot管理器

```typescript
// controller/src/services/BotManager.ts
import mineflayer from 'mineflayer';
import { pathfinder, Movements, goals } from 'mineflayer-pathfinder';
import { Vec3 } from 'vec3';

interface BotConfig {
  id: string;
  username: string;
  host: string;
  port: number;
}

export class BotManager {
  private bots: Map<string, mineflayer.Bot> = new Map();
  private config: { host: string; port: number };

  constructor(host: string, port: number) {
    this.config = { host, port };
  }

  async createBot(id: string, username: string): Promise<mineflayer.Bot> {
    const bot = mineflayer.createBot({
      host: this.config.host,
      port: this.config.port,
      username: username,
      version: '1.20.4'
    });

    // 加载pathfinder插件
    bot.loadPlugin(pathfinder);

    return new Promise((resolve, reject) => {
      bot.once('spawn', () => {
        // 设置移动参数
        const mcData = require('minecraft-data')(bot.version);
        const movements = new Movements(bot, mcData);
        movements.allowSprinting = false;
        bot.pathfinder.setMovements(movements);

        this.bots.set(id, bot);
        resolve(bot);
      });

      bot.once('error', reject);
    });
  }

  getBot(id: string): mineflayer.Bot | undefined {
    return this.bots.get(id);
  }

  async removeBot(id: string): Promise<void> {
    const bot = this.bots.get(id);
    if (bot) {
      bot.quit();
      this.bots.delete(id);
    }
  }

  // 移动到指定位置
  async moveTo(botId: string, x: number, y: number, z: number): Promise<void> {
    const bot = this.getBot(botId);
    if (!bot) throw new Error(`Bot ${botId} not found`);

    const goal = new goals.GoalNear(x, y, z, 1);
    await bot.pathfinder.goto(goal);
  }

  // 看向目标
  lookAt(botId: string, target: Vec3 | string): void {
    const bot = this.getBot(botId);
    if (!bot) throw new Error(`Bot ${botId} not found`);

    let targetPos: Vec3;
    if (typeof target === 'string') {
      const targetBot = this.getBot(target);
      if (!targetBot) throw new Error(`Target bot ${target} not found`);
      targetPos = targetBot.entity.position.offset(0, 1.6, 0);
    } else {
      targetPos = target;
    }

    bot.lookAt(targetPos);
  }

  // 挥手
  swing(botId: string, hand: 'main' | 'off' = 'main'): void {
    const bot = this.getBot(botId);
    if (!bot) throw new Error(`Bot ${botId} not found`);

    bot.swingArm(hand === 'main' ? 'right' : 'left');
  }

  // 跳跃
  jump(botId: string): void {
    const bot = this.getBot(botId);
    if (!bot) throw new Error(`Bot ${botId} not found`);

    bot.setControlState('jump', true);
    setTimeout(() => bot.setControlState('jump', false), 100);
  }

  // 潜行
  sneak(botId: string, enabled: boolean): void {
    const bot = this.getBot(botId);
    if (!bot) throw new Error(`Bot ${botId} not found`);

    bot.setControlState('sneak', enabled);
  }

  // 发送聊天消息
  chat(botId: string, message: string): void {
    const bot = this.getBot(botId);
    if (!bot) throw new Error(`Bot ${botId} not found`);

    bot.chat(message);
  }
}
```

### 动画引擎

```typescript
// controller/src/services/AnimationEngine.ts
import { BotManager } from './BotManager';

interface AnimationStep {
  action: string;
  params?: Record<string, any>;
  delay?: number;
}

export class AnimationEngine {
  private botManager: BotManager;

  constructor(botManager: BotManager) {
    this.botManager = botManager;
  }

  // 执行动画序列
  async playSequence(botId: string, steps: AnimationStep[]): Promise<void> {
    for (const step of steps) {
      if (step.delay) {
        await this.delay(step.delay);
      }
      await this.executeAction(botId, step.action, step.params);
    }
  }

  // 执行单个动作
  async executeAction(
    botId: string, 
    action: string, 
    params?: Record<string, any>
  ): Promise<void> {
    switch (action) {
      case 'moveTo':
        await this.botManager.moveTo(botId, params!.x, params!.y, params!.z);
        break;
      case 'lookAt':
        if (params?.target) {
          this.botManager.lookAt(botId, params.target);
        } else {
          this.botManager.lookAt(botId, new Vec3(params!.x, params!.y, params!.z));
        }
        break;
      case 'swing':
        this.botManager.swing(botId, params?.hand);
        break;
      case 'jump':
        this.botManager.jump(botId);
        break;
      case 'sneak':
        this.botManager.sneak(botId, params!.enabled);
        break;
      case 'chat':
        this.botManager.chat(botId, params!.message);
        break;
    }
  }

  // 预设动画：说话
  async playTalking(
    speakerId: string, 
    listenerId: string, 
    duration: number
  ): Promise<void> {
    // 双方面对面
    this.botManager.lookAt(speakerId, listenerId);
    this.botManager.lookAt(listenerId, speakerId);

    // 说话者周期性挥手
    const interval = 800;
    const swingCount = Math.floor(duration / interval);
    
    for (let i = 0; i < swingCount; i++) {
      await this.delay(interval);
      this.botManager.swing(speakerId);
    }
  }

  // 预设动画：点头同意
  async playAgree(botId: string, targetId: string): Promise<void> {
    this.botManager.lookAt(botId, targetId);
    
    // 用潜行模拟点头
    for (let i = 0; i < 3; i++) {
      await this.delay(200);
      this.botManager.sneak(botId, true);
      await this.delay(200);
      this.botManager.sneak(botId, false);
    }
  }

  // 预设动画：摇头不同意
  async playDisagree(botId: string): Promise<void> {
    const bot = this.botManager.getBot(botId);
    if (!bot) return;

    const baseYaw = bot.entity.yaw;
    
    // 左右看模拟摇头
    for (let i = 0; i < 3; i++) {
      await this.delay(200);
      bot.look(baseYaw - 0.5, bot.entity.pitch);
      await this.delay(200);
      bot.look(baseYaw + 0.5, bot.entity.pitch);
    }
    
    bot.look(baseYaw, bot.entity.pitch);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

### Prismarine Viewer 集成

```typescript
// controller/src/services/ViewerService.ts
import { mineflayer as prismarineViewer } from 'prismarine-viewer';
import mineflayer from 'mineflayer';

export class ViewerService {
  private viewerBot: mineflayer.Bot | null = null;
  private port: number;

  constructor(port: number = 3007) {
    this.port = port;
  }

  // 启动观察者视角
  async startViewer(bot: mineflayer.Bot): Promise<string> {
    this.viewerBot = bot;
    
    prismarineViewer(bot, {
      port: this.port,
      firstPerson: false
    });

    return `http://localhost:${this.port}`;
  }

  // 切换跟随目标
  switchTarget(bot: mineflayer.Bot): void {
    if (this.viewerBot) {
      // 重新绑定viewer到新的bot
      prismarineViewer(bot, {
        port: this.port,
        firstPerson: false
      });
      this.viewerBot = bot;
    }
  }
}
```

### API路由

```typescript
// controller/src/routes/animation.ts
import { Router } from 'express';
import { AnimationEngine } from '../services/AnimationEngine';

export function createAnimationRouter(engine: AnimationEngine): Router {
  const router = Router();

  // 播放动画序列
  router.post('/sequence', async (req, res) => {
    try {
      const { botId, sequence } = req.body;
      await engine.playSequence(botId, sequence);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // 预设动画
  router.post('/preset', async (req, res) => {
    try {
      const { botId, preset, target } = req.body;
      
      switch (preset) {
        case 'talking':
          await engine.playTalking(botId, target, req.body.duration || 3000);
          break;
        case 'agree':
          await engine.playAgree(botId, target);
          break;
        case 'disagree':
          await engine.playDisagree(botId);
          break;
        default:
          return res.status(400).json({ error: 'Unknown preset' });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  return router;
}
```

## 播客系统集成示例

```python
# 播客系统调用示例 (Python)
import requests
import time
import threading

API_BASE = "http://localhost:3001/api"

class MCAnimationClient:
    def __init__(self, api_base: str):
        self.api_base = api_base
    
    def start_service(self):
        """启动MC服务和Bot"""
        resp = requests.post(f"{self.api_base}/service/start")
        return resp.json()
    
    def create_bots(self):
        """创建两个播客Bot"""
        requests.post(f"{self.api_base}/bots", json={
            "id": "host",
            "username": "PodcastHost",
            "position": {"x": 100, "y": 64, "z": 98}
        })
        
        requests.post(f"{self.api_base}/bots", json={
            "id": "guest", 
            "username": "PodcastGuest",
            "position": {"x": 100, "y": 64, "z": 102}
        })
        
        # 让两个Bot面对面
        time.sleep(1)
        requests.post(f"{self.api_base}/bots/host/action", json={
            "action": "lookAt",
            "params": {"target": "guest"}
        })
        requests.post(f"{self.api_base}/bots/guest/action", json={
            "action": "lookAt", 
            "params": {"target": "host"}
        })
    
    def on_speak(self, speaker_id: str, listener_id: str, 
                 text: str, duration_ms: int):
        """当Agent说话时触发动画"""
        requests.post(f"{self.api_base}/dialogue/speak", json={
            "speakerId": speaker_id,
            "listenerId": listener_id,
            "text": text,
            "duration": duration_ms,
            "showInChat": True
        })
    
    def on_react(self, bot_id: str, reaction: str):
        """触发反应动画"""
        requests.post(f"{self.api_base}/dialogue/react", json={
            "botId": bot_id,
            "reaction": reaction
        })
    
    def get_viewer_url(self) -> str:
        """获取观察器URL"""
        resp = requests.get(f"{self.api_base}/viewer/url")
        return resp.json()["url"]


# 使用示例
def podcast_session():
    client = MCAnimationClient(API_BASE)
    
    # 启动服务
    print("Starting MC service...")
    client.start_service()
    time.sleep(5)  # 等待服务器启动
    
    # 创建Bot
    print("Creating bots...")
    client.create_bots()
    time.sleep(2)
    
    # 获取观察器URL
    viewer_url = client.get_viewer_url()
    print(f"Viewer URL: {viewer_url}")
    
    # 模拟对话
    print("Starting podcast simulation...")
    
    # 主持人说话
    client.on_speak("host", "guest", "欢迎来到我们的播客节目！", 3000)
    time.sleep(3.5)
    
    # 嘉宾回应
    client.on_react("guest", "agree")
    time.sleep(1)
    
    client.on_speak("guest", "host", "谢谢邀请，很高兴来到这里", 2500)
    time.sleep(3)
    
    # 继续对话...

if __name__ == "__main__":
    podcast_session()
```

## MC服务器配置

### server.properties

```properties
# 服务器基础配置
server-port=25565
online-mode=false
max-players=10
spawn-protection=0
allow-flight=true

# 性能优化
view-distance=8
simulation-distance=6

# 游戏设置
difficulty=peaceful
gamemode=creative
spawn-monsters=false
spawn-animals=false
generate-structures=false

# 关闭不需要的功能
enable-command-block=true
pvp=false
```

### 启动脚本

```bash
#!/bin/bash
# scripts/start-all.sh

# 启动MC服务器
echo "Starting Minecraft Server..."
cd server && java -Xmx2G -jar paper-1.20.4.jar nogui &
MC_PID=$!

# 等待服务器启动
sleep 30

# 启动控制服务
echo "Starting Controller Service..."
cd ../controller && npm start &
CONTROLLER_PID=$!

echo "MC Server PID: $MC_PID"
echo "Controller PID: $CONTROLLER_PID"
echo "Viewer URL: http://localhost:3007"
echo "API URL: http://localhost:3001"

wait
```

## 优点

1. **真实MC效果** - 完全真实的Minecraft渲染效果
2. **丰富的环境** - 可以利用MC现有的方块、物品、粒子效果
3. **插件生态** - 可以使用MC服务器插件增强功能
4. **高度灵活** - Mineflayer提供完整的Bot控制能力
5. **可扩展** - 容易添加更多角色和复杂场景

## 缺点

1. **资源消耗大** - 需要运行MC服务器，占用较多内存和CPU
2. **部署复杂** - 需要Java环境、MC服务器配置
3. **延迟较高** - Bot动作响应有一定延迟
4. **动画有限** - MC原版动画种类有限，表情表达受限
5. **皮肤限制** - 离线模式下皮肤加载可能有问题

## 动画表达局限性

由于Minecraft原版动画有限，以下是一些创意替代方案：

| 想要表达 | MC实现方式 |
|----------|------------|
| 说话 | 挥手 + 聊天消息 |
| 点头 | 快速潜行/站起 |
| 摇头 | 快速左右转头 |
| 开心 | 跳跃 + 挥手 |
| 思考 | 低头 + 缓慢走动 |
| 惊讶 | 后退一步 + 跳跃 |

## 可选增强方案

### 使用Mod增强动画

如果愿意使用Forge/Fabric客户端，可以安装动画Mod：
- **Emotecraft** - 添加大量表情动作
- **Not Enough Animations** - 增强玩家动画
- **First Person Model** - 改善第一人称视角

这需要客户端也安装对应Mod，增加了复杂度但能大幅提升动画表现力。

## 实施步骤

1. 配置并启动MC服务器（Paper推荐）
2. 搭建Node.js控制服务
3. 实现BotManager和基础动作控制
4. 集成prismarine-viewer获取视图
5. 实现动画引擎和预设动画
6. 与播客系统对接
7. 优化延迟和视觉效果
8. （可选）搭建预设场景世界

import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketService } from './services/WebSocketService';
import { CharacterService } from './services/CharacterService';
import { AnimationService } from './services/AnimationService';
import { createCharacterRoutes } from './routes/characters';
import { createAnimateRoutes } from './routes/animate';
import { createSceneRoutes } from './routes/scene';
import { createDialogueRoutes } from './routes/dialogue';

const PORT = process.env.PORT || 3000;

// 创建Express应用
const app = express();
const server = http.createServer(app);

// 中间件
app.use(cors());
app.use(express.json());

// 初始化服务
const wsService = new WebSocketService(server);
const characterService = new CharacterService(wsService);
const animationService = new AnimationService(wsService, characterService);

// 注册路由
app.use('/api/characters', createCharacterRoutes(characterService));
app.use('/api/animate', createAnimateRoutes(animationService));
app.use('/api/scene', createSceneRoutes(wsService));
app.use('/api/dialogue', createDialogueRoutes(animationService, wsService));

// 健康检查
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    status: 'running',
    clients: wsService.getClientCount()
  });
});

// 根路径
app.get('/', (_req, res) => {
  res.json({
    name: 'Minecraft Animation Server',
    version: '1.0.0',
    endpoints: {
      characters: '/api/characters',
      animate: '/api/animate',
      scene: '/api/scene',
      dialogue: '/api/dialogue',
      health: '/api/health',
      websocket: 'ws://localhost:3000/ws'
    }
  });
});

// 启动服务器
server.listen(PORT, () => {
  console.log(`🎮 Minecraft Animation Server running on http://localhost:${PORT}`);
  console.log(`📡 WebSocket available at ws://localhost:${PORT}/ws`);
});

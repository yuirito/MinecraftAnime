# Minecraft Animation System

Minecraft 风格 3D 动画渲染系统，支持角色动画控制、场景管理和实时 WebSocket 同步。

## 技术栈

- **客户端**: Vite + TypeScript + Three.js + skinview3d
- **服务端**: Express + TypeScript + WebSocket

## 环境要求

- Node.js >= 18.0.0（推荐 20.x）
- npm >= 8.0.0

## 快速开始

### 1. 安装依赖

```bash
# 安装客户端依赖
cd client
npm install

# 安装服务端依赖
cd ../server
npm install
```

### 2. 启动服务端

```bash
cd server
npm run dev
```

服务端默认运行在 `http://localhost:3000`

### 3. 启动客户端

打开新终端：

```bash
cd client
npm run dev
```

客户端默认运行在 `http://localhost:5173`

## 项目结构

```
MinecraftAnime/
├── client/                 # 前端客户端
│   ├── src/
│   │   ├── animation/      # 动画控制器
│   │   ├── scene/          # 场景和角色渲染
│   │   ├── utils/          # WebSocket 客户端
│   │   └── main.ts         # 入口文件
│   └── public/             # 静态资源
├── server/                 # 后端服务
│   └── src/
│       ├── routes/         # API 路由
│       └── services/       # 业务逻辑
├── shared/                 # 共享类型定义
└── docs/                   # 项目文档
```

## 可用脚本

### 客户端

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run preview` | 预览生产构建 |

### 服务端

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器（热重载） |
| `npm run build` | 编译 TypeScript |
| `npm start` | 运行生产版本 |

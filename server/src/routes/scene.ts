import { Router, Request, Response } from 'express';
import { WebSocketService } from '../services/WebSocketService';
import { SceneSettings, CameraControlRequest } from '../types';

export function createSceneRoutes(wsService: WebSocketService): Router {
  const router = Router();

  // 当前场景状态
  let currentScene: SceneSettings = {
    background: 'studio',
    lighting: 'neutral',
    camera: {
      position: { x: 0, y: 2, z: 5 },
      target: { x: 0, y: 1, z: 0 }
    }
  };

  // 设置场景
  router.post('/', (req: Request, res: Response) => {
    try {
      const settings: SceneSettings = req.body;
      
      if (settings.background) currentScene.background = settings.background;
      if (settings.lighting) currentScene.lighting = settings.lighting;
      if (settings.camera) currentScene.camera = settings.camera;

      // 广播场景更新
      wsService.broadcast({
        type: 'scene_update',
        scene: currentScene
      });

      res.json({
        success: true,
        scene: currentScene
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to update scene'
      });
    }
  });

  // 获取当前场景
  router.get('/', (_req: Request, res: Response) => {
    res.json({
      success: true,
      scene: currentScene
    });
  });

  // 相机控制
  router.post('/camera', (req: Request, res: Response) => {
    try {
      const control: CameraControlRequest = req.body;
      
      if (!control.action) {
        return res.status(400).json({
          success: false,
          error: 'Missing required field: action'
        });
      }

      // 广播相机控制指令
      wsService.broadcast({
        type: 'scene_update',
        camera: control
      });

      res.json({
        success: true,
        message: `Camera action "${control.action}" triggered`
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to control camera'
      });
    }
  });

  return router;
}

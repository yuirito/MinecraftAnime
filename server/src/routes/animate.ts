import { Router, Request, Response } from 'express';
import { AnimationService } from '../services/AnimationService';
import { AnimationCommand, BatchAnimationRequest, StopAnimationRequest } from '../types';

export function createAnimateRoutes(animationService: AnimationService): Router {
  const router = Router();

  // 播放单个动画
  router.post('/', async (req: Request, res: Response) => {
    try {
      const command: AnimationCommand = req.body;
      
      if (!command.characterId || !command.action) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: characterId, action'
        });
      }

      const success = await animationService.playAnimation(command);
      
      if (!success) {
        return res.status(404).json({
          success: false,
          error: 'Character not found'
        });
      }

      res.json({
        success: true,
        message: `Animation "${command.action}" started for character "${command.characterId}"`
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to play animation'
      });
    }
  });

  // 批量播放动画
  router.post('/batch', async (req: Request, res: Response) => {
    try {
      const { animations }: BatchAnimationRequest = req.body;
      
      if (!animations || !Array.isArray(animations) || animations.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Missing or invalid animations array'
        });
      }

      await animationService.playBatch(animations);

      res.json({
        success: true,
        message: `${animations.length} animations queued`
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to play batch animations'
      });
    }
  });

  // 停止动画
  router.post('/stop', (req: Request, res: Response) => {
    try {
      const { characterId, immediate }: StopAnimationRequest = req.body;
      
      if (!characterId) {
        return res.status(400).json({
          success: false,
          error: 'Missing required field: characterId'
        });
      }

      const success = animationService.stopAnimation(characterId, immediate);
      
      if (!success) {
        return res.status(404).json({
          success: false,
          error: 'Character not found'
        });
      }

      res.json({
        success: true,
        message: `Animation stopped for character "${characterId}"`
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to stop animation'
      });
    }
  });

  return router;
}

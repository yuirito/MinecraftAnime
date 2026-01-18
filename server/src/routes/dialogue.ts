import { Router, Request, Response } from 'express';
import { AnimationService } from '../services/AnimationService';
import { WebSocketService } from '../services/WebSocketService';
import { DialogueEvent, EmotionType } from '../types';

// 情绪到动画强度的映射
const emotionToIntensity: Record<EmotionType, number> = {
  neutral: 0.5,
  happy: 0.8,
  sad: 0.3,
  excited: 1.0,
  thinking: 0.4,
  surprised: 0.9
};

export function createDialogueRoutes(
  animationService: AnimationService,
  wsService: WebSocketService
): Router {
  const router = Router();

  // 对话事件
  router.post('/', async (req: Request, res: Response) => {
    try {
      const dialogue: DialogueEvent = req.body;
      
      if (!dialogue.speaker || !dialogue.duration) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: speaker, duration'
        });
      }

      const emotion = dialogue.emotion || 'neutral';
      const intensity = emotionToIntensity[emotion];

      // 广播对话事件
      wsService.broadcast({
        type: 'dialogue_event',
        ...dialogue
      });

      // 触发说话动画
      await animationService.playAnimation({
        characterId: dialogue.speaker,
        action: 'talk',
        params: {
          duration: dialogue.duration,
          intensity
        }
      });

      res.json({
        success: true,
        message: `Dialogue event triggered for "${dialogue.speaker}"`
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to process dialogue'
      });
    }
  });

  return router;
}

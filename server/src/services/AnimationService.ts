import { WebSocketService } from './WebSocketService';
import { CharacterService } from './CharacterService';
import {
  AnimationCommand,
  AnimationAction,
  AnimationParams,
  AnimationQueueItem
} from '../types';

export class AnimationService {
  private wsService: WebSocketService;
  private characterService: CharacterService;
  private animationQueue: Map<string, AnimationQueueItem[]> = new Map();
  private activeAnimations: Map<string, AnimationQueueItem> = new Map();

  constructor(wsService: WebSocketService, characterService: CharacterService) {
    this.wsService = wsService;
    this.characterService = characterService;
  }

  async playAnimation(command: AnimationCommand): Promise<boolean> {
    const character = this.characterService.getCharacter(command.characterId);
    if (!character) {
      return false;
    }

    const duration = this.getAnimationDuration(command.action, command.params);
    
    const queueItem: AnimationQueueItem = {
      characterId: command.characterId,
      action: command.action,
      params: command.params,
      startTime: Date.now(),
      duration
    };

    // 更新活动动画
    this.activeAnimations.set(command.characterId, queueItem);

    // 更新角色状态
    this.characterService.updateCharacterStatus(command.characterId, 
      command.action === 'talk' ? 'talking' : 
      command.action === 'walk' ? 'walking' : 'animating'
    );

    // 推送动画指令到前端
    this.wsService.broadcast({
      type: 'animation_command',
      characterId: command.characterId,
      action: command.action,
      params: command.params
    });

    // 如果是同步模式，等待动画完成
    if (command.sync) {
      await this.delay(duration);
      this.onAnimationComplete(command.characterId);
    } else {
      // 异步模式，设置定时器在动画完成后重置状态
      setTimeout(() => {
        this.onAnimationComplete(command.characterId);
      }, duration);
    }

    return true;
  }

  async playBatch(commands: AnimationCommand[]): Promise<void> {
    for (const command of commands) {
      if (command.delay) {
        await this.delay(command.delay);
      }
      await this.playAnimation(command);
    }
  }

  stopAnimation(characterId: string, immediate: boolean = false): boolean {
    const character = this.characterService.getCharacter(characterId);
    if (!character) {
      return false;
    }

    this.activeAnimations.delete(characterId);
    this.characterService.updateCharacterStatus(characterId, 'idle');

    this.wsService.broadcast({
      type: 'animation_command',
      characterId,
      action: 'idle',
      params: { immediate }
    });

    return true;
  }

  private onAnimationComplete(characterId: string): void {
    this.activeAnimations.delete(characterId);
    this.characterService.updateCharacterStatus(characterId, 'idle');

    this.wsService.broadcast({
      type: 'animation_state',
      characterId,
      action: 'idle',
      progress: 1
    });
  }

  private getAnimationDuration(action: AnimationAction, params?: AnimationParams): number {
    if (params?.duration) {
      return params.duration;
    }

    // 默认动画时长
    const defaultDurations: Record<AnimationAction, number> = {
      idle: 0,
      talk: 3000,
      wave: 2000,
      nod: 1000,
      shake: 1000,
      walk: 3000,
      look: 500,
      jump: 800,
      think: 3000,
      celebrate: 3000
    };

    return defaultDurations[action] || 1000;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getActiveAnimation(characterId: string): AnimationQueueItem | undefined {
    return this.activeAnimations.get(characterId);
  }
}

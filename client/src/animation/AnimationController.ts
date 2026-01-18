import type { SkinViewer, PlayerObject } from 'skinview3d';
import {
  BaseAnimation,
  IdleAnimation,
  TalkAnimation,
  WaveAnimation,
  NodAnimation,
  ShakeAnimation,
  JumpAnimation,
  ThinkAnimation,
  CelebrateAnimation,
  WalkAnimation,
  LookAtAnimation,
  ClapAnimation,
  SaluteAnimation,
  StretchAnimation,
  CrossArmsAnimation,
  HandsOnHipsAnimation,
  BlinkAnimation,
  SurpriseAnimation,
  AngryAnimation,
  PointAnimation,
  HappyAnimation,
  SadAnimation,
  ListenAnimation,
  YsmWalkAnimation,
  YsmIdleAnimation,
  YsmTurnAnimation,
  YsmWaveAnimation,
  NaturalAnimation,
  NaturalWalkAnimation,
  NaturalWaveAnimation
} from './animations';

export type AnimationAction = 
  | 'idle'
  | 'talk'
  | 'wave'
  | 'nod'
  | 'shake'
  | 'walk'
  | 'look'
  | 'jump'
  | 'think'
  | 'celebrate'
  | 'clap'
  | 'salute'
  | 'stretch'
  | 'crossarms'
  | 'handsonhips'
  | 'blink'
  | 'surprise'
  | 'angry'
  | 'point'
  | 'happy'
  | 'sad'
  | 'listen'
  | 'ysm_walk'
  | 'ysm_idle'
  | 'ysm_turn'
  | 'ysm_wave'
  | 'natural_idle'
  | 'natural_walk'
  | 'natural_wave';

export interface AnimationParams {
  duration?: number;
  intensity?: number;
  hand?: 'left' | 'right';
  count?: number;
  target?: string | { x: number; y: number; z: number };
  height?: number;
  immediate?: boolean;
}

/**
 * 自定义动画包装器 - 让我们的动画能被skinview3d使用
 * skinview3d 调用 update(player, time) 方法
 */
class CustomAnimationWrapper {
  private animation: BaseAnimation;
  private startTime: number = 0;
  speed: number = 1;
  paused: boolean = false;

  constructor(animation: BaseAnimation) {
    this.animation = animation;
    this.startTime = performance.now();
  }

  // skinview3d 调用的是 update 方法
  update(player: PlayerObject): void {
    if (!this.paused) {
      const elapsed = (performance.now() - this.startTime) / 1000;
      this.animation.animate(player, elapsed * this.speed);
    }
  }
}

/**
 * 动画控制器 - 管理单个角色的动画播放
 */
export class AnimationController {
  private viewer: SkinViewer;
  private currentAnimation: BaseAnimation | null = null;
  private animationTimeoutId: number | null = null;
  private onComplete: (() => void) | null = null;

  constructor(viewer: SkinViewer) {
    this.viewer = viewer;
    // 不在构造函数中自动播放，让CharacterRenderer控制
  }

  /**
   * 播放指定动画
   */
  play(action: AnimationAction, params: AnimationParams = {}, onComplete?: () => void): void {
    this.stop();
    this.onComplete = onComplete || null;
    
    switch (action) {
      case 'idle':
        this.playIdle();
        break;
      case 'talk':
        this.playTalk(params.duration, params.intensity);
        break;
      case 'wave':
        this.playWave(params.hand, params.duration);
        break;
      case 'nod':
        this.playNod(params.count, params.duration);
        break;
      case 'shake':
        this.playShake(params.count, params.duration);
        break;
      case 'jump':
        this.playJump(params.height, params.duration);
        break;
      case 'think':
        this.playThink(params.duration);
        break;
      case 'celebrate':
        this.playCelebrate(params.duration);
        break;
      case 'walk':
        this.playWalk(params.duration, params.intensity);
        break;
      case 'look':
        this.playLook(params.target);
        break;
      case 'clap':
        this.playClap(params.duration);
        break;
      case 'salute':
        this.playSalute(params.duration);
        break;
      case 'stretch':
        this.playStretch(params.duration);
        break;
      case 'crossarms':
        this.playCrossArms(params.duration);
        break;
      case 'handsonhips':
        this.playHandsOnHips(params.duration);
        break;
      case 'blink':
        this.playBlink(params.duration);
        break;
      case 'surprise':
        this.playSurprise(params.duration);
        break;
      case 'angry':
        this.playAngry(params.duration);
        break;
      case 'point':
        this.playPoint(params.hand, params.duration);
        break;
      case 'happy':
        this.playHappy(params.duration);
        break;
      case 'sad':
        this.playSad(params.duration);
        break;
      case 'listen':
        this.playListen(params.duration);
        break;
      case 'ysm_walk':
        this.playYsmWalk(params.duration, params.intensity);
        break;
      case 'ysm_idle':
        this.playYsmIdle();
        break;
      case 'ysm_turn':
        this.playYsmTurn(params.target);
        break;
      case 'ysm_wave':
        this.playYsmWave(params.hand);
        break;
      case 'natural_idle':
        this.playNaturalIdle();
        break;
      case 'natural_walk':
        this.playNaturalWalk(params.duration, params.intensity);
        break;
      case 'natural_wave':
        this.playNaturalWave(params.hand);
        break;
      default:
        this.playIdle();
    }
  }

  /**
   * 停止当前动画
   */
  stop(immediate: boolean = false): void {
    if (this.animationTimeoutId !== null) {
      clearTimeout(this.animationTimeoutId);
      this.animationTimeoutId = null;
    }
    
    this.currentAnimation = null;
  }

  private setAnimation(animation: BaseAnimation, duration?: number): void {
    this.currentAnimation = animation;
    // 将自定义动画包装后设置给skinview3d
    this.viewer.animation = new CustomAnimationWrapper(animation) as any;
    
    if (duration && duration > 0) {
      this.animationTimeoutId = window.setTimeout(() => {
        this.animationTimeoutId = null;
        if (this.onComplete) {
          this.onComplete();
        }
        // 返回待机动画
        this.playIdle();
      }, duration);
    }
  }

  private playIdle(): void {
    this.setAnimation(new IdleAnimation());
  }

  private playTalk(duration: number = 3000, intensity: number = 0.8): void {
    this.setAnimation(new TalkAnimation(1, intensity), duration);
  }

  private playWave(hand: 'left' | 'right' = 'right', duration: number = 2000): void {
    this.setAnimation(new WaveAnimation(hand), duration);
  }

  private playNod(count: number = 2, duration: number = 1000): void {
    this.setAnimation(new NodAnimation(count), duration);
  }

  private playShake(count: number = 2, duration: number = 1000): void {
    this.setAnimation(new ShakeAnimation(count), duration);
  }

  private playJump(height: number = 1, duration: number = 800): void {
    this.setAnimation(new JumpAnimation(height), duration);
  }

  private playThink(duration: number = 3000): void {
    this.setAnimation(new ThinkAnimation(), duration);
  }

  private playCelebrate(duration: number = 3000): void {
    this.setAnimation(new CelebrateAnimation(), duration);
  }

  private playWalk(duration: number = 3000, intensity: number = 1): void {
    this.setAnimation(new WalkAnimation(1, intensity), duration);
  }

  private playLook(target?: string | { x: number; y: number; z: number }): void {
    let yAngle = 0;
    let xAngle = 0;
    
    if (target && typeof target === 'object') {
      const pos = this.viewer.playerObject.position;
      yAngle = Math.atan2(target.x - pos.x, target.z - pos.z);
      xAngle = Math.atan2(target.y - pos.y, 2);
    }
    
    this.setAnimation(new LookAtAnimation(yAngle, xAngle), 500);
  }

  private playClap(duration: number = 2000): void {
    this.setAnimation(new ClapAnimation(), duration);
  }

  private playSalute(duration: number = 2000): void {
    this.setAnimation(new SaluteAnimation(), duration);
  }

  private playStretch(duration: number = 3000): void {
    this.setAnimation(new StretchAnimation(), duration);
  }

  private playCrossArms(duration: number = 3000): void {
    this.setAnimation(new CrossArmsAnimation(), duration);
  }

  private playHandsOnHips(duration: number = 3000): void {
    this.setAnimation(new HandsOnHipsAnimation(), duration);
  }

  private playBlink(duration: number = 1000): void {
    this.setAnimation(new BlinkAnimation(), duration);
  }

  private playSurprise(duration: number = 2000): void {
    this.setAnimation(new SurpriseAnimation(), duration);
  }

  private playAngry(duration: number = 2000): void {
    this.setAnimation(new AngryAnimation(), duration);
  }

  private playPoint(hand: 'left' | 'right' = 'right', duration: number = 2000): void {
    this.setAnimation(new PointAnimation(hand), duration);
  }

  private playHappy(duration: number = 3000): void {
    this.setAnimation(new HappyAnimation(), duration);
  }

  private playSad(duration: number = 3000): void {
    this.setAnimation(new SadAnimation(), duration);
  }

  private playListen(duration: number = 3000): void {
    this.setAnimation(new ListenAnimation(), duration);
  }

  private playYsmWalk(duration: number = 3000, intensity: number = 1): void {
    this.setAnimation(new YsmWalkAnimation(1, intensity), duration);
  }

  private playYsmIdle(): void {
    this.setAnimation(new YsmIdleAnimation());
  }

  private playYsmTurn(target?: string | { x: number; y: number; z: number }): void {
    let yAngle = 0;
    
    if (target && typeof target === 'object') {
      yAngle = target.y || 0;
    } else if (typeof target === 'string') {
      // 如果传入字符串，则解析为角度
      yAngle = parseFloat(target) || 0;
    }
    
    this.setAnimation(new YsmTurnAnimation(yAngle), 1000);
  }

  private playYsmWave(hand: 'left' | 'right' = 'right'): void {
    this.setAnimation(new YsmWaveAnimation(hand), 2000);
  }

  private playNaturalIdle(): void {
    this.setAnimation(new NaturalAnimation(), 3000);
  }

  private playNaturalWalk(duration: number = 3000, intensity: number = 1): void {
    this.setAnimation(new NaturalWalkAnimation(1, intensity), duration);
  }

  private playNaturalWave(hand: 'left' | 'right' = 'right'): void {
    this.setAnimation(new NaturalWaveAnimation(hand), 2000);
  }

  get player(): PlayerObject {
    return this.viewer.playerObject;
  }
}
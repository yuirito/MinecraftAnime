import { SkinViewer } from 'skinview3d';
import { AnimationController, AnimationAction, AnimationParams } from '../animation/AnimationController';

export interface CharacterConfig {
  id: string;
  name: string;
  skin: string;
  canvas: HTMLCanvasElement;
}

export interface CharacterInfo {
  id: string;
  name: string;
  viewer: SkinViewer;
  animationController: AnimationController;
  status: string;
}

/**
 * 角色渲染器 - 管理单个MC角色的渲染和动画
 */
export class CharacterRenderer {
  private viewer: SkinViewer;
  private animationController: AnimationController;
  private characterId: string;
  private characterName: string;
  private statusElement: HTMLElement | null = null;

  constructor(config: CharacterConfig) {
    this.characterId = config.id;
    this.characterName = config.name;

    console.log(`Creating character ${config.id} with skin:`, config.skin);

    // 初始SkinViewer
    this.viewer = new SkinViewer({
      canvas: config.canvas,
      width: config.canvas.width,
      height: config.canvas.height,
      skin: config.skin
    });

    // 设置渲染参数
    this.viewer.fov = 70;
    this.viewer.zoom = 0.9;
    this.viewer.autoRotate = false;

    // 初始化动画控制器
    this.animationController = new AnimationController(this.viewer);
    
    // 设置默认待机动画 - 这会启动skinview3d的渲染循环
    this.animationController.play('idle');

    // 查找状态显示元素
    const container = config.canvas.closest('.character-container');
    if (container) {
      this.statusElement = container.querySelector('.status-text');
    }

    this.updateStatus('idle');
    console.log(`Character ${config.id} initialized successfully`);
  }

  /**
   * 播放动画
   */
  playAnimation(action: AnimationAction, params: AnimationParams = {}): void {
    this.updateStatus(action);
    
    this.animationController.play(action, params, () => {
      this.updateStatus('idle');
    });
  }

  /**
   * 停止当前动画
   */
  stopAnimation(immediate: boolean = false): void {
    this.animationController.stop(immediate);
    this.updateStatus('idle');
  }

  /**
   * 更换皮肤
   */
  setSkin(skinUrl: string): void {
    this.viewer.loadSkin(skinUrl);
  }

  /**
   * 设置角色朝向
   */
  setRotation(y: number): void {
    this.viewer.playerObject.rotation.y = y;
  }

  /**
   * 让角色看向某个方向
   */
  lookAt(yAngle: number, xAngle: number = 0): void {
    this.animationController.play('look', { target: { x: Math.sin(yAngle), y: xAngle, z: Math.cos(yAngle) } });
  }

  /**
   * 更新状态显示
   */
  private updateStatus(status: string): void {
    if (this.statusElement) {
      const statusMap: Record<string, string> = {
        idle: '待机',
        talk: '说话中',
        wave: '挥手',
        nod: '点头',
        shake: '摇头',
        walk: '行走',
        look: '注视',
        jump: '跳跃',
        think: '思考中',
        celebrate: '庆祝'
      };
      this.statusElement.textContent = statusMap[status] || status;
    }
  }

  /**
   * 获取角色信息
   */
  getInfo(): CharacterInfo {
    return {
      id: this.characterId,
      name: this.characterName,
      viewer: this.viewer,
      animationController: this.animationController,
      status: this.statusElement?.textContent || 'unknown'
    };
  }

  /**
   * 销毁渲染器
   */
  dispose(): void {
    this.animationController.stop(true);
    this.viewer.dispose();
  }

  get id(): string {
    return this.characterId;
  }

  get name(): string {
    return this.characterName;
  }
}

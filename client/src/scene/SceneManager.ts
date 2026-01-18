import { CharacterRenderer, CharacterConfig } from './CharacterRenderer';
import { AnimationAction, AnimationParams } from '../animation/AnimationController';

export type SceneBackground = 'living_room' | 'studio' | 'outdoor' | 'office' | 'custom';
export type LightingType = 'warm' | 'cool' | 'neutral' | 'dramatic';

export interface SceneConfig {
  background: SceneBackground;
  lighting: LightingType;
}

/**
 * 场景管理器 - 管理整个渲染场景
 */
export class SceneManager {
  private characters: Map<string, CharacterRenderer> = new Map();
  private currentBackground: SceneBackground = 'studio';
  private currentLighting: LightingType = 'neutral';
  private onStatusChange?: (characterId: string, status: string) => void;

  constructor() {
    // 初始化时可以设置默认场景
  }

  /**
   * 添加角色
   */
  addCharacter(config: CharacterConfig): CharacterRenderer {
    if (this.characters.has(config.id)) {
      console.warn(`Character ${config.id} already exists, replacing...`);
      this.removeCharacter(config.id);
    }

    const renderer = new CharacterRenderer(config);
    this.characters.set(config.id, renderer);
    
    console.log(`Character ${config.id} (${config.name}) added to scene`);
    return renderer;
  }

  /**
   * 移除角色
   */
  removeCharacter(id: string): boolean {
    const renderer = this.characters.get(id);
    if (renderer) {
      renderer.dispose();
      this.characters.delete(id);
      return true;
    }
    return false;
  }

  /**
   * 获取角色
   */
  getCharacter(id: string): CharacterRenderer | undefined {
    return this.characters.get(id);
  }

  /**
   * 获取所有角色
   */
  getAllCharacters(): CharacterRenderer[] {
    return Array.from(this.characters.values());
  }

  /**
   * 播放角色动画
   */
  playAnimation(characterId: string, action: AnimationAction, params: AnimationParams = {}): boolean {
    const character = this.characters.get(characterId);
    if (!character) {
      console.warn(`Character ${characterId} not found`);
      return false;
    }

    character.playAnimation(action, params);
    return true;
  }

  /**
   * 停止角色动画
   */
  stopAnimation(characterId: string, immediate: boolean = false): boolean {
    const character = this.characters.get(characterId);
    if (!character) {
      return false;
    }

    character.stopAnimation(immediate);
    return true;
  }

  /**
   * 让一个角色看向另一个角色
   */
  lookAtCharacter(fromId: string, toId: string): boolean {
    const fromChar = this.characters.get(fromId);
    const toChar = this.characters.get(toId);
    
    if (!fromChar || !toChar) {
      return false;
    }

    // 计算角度 - 这里简化处理
    const angle = fromId === 'character1' ? 0.5 : -0.5;
    fromChar.lookAt(angle);
    return true;
  }

  /**
   * 设置场景背景
   */
  setBackground(background: SceneBackground): void {
    this.currentBackground = background;
    this.applyBackground();
  }

  /**
   * 设置灯光
   */
  setLighting(lighting: LightingType): void {
    this.currentLighting = lighting;
    this.applyLighting();
  }

  /**
   * 应用背景样式
   */
  private applyBackground(): void {
    const backgrounds: Record<SceneBackground, string> = {
      living_room: 'linear-gradient(135deg, #2d1b00 0%, #4a2c00 100%)',
      studio: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
      outdoor: 'linear-gradient(135deg, #1a4731 0%, #0d3320 100%)',
      office: 'linear-gradient(135deg, #1f2937 0%, #111827 100%)',
      custom: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)'
    };

    document.body.style.background = backgrounds[this.currentBackground];
  }

  /**
   * 应用灯光效果
   */
  private applyLighting(): void {
    const lightingStyles: Record<LightingType, { filter: string }> = {
      warm: { filter: 'sepia(20%) saturate(120%)' },
      cool: { filter: 'saturate(90%) hue-rotate(10deg)' },
      neutral: { filter: 'none' },
      dramatic: { filter: 'contrast(120%) saturate(130%)' }
    };

    const mainElement = document.querySelector('main') as HTMLElement;
    if (mainElement) {
      mainElement.style.filter = lightingStyles[this.currentLighting].filter;
    }
  }

  /**
   * 设置状态变化回调
   */
  setOnStatusChange(callback: (characterId: string, status: string) => void): void {
    this.onStatusChange = callback;
  }

  /**
   * 获取场景状态
   */
  getSceneState(): SceneConfig {
    return {
      background: this.currentBackground,
      lighting: this.currentLighting
    };
  }

  /**
   * 销毁场景
   */
  dispose(): void {
    this.characters.forEach((renderer) => {
      renderer.dispose();
    });
    this.characters.clear();
  }
}

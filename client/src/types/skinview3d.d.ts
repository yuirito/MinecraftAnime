declare module 'skinview3d' {
  import * as THREE from 'three';

  export interface SkinViewerOptions {
    canvas: HTMLCanvasElement;
    width?: number;
    height?: number;
    skin?: string;
    cape?: string;
    model?: 'default' | 'slim';
  }

  export interface PlayerObject extends THREE.Object3D {
    skin: {
      head: THREE.Object3D;
      body: THREE.Object3D;
      leftArm: THREE.Object3D;
      rightArm: THREE.Object3D;
      leftLeg: THREE.Object3D;
      rightLeg: THREE.Object3D;
    };
    cape?: THREE.Object3D;
  }

  export class SkinViewer {
    constructor(options: SkinViewerOptions);
    
    readonly playerObject: PlayerObject;
    readonly camera: THREE.PerspectiveCamera;
    
    fov: number;
    zoom: number;
    autoRotate: boolean;
    autoRotateSpeed: number;
    
    animation: Animation | null;
    
    loadSkin(url: string, model?: 'default' | 'slim'): Promise<void>;
    loadCape(url: string): Promise<void>;
    
    render(): void;
    dispose(): void;
    
    width: number;
    height: number;
  }

  // skinview3d 的动画接口使用 update 方法
  export interface Animation {
    speed: number;
    paused: boolean;
    update(player: PlayerObject): void;
  }

  export class IdleAnimation implements Animation {
    speed: number;
    paused: boolean;
    update(player: PlayerObject): void;
  }

  export class WalkingAnimation implements Animation {
    speed: number;
    paused: boolean;
    update(player: PlayerObject): void;
  }

  export class RunningAnimation implements Animation {
    speed: number;
    paused: boolean;
    update(player: PlayerObject): void;
  }

  export class FlyingAnimation implements Animation {
    speed: number;
    paused: boolean;
    update(player: PlayerObject): void;
  }
}

import * as THREE from 'three';

export interface CameraConfig {
  position: { x: number; y: number; z: number };
  target: { x: number; y: number; z: number };
  fov?: number;
}

/**
 * 相机控制器 - 管理3D场景的相机
 */
export class CameraController {
  private camera: THREE.PerspectiveCamera;
  private currentTarget: THREE.Vector3;
  private isTransitioning: boolean = false;
  private transitionDuration: number = 1000;
  private transitionStartTime: number = 0;
  private startPosition: THREE.Vector3 = new THREE.Vector3();
  private endPosition: THREE.Vector3 = new THREE.Vector3();
  private startTarget: THREE.Vector3 = new THREE.Vector3();
  private endTarget: THREE.Vector3 = new THREE.Vector3();

  constructor(camera: THREE.PerspectiveCamera) {
    this.camera = camera;
    this.currentTarget = new THREE.Vector3(0, 1, 0);
  }

  /**
   * 设置相机位置和目标
   */
  setPosition(config: CameraConfig, transition: number = 0): void {
    const newPosition = new THREE.Vector3(config.position.x, config.position.y, config.position.z);
    const newTarget = new THREE.Vector3(config.target.x, config.target.y, config.target.z);

    if (transition > 0) {
      this.startTransition(newPosition, newTarget, transition);
    } else {
      this.camera.position.copy(newPosition);
      this.currentTarget.copy(newTarget);
      this.camera.lookAt(this.currentTarget);
    }
  }

  /**
   * 聚焦到某个位置
   */
  focusOn(target: { x: number; y: number; z: number }, transition: number = 1000): void {
    const distance = this.camera.position.distanceTo(new THREE.Vector3(target.x, target.y, target.z));
    const newPosition = new THREE.Vector3(
      target.x,
      target.y + 1,
      target.z + Math.min(distance, 3)
    );

    this.startTransition(newPosition, new THREE.Vector3(target.x, target.y, target.z), transition);
  }

  /**
   * 重置相机到默认位置
   */
  reset(transition: number = 1000): void {
    this.setPosition({
      position: { x: 0, y: 2, z: 5 },
      target: { x: 0, y: 1, z: 0 }
    }, transition);
  }

  /**
   * 开始过渡动画
   */
  private startTransition(
    endPos: THREE.Vector3,
    endTarget: THREE.Vector3,
    duration: number
  ): void {
    this.startPosition.copy(this.camera.position);
    this.endPosition.copy(endPos);
    this.startTarget.copy(this.currentTarget);
    this.endTarget.copy(endTarget);
    this.transitionDuration = duration;
    this.transitionStartTime = performance.now();
    this.isTransitioning = true;
  }

  /**
   * 更新相机（在动画循环中调用）
   */
  update(): void {
    if (!this.isTransitioning) return;

    const elapsed = performance.now() - this.transitionStartTime;
    const progress = Math.min(elapsed / this.transitionDuration, 1);
    
    // 使用平滑的缓动函数
    const eased = this.easeInOutCubic(progress);

    // 插值位置
    this.camera.position.lerpVectors(this.startPosition, this.endPosition, eased);
    
    // 插值目标
    this.currentTarget.lerpVectors(this.startTarget, this.endTarget, eased);
    this.camera.lookAt(this.currentTarget);

    if (progress >= 1) {
      this.isTransitioning = false;
    }
  }

  /**
   * 缓动函数
   */
  private easeInOutCubic(t: number): number {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  /**
   * 获取当前相机
   */
  getCamera(): THREE.PerspectiveCamera {
    return this.camera;
  }
}

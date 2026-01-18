import type { PlayerObject } from 'skinview3d';

/**
 * 动画基类
 */
export abstract class BaseAnimation {
  protected speed: number;
  protected intensity: number;

  constructor(speed: number = 1, intensity: number = 1) {
    this.speed = speed;
    this.intensity = intensity;
  }

  /**
   * 动画执行方法
   * @param player - 皮肤模型对象
   * @param time - 当前动画时间
   */
  abstract animate(player: PlayerObject, time: number): void;
}

/**
 * 待机动画 - 让角色看起来更生动
 */
export class IdleAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    // 微微的身体摆动
    player.skin.body.rotation.x = Math.sin(time * 0.5) * 0.02;
    player.skin.body.rotation.y = Math.sin(time * 0.3) * 0.01;
    
    // 微微的头部转动
    player.skin.head.rotation.y = Math.sin(time * 0.7) * 0.03;
    player.skin.head.rotation.x = Math.sin(time * 0.6) * 0.02;
  }
}

/**
 * 说话动画
 */
export class TalkAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    // 模拟嘴巴开合
    const mouthOpen = Math.sin(time * 10) * 0.1 * this.intensity;
    player.skin.head.rotation.x = Math.sin(time * 0.5) * 0.02 + mouthOpen * 0.1;
    
    // 手部轻微动作
    const armMovement = Math.sin(time * 3) * 0.05 * this.intensity;
    player.skin.leftArm.rotation.x = Math.sin(time * 0.7) * 0.03 - armMovement * 0.3;
    player.skin.rightArm.rotation.x = Math.sin(time * 0.7) * 0.03 - armMovement * 0.3;
  }
}

/**
 * 挥手动画
 */
export class WaveAnimation extends BaseAnimation {
  private hand: 'left' | 'right';

  constructor(hand: 'left' | 'right' = 'right', speed: number = 1) {
    super(speed, 1);
    this.hand = hand;
  }

  animate(player: PlayerObject, time: number): void {
    const arm = this.hand === 'right' ? player.skin.rightArm : player.skin.leftArm;
    const t = time * this.speed;
    const direction = this.hand === 'right' ? 1 : -1;
    
    // 手臂举过头顶
    arm.rotation.x = -2.8; // 向上举起
    arm.rotation.z = direction * (-0.3 + Math.sin(t * 6) * 0.5); // 左右挥动
    arm.rotation.y = direction * 0.2; // 稍微向外
    
    // 头部轻微转向挥手的方向
    player.skin.head.rotation.y = direction * -0.2;
    
    // 身体轻微配合
    player.skin.body.rotation.y = direction * -0.1;
  }
}

/**
 * 点头动画
 */
export class NodAnimation extends BaseAnimation {
  private count: number;

  constructor(count: number = 2) {
    super(1, 1);
    this.count = count;
  }

  animate(player: PlayerObject, time: number): void {
    const progress = (time * 2) % (this.count * 2);
    const cycle = Math.floor(progress);
    const inCycleProgress = progress - cycle;
    
    if (cycle < this.count * 2) {
      // 正值让头部向下点头
      player.skin.head.rotation.x = 0.4 * Math.sin(inCycleProgress * Math.PI);
    }
  }
}

/**
 * 摇头动画
 */
export class ShakeAnimation extends BaseAnimation {
  private count: number;

  constructor(count: number = 2) {
    super(1, 1);
    this.count = count;
  }

  animate(player: PlayerObject, time: number): void {
    const progress = (time * 2) % (this.count * 2);
    const cycle = Math.floor(progress);
    const inCycleProgress = progress - cycle;
    
    if (cycle < this.count * 2) {
      player.skin.head.rotation.y = 0.4 * Math.sin(inCycleProgress * Math.PI);
    }
  }
}

/**
 * 跳跃动画
 */
export class JumpAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    const jumpHeight = Math.sin(time * 8) * 0.2 * this.intensity;
    player.skin.body.position.y = Math.max(0, jumpHeight);
    player.skin.head.position.y = Math.max(0, jumpHeight * 0.8);
    
    // 腿部配合动作
    player.skin.leftLeg.rotation.x = Math.sin(time * 8) * 0.4 * this.intensity;
    player.skin.rightLeg.rotation.x = -Math.sin(time * 8) * 0.4 * this.intensity;
  }
}

/**
 * 思考动画 - 右手扶下巴，左手托着右手肘
 */
export class ThinkAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    // 头部微微低下，表现思考状态
    player.skin.head.rotation.x = 0.1 + Math.sin(time * 0.5) * 0.02;
    player.skin.head.rotation.z = 0.05;
    
    // 右手扶到下巴位置（向前抬起弯曲）
    player.skin.rightArm.rotation.x = -1.3; // 向前抬起
    player.skin.rightArm.rotation.z = -0.3; // 往身体中间靠
    player.skin.rightArm.rotation.y = 0;    
    
    // 左手横过来托着右手肘（向前并向右侧弯曲）
    player.skin.leftArm.rotation.x = -0.6;  // 向前抬起
    player.skin.leftArm.rotation.z = -0.8;  // 往右侧（身体中间）横过来
    player.skin.leftArm.rotation.y = -0.3;  // 往右侧旋转
    
    // 身体稍微前倾
    player.skin.body.rotation.x = -0.03;
    
    // 轻微的呼吸节奏
    player.skin.body.position.y = Math.sin(time * 2) * 0.003;
  }
}

/**
 * 庆祝动画 - 双手举起
 */
export class CelebrateAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    // 双臂向上摆动
    player.skin.leftArm.rotation.x = -1.5 + Math.abs(Math.sin(time * 4)) * 0.3;
    player.skin.rightArm.rotation.x = -1.5 + Math.abs(Math.sin(time * 4 + Math.PI)) * 0.3;
    
    // 身体轻微跳跃
    player.skin.body.position.y = Math.abs(Math.sin(time * 4)) * 0.05;
    player.skin.head.position.y = Math.abs(Math.sin(time * 4)) * 0.03;
    
    // 头部兴奋转动
    player.skin.head.rotation.y = Math.sin(time * 2) * 0.1;
  }
}

/**
 * 行走动画
 */
export class WalkAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    const t = time * this.speed;
    const i = this.intensity;
    
    // 腿部交替摆动
    player.skin.leftLeg.rotation.x = Math.sin(t * 8) * 0.8 * i;
    player.skin.rightLeg.rotation.x = -Math.sin(t * 8) * 0.8 * i;
    
    // 手臂配合摆动
    player.skin.leftArm.rotation.x = -Math.sin(t * 8) * 0.6 * i;
    player.skin.rightArm.rotation.x = Math.sin(t * 8) * 0.6 * i;
    
    // 身体轻微摆动保持平衡
    player.skin.body.rotation.x = Math.sin(t * 4) * 0.03 * i;
    player.skin.body.rotation.z = Math.sin(t * 8) * 0.01 * i;
  }
}

/**
 * 注视动画
 */
export class LookAtAnimation extends BaseAnimation {
  private targetY: number;
  private targetX: number;

  constructor(targetY: number = 0, targetX: number = 0) {
    super(1, 1);
    this.targetY = targetY;
    this.targetX = targetX;
  }

  animate(player: PlayerObject, time: number): void {
    // 平滑地转向目标
    const smoothY = player.skin.head.rotation.y + (this.targetY - player.skin.head.rotation.y) * 0.1;
    const smoothX = player.skin.head.rotation.x + (this.targetX - player.skin.head.rotation.x) * 0.1;
    
    player.skin.head.rotation.y = smoothY;
    player.skin.head.rotation.x = smoothX;
  }
}

/**
 * 拍手动画 - 基于Blockbench导出数据
 */
export class ClapAnimation extends BaseAnimation {
  // 角度转弧度
  private deg2rad(deg: number): number {
    return deg * Math.PI / 180;
  }
  
  // 线性插值
  private lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
  }
  
  // 关键帧插值
  private interpolateKeyframes(
    time: number,
    keyframes: { time: number; value: number[] }[]
  ): number[] {
    // 找到当前时间所在的两个关键帧
    let prevFrame = keyframes[0];
    let nextFrame = keyframes[keyframes.length - 1];
    
    for (let i = 0; i < keyframes.length - 1; i++) {
      if (time >= keyframes[i].time && time < keyframes[i + 1].time) {
        prevFrame = keyframes[i];
        nextFrame = keyframes[i + 1];
        break;
      }
    }
    
    // 计算插值比例
    const duration = nextFrame.time - prevFrame.time;
    const t = duration > 0 ? (time - prevFrame.time) / duration : 0;
    
    // 插值计算
    return [
      this.lerp(prevFrame.value[0], nextFrame.value[0], t),
      this.lerp(prevFrame.value[1], nextFrame.value[1], t),
      this.lerp(prevFrame.value[2], nextFrame.value[2], t)
    ];
  }

  animate(player: PlayerObject, time: number): void {
    const animLength = 3.7083;
    const t = (time * 1.5) % animLength; // 加速播放
    
    // 左手关键帧（角度）
    const leftArmKeyframes = [
      { time: 0.0, value: [-10, 10, 0] },
      { time: 0.8333, value: [66.84316, -21.95158, 6.05994] },
      { time: 1.2083, value: [80.43297, -17.15466, 1.10273] },
      { time: 1.7917, value: [66.84316, -21.95158, 6.05994] },
      { time: 2.1667, value: [80.43297, -17.15466, 1.10273] },
      { time: 2.5417, value: [66.84316, -21.95158, 6.05994] },
      { time: 2.9167, value: [80.43297, -17.15466, 1.10273] },
      { time: 3.3333, value: [66.84316, -21.95158, 6.05994] },
      { time: 3.7083, value: [80.43297, -17.15466, 1.10273] }
    ];
    
    // 右手关键帧（角度）
    const rightArmKeyframes = [
      { time: 0.0, value: [10, 0, 0] },
      { time: 0.8333, value: [83.8809, 21.69365, -16.17354] },
      { time: 1.2083, value: [77.04266, 8.32681, -16.54586] },
      { time: 1.7917, value: [83.8809, 21.69365, -16.17354] },
      { time: 2.1667, value: [77.04266, 8.32681, -16.54586] },
      { time: 2.5417, value: [83.8809, 21.69365, -16.17354] },
      { time: 2.9167, value: [77.04266, 8.32681, -16.54586] },
      { time: 3.3333, value: [83.8809, 21.69365, -16.17354] },
      { time: 3.7083, value: [77.04266, 8.32681, -16.54586] }
    ];
    
    // 获取当前帧的旋转值
    const leftRot = this.interpolateKeyframes(t, leftArmKeyframes);
    const rightRot = this.interpolateKeyframes(t, rightArmKeyframes);
    
    // 应用到骨骼（交换左右手数据，因为Blockbench和skinview3d模型朝向不同）
    // 左手使用右手数据
    player.skin.leftArm.rotation.x = -this.deg2rad(rightRot[0]);
    player.skin.leftArm.rotation.y = this.deg2rad(rightRot[1]);
    player.skin.leftArm.rotation.z = this.deg2rad(rightRot[2]);
    
    // 右手使用左手数据
    player.skin.rightArm.rotation.x = -this.deg2rad(leftRot[0]);
    player.skin.rightArm.rotation.y = this.deg2rad(leftRot[1]);
    player.skin.rightArm.rotation.z = this.deg2rad(leftRot[2]);
    
    // 腿部姿势（也交换左右）
    player.skin.leftLeg.rotation.x = this.deg2rad(10);
    player.skin.rightLeg.rotation.x = -this.deg2rad(19.9136);
    
    // 身体轻微配合
    player.skin.body.rotation.x = -0.03;
  }
}

/**
 * 敬礼动画
 */
export class SaluteAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    // 右臂抬起至额头位置
    player.skin.rightArm.rotation.x = -1.8;
    player.skin.rightArm.rotation.z = 0.5;
    
    // 右臂稍微向前
    player.skin.rightArm.rotation.y = 0.2;
    
    // 身体挺直，稍微前倾表示敬意
    player.skin.body.rotation.x = -0.1;
    
    // 头部微微低下
    player.skin.head.rotation.x = 0.2;
  }
}

/**
 * 伸懒腰动画
 */
export class StretchAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    const t = time * 0.5; // 缓慢进行
    const stretchFactor = Math.min(1, t); // 逐渐达到最大伸展
    
    // 双臂向上向后伸展
    player.skin.leftArm.rotation.x = -1.5 * stretchFactor;
    player.skin.leftArm.rotation.z = -0.5 * stretchFactor;
    player.skin.rightArm.rotation.x = -1.5 * stretchFactor;
    player.skin.rightArm.rotation.z = 0.5 * stretchFactor;
    
    // 身体向后仰
    player.skin.body.rotation.x = 0.3 * stretchFactor;
    
    // 头部向后仰
    player.skin.head.rotation.x = -0.2 * stretchFactor;
  }
}

/**
 * 抱臂动画
 */
export class CrossArmsAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    // 左臂跨过右臂到胸前
    player.skin.leftArm.rotation.x = -0.8;
    player.skin.leftArm.rotation.z = 0.8;
    player.skin.leftArm.rotation.y = 0.3;
    
    // 右臂稍微弯曲
    player.skin.rightArm.rotation.x = -0.8;
    player.skin.rightArm.rotation.z = -0.8;
    player.skin.rightArm.rotation.y = -0.3;
    
    // 身体稍微挺直
    player.skin.body.rotation.x = -0.1;
    
    // 整体姿态更自信
    player.skin.body.rotation.y = 0.1;
  }
}

/**
 * 叉腰动画
 */
export class HandsOnHipsAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    // 双臂弯曲置于腰部两侧
    player.skin.leftArm.rotation.x = -0.5;
    player.skin.leftArm.rotation.z = -1.0;
    player.skin.leftArm.rotation.y = -0.5;
    
    player.skin.rightArm.rotation.x = -0.5;
    player.skin.rightArm.rotation.z = 1.0;
    player.skin.rightArm.rotation.y = 0.5;
    
    // 身体稍微后仰展现自信
    player.skin.body.rotation.x = 0.1;
    player.skin.body.rotation.y = -0.1;
  }
}

/**
 * 眨眼动画
 */
export class BlinkAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    // 快速眨眼效果
    const blinkSpeed = 8; // 比较快的眨眼频率
    const progress = (time * blinkSpeed) % 2;
    
    if (progress > 1.8 || (progress > 0.8 && progress < 1.0)) {
      // 眨眼时刻 - 快速闭合再张开
      const blinkProgress = progress > 1.8 ? (2 - progress) * 5 : (progress - 0.8) * 5;
      const eyeClosure = Math.min(1, Math.max(0, blinkProgress));
      
      // 这里我们不能直接控制眼睛，所以通过头部微小动作来模拟眨眼
      player.skin.head.rotation.x += eyeClosure * 0.02;
    }
    
    // 轻微的头部自然摆动
    player.skin.head.rotation.y = Math.sin(time * 0.7) * 0.02;
  }
}

/**
 * 惊讶动画
 */
export class SurpriseAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    // 夸张的头部后仰
    player.skin.head.rotation.x = -0.4;
    player.skin.head.rotation.y = Math.sin(time * 2) * 0.1; // 轻微左右摇摆
    
    // 双臂自然张开
    player.skin.leftArm.rotation.x = -0.8;
    player.skin.leftArm.rotation.z = -0.8;
    player.skin.rightArm.rotation.x = -0.8;
    player.skin.rightArm.rotation.z = 0.8;
    
    // 身体稍微后退
    player.skin.body.position.z = -0.1;
  }
}

/**
 * 生气动画
 */
export class AngryAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    // 夸张的头部摆动
    player.skin.head.rotation.x = Math.sin(time * 6) * 0.1;
    player.skin.head.rotation.y = Math.sin(time * 5) * 0.2;
    
    // 握拳的手势
    player.skin.leftArm.rotation.x = -0.5 + Math.sin(time * 4) * 0.2;
    player.skin.leftArm.rotation.z = -0.5;
    player.skin.rightArm.rotation.x = -0.5 + Math.sin(time * 4 + Math.PI) * 0.2;
    player.skin.rightArm.rotation.z = 0.5;
    
    // 身体前倾表现出愤怒
    player.skin.body.rotation.x = 0.2;
  }
}

/**
 * 指向动画
 */
export class PointAnimation extends BaseAnimation {
  private hand: 'left' | 'right';

  constructor(hand: 'left' | 'right' = 'right', speed: number = 1) {
    super(speed, 1);
    this.hand = hand;
  }

  animate(player: PlayerObject, time: number): void {
    const arm = this.hand === 'right' ? player.skin.rightArm : player.skin.leftArm;
    
    // 手臂伸直指向
    arm.rotation.x = -1.2;
    arm.rotation.z = (this.hand === 'right' ? 0.3 : -0.3);
    arm.rotation.y = (this.hand === 'right' ? 0.2 : -0.2);
    
    // 身体稍微转向配合指向
    player.skin.body.rotation.y = (this.hand === 'right' ? -0.2 : 0.2);
    player.skin.head.rotation.y = (this.hand === 'right' ? -0.3 : 0.3);
  }
}

/**
 * 开心动画
 */
export class HappyAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    // 轻微跳跃
    player.skin.body.position.y = Math.abs(Math.sin(time * 4)) * 0.03;
    player.skin.head.position.y = Math.abs(Math.sin(time * 4)) * 0.02;
    
    // 轻松的手臂摆动
    player.skin.leftArm.rotation.x = Math.sin(time * 3) * 0.2;
    player.skin.rightArm.rotation.x = Math.sin(time * 3 + Math.PI) * 0.2;
    
    // 开心的头部摆动
    player.skin.head.rotation.y = Math.sin(time * 2) * 0.1;
    player.skin.head.rotation.x = Math.sin(time * 2.5) * 0.05;
    
    // 身体轻松摆动
    player.skin.body.rotation.z = Math.sin(time * 2.2) * 0.03;
  }
}

/**
 * 伤心动画
 */
export class SadAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    // 低头
    player.skin.head.rotation.x = 0.3;
    player.skin.head.rotation.y = Math.sin(time * 0.5) * 0.1;
    
    // 肩膀下沉
    player.skin.body.rotation.x = 0.1;
    
    // 手臂下垂或交叉
    player.skin.leftArm.rotation.x = 0.5;
    player.skin.rightArm.rotation.x = 0.5;
    
    // 整体姿态萎缩
    player.skin.body.position.y = -0.05;
  }
}

/**
 * 倾听动画
 */
export class ListenAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    // 稍微侧头表示专注倾听
    player.skin.head.rotation.y = Math.sin(time * 0.3) * 0.2;
    player.skin.head.rotation.z = Math.sin(time * 0.4) * 0.1;
    
    // 一手扶腮或轻点下巴
    player.skin.rightArm.rotation.x = -0.5 + Math.sin(time * 0.7) * 0.1;
    player.skin.rightArm.rotation.z = 0.3;
    
    // 身体稍微前倾表示关注
    player.skin.body.rotation.x = -0.05;
    
    // 轻微的呼吸动作
    player.skin.body.position.y = Math.sin(time * 2) * 0.01;
  }
}

/**
 * YSM风格行走动画 - 模仿YSM模组的流畅行走
 */
export class YsmWalkAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    const t = time * this.speed;
    const i = this.intensity;
    
    // 流畅的腿部动作 - 更自然的弧线
    const leftLegAngle = Math.sin(t * 4) * 0.8 * i;
    const rightLegAngle = Math.sin(t * 4 + Math.PI) * 0.8 * i;
    
    player.skin.leftLeg.rotation.x = leftLegAngle;
    player.skin.rightLeg.rotation.x = rightLegAngle;
    
    // 手臂自然摆动，与腿部相反
    player.skin.leftArm.rotation.x = -Math.sin(t * 4 + Math.PI) * 0.6 * i;
    player.skin.rightArm.rotation.x = -Math.sin(t * 4) * 0.6 * i;
    
    // 手臂轻微弯曲
    player.skin.leftArm.rotation.z = Math.sin(t * 4) * 0.2 * i;
    player.skin.rightArm.rotation.z = Math.sin(t * 4 + Math.PI) * 0.2 * i;
    
    // 身体轻微摆动保持平衡
    player.skin.body.rotation.x = Math.sin(t * 2) * 0.03 * i;
    player.skin.body.rotation.z = Math.sin(t * 4) * 0.02 * i;
    
    // 头部轻微摆动跟随身体
    player.skin.head.rotation.y = Math.sin(t * 2.5) * 0.03 * i;
    player.skin.head.rotation.x = Math.sin(t * 3) * 0.02 * i;
  }
}

/**
 * YSM风格待机动画 - 更自然的站立姿势
 */
export class YsmIdleAnimation extends BaseAnimation {
  animate(player: PlayerObject, time: number): void {
    // 自然的呼吸效果
    player.skin.body.scale.y = 1 + Math.sin(time * 2) * 0.005;
    player.skin.body.position.y = Math.sin(time * 2) * 0.01;
    
    // 头部轻微自然转动
    player.skin.head.rotation.y = Math.sin(time * 1.5) * 0.05;
    player.skin.head.rotation.x = Math.sin(time * 1.7) * 0.03;
    
    // 手臂轻微摆动
    player.skin.leftArm.rotation.x = Math.sin(time * 1.3) * 0.05;
    player.skin.rightArm.rotation.x = Math.sin(time * 1.3 + Math.PI) * 0.05;
    
    // 腿部轻微调整重心
    player.skin.leftLeg.rotation.x = Math.sin(time * 0.8) * 0.02;
    player.skin.rightLeg.rotation.x = Math.sin(time * 0.8 + Math.PI) * 0.02;
    
    // 整体姿态放松但保持警觉
    player.skin.body.rotation.x = Math.sin(time * 1.1) * 0.02;
  }
}

/**
 * YSM风格转身动画
 */
export class YsmTurnAnimation extends BaseAnimation {
  private targetAngle: number;

  constructor(targetAngle: number = 0) {
    super(1, 1);
    this.targetAngle = targetAngle;
  }

  animate(player: PlayerObject, time: number): void {
    // 平滑旋转到目标角度
    const currentYRot = player.skin.body.rotation.y;
    const targetYRot = this.targetAngle;
    
    // 渐进式旋转
    const rotationDiff = targetYRot - currentYRot;
    const smoothRotation = currentYRot + rotationDiff * 0.1;
    
    player.skin.body.rotation.y = smoothRotation;
    player.skin.head.rotation.y = smoothRotation * 0.7; // 头部稍晚于身体转动
    
    // 转身时的重心转移
    player.skin.leftLeg.rotation.x = Math.sin(time * 3) * 0.1;
    player.skin.rightLeg.rotation.x = Math.sin(time * 3 + Math.PI) * 0.1;
  }
}

/**
 * YSM风格挥手动画
 */
export class YsmWaveAnimation extends BaseAnimation {
  private hand: 'left' | 'right';

  constructor(hand: 'left' | 'right' = 'right', speed: number = 1) {
    super(speed, 1);
    this.hand = hand;
  }

  animate(player: PlayerObject, time: number): void {
    const arm = this.hand === 'right' ? player.skin.rightArm : player.skin.leftArm;
    const t = time * this.speed;
    
    // 流畅的挥手动作
    const waveProgress = (t * 2) % 4; // 0-4秒循环
    let armX, armZ, armY;
    
    if (waveProgress < 1) {
      // 抬起手臂
      armX = -0.8 + waveProgress * 0.8; // 从-0.8到0
      armZ = (this.hand === 'right' ? 0.5 : -0.5) * waveProgress;
      armY = (this.hand === 'right' ? 0.2 : -0.2) * waveProgress;
    } else if (waveProgress < 3) {
      // 挥手动作
      const subProgress = waveProgress - 1; // 0-2
      armX = 0;
      armZ = (this.hand === 'right' ? 0.5 : -0.5) + Math.sin(subProgress * Math.PI) * 0.3;
      armY = (this.hand === 'right' ? 0.2 : -0.2) + Math.sin(subProgress * Math.PI * 2) * 0.2;
    } else {
      // 放下手臂
      const subProgress = waveProgress - 3; // 0-1
      armX = 0 - subProgress * 0.8; // 从0到-0.8
      armZ = (this.hand === 'right' ? 0.5 : -0.5) - Math.sin(subProgress * Math.PI) * 0.3;
      armY = (this.hand === 'right' ? 0.2 : -0.2) - Math.sin(subProgress * Math.PI * 2) * 0.2;
    }
    
    arm.rotation.x = armX;
    arm.rotation.z = armZ;
    arm.rotation.y = armY;
    
    // 身体轻微配合动作
    player.skin.body.rotation.y = (this.hand === 'right' ? 1 : -1) * Math.sin(t * 2) * 0.05;
    player.skin.head.rotation.y = (this.hand === 'right' ? 1 : -1) * Math.sin(t * 2) * 0.08;
  }
}

/**
 * 平滑缓动函数 - 让动画更自然
 */
function smoothStep(edge0: number, edge1: number, x: number): number {
  x = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return x * x * (3 - 2 * x);
}

/**
 * 平滑阻尼函数 - 模拟物理惯性
 */
class DampedSpring {
  private target: number = 0;
  private current: number = 0;
  private velocity: number = 0;
  private stiffness: number = 0.2;
  private damping: number = 0.8;
  
  constructor(initialValue: number = 0) {
    this.current = initialValue;
    this.target = initialValue;
  }
  
  setTarget(target: number): void {
    this.target = target;
  }
  
  update(dt: number): number {
    const acceleration = (this.target - this.current) * this.stiffness;
    this.velocity = (this.velocity + acceleration * dt) * this.damping;
    this.current += this.velocity * dt;
    return this.current;
  }
  
  getValue(): number {
    return this.current;
  }
}

/**
 * 自然动画 - 使用物理模拟让动作更流畅
 */
export class NaturalAnimation extends BaseAnimation {
  private parts: Map<string, DampedSpring> = new Map();
  
  constructor(speed: number = 1) {
    super(speed, 1);
  }
  
  protected getPart(name: string, initialValue: number = 0): DampedSpring {
    if (!this.parts.has(name)) {
      this.parts.set(name, new DampedSpring(initialValue));
    }
    return this.parts.get(name)!;
  }

  animate(player: PlayerObject, time: number): void {
    // 使用固定的dt值来保证动画一致性
    const dt = 1/60; // 假设60fps
    
    // 头部自然晃动
    const headY = this.getPart('headY', 0);
    headY.setTarget(Math.sin(time * 0.5) * 0.1);
    player.skin.head.rotation.y = headY.update(dt);
    
    const headX = this.getPart('headX', 0);
    headX.setTarget(Math.sin(time * 0.7) * 0.05);
    player.skin.head.rotation.x = headX.update(dt);
    
    // 手臂自然摆动
    const leftArmX = this.getPart('leftArmX', 0);
    leftArmX.setTarget(Math.sin(time * 0.8) * 0.05);
    player.skin.leftArm.rotation.x = leftArmX.update(dt);
    
    const rightArmX = this.getPart('rightArmX', 0);
    rightArmX.setTarget(Math.sin(time * 0.8 + Math.PI) * 0.05);
    player.skin.rightArm.rotation.x = rightArmX.update(dt);
    
    // 身体轻微摆动
    const bodyX = this.getPart('bodyX', 0);
    bodyX.setTarget(Math.sin(time * 0.4) * 0.02);
    player.skin.body.rotation.x = bodyX.update(dt);
  }
}

/**
 * 自然行走动画 - 使用物理模拟
 */
export class NaturalWalkAnimation extends BaseAnimation {
  private parts: Map<string, DampedSpring> = new Map();
  
  constructor(speed: number = 1, intensity: number = 1) {
    super(speed, intensity);
  }
  
  protected getPart(name: string, initialValue: number = 0): DampedSpring {
    if (!this.parts.has(name)) {
      this.parts.set(name, new DampedSpring(initialValue));
    }
    return this.parts.get(name)!;
  }

  animate(player: PlayerObject, time: number): void {
    const dt = 1/60;
    const t = time * this.speed * 8;
    const i = this.intensity;
    
    // 腿部自然摆动 - 模拟真实步态
    const leftLegX = this.getPart('leftLegX', 0);
    leftLegX.setTarget(Math.sin(t) * 0.8 * i);
    player.skin.leftLeg.rotation.x = leftLegX.update(dt);
    
    const rightLegX = this.getPart('rightLegX', 0);
    rightLegX.setTarget(-Math.sin(t) * 0.8 * i);
    player.skin.rightLeg.rotation.x = rightLegX.update(dt);
    
    // 手臂反向摆动
    const leftArmX = this.getPart('leftArmX', 0);
    leftArmX.setTarget(-Math.sin(t) * 0.6 * i);
    player.skin.leftArm.rotation.x = leftArmX.update(dt);
    
    const rightArmX = this.getPart('rightArmX', 0);
    rightArmX.setTarget(Math.sin(t) * 0.6 * i);
    player.skin.rightArm.rotation.x = rightArmX.update(dt);
    
    // 身体平衡
    const bodyX = this.getPart('bodyX', 0);
    bodyX.setTarget(Math.sin(t * 0.5) * 0.05 * i);
    player.skin.body.rotation.x = bodyX.update(dt);
    
    // 头部轻微跟随
    const headX = this.getPart('headX', 0);
    headX.setTarget(Math.sin(t * 0.3) * 0.03 * i);
    player.skin.head.rotation.x = headX.update(dt);
  }
}

/**
 * 自然挥手动画 - 使用物理模拟
 */
export class NaturalWaveAnimation extends BaseAnimation {
  private hand: 'left' | 'right';
  private parts: Map<string, DampedSpring> = new Map();
  
  constructor(hand: 'left' | 'right' = 'right', speed: number = 1) {
    super(speed, 1);
    this.hand = hand;
  }
  
  protected getPart(name: string, initialValue: number = 0): DampedSpring {
    if (!this.parts.has(name)) {
      this.parts.set(name, new DampedSpring(initialValue));
    }
    return this.parts.get(name)!;
  }

  animate(player: PlayerObject, time: number): void {
    const dt = 1/60;
    const t = time * this.speed;
    const arm = this.hand === 'right' ? player.skin.rightArm : player.skin.leftArm;
    const direction = this.hand === 'right' ? -1 : 1;
    
    // 手臂摆动 - 使用物理模拟
    const armX = this.getPart('armX', arm.rotation.x);
    const targetX = -1.5 + Math.abs(Math.sin(t * 6)) * 0.5;
    armX.setTarget(targetX);
    arm.rotation.x = armX.update(dt);
    
    const armZ = this.getPart('armZ', arm.rotation.z);
    const targetZ = direction * (-0.8 + Math.sin(t * 6) * 0.4);
    armZ.setTarget(targetZ);
    arm.rotation.z = armZ.update(dt);
    
    const armY = this.getPart('armY', arm.rotation.y);
    const targetY = direction * (0.2 + Math.sin(t * 6 + Math.PI/2) * 0.2);
    armY.setTarget(targetY);
    arm.rotation.y = armY.update(dt);
    
    // 身体轻微配合
    const bodyY = this.getPart('bodyY', player.skin.body.rotation.y);
    bodyY.setTarget(direction * 0.05);
    player.skin.body.rotation.y = bodyY.update(dt);
    
    const headY = this.getPart('headY', player.skin.head.rotation.y);
    headY.setTarget(direction * 0.1);
    player.skin.head.rotation.y = headY.update(dt);
  }
}
// 共享类型定义

// ============ 基础类型 ============

export interface Position {
  x: number;
  y: number;
  z: number;
}

export interface Rotation {
  x?: number;
  y?: number;
  z?: number;
}

// ============ 角色相关 ============

export interface Character {
  id: string;
  name: string;
  skin: string;
  position: Position;
  rotation?: Rotation;
  status: CharacterStatus;
}

export type CharacterStatus = 'idle' | 'talking' | 'walking' | 'animating';

export interface CreateCharacterRequest {
  id: string;
  name: string;
  skin: string;
  position?: Position;
  rotation?: Rotation;
}

export interface UpdateCharacterRequest {
  name?: string;
  skin?: string;
  position?: Position;
  rotation?: Rotation;
}

// ============ 动画相关 ============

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
  | 'celebrate';

export interface AnimationParams {
  duration?: number;
  intensity?: number;
  hand?: 'left' | 'right';
  count?: number;
  target?: string | Position;
  height?: number;
}

export interface AnimationCommand {
  characterId: string;
  action: AnimationAction;
  params?: AnimationParams;
  delay?: number;
  sync?: boolean;
}

export interface BatchAnimationRequest {
  animations: AnimationCommand[];
}

export interface StopAnimationRequest {
  characterId: string;
  immediate?: boolean;
}

// ============ 场景相关 ============

export type SceneBackground = 
  | 'living_room'
  | 'studio'
  | 'outdoor'
  | 'office'
  | 'custom';

export type LightingType = 'warm' | 'cool' | 'neutral' | 'dramatic';

export interface CameraSettings {
  position: Position;
  target: Position;
}

export interface SceneSettings {
  background: SceneBackground;
  lighting?: LightingType;
  camera?: CameraSettings;
}

export interface CameraControlRequest {
  action: 'focus' | 'move' | 'reset';
  target?: string | Position;
  transition?: number;
}

// ============ 对话相关 ============

export type EmotionType = 
  | 'neutral'
  | 'happy'
  | 'sad'
  | 'excited'
  | 'thinking'
  | 'surprised';

export interface DialogueEvent {
  speaker: string;
  text: string;
  emotion?: EmotionType;
  duration: number;
}

// ============ WebSocket消息 ============

export type WSMessageType = 
  | 'animation_command'
  | 'animation_state'
  | 'character_update'
  | 'scene_update'
  | 'dialogue_event';

export interface WSMessage {
  type: WSMessageType;
  [key: string]: any;
}

export interface AnimationCommandMessage extends WSMessage {
  type: 'animation_command';
  characterId: string;
  action: AnimationAction;
  params?: AnimationParams;
}

export interface AnimationStateMessage extends WSMessage {
  type: 'animation_state';
  characterId: string;
  action: AnimationAction;
  progress: number;
}

export interface CharacterUpdateMessage extends WSMessage {
  type: 'character_update';
  characterId: string;
  state: CharacterStatus;
}

// ============ API响应 ============

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface CharacterResponse {
  id: string;
  name: string;
  status: CharacterStatus;
}

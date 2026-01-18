import {
  Character,
  CharacterState,
  CharacterStatus,
  CreateCharacterRequest,
  UpdateCharacterRequest,
  Position
} from '../types';
import { WebSocketService } from './WebSocketService';

export class CharacterService {
  private characters: Map<string, CharacterState> = new Map();
  private wsService: WebSocketService;

  constructor(wsService: WebSocketService) {
    this.wsService = wsService;
  }

  createCharacter(request: CreateCharacterRequest): CharacterState {
    const character: CharacterState = {
      id: request.id,
      name: request.name,
      skin: request.skin,
      position: request.position || { x: 0, y: 0, z: 0 },
      rotation: request.rotation || { y: 0 },
      status: 'idle'
    };

    this.characters.set(request.id, character);

    // 广播角色创建事件
    this.wsService.broadcast({
      type: 'character_update',
      action: 'create',
      character
    });

    return character;
  }

  getCharacter(id: string): CharacterState | undefined {
    return this.characters.get(id);
  }

  getAllCharacters(): CharacterState[] {
    return Array.from(this.characters.values());
  }

  updateCharacter(id: string, updates: UpdateCharacterRequest): CharacterState | null {
    const character = this.characters.get(id);
    if (!character) {
      return null;
    }

    if (updates.name) character.name = updates.name;
    if (updates.skin) character.skin = updates.skin;
    if (updates.position) character.position = updates.position;
    if (updates.rotation) character.rotation = updates.rotation;

    this.characters.set(id, character);

    // 广播角色更新事件
    this.wsService.broadcast({
      type: 'character_update',
      action: 'update',
      character
    });

    return character;
  }

  updateCharacterStatus(id: string, status: CharacterStatus): void {
    const character = this.characters.get(id);
    if (character) {
      character.status = status;
      this.characters.set(id, character);

      this.wsService.broadcast({
        type: 'character_update',
        characterId: id,
        state: status
      });
    }
  }

  deleteCharacter(id: string): boolean {
    const deleted = this.characters.delete(id);
    
    if (deleted) {
      this.wsService.broadcast({
        type: 'character_update',
        action: 'delete',
        characterId: id
      });
    }

    return deleted;
  }

  characterExists(id: string): boolean {
    return this.characters.has(id);
  }
}

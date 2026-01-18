import { Router, Request, Response } from 'express';
import { CharacterService } from '../services/CharacterService';
import { CreateCharacterRequest, UpdateCharacterRequest } from '../types';

export function createCharacterRoutes(characterService: CharacterService): Router {
  const router = Router();

  // 创建角色
  router.post('/', (req: Request, res: Response) => {
    try {
      const request: CreateCharacterRequest = req.body;
      
      if (!request.id || !request.name || !request.skin) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: id, name, skin'
        });
      }

      if (characterService.characterExists(request.id)) {
        return res.status(409).json({
          success: false,
          error: `Character with id "${request.id}" already exists`
        });
      }

      const character = characterService.createCharacter(request);
      res.status(201).json({
        success: true,
        character: {
          id: character.id,
          name: character.name,
          status: character.status
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to create character'
      });
    }
  });

  // 获取所有角色
  router.get('/', (_req: Request, res: Response) => {
    const characters = characterService.getAllCharacters();
    res.json({
      success: true,
      characters
    });
  });

  // 获取单个角色
  router.get('/:id', (req: Request, res: Response) => {
    const character = characterService.getCharacter(req.params.id);
    
    if (!character) {
      return res.status(404).json({
        success: false,
        error: 'Character not found'
      });
    }

    res.json({
      success: true,
      character
    });
  });

  // 更新角色
  router.patch('/:id', (req: Request, res: Response) => {
    const updates: UpdateCharacterRequest = req.body;
    const character = characterService.updateCharacter(req.params.id, updates);
    
    if (!character) {
      return res.status(404).json({
        success: false,
        error: 'Character not found'
      });
    }

    res.json({
      success: true,
      character
    });
  });

  // 删除角色
  router.delete('/:id', (req: Request, res: Response) => {
    const deleted = characterService.deleteCharacter(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Character not found'
      });
    }

    res.json({
      success: true,
      message: 'Character deleted'
    });
  });

  return router;
}

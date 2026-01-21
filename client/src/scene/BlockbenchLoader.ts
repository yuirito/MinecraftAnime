import * as THREE from 'three';

interface BlockbenchFace {
  uv: number[];
  texture: string;
  rotation?: number;
}

interface BlockbenchElement {
  from: [number, number, number];
  to: [number, number, number];
  rotation?: {
    angle: number;
    axis: 'x' | 'y' | 'z';
    origin: [number, number, number];
  };
  faces: {
    north?: BlockbenchFace;
    south?: BlockbenchFace;
    east?: BlockbenchFace;
    west?: BlockbenchFace;
    up?: BlockbenchFace;
    down?: BlockbenchFace;
  };
}

interface BlockbenchModel {
  credit?: string;
  textures: Record<string, string>;
  elements: BlockbenchElement[];
  groups?: any[];
}

/**
 * Blockbench JSON 模型加载器
 * 用于加载从 blockmodels.com 或 Blockbench 导出的 JSON 模型
 */
export class BlockbenchLoader {
  private textureLoader: THREE.TextureLoader;

  constructor() {
    this.textureLoader = new THREE.TextureLoader();
  }

  /**
   * 加载 Blockbench 模型
   * @param jsonPath JSON 模型文件路径
   * @param texturePath 纹理图片路径
   * @returns THREE.Group 包含所有模型元素的组
   */
  async load(jsonPath: string, texturePath: string): Promise<THREE.Group> {
    const response = await fetch(jsonPath);
    const modelData: BlockbenchModel = await response.json();

    const texture = await this.loadTexture(texturePath);
    
    const group = new THREE.Group();
    group.name = 'blockbench-model';
    
    modelData.elements.forEach((element, index) => {
      const mesh = this.createElement(element, texture);
      mesh.name = `element-${index}`;
      group.add(mesh);
    });

    // 将模型中心化
    const box = new THREE.Box3().setFromObject(group);
    const center = box.getCenter(new THREE.Vector3());
    group.position.sub(center);

    console.log(`Loaded Blockbench model: ${modelData.credit || 'Unknown'}`);
    console.log(`Elements: ${modelData.elements.length}`);
    
    return group;
  }

  private async loadTexture(path: string): Promise<THREE.Texture> {
    return new Promise((resolve, reject) => {
      this.textureLoader.load(
        path,
        (texture) => {
          // 使用最近邻过滤保持像素风格
          texture.magFilter = THREE.NearestFilter;
          texture.minFilter = THREE.NearestFilter;
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.wrapS = THREE.RepeatWrapping;
          texture.wrapT = THREE.RepeatWrapping;
          resolve(texture);
        },
        undefined,
        (error) => {
          console.error('Failed to load texture:', error);
          reject(error);
        }
      );
    });
  }

  private createElement(element: BlockbenchElement, texture: THREE.Texture): THREE.Mesh {
    const [x1, y1, z1] = element.from;
    const [x2, y2, z2] = element.to;

    const width = Math.abs(x2 - x1);
    const height = Math.abs(y2 - y1);
    const depth = Math.abs(z2 - z1);

    // 创建立方体几何体
    const geometry = new THREE.BoxGeometry(
      Math.max(width, 0.01),
      Math.max(height, 0.01),
      Math.max(depth, 0.01)
    );

    // 为每个面创建材质
    const materials = this.createFaceMaterials(element.faces, texture);

    const mesh = new THREE.Mesh(geometry, materials);

    // 设置位置（Blockbench 坐标转换）
    mesh.position.set(
      (x1 + x2) / 2,
      (y1 + y2) / 2,
      (z1 + z2) / 2
    );

    // 处理旋转
    if (element.rotation) {
      this.applyRotation(mesh, element.rotation);
    }

    return mesh;
  }

  private applyRotation(
    mesh: THREE.Mesh,
    rotation: NonNullable<BlockbenchElement['rotation']>
  ): void {
    const { angle, axis, origin } = rotation;
    const pivot = new THREE.Vector3(origin[0], origin[1], origin[2]);
    const radians = THREE.MathUtils.degToRad(angle);

    // 相对于原点旋转
    mesh.position.sub(pivot);

    const axisVector = new THREE.Vector3(
      axis === 'x' ? 1 : 0,
      axis === 'y' ? 1 : 0,
      axis === 'z' ? 1 : 0
    );

    mesh.position.applyAxisAngle(axisVector, radians);
    mesh.rotateOnAxis(axisVector, radians);

    mesh.position.add(pivot);
  }

  private createFaceMaterials(
    faces: BlockbenchElement['faces'],
    texture: THREE.Texture
  ): THREE.Material[] {
    // Three.js BoxGeometry 面的顺序: +X, -X, +Y, -Y, +Z, -Z
    // 对应 Blockbench: east, west, up, down, south, north
    const faceOrder: (keyof BlockbenchElement['faces'])[] = [
      'east', 'west', 'up', 'down', 'south', 'north'
    ];

    return faceOrder.map((faceName) => {
      const face = faces[faceName];
      
      if (!face) {
        // 如果没有这个面，创建透明材质
        return new THREE.MeshBasicMaterial({ 
          transparent: true, 
          opacity: 0,
          side: THREE.DoubleSide
        });
      }

      // 克隆纹理以便独立设置 UV
      const faceTexture = texture.clone();
      faceTexture.needsUpdate = true;

      const material = new THREE.MeshLambertMaterial({
        map: faceTexture,
        transparent: true,
        side: THREE.DoubleSide,
        alphaTest: 0.1
      });

      // 设置 UV 坐标
      if (face.uv && face.uv.length === 4) {
        let [u1, v1, u2, v2] = face.uv;
        
        // Blockbench UV 是基于 16x16 的，需要归一化
        // 纹理坐标转换
        const texWidth = 16;
        const texHeight = 16;
        
        faceTexture.offset.set(
          Math.min(u1, u2) / texWidth,
          1 - Math.max(v1, v2) / texHeight
        );
        faceTexture.repeat.set(
          Math.abs(u2 - u1) / texWidth,
          Math.abs(v2 - v1) / texHeight
        );
      }

      return material;
    });
  }
}

import type { Model } from "../../graphics/Model.js"
import type { ModelRenderer } from "../../graphics/ModelRenderer.js"
import type { ShaderProgram } from "../../graphics/ShaderProgram.js"
import { Matrix4 } from "../../math/Matrix4.js"

export class Tile {
    public static tiles: Tile[] = []

    public static readonly AIR = 0
    public static readonly WALL = 1
    public static readonly FLOOR = 2
    public static readonly CEILING = 3
    
    public readonly id: number
    public model: Model
    public texture: WebGLTexture

    private readonly modelMatrix: Matrix4 = new Matrix4()

    constructor(id: number, model: Model, texture: WebGLTexture) {
        this.id = id
        this.model = model
        this.texture = texture

        Tile.tiles[id] = this
    }

    public render(gl: WebGL2RenderingContext, shader: ShaderProgram, modelRenderer: ModelRenderer,x: number, y: number, z: number, rotationX: number = 0, rotationY: number = 0, rotationZ: number = 0) {
        const bounds = this.model.bounds

        const sizeX = bounds.size[0]
        const sizeY = bounds.size[1]

        const centerX = (bounds.min[0] + bounds.max[0]) * 0.5
        const centerY = (bounds.min[1] + bounds.max[1]) * 0.5
        const centerZ = (bounds.min[2] + bounds.max[2]) * 0.5

        const cellSize = sizeX
        const halfCell = cellSize * 0.5

        let offsetX = 0
        let offsetZ = 0

        if(this.id === Tile.WALL) {
            offsetX = Math.sin(rotationY) * halfCell
            offsetZ = Math.cos(rotationY) * halfCell
        }

        let positionY = y * sizeY + centerY
        if(this.id === Tile.FLOOR) {
            positionY = y * sizeY
        }
        if(this.id === Tile.CEILING) {
            positionY = y * sizeY
        }

        const modelMatrix = this.modelMatrix
        modelMatrix.identity()
        modelMatrix.setTranslation((x + 0.5) * cellSize + offsetX, positionY, (z + 0.5) * cellSize + offsetZ)
        modelMatrix.multiply(new Matrix4().setRotationY(rotationY))
        modelMatrix.multiply(new Matrix4().setRotationX(rotationX))
        modelMatrix.multiply(new Matrix4().setRotationZ(rotationZ))
        modelMatrix.multiply(new Matrix4().setTranslation(-centerX, -centerY, -centerZ))

        shader.setMatrix4('uModel', modelMatrix.elements)

        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, this.texture)

        shader.setInt('uTexture', 0)
        shader.setBoolean('useTexture', true)

        modelRenderer.render(this.model)
    }
}
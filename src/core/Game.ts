import { ShaderProgram } from "../graphics/ShaderProgram.js"
import { Tessellator } from "../graphics/Tessellator.js"
import { GameLoop } from "./GameLoop.js"
import { Texture } from "../graphics/Texture.js"
import { Camera } from "../graphics/Camera.js"
import { Vector3 } from "../math/Vector3.js"
import { Matrix4 } from "../math/Matrix4.js"
import type { Model } from "../graphics/Model.js"
import { OBJLoader } from "../graphics/OBJLoader.js"
import { WallTile } from "../dungeon/tile/WallTile.js"
import { Dungeon } from "../dungeon/Dungeon.js"
import { InputManager } from "../input/InputManager.js"
import { Font } from "../graphics/Font.js"
import { Device } from "../utils/Device.js"
import { Renderer } from "../graphics/Renderer.js"

import modelVertexSource from "../../shaders/model.vert?raw"
import modelFragmentSource from "../../shaders/model.frag?raw"

import guiFragmentSource from "../../shaders/gui.frag?raw"
import guiVertexSource from "../../shaders/gui.vert?raw"
import { FloorTile } from "../dungeon/tile/FloorTile.js"
import { CeilingTile } from "../dungeon/tile/CeilingTile.js"

export class Game {
    private gl: WebGL2RenderingContext
    private renderer!: Renderer
    
    private camera: Camera
    private model: Matrix4

    private input: InputManager

    private loop: GameLoop
    private t: Tessellator
    private modelShader: ShaderProgram
    private guiShader: ShaderProgram
    private texture: Texture
    private atlas: WebGLTexture | null = null
    private font!: Font
    private fontTexture: WebGLTexture | null = null

    private dungeon!: Dungeon
    private wallModel: Model | null = null
    private wallTexture: WebGLTexture | null = null
    private floorModel: Model | null = null
    private floorTexture: WebGLTexture | null = null

    constructor(private canvas: HTMLCanvasElement) {
        const gl = canvas.getContext('webgl2')
        if(!gl) {
            throw new Error('WebGL 2 is not supported')
        }

        const joystick = document.getElementById('joystick')!
        const joystickThumb = document.getElementById('joystick-thumb')!

        canvas.width = window.innerWidth
        canvas.height = window.innerHeight

        this.gl = gl

        this.loop = new GameLoop(this.tick, this.render)
        this.modelShader = new ShaderProgram(gl, modelVertexSource, modelFragmentSource)
        this.guiShader = new ShaderProgram(gl, guiVertexSource, guiFragmentSource)
        this.t = new Tessellator(gl)
        this.texture = new Texture(gl)

        this.camera = new Camera(new Vector3(5, 2, 2), 70, this.gl.canvas.width / this.gl.canvas.height)
        this.model = new Matrix4()
        this.input = new InputManager(canvas, joystick, joystickThumb)

        canvas.addEventListener('click', () => {
            canvas.requestPointerLock()
        })

        window.addEventListener('resize', () => {
            this.resize()
        })

        this.dungeon = new Dungeon(10, 1, 10)
        this.renderer = new Renderer(gl, this.dungeon, this.modelShader)
        this.resize()
    }

    public async start(): Promise<void> {
        this.atlas = await this.texture.loadTexture(`${import.meta.env.BASE_URL}textures/gui.png`)
        this.fontTexture = await this.texture.loadTexture(`${import.meta.env.BASE_URL}textures/font.png`)
        this.floorModel = await OBJLoader.load(`${import.meta.env.BASE_URL}models/floor/floor.obj`)
        this.floorTexture = await this.texture.loadTexture(`${import.meta.env.BASE_URL}models/floor/floor.png`)
        this.wallModel = await OBJLoader.load(`${import.meta.env.BASE_URL}models/wall/wall.obj`)
        this.wallTexture = await this.texture.loadTexture(`${import.meta.env.BASE_URL}models/wall/wall.png`)
        new WallTile(this.wallModel, this.wallTexture)
        new CeilingTile(this.wallModel, this.wallTexture)
        new FloorTile(this.floorModel, this.floorTexture)
        this.font = new Font(this.gl, this.t, this.guiShader, this.fontTexture)
        this.dungeon.generate()
        this.renderer.setModel(this.wallModel)
        this.renderer.setModel(this.floorModel)
        this.loop.start()
    }

    public stop(): void {
        this.loop.stop()

        this.renderer.dispose()

        this.modelShader.dispose()
        this.guiShader.dispose()
        this.texture.dispose()
    }

    private tick = (deltaTime: number): void => {
        this.updateCamera(deltaTime)
    }

    private render = (): void => {
        const gl = this.gl

        if(!this.atlas || !this.fontTexture) return

        this.modelShader.bind()
        this.modelShader.setMatrix4('uModel', this.model.elements)
        this.modelShader.setMatrix4('uView', this.camera.getViewMatrix().elements)
        this.modelShader.setMatrix4('uProjection', this.camera.getProjectionMatrix().elements)
        this.modelShader.setBoolean('useLighting', true)
        this.modelShader.setVector3('uFogColor', 0.0, 0.0, 0.0)
        this.modelShader.setFloat('uFogStart', 0.0)
        this.modelShader.setFloat('uFogEnd', 8.0)

        this.renderer.render()

        gl.disable(gl.DEPTH_TEST)
        gl.disable(gl.CULL_FACE)

        this.guiShader.bind()
        if(Device.isMobile()) {
            this.font.drawText('Estas usando la version movil!', 10, 10, 2, 0, 1, 0.3)
            this.font.drawText('puede que tengas problemas', 10, 30, 2, 1, 1, 1)
            this.font.drawText('con la camara!', 10, 50, 2, 1, 1, 1)
        }

        this.guiShader.unbind()
        gl.enable(gl.CULL_FACE)
        gl.enable(gl.DEPTH_TEST)

        this.modelShader.unbind()
    }

    private resize(): void {
        const canvas = this.gl.canvas as HTMLCanvasElement
        const dpr = Math.min(window.devicePixelRatio || 1, 2)

        canvas.width = canvas.clientWidth * dpr
        canvas.height = canvas.clientHeight * dpr

        this.renderer.resize(canvas.width, canvas.height)

        this.camera.updateProjection(canvas.width / canvas.height)
    }

    private getSpriteUV(col: number, row: number) {
        const spriteSize = 16
        const atlasSize = 256

        const u0 = col * (spriteSize / atlasSize)
        const v0 = 1.0 - (row * (spriteSize / atlasSize))
        const u1 = u0 +  (spriteSize / atlasSize)
        const v1 = 1.0 - ((row + 1) * (spriteSize / atlasSize))

        return {u0, v0, u1, v1}
    }

    private updateCamera(deltaTime: number): void {
        const speed = 5.0 * deltaTime
        const forward = this.camera.getForward()

        forward.y = 0
        forward.normalizer()

        const right = new Vector3(-forward.z, 0, forward.x)

        let moveForward = 0
        let moveRight = 0

        const mouse = this.input.getMouseDelta()
        if(document.pointerLockElement === this.canvas) {
            this.camera.rotate(mouse.x, mouse.y)
        }

        const touchDelta = this.input.getTouchDelta()
        this.camera.rotate(touchDelta.x, touchDelta.y)

        if(this.input.isKeyDown('KeyW')) 
            moveForward += 1
        
        if(this.input.isKeyDown('KeyS')) 
            moveForward -= 1
        
        if(this.input.isKeyDown('KeyA')) 
            moveRight -= 1
        
        if(this.input.isKeyDown('KeyD')) 
            moveRight += 1
        
        const touch = this.input.getTouchMovement()

        moveRight += touch.x
        moveForward -= touch.y

        const length = Math.sqrt(moveForward * moveForward + moveRight * moveRight)
        if(length > 1) {
            moveForward /= length
            moveRight /= length
        }

        this.camera.position.add(forward.multiply(moveForward * speed))
        this.camera.position.add(right.multiply(moveRight * speed))

        if(this.input.isKeyDown('Space')) {
            this.camera.position.y += speed
        }
        if(this.input.isKeyDown('ShiftLeft')) {
            this.camera.position.y -= speed
        }

        this.camera.updateView()
    }
}
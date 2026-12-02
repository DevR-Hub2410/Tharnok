import type { Dungeon } from "../dungeon/Dungeon.js"
import { DungeonRenderer } from "../dungeon/DungeonRenderer.js"
import { Model } from "./Model.js"
import { ModelRenderer } from "./ModelRenderer.js"
import type { ShaderProgram } from "./ShaderProgram.js"
import type { Tessellator } from "./Tessellator.js"

export class Renderer {
    private gl: WebGL2RenderingContext
    private model: Model | null = null

    public modelRenderer: ModelRenderer
    private dungeonRenderer: DungeonRenderer

    constructor(gl: WebGL2RenderingContext, dungeon: Dungeon, shader: ShaderProgram) {
        this.gl = gl

        this.model = new Model()
        this.modelRenderer = new ModelRenderer(gl)
        this.dungeonRenderer = new DungeonRenderer(gl, dungeon, this.modelRenderer, shader)
        this.init()
    }

    private init(): void {
        const gl = this.gl

        gl.enable(gl.DEPTH_TEST)
        gl.depthFunc(gl.LEQUAL)

        gl.enable(gl.CULL_FACE)
        gl.cullFace(gl.BACK)
        gl.frontFace(gl.CCW)

        gl.enable(gl.BLEND)
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

        gl.clearColor(0, 0, 0, 1)
    }

    public clear(): void {
        const gl = this.gl

        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    }

    public render(): void {
        this.clear()

        this.dungeonRenderer.render()
    }

    public setModel(model: Model): void {
        if(this.model === model) return
        if(this.model) {
            this.modelRenderer.dispose(model)
        }

        this.model = model
        this.modelRenderer.upload(this.model)
    }

    public resize(width: number, height: number): void {
        this.gl.viewport(0, 0, width, height)
    }

    public dispose(): void {
        if(this.model) {
            this.modelRenderer.dispose(this.model)
            this.model = null
        }
    }

}
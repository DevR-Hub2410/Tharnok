import type { Model } from "./Model.js"

export class ModelRenderer {
    private gl: WebGL2RenderingContext

    constructor(gl: WebGL2RenderingContext) {
        this.gl = gl
    }

    public upload(model: Model): void {
        const gl = this.gl

        this.dispose(model)

        if(model.vertices.length === 0) return

        const vao = gl.createVertexArray()
        const vbo = gl.createBuffer()

        if(!vao || !vbo) {
            if(vao) gl.deleteVertexArray(vao)
            if(vbo) gl.deleteBuffer(vbo)

            throw new Error('Failed to create model buffers')
        }

        const vertexData = new Float32Array(model.vertices.length * 8)
        let offset = 0

        for(const vertex of model.vertices) {
            const [x, y, z] = vertex.position
            const [nx, ny, nz] = vertex.normal
            const [u, v] = vertex.uv

            vertexData[offset++] = x
            vertexData[offset++] = y
            vertexData[offset++] = z

            vertexData[offset++] = nx
            vertexData[offset++] = ny
            vertexData[offset++] = nz

            vertexData[offset++] = u
            vertexData[offset++] = v
        }

        gl.bindVertexArray(vao)
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo)

        gl.bufferData(gl.ARRAY_BUFFER, vertexData, gl.STATIC_DRAW)

        const stride = 8 * Float32Array.BYTES_PER_ELEMENT

        gl.enableVertexAttribArray(0)
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0)

        gl.enableVertexAttribArray(1)
        gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 3 * Float32Array.BYTES_PER_ELEMENT)

        gl.enableVertexAttribArray(2)
        gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 6 * Float32Array.BYTES_PER_ELEMENT)

        gl.bindBuffer(gl.ARRAY_BUFFER, null)
        gl.bindVertexArray(null)

        model.vao = vao
        model.vbo = vbo
        model.vertexCount = model.vertices.length
    }

    public render(model: Model): void {
        const gl = this.gl

        if(!model.vao || model.vertexCount === 0) return

        gl.bindVertexArray(model.vao)
        gl.drawArrays(gl.TRIANGLES, 0, model.vertexCount)
        gl.bindVertexArray(null)
    }

    public dispose(model: Model): void {
        const gl = this.gl

        if(model.vao) {
            gl.deleteVertexArray(model.vao)
            model.vao = null
        }

        if(model.vbo) {
            gl.deleteBuffer(model.vbo)
            model.vbo = null
        }

        model.vertexCount = 0
    }

    public disposeAll(models: Model[]): void {
        for(const model of models) {
            this.dispose(model)
        }
    }
    
}
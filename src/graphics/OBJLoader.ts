import { Model, type ModelVertex } from "./Model.js";

interface FaceVertex {
    position: number
    uv: number
    normal: number
}

export class OBJLoader {
    public static async load(path: string): Promise<Model> {
        const response = await fetch(path)
        if(!response.ok) {
            throw new Error(`Could not load OBJ: ${path}`)
        }
        const source = await response.text()

        return this.parse(source)
    }

    public static parse(source: string): Model {
        const positions: number[][] = []
        const texCoords: number[][] = []
        const normals: number[][] = []

        const model = new Model()

        const lines = source.split(/\r?\n/)

        for(let lineNumber = 0; lineNumber < lines.length; lineNumber++) {
            let line = lines[lineNumber]!.trim()
            if(!line || line.startsWith('#')) continue

            const commentIndex = line.indexOf('#')
            if(commentIndex !== -1) {
                line = line.substring(0, commentIndex).trim()
            }
            if(!line) continue

            const parts = line.split(/\s+/)
            const command = parts[0]

            switch(command) {
                case 'v': {
                    if(parts.length < 4) {
                        throw new Error(`Invalid vertex at line: ${lineNumber + 1}`)
                    }
                    positions.push([this.parseNumber(parts[1]!, lineNumber), this.parseNumber(parts[2]!, lineNumber), this.parseNumber(parts[3]!, lineNumber)])
                    break
                }
                case 'vt': {
                    if(parts.length < 3) {
                        throw new Error(`Invalid texture coordinates at line: ${lineNumber + 1}`)
                    }
                    texCoords.push([this.parseNumber(parts[1]!, lineNumber), this.parseNumber(parts[2]!, lineNumber)])
                    break
                }
                case 'vn': {
                    if(parts.length < 4) {
                        throw new Error(`Invalid normal at line: ${lineNumber + 1}`)
                    }
                    normals.push([this.parseNumber(parts[1]!, lineNumber), this.parseNumber(parts[2]!, lineNumber), this.parseNumber(parts[3]!, lineNumber)])
                    break
                }
                case 'f': {
                    if(parts.length < 4) {
                        throw new Error(`Invalid face at line: ${lineNumber + 1}`)
                    }
                    const face: FaceVertex[] = []
                    
                    for(let i = 1; i < parts.length; i++) {
                        const indices = parts[i]!.split('/')

                        face.push({position: this.getIndex(indices[0]!, positions.length, lineNumber), uv: indices[1] ? this.getIndex(indices[1], texCoords.length, lineNumber) : -1, normal: indices[2]! ? this.getIndex(indices[2], normals.length, lineNumber) : -1})
                    }

                    const p0 = positions[face[0]!.position]!
                    const p1 = positions[face[1]!.position]!
                    const p2 = positions[face[2]!.position]!

                    const ax = p1[0]! - p0[0]!
                    const ay = p1[1]! - p0[1]!
                    const az = p1[2]! - p0[2]!

                    const bx = p2[0]! - p0[0]!
                    const by = p2[1]! - p0[1]!
                    const bz = p2[2]! - p0[2]!

                    let nx = ay * bz - az * by
                    let ny = az * bx - ax * bz
                    let nz = ax * by - ay * bx

                    const length = Math.sqrt(nx * nx + ny * ny + nz * nz)

                    if(length > 0) {
                        nx /= length
                        ny /= length
                        nz /= length
                    }
                    for(let i = 1; i < face.length - 1; i++) {
                        this.addVertex(model, face[0]!, positions, texCoords, normals, nx, ny, nz)
                        this.addVertex(model, face[i]!, positions, texCoords, normals, nx, ny, nz)
                        this.addVertex(model, face[i + 1]!, positions, texCoords, normals, nx, ny, nz)
                    }
                    break
                }
            }
        }
        model.calculateBounds()
        return model
    }

    private static addVertex(model: Model, vertex: FaceVertex, positions: number[][], texCoords: number[][], normals: number[][], nx: number, ny: number, nz: number): void {
        const position = positions[vertex.position]!
        const uv = vertex.uv >= 0 ? texCoords[vertex.uv]! : undefined
        const normal = vertex.normal >= 0 ? normals[vertex.normal]! : undefined

        const modelVertex: ModelVertex = {
            position: [position[0]!, position[1]!, position[2]!],
            uv: uv ? [uv[0]!, uv[1]!] : [0, 0],
            normal: normal ? [normal[0]!, normal[1]!, normal[2]!] : [nx, ny, nz]
        }

        model.vertices.push(modelVertex)
    }

    private static parseNumber(value: string, lineNumber: number): number {
        const number = Number(value)
        if(!Number.isFinite(number)) {
            throw new Error(`Invalid number at line: ${lineNumber + 1}: ${value}`)
        }

        return number
    }

    private static getIndex(value: string, length: number, lineNumber: number): number {
        const index = Number(value)
        if(!Number.isInteger(index) || index === 0) {
            throw new Error(`Invalid OBJ index at line: ${lineNumber + 1}: ${value}`)
        }

        const resolved = index > 0 ? index - 1 : length + index
        if(resolved < 0 || resolved >= length) {
            throw new Error(`OBJ index out of range at line: ${lineNumber + 1}: ${value}`)
        }

        return resolved
    }
}
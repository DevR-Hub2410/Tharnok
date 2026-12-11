import type { ModelRenderer } from "../graphics/ModelRenderer.js";
import type { ShaderProgram } from "../graphics/ShaderProgram.js";
import type { Dungeon } from "./Dungeon.js";
import { Tile } from "./tile/Tile.js";

export class DungeonRenderer {
    private dungeon: Dungeon
    private gl: WebGL2RenderingContext
    private modelRenderer: ModelRenderer
    private shader: ShaderProgram

    constructor(gl: WebGL2RenderingContext, dungeon: Dungeon, modelRenderer: ModelRenderer, shader: ShaderProgram) {
        this.gl = gl
        this.dungeon = dungeon
        this.modelRenderer = modelRenderer
        this.shader = shader
    }

    public render(): void {
        const NORTH = 0
        const EAST = Math.PI / 2
        const SOUTH = Math.PI
        const WEST = -Math.PI / 2

        const UP = Math.PI / 2
        const DOWN = -Math.PI / 2
        for(let x = 0; x < this.dungeon.width; x++) {
            for(let y = 0; y <= this.dungeon.height; y++) {
                for(let z = 0; z < this.dungeon.depth; z++) {
                    const id = this.dungeon.getTile(x, y, z)
                    if(id === Tile.AIR) continue

                    const tile = Tile.tiles[id]
                    if(!tile) continue

                    let rotationX = 0
                    let rotationY = 0
                    let rotationZ = 0 

                    switch(id) {
                        case Tile.WALL:
                            if (x === 0) {
                                rotationY = EAST
                            } else if (x === 2) {
                                rotationY = WEST
                            }
                            break
                        case Tile.FLOOR:
                            rotationX = DOWN
                            break
                        case Tile.CEILING:
                            rotationX = UP
                            break
                    }

                    tile.render(this.gl, this.shader, this.modelRenderer, x, y, z, rotationX, rotationY, rotationZ)
                }
            }
        }

        
    }
}
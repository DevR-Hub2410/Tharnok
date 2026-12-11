import type { Model } from "../graphics/Model.js"
import { Tile } from "./tile/Tile.js"

export class Dungeon {
    public width: number
    public height: number
    public depth: number

    public tiles: number[][][]

    constructor(width: number, height: number, depth: number) {
        this.width = width
        this.height = height
        this.depth = depth

        this.tiles = []

        for(let x = 0; x < width; x++) {
            this.tiles[x] = []
            for(let y = 0; y <= height; y++) {
                this.tiles[x]![y] = []
                for(let z = 0; z < depth; z++) {
                    this.tiles[x]![y]![z] = Tile.AIR
                }
            }
        }

        this.generate()
    }

    public getIndex(x: number, y: number, z: number): number {
        return (y * this.depth + z) * this.width + x
    }

    public isValidPosition(x: number, y: number, z: number): boolean {
        return (x >= 0 && x < this.width && y >= 0 && y <= this.height && z >= 0 && z < this.depth)
    }

    public getTile(x: number, y: number, z: number): number {
        if(!this.isValidPosition(x, y, z)) {
            return Tile.AIR
        }

        return this.tiles[x]![y]![z]!
    }

    public setTile(x: number, y: number, z: number, id: number): void {
        if(!this.isValidPosition(x, y, z)) {
            return
        }

        this.tiles[x]![y]![z]! = id
    }

    /* public generate(): void {
        for (let x = 0; x < this.width; x++) {
            for (let z = 0; z < this.depth; z++) {
                if (x !== 0 && x !== this.width - 1 && z !== 0 && z !== this.depth - 1) {
                    this.setTile(x, 0, z, Tile.FLOOR)
                    this.setTile(x, this.height, z, Tile.CEILING)
                }
            }
        }

        for (let x = 0; x < this.width; x++) {
            for (let y = 0; y < this.height; y++) {
                if (x !== 0 && x !== this.width - 1) {
                    this.setTile(x, y, 0, Tile.WALL)
                    this.setTile(x, y, this.depth - 1, Tile.WALL)
                }
            }
        }

        for (let z = 0; z < this.depth; z++) {
            for (let y = 0; y < this.height; y++) {
                if (z !== 0 && z !== this.depth - 1) {
                    this.setTile(0, y, z, Tile.WALL)
                    this.setTile(this.width - 1, y, z, Tile.WALL)
                }
            }
        }
    } */

   public generate(): void {
        for(let z = 0; z < this.depth; z++) {
            this.setTile(1, 0, z, Tile.FLOOR)
            this.setTile(1, 1, z, Tile.CEILING)
            this.setTile(0, 0, z, Tile.WALL)
            this.setTile(2, 0, z, Tile.WALL)
        }
    }
}
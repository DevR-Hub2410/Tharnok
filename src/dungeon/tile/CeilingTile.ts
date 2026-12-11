import type { Model } from "../../graphics/Model.js";
import { Tile } from "./Tile.js";

export class CeilingTile extends Tile {
    public static readonly ID = 3

    constructor(model: Model, texture: WebGLTexture) {
        super(CeilingTile.ID, model, texture)
    }
}
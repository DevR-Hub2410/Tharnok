import type { Model } from "../../graphics/Model.js";
import { Tile } from "./Tile.js";

export class FloorTile extends Tile {
    public static readonly ID = 2

    constructor(model: Model, texture: WebGLTexture) {
        super(FloorTile.ID, model, texture)
    }
}
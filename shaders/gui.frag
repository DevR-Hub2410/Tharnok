#version 300 es

precision mediump float;

in vec4 vColor;
in vec2 vTexCoords;

uniform sampler2D uTexture;

out vec4 fragColor;

void main()
{
    vec4 texColor = texture(uTexture, vTexCoords);
    fragColor = texColor * vColor;
}

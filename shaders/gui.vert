#version 300 es

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec4 aColor;
layout(location = 2) in vec2 aTexCoords;

uniform mat4 uProjection;

out vec2 vTexCoords;
out vec4 vColor;

void main()
{
    vColor = aColor;
    vTexCoords = aTexCoords;
    gl_Position = uProjection * vec4(aPosition, 1.0);
}
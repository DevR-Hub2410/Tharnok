#version 300 es

precision mediump float;

in vec2 vTexCoords;
in vec3 vNormal;

in float vFogDistance;

uniform sampler2D uTexture;
uniform bool useTexture;
uniform bool useLighting;
uniform vec3 uFogColor;
uniform float uFogStart;
uniform float uFogEnd;

out vec4 fragColor;

void main()
{
    vec4 color = vec4(1.0);

    if(useTexture) {
        color = texture(uTexture, vTexCoords);
    }

    if(color.a < 0.1) {
        discard;
    }

    if(useLighting) {
        vec3 lightDirection = normalize(vec3(-0.4, 0.8, 0.3));

        float diffuse = max(dot(normalize(vNormal), lightDirection), 0.0);
        float ambient = 0.35;

        color.rgb *= ambient + diffuse * 0.65;
    }

    float fogFactor = smoothstep(uFogStart, uFogEnd, vFogDistance);
    color.rgb = mix(color.rgb, uFogColor, fogFactor);

    fragColor = color;
}

// ============================================================================
// BASIC VERTEX + FRAGMENT SHADER (Phase 1)
// ============================================================================
// This is the simplest WebGPU shader: pass-through vertex positions
// and interpolate colors across triangles.
//
// LEARNING NOTES:
// - Vertex shader runs once per vertex
// - Fragment shader runs once per pixel
// - Values are automatically interpolated between vertices

// Vertex shader input structure
// Must match the vertex buffer layout in JavaScript
struct VertexInput {
	@location(0) position: vec2f,  // 2D position in clip space
	@location(1) color: vec3f      // RGB color
}

// Vertex shader output / Fragment shader input
struct VertexOutput {
	@builtin(position) position: vec4f,  // Required: final position
	@location(0) color: vec3f            // Custom: interpolated color
}

// ============================================================================
// VERTEX SHADER
// ============================================================================
// Job: Transform vertex position and pass data to fragment shader
@vertex
fn vs_main(input: VertexInput) -> VertexOutput {
	var output: VertexOutput;

	// Convert 2D position to 4D clip-space position
	// x, y from input, z=0 (flat), w=1 (no perspective)
	output.position = vec4f(input.position, 0.0, 1.0);

	// Pass color through (will be interpolated)
	output.color = input.color;

	return output;
}

// ============================================================================
// FRAGMENT SHADER
// ============================================================================
// Job: Determine the final color of each pixel
@fragment
fn fs_main(input: VertexOutput) -> @location(0) vec4f {
	// Output the interpolated color as RGBA
	// The GPU automatically interpolates between vertex colors
	return vec4f(input.color, 1.0);
}

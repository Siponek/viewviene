// ============================================================================
// BASIC 3D SHADER (Phase 3)
// ============================================================================
// This shader demonstrates 3D rendering with MVP transformations and depth testing.
//
// LEARNING NOTES:
// - MVP (Model-View-Projection) matrix transforms 3D coordinates to screen space
// - Depth testing ensures objects in front occlude objects behind
// - The Z coordinate now matters! (in 2D we always used z=0)
// - Matrix multiplication order: projection * view * model * position

// Uniform buffer containing transformation matrices
@group(0) @binding(0)
var<uniform> uniforms: Uniforms;

struct Uniforms {
	mvpMatrix: mat4x4<f32>,  // Combined Model-View-Projection matrix (64 bytes)
}

// Vertex input (3D position + color)
struct VertexInput {
	@location(0) position: vec3f,  // Now with Z!
	@location(1) color: vec3f
}

// Vertex output
struct VertexOutput {
	@builtin(position) position: vec4f,  // Screen position with depth
	@location(0) color: vec3f
}

// ============================================================================
// VERTEX SHADER - Transform 3D vertices to screen space
// ============================================================================
@vertex
fn vs_main(input: VertexInput) -> VertexOutput {
	var output: VertexOutput;

	// Apply MVP transformation to convert 3D position to screen coordinates
	// This single matrix multiplication does:
	// 1. Model transform (rotate/scale/translate the object)
	// 2. View transform (position relative to camera)
	// 3. Projection transform (perspective, makes far things smaller)
	output.position = uniforms.mvpMatrix * vec4f(input.position, 1.0);

	// Pass color through (unchanged)
	output.color = input.color;

	return output;
}

// ============================================================================
// FRAGMENT SHADER - Same as before
// ============================================================================
@fragment
fn fs_main(input: VertexOutput) -> @location(0) vec4f {
	return vec4f(input.color, 1.0);
}

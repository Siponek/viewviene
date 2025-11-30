// ============================================================================
// ANIMATED SHADER (Phase 2)
// ============================================================================
// This shader demonstrates using uniform buffers to pass time from JavaScript
// to the shader, enabling smooth animations.
//
// LEARNING NOTES:
// - @group(N) @binding(M) connects to bind groups in JavaScript
// - Uniforms are read-only in shaders
// - sin/cos functions create smooth cyclical motion
// - Time is typically in seconds (performance.now() / 1000)

// Uniform buffer containing animation time
@group(0) @binding(0)
var<uniform> uniforms: Uniforms;

struct Uniforms {
	time: f32,  // Time in seconds
}

// Vertex input (same as basic shader)
struct VertexInput {
	@location(0) position: vec2f,
	@location(1) color: vec3f
}

// Vertex output
struct VertexOutput {
	@builtin(position) position: vec4f,
	@location(0) color: vec3f
}

// ============================================================================
// VERTEX SHADER - Now with animation!
// ============================================================================
@vertex
fn vs_main(input: VertexInput) -> VertexOutput {
	var output: VertexOutput;

	// Animate the triangle position using sine waves
	// sin(time) oscillates between -1 and 1
	let offsetX = sin(uniforms.time) * 0.3;  // Horizontal movement
	let offsetY = cos(uniforms.time * 0.7) * 0.2;  // Vertical movement (different speed)

	// Apply animation to vertex position
	let animatedPos = vec2f(
		input.position.x + offsetX,
		input.position.y + offsetY
	);

	output.position = vec4f(animatedPos, 0.0, 1.0);

	// Animate colors using time
	// This creates a pulsing color effect
	let colorMult = (sin(uniforms.time * 2.0) * 0.5) + 0.5;  // 0 to 1
	output.color = input.color * colorMult;

	return output;
}

// ============================================================================
// FRAGMENT SHADER - Same as basic
// ============================================================================
@fragment
fn fs_main(input: VertexOutput) -> @location(0) vec4f {
	return vec4f(input.color, 1.0);
}

/**
 * @fileoverview 4x4 Matrix utilities for 3D transformations
 *
 * LEARNING NOTE: 3D graphics require matrix transformations to convert from:
 * 1. Model space (object coordinates) → World space (scene position)
 * 2. World space → View space (camera perspective)
 * 3. View space → Clip space (projection for screen)
 *
 * These are combined into the MVP (Model-View-Projection) matrix.
 *
 * Matrix memory layout in WebGPU:
 * - Matrices are stored in column-major order
 * - A 4x4 matrix takes 64 bytes (16 floats)
 * - Must be 16-byte aligned in uniform buffers
 */

/**
 * Create an identity matrix (no transformation).
 * @returns {Float32Array} 4x4 identity matrix
 */
export function identity() {
	return new Float32Array([
		1, 0, 0, 0,
		0, 1, 0, 0,
		0, 0, 1, 0,
		0, 0, 0, 1
	]);
}

/**
 * Create a perspective projection matrix.
 *
 * LEARNING NOTE: Perspective projection makes distant objects appear smaller.
 * - fov: Field of view (how wide the camera sees)
 * - aspect: Width/height ratio (prevents stretching)
 * - near/far: Clipping planes (objects outside this range aren't drawn)
 *
 * @param {number} fov - Field of view in radians
 * @param {number} aspect - Aspect ratio (width / height)
 * @param {number} near - Near clipping plane
 * @param {number} far - Far clipping plane
 * @returns {Float32Array} 4x4 projection matrix
 */
export function perspective(fov, aspect, near, far) {
	const f = 1.0 / Math.tan(fov / 2);
	const rangeInv = 1.0 / (near - far);

	return new Float32Array([
		f / aspect, 0, 0, 0,
		0, f, 0, 0,
		0, 0, (near + far) * rangeInv, -1,
		0, 0, near * far * rangeInv * 2, 0
	]);
}

/**
 * Create a "look at" view matrix (camera transformation).
 *
 * LEARNING NOTE: This positions and orients the camera:
 * - eye: Where the camera is located
 * - target: What the camera is looking at
 * - up: Which direction is "up" (usually [0, 1, 0])
 *
 * @param {[number, number, number]} eye - Camera position
 * @param {[number, number, number]} target - Look target position
 * @param {[number, number, number]} up - Up vector
 * @returns {Float32Array} 4x4 view matrix
 */
export function lookAt(eye, target, up) {
	// Calculate camera's forward direction (from eye to target)
	const zAxis = normalize(subtract(eye, target)); // Camera looks down -Z
	const xAxis = normalize(cross(up, zAxis));
	const yAxis = cross(zAxis, xAxis);

	return new Float32Array([
		xAxis[0], yAxis[0], zAxis[0], 0,
		xAxis[1], yAxis[1], zAxis[1], 0,
		xAxis[2], yAxis[2], zAxis[2], 0,
		-dot(xAxis, eye), -dot(yAxis, eye), -dot(zAxis, eye), 1
	]);
}

/**
 * Create a rotation matrix around the X axis.
 *
 * @param {number} angle - Rotation angle in radians
 * @returns {Float32Array} 4x4 rotation matrix
 */
export function rotateX(angle) {
	const c = Math.cos(angle);
	const s = Math.sin(angle);

	return new Float32Array([
		1, 0, 0, 0,
		0, c, s, 0,
		0, -s, c, 0,
		0, 0, 0, 1
	]);
}

/**
 * Create a rotation matrix around the Y axis.
 *
 * @param {number} angle - Rotation angle in radians
 * @returns {Float32Array} 4x4 rotation matrix
 */
export function rotateY(angle) {
	const c = Math.cos(angle);
	const s = Math.sin(angle);

	return new Float32Array([
		c, 0, -s, 0,
		0, 1, 0, 0,
		s, 0, c, 0,
		0, 0, 0, 1
	]);
}

/**
 * Create a rotation matrix around the Z axis.
 *
 * @param {number} angle - Rotation angle in radians
 * @returns {Float32Array} 4x4 rotation matrix
 */
export function rotateZ(angle) {
	const c = Math.cos(angle);
	const s = Math.sin(angle);

	return new Float32Array([
		c, s, 0, 0,
		-s, c, 0, 0,
		0, 0, 1, 0,
		0, 0, 0, 1
	]);
}

/**
 * Create a translation matrix (moves objects).
 *
 * @param {number} x - X offset
 * @param {number} y - Y offset
 * @param {number} z - Z offset
 * @returns {Float32Array} 4x4 translation matrix
 */
export function translate(x, y, z) {
	return new Float32Array([
		1, 0, 0, 0,
		0, 1, 0, 0,
		0, 0, 1, 0,
		x, y, z, 1
	]);
}

/**
 * Create a scale matrix (changes object size).
 *
 * @param {number} x - X scale factor
 * @param {number} y - Y scale factor
 * @param {number} z - Z scale factor
 * @returns {Float32Array} 4x4 scale matrix
 */
export function scale(x, y, z) {
	return new Float32Array([
		x, 0, 0, 0,
		0, y, 0, 0,
		0, 0, z, 0,
		0, 0, 0, 1
	]);
}

/**
 * Multiply two 4x4 matrices.
 *
 * LEARNING NOTE: Matrix multiplication combines transformations.
 * Order matters! multiply(A, B) ≠ multiply(B, A)
 * To build MVP: multiply(projection, multiply(view, model))
 *
 * @param {Float32Array} a - First matrix
 * @param {Float32Array} b - Second matrix
 * @returns {Float32Array} Result of a × b
 */
export function multiply(a, b) {
	const result = new Float32Array(16);

	for (let row = 0; row < 4; row++) {
		for (let col = 0; col < 4; col++) {
			let sum = 0;
			for (let i = 0; i < 4; i++) {
				sum += a[row + i * 4] * b[i + col * 4];
			}
			result[row + col * 4] = sum;
		}
	}

	return result;
}

// ============================================================================
// Vector utilities (used internally by matrix functions)
// ============================================================================

/**
 * Subtract two 3D vectors.
 * @param {[number, number, number]} a
 * @param {[number, number, number]} b
 * @returns {[number, number, number]}
 */
function subtract(a, b) {
	return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

/**
 * Cross product of two 3D vectors.
 * @param {[number, number, number]} a
 * @param {[number, number, number]} b
 * @returns {[number, number, number]}
 */
function cross(a, b) {
	return [
		a[1] * b[2] - a[2] * b[1],
		a[2] * b[0] - a[0] * b[2],
		a[0] * b[1] - a[1] * b[0]
	];
}

/**
 * Dot product of two 3D vectors.
 * @param {[number, number, number]} a
 * @param {[number, number, number]} b
 * @returns {number}
 */
function dot(a, b) {
	return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

/**
 * Normalize a 3D vector (make length = 1).
 * @param {[number, number, number]} v
 * @returns {[number, number, number]}
 */
function normalize(v) {
	const length = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
	if (length === 0) return [0, 0, 0];
	return [v[0] / length, v[1] / length, v[2] / length];
}

/**
 * Helper to convert degrees to radians.
 * @param {number} degrees
 * @returns {number}
 */
export function degToRad(degrees) {
	return degrees * (Math.PI / 180);
}

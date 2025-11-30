/**
 * @fileoverview Uniform buffer utilities for WebGPU
 *
 * LEARNING NOTE: Uniforms are a way to pass data from JavaScript to shaders.
 * Unlike vertex attributes (which vary per vertex), uniforms are the same
 * for all vertices/fragments in a draw call.
 *
 * Common uses:
 * - Time (for animation)
 * - Camera matrices (view, projection)
 * - Object transforms (model matrix)
 * - Material properties (colors, shininess)
 * - Light positions and colors
 *
 * WebGPU requires uniforms to be in GPU buffers with specific alignment rules.
 */

/**
 * Create a uniform buffer for passing data to shaders.
 *
 * @param {GPUDevice} device
 * @param {number} size - Size in bytes (must follow alignment rules)
 * @param {string} [label] - Optional label for debugging
 * @returns {GPUBuffer}
 *
 * @example
 * // Create a buffer for a single f32 (time)
 * const timeBuffer = createUniformBuffer(device, 4, 'Time Uniform');
 *
 * // Create a buffer for a mat4x4 (64 bytes)
 * const mvpBuffer = createUniformBuffer(device, 64, 'MVP Matrix');
 */
export function createUniformBuffer(device, size, label) {
	return device.createBuffer({
		label,
		size,
		usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		// UNIFORM: Used as a uniform in shaders
		// COPY_DST: Can be written to with writeBuffer
	});
}

/**
 * Write data to a uniform buffer.
 *
 * @param {GPUDevice} device
 * @param {GPUBuffer} buffer
 * @param {ArrayBufferView} data - Typed array with the data
 * @param {number} [offset=0] - Byte offset in the buffer
 *
 * @example
 * const timeData = new Float32Array([performance.now() / 1000]);
 * writeUniformBuffer(device, timeBuffer, timeData);
 */
export function writeUniformBuffer(device, buffer, data, offset = 0) {
	device.queue.writeBuffer(buffer, offset, data.buffer, data.byteOffset, data.byteLength);
}

/**
 * Helper class for managing a uniform buffer with automatic updates.
 *
 * LEARNING NOTE: This class provides a convenient API for:
 * - Creating the buffer
 * - Updating its contents
 * - Creating bind group layouts and bind groups
 *
 * @example
 * const timeUniform = new UniformBuffer(device, new Float32Array(1), 'Time');
 * timeUniform.update(new Float32Array([currentTime]));
 */
export class UniformBuffer {
	/**
	 * @param {GPUDevice} device
	 * @param {ArrayBufferView} initialData - Initial data (determines size and type)
	 * @param {string} [label] - Optional label for debugging
	 */
	constructor(device, initialData, label) {
		this.device = device;
		this.size = initialData.byteLength;
		this.label = label;

		// Create the GPU buffer
		this.buffer = createUniformBuffer(device, this.size, label);

		// Write initial data
		this.update(initialData);
	}

	/**
	 * Update the buffer contents.
	 *
	 * @param {ArrayBufferView} data - New data (must be same size as initial data)
	 */
	update(data) {
		if (data.byteLength !== this.size) {
			throw new Error(
				`Data size mismatch: expected ${this.size} bytes, got ${data.byteLength} bytes`
			);
		}
		writeUniformBuffer(this.device, this.buffer, data);
	}

	/**
	 * Create a bind group layout entry for this uniform.
	 *
	 * @param {number} binding - Binding index in the shader (@binding(N))
	 * @param {GPUShaderStageFlags} [visibility=GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT]
	 * @returns {GPUBindGroupLayoutEntry}
	 *
	 * @example
	 * const layoutEntry = timeUniform.getLayoutEntry(0);
	 */
	getLayoutEntry(binding, visibility = GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT) {
		return {
			binding,
			visibility,
			buffer: {
				type: 'uniform'
			}
		};
	}

	/**
	 * Create a bind group entry for this uniform.
	 *
	 * @param {number} binding - Binding index (must match layout)
	 * @returns {GPUBindGroupEntry}
	 *
	 * @example
	 * const entry = timeUniform.getBindGroupEntry(0);
	 */
	getBindGroupEntry(binding) {
		return {
			binding,
			resource: {
				buffer: this.buffer
			}
		};
	}

	/**
	 * Destroy the GPU buffer (cleanup).
	 */
	destroy() {
		this.buffer.destroy();
	}
}

/**
 * Alignment utilities for uniform buffers.
 *
 * LEARNING NOTE: WebGPU has strict alignment rules for uniform buffers:
 * - Scalars (f32, i32, u32) must be 4-byte aligned
 * - vec2<f32> must be 8-byte aligned
 * - vec3<f32> and vec4<f32> must be 16-byte aligned
 * - Structs must follow their largest member's alignment
 *
 * These functions help you calculate proper sizes.
 */
export const Alignment = {
	/**
	 * Align a size to the next multiple of alignment.
	 * @param {number} size
	 * @param {number} alignment
	 * @returns {number}
	 */
	align(size, alignment) {
		return Math.ceil(size / alignment) * alignment;
	},

	/**
	 * Size of common types (in bytes).
	 */
	sizeof: {
		f32: 4,
		i32: 4,
		u32: 4,
		vec2f: 8,
		vec3f: 12, // But needs 16-byte alignment!
		vec4f: 16,
		mat4x4f: 64 // 4x4 matrix of f32
	},

	/**
	 * Calculate the size of a uniform buffer for a struct.
	 * @param {Array<{type: string}>} members
	 * @returns {number}
	 *
	 * @example
	 * const uniformSize = Alignment.calculateStructSize([
	 *   { type: 'f32' },        // time
	 *   { type: 'vec2f' },      // resolution
	 *   { type: 'vec4f' }       // color
	 * ]);
	 */
	calculateStructSize(members) {
		let offset = 0;
		for (const member of members) {
			const size = this.sizeof[/** @type {keyof typeof this.sizeof} */ (member.type)];
			const alignment = member.type === 'vec3f' ? 16 : size;
			offset = this.align(offset, alignment);
			offset += size;
		}
		return this.align(offset, 16); // Structs must be 16-byte aligned
	}
};

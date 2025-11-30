/**
 * Static helper functions for creating and managing GPU buffers.
 * These wrap the WebGPU buffer API with common patterns and sensible defaults.
 *
 * Performance note: These helpers add zero runtime overhead - modern JS engines
 * inline these simple wrapper functions.
 */
export const Buffers = {
	/**
	 * Create a vertex buffer with data uploaded to GPU memory
	 *
	 * @param {GPUDevice} device - The GPU device
	 * @param {Float32Array} data - Vertex data (positions, colors, normals, etc.)
	 * @param {string} [label] - Optional label for debugging
	 * @returns {GPUBuffer} The created vertex buffer
	 *
	 * @example
	 * const vertexData = new Float32Array([0, 0.5, 1, 0, 0]);
	 * const buffer = Buffers.createVertex(device, vertexData);
	 */
	createVertex(device, data, label) {
		const buffer = device.createBuffer({
			size: data.byteLength,
			usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
			mappedAtCreation: true,
			label: label || 'Vertex Buffer'
		});

		// Write data directly to mapped buffer memory
		new Float32Array(buffer.getMappedRange()).set(data);
		buffer.unmap();

		return buffer;
	},

	/**
	 * Create an index buffer for indexed rendering
	 *
	 * @param {GPUDevice} device - The GPU device
	 * @param {Uint16Array | Uint32Array} data - Index data
	 * @param {string} [label] - Optional label for debugging
	 * @returns {GPUBuffer} The created index buffer
	 *
	 * @example
	 * const indices = new Uint16Array([0, 1, 2]);
	 * const buffer = Buffers.createIndex(device, indices);
	 */
	createIndex(device, data, label) {
		const buffer = device.createBuffer({
			size: data.byteLength,
			usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST,
			mappedAtCreation: true,
			label: label || 'Index Buffer'
		});

		// Use appropriate typed array based on input
		const TypedArray = data instanceof Uint32Array ? Uint32Array : Uint16Array;
		new TypedArray(buffer.getMappedRange()).set(data);
		buffer.unmap();

		return buffer;
	},

	/**
	 * Create a uniform buffer for shader constants
	 *
	 * @param {GPUDevice} device - The GPU device
	 * @param {number} size - Size in bytes (must be multiple of 16 for many GPUs)
	 * @param {string} [label] - Optional label for debugging
	 * @returns {GPUBuffer} The created uniform buffer
	 *
	 * @example
	 * // Create buffer for a 4x4 matrix (16 floats * 4 bytes = 64 bytes)
	 * const buffer = Buffers.createUniform(device, 64, 'MVP Matrix');
	 */
	createUniform(device, size, label) {
		return device.createBuffer({
			size,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
			label: label || 'Uniform Buffer'
		});
	},

	/**
	 * Create a storage buffer for large read/write data
	 *
	 * @param {GPUDevice} device - The GPU device
	 * @param {number} size - Size in bytes
	 * @param {string} [label] - Optional label for debugging
	 * @param {boolean} [readable=true] - Whether buffer can be read by shaders
	 * @returns {GPUBuffer} The created storage buffer
	 *
	 * @example
	 * const buffer = Buffers.createStorage(device, 1024, 'Particle Data', true);
	 */
	createStorage(device, size, label, readable = true) {
		const usage = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST;
		return device.createBuffer({
			size,
			usage: readable ? usage | GPUBufferUsage.COPY_SRC : usage,
			label: label || 'Storage Buffer'
		});
	},

	/**
	 * Write data to an existing buffer using the device queue
	 *
	 * This is more efficient than mapping/unmapping for frequent updates.
	 *
	 * @param {GPUDevice} device - The GPU device
	 * @param {GPUBuffer} buffer - Target buffer
	 * @param {BufferSource | SharedArrayBuffer} data - Data to write
	 * @param {number} [offset=0] - Byte offset in the buffer
	 *
	 * @example
	 * Buffers.write(device, uniformBuffer, new Float32Array([time]));
	 */
	write(device, buffer, data, offset = 0) {
		device.queue.writeBuffer(buffer, offset, data);
	},

	/**
	 * Create a vertex buffer with initial data and return both buffer and data
	 *
	 * Convenience method that returns both for cases where you need to reference
	 * the data later (e.g., for updates or CPU-side calculations).
	 *
	 * @param {GPUDevice} device - The GPU device
	 * @param {Float32Array} data - Vertex data
	 * @param {string} [label] - Optional label for debugging
	 * @returns {{buffer: GPUBuffer, data: Float32Array}} Buffer and data
	 *
	 * @example
	 * const { buffer, data } = Buffers.createVertexWithData(device, vertexData);
	 * // Later: modify data and update buffer
	 * Buffers.write(device, buffer, data);
	 */
	createVertexWithData(device, data, label) {
		return {
			buffer: this.createVertex(device, data, label),
			data
		};
	}
};
/**
 * @fileoverview 3D vertex data structures for WebGPU
 *
 * LEARNING NOTE: 3D vertices add a Z coordinate and change how we think about
 * rendering. We now need:
 * - Depth testing (which fragments are in front)
 * - Matrix transformations (model, view, projection)
 * - Index buffers (to share vertices between triangles)
 *
 * This builds on the 2D Vertex class from vertex.js
 */

/**
 * Represents a single 3D vertex with position and color.
 */
export class Vertex3D {
	/**
	 * @param {number} x - X position
	 * @param {number} y - Y position
	 * @param {number} z - Z position
	 * @param {number} r - Red channel (0 to 1)
	 * @param {number} g - Green channel (0 to 1)
	 * @param {number} b - Blue channel (0 to 1)
	 */
	constructor(x, y, z, r, g, b) {
		this.x = x;
		this.y = y;
		this.z = z;
		this.r = r;
		this.g = g;
		this.b = b;
	}

	/**
	 * Create a vertex with separate position and color.
	 *
	 * @param {[number, number, number]} position - [x, y, z]
	 * @param {[number, number, number]} color - [r, g, b]
	 * @returns {Vertex3D}
	 */
	static create(position, color) {
		return new Vertex3D(position[0], position[1], position[2], color[0], color[1], color[2]);
	}

	/**
	 * Write this vertex's data into a Float32Array.
	 *
	 * @param {Float32Array} array
	 * @param {number} offset - Starting index
	 */
	writeToArray(array, offset) {
		array[offset + 0] = this.x;
		array[offset + 1] = this.y;
		array[offset + 2] = this.z;
		array[offset + 3] = this.r;
		array[offset + 4] = this.g;
		array[offset + 5] = this.b;
	}

	/** Number of float components per vertex */
	static get COMPONENT_COUNT() {
		return 6; // x, y, z, r, g, b
	}

	/** Size in bytes */
	static get BYTE_SIZE() {
		return this.COMPONENT_COUNT * 4;
	}
}

/**
 * Builder for 3D vertex buffers.
 */
export class VertexBuffer3DBuilder {
	constructor() {
		/** @type {Vertex3D[]} */
		this.vertices = [];
	}

	/**
	 * Add a single vertex.
	 * @param {Vertex3D} vertex
	 * @returns {VertexBuffer3DBuilder}
	 */
	addVertex(vertex) {
		this.vertices.push(vertex);
		return this;
	}

	/**
	 * Add multiple vertices.
	 * @param {Vertex3D[]} vertices
	 * @returns {VertexBuffer3DBuilder}
	 */
	addVertices(vertices) {
		this.vertices.push(...vertices);
		return this;
	}

	/**
	 * Build the Float32Array.
	 * @returns {Float32Array}
	 */
	build() {
		const floatCount = this.vertices.length * Vertex3D.COMPONENT_COUNT;
		const array = new Float32Array(floatCount);

		for (let i = 0; i < this.vertices.length; i++) {
			this.vertices[i].writeToArray(array, i * Vertex3D.COMPONENT_COUNT);
		}

		return array;
	}

	get vertexCount() {
		return this.vertices.length;
	}
}

/**
 * Predefined 3D shapes.
 */
export const Shapes3D = {
	/**
	 * Create a colored cube centered at origin.
	 * Returns both vertices and indices for indexed rendering.
	 *
	 * @param {number} [size=1] - Cube size
	 * @returns {{vertices: Float32Array, indices: Uint16Array, vertexCount: number, indexCount: number}}
	 */
	cube(size = 1) {
		const s = size / 2;

		// Define 8 corner vertices
		// Each face will have a different color
		const vertices = [
			// Front face (red)
			Vertex3D.create([-s, -s, s], [1, 0, 0]), // 0
			Vertex3D.create([s, -s, s], [1, 0, 0]), // 1
			Vertex3D.create([s, s, s], [1, 0, 0]), // 2
			Vertex3D.create([-s, s, s], [1, 0, 0]), // 3

			// Back face (cyan)
			Vertex3D.create([-s, -s, -s], [0, 1, 1]), // 4
			Vertex3D.create([s, -s, -s], [0, 1, 1]), // 5
			Vertex3D.create([s, s, -s], [0, 1, 1]), // 6
			Vertex3D.create([-s, s, -s], [0, 1, 1]), // 7

			// Top face (green)
			Vertex3D.create([-s, s, -s], [0, 1, 0]), // 8
			Vertex3D.create([s, s, -s], [0, 1, 0]), // 9
			Vertex3D.create([s, s, s], [0, 1, 0]), // 10
			Vertex3D.create([-s, s, s], [0, 1, 0]), // 11

			// Bottom face (magenta)
			Vertex3D.create([-s, -s, -s], [1, 0, 1]), // 12
			Vertex3D.create([s, -s, -s], [1, 0, 1]), // 13
			Vertex3D.create([s, -s, s], [1, 0, 1]), // 14
			Vertex3D.create([-s, -s, s], [1, 0, 1]), // 15

			// Right face (blue)
			Vertex3D.create([s, -s, -s], [0, 0, 1]), // 16
			Vertex3D.create([s, -s, s], [0, 0, 1]), // 17
			Vertex3D.create([s, s, s], [0, 0, 1]), // 18
			Vertex3D.create([s, s, -s], [0, 0, 1]), // 19

			// Left face (yellow)
			Vertex3D.create([-s, -s, -s], [1, 1, 0]), // 20
			Vertex3D.create([-s, -s, s], [1, 1, 0]), // 21
			Vertex3D.create([-s, s, s], [1, 1, 0]), // 22
			Vertex3D.create([-s, s, -s], [1, 1, 0]) // 23
		];

		// Build vertex buffer
		const builder = new VertexBuffer3DBuilder();
		builder.addVertices(vertices);
		const vertexData = builder.build();

		// Define indices for 6 faces (2 triangles per face)
		// Counter-clockwise winding order
		const indices = new Uint16Array([
			// Front
			0, 1, 2, 0, 2, 3,
			// Back
			4, 6, 5, 4, 7, 6,
			// Top
			8, 9, 10, 8, 10, 11,
			// Bottom
			12, 14, 13, 12, 15, 14,
			// Right
			16, 17, 18, 16, 18, 19,
			// Left
			20, 22, 21, 20, 23, 22
		]);

		return {
			vertices: vertexData,
			indices,
			vertexCount: vertices.length,
			indexCount: indices.length
		};
	}
};

/**
 * Vertex layout for 3D vertices.
 */
export const VertexLayout3D = {
	/**
	 * Get the vertex buffer layout for position+color 3D vertices.
	 * @returns {GPUVertexBufferLayout}
	 */
	getLayout() {
		return {
			arrayStride: Vertex3D.BYTE_SIZE, // 24 bytes
			attributes: [
				{
					// @location(0): position (vec3f)
					shaderLocation: 0,
					format: 'float32x3',
					offset: 0
				},
				{
					// @location(1): color (vec3f)
					shaderLocation: 1,
					format: 'float32x3',
					offset: 3 * 4 // After x, y, z
				}
			]
		};
	}
};

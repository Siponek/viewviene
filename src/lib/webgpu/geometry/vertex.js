/**
 * @fileoverview Vertex data structures for WebGPU
 *
 * WHY THIS EXISTS:
 * Raw Float32Arrays are hard to read and maintain. This module provides
 * type-safe, readable vertex data structures that match your shader attributes.
 *
 * LEARNING NOTE:
 * In graphics programming, you'll work with many vertex formats:
 * - Position only (for simple shapes)
 * - Position + Color (what we have now)
 * - Position + UV (for textured meshes)
 * - Position + Normal + UV (for 3D lighting)
 *
 * This pattern scales to any vertex format!
 */

/**
 * Represents a single vertex with position and color.
 * This matches our shader's VertexInput structure.
 */
export class Vertex {
	/**
	 * @param {number} x - X position in clip space (-1 to 1)
	 * @param {number} y - Y position in clip space (-1 to 1)
	 * @param {number} r - Red channel (0 to 1)
	 * @param {number} g - Green channel (0 to 1)
	 * @param {number} b - Blue channel (0 to 1)
	 */
	constructor(x, y, r, g, b) {
		this.x = x;
		this.y = y;
		this.r = r;
		this.g = g;
		this.b = b;
	}

	/**
	 * Create a vertex with position and color as separate parameters.
	 * More readable than passing 5 numbers.
	 *
	 * @param {[number, number]} position - [x, y] in clip space
	 * @param {[number, number, number]} color - [r, g, b] from 0-1
	 * @returns {Vertex}
	 *
	 * @example
	 * const v = Vertex.create([0, 0.5], [1, 0, 0]); // Red vertex at top
	 */
	static create(position, color) {
		return new Vertex(position[0], position[1], color[0], color[1], color[2]);
	}

	/**
	 * Create a vertex with hex color (more intuitive for designers).
	 *
	 * @param {[number, number]} position - [x, y] in clip space
	 * @param {number} hexColor - Color as 0xRRGGBB
	 * @returns {Vertex}
	 *
	 * @example
	 * const v = Vertex.fromHex([0, 0], 0xFF0000); // Red vertex
	 */
	static fromHex(position, hexColor) {
		const r = ((hexColor >> 16) & 0xff) / 255;
		const g = ((hexColor >> 8) & 0xff) / 255;
		const b = (hexColor & 0xff) / 255;
		return new Vertex(position[0], position[1], r, g, b);
	}

	/**
	 * Write this vertex's data into a Float32Array at the given offset.
	 *
	 * @param {Float32Array} array - Target array
	 * @param {number} offset - Starting index in the array
	 */
	writeToArray(array, offset) {
		array[offset + 0] = this.x;
		array[offset + 1] = this.y;
		array[offset + 2] = this.r;
		array[offset + 3] = this.g;
		array[offset + 4] = this.b;
	}

	/**
	 * Number of float components per vertex.
	 * Used to calculate buffer size and stride.
	 */
	static get COMPONENT_COUNT() {
		return 5; // x, y, r, g, b
	}

	/**
	 * Size of one vertex in bytes.
	 * Each float is 4 bytes, we have 5 floats per vertex.
	 */
	static get BYTE_SIZE() {
		return this.COMPONENT_COUNT * 4;
	}
}

/**
 * Builder for creating vertex buffers with a clean API.
 * Handles the conversion from Vertex objects to Float32Array.
 */
export class VertexBufferBuilder {
	constructor() {
		/** @type {Vertex[]} */
		this.vertices = [];
	}

	/**
	 * Add a single vertex.
	 *
	 * @param {Vertex} vertex
	 * @returns {VertexBufferBuilder} - Returns this for chaining
	 */
	addVertex(vertex) {
		this.vertices.push(vertex);
		return this;
	}

	/**
	 * Add multiple vertices at once.
	 *
	 * @param {Vertex[]} vertices
	 * @returns {VertexBufferBuilder}
	 */
	addVertices(vertices) {
		this.vertices.push(...vertices);
		return this;
	}

	/**
	 * Convenience method: Add a triangle (3 vertices).
	 *
	 * @param {Vertex} v0 - First vertex
	 * @param {Vertex} v1 - Second vertex
	 * @param {Vertex} v2 - Third vertex
	 * @returns {VertexBufferBuilder}
	 */
	addTriangle(v0, v1, v2) {
		this.vertices.push(v0, v1, v2);
		return this;
	}

	/**
	 * Build the final Float32Array containing all vertex data.
	 * This is what gets uploaded to the GPU.
	 *
	 * @returns {Float32Array}
	 */
	build() {
		const floatCount = this.vertices.length * Vertex.COMPONENT_COUNT;
		const array = new Float32Array(floatCount);

		for (let i = 0; i < this.vertices.length; i++) {
			this.vertices[i].writeToArray(array, i * Vertex.COMPONENT_COUNT);
		}

		return array;
	}

	/**
	 * Get the vertex count (useful for draw calls).
	 *
	 * @returns {number}
	 */
	get vertexCount() {
		return this.vertices.length;
	}
}

/**
 * Helper function to create common geometric shapes.
 */
export const Shapes = {
	/**
	 * Create a triangle with per-vertex colors.
	 *
	 * @param {[number, number]} v0Pos - First vertex position
	 * @param {[number, number, number]} v0Color - First vertex color
	 * @param {[number, number]} v1Pos - Second vertex position
	 * @param {[number, number, number]} v1Color - Second vertex color
	 * @param {[number, number]} v2Pos - Third vertex position
	 * @param {[number, number, number]} v2Color - Third vertex color
	 * @returns {Float32Array}
	 */
	triangle(v0Pos, v0Color, v1Pos, v1Color, v2Pos, v2Color) {
		return new VertexBufferBuilder()
			.addTriangle(
				Vertex.create(v0Pos, v0Color),
				Vertex.create(v1Pos, v1Color),
				Vertex.create(v2Pos, v2Color)
			)
			.build();
	},

	/**
	 * Create a colored triangle using hex colors.
	 *
	 * @param {[number, number]} v0Pos
	 * @param {number} v0Color - Hex color like 0xFF0000
	 * @param {[number, number]} v1Pos
	 * @param {number} v1Color
	 * @param {[number, number]} v2Pos
	 * @param {number} v2Color
	 * @returns {Float32Array}
	 */
	triangleHex(v0Pos, v0Color, v1Pos, v1Color, v2Pos, v2Color) {
		return new VertexBufferBuilder()
			.addTriangle(
				Vertex.fromHex(v0Pos, v0Color),
				Vertex.fromHex(v1Pos, v1Color),
				Vertex.fromHex(v2Pos, v2Color)
			)
			.build();
	},

	/**
	 * Create a quad (2 triangles forming a rectangle).
	 *
	 * @param {number} x - Left edge
	 * @param {number} y - Top edge
	 * @param {number} width - Width in clip space
	 * @param {number} height - Height in clip space
	 * @param {[number, number, number]} color - RGB color
	 * @returns {Float32Array}
	 */
	quad(x, y, width, height, color) {
		const builder = new VertexBufferBuilder();

		// First triangle: top-left, bottom-left, bottom-right
		builder.addTriangle(
			Vertex.create([x, y], color),
			Vertex.create([x, y + height], color),
			Vertex.create([x + width, y + height], color)
		);

		// Second triangle: top-left, bottom-right, top-right
		builder.addTriangle(
			Vertex.create([x, y], color),
			Vertex.create([x + width, y + height], color),
			Vertex.create([x + width, y], color)
		);

		return builder.build();
	}
};

/**
 * Vertex layout descriptor for WebGPU pipeline configuration.
 * This describes how the vertex data is structured in memory.
 *
 * LEARNING NOTE:
 * This must match:
 * 1. How you pack data in your Float32Array (our Vertex class)
 * 2. What your vertex shader expects (@location attributes)
 */
export const VertexLayout = {
	/**
	 * Get the vertex buffer layout for a position+color vertex.
	 * Use this in your pipeline's vertex.buffers configuration.
	 *
	 * @returns {GPUVertexBufferLayout}
	 */
	getLayout() {
		return {
			arrayStride: Vertex.BYTE_SIZE, // 20 bytes per vertex
			attributes: [
				{
					// @location(0) in shader: position
					shaderLocation: 0,
					format: 'float32x2', // 2 floats (x, y)
					offset: 0 // Starts at byte 0
				},
				{
					// @location(1) in shader: color
					shaderLocation: 1,
					format: 'float32x3', // 3 floats (r, g, b)
					offset: 2 * 4 // Starts at byte 8 (after x, y)
				}
			]
		};
	}
};

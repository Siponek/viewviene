/**
 * @fileoverview Render pipeline creation helpers
 *
 * LEARNING NOTE:
 * Pipelines are expensive to create but cheap to use.
 * Create them once during initialization, reuse them every frame.
 */

/**
 * Create a basic render pipeline for colored geometry.
 *
 * @param {GPUDevice} device
 * @param {Object} config
 * @param {GPUShaderModule} config.shaderModule - Compiled shader
 * @param {GPUTextureFormat} config.format - Output texture format
 * @param {GPUVertexBufferLayout[]} config.vertexBuffers - Vertex buffer layouts
 * @param {string} [config.vertexEntryPoint='vs_main'] - Vertex shader entry point
 * @param {string} [config.fragmentEntryPoint='fs_main'] - Fragment shader entry point
 * @param {GPUPrimitiveTopology} [config.topology='triangle-list'] - Primitive topology
 * @param {string} [config.label] - Optional label for debugging
 * @returns {GPURenderPipeline}
 *
 * @example
 * const pipeline = createBasicPipeline(device, {
 *   shaderModule: myShader,
 *   format: canvasFormat,
 *   vertexBuffers: [VertexLayout.getLayout()]
 * });
 */
export function createBasicPipeline(device, config) {
	const {
		shaderModule,
		format,
		vertexBuffers,
		vertexEntryPoint = 'vs_main',
		fragmentEntryPoint = 'fs_main',
		topology = 'triangle-list',
		label
	} = config;

	return device.createRenderPipeline({
		label,
		layout: 'auto', // Let WebGPU infer the layout

		vertex: {
			module: shaderModule,
			entryPoint: vertexEntryPoint,
			buffers: vertexBuffers
		},

		fragment: {
			module: shaderModule,
			entryPoint: fragmentEntryPoint,
			targets: [{ format }]
		},

		primitive: {
			topology,
			// Common topologies:
			// - 'triangle-list': Every 3 vertices form a triangle
			// - 'triangle-strip': Shared vertices between triangles
			// - 'line-list': Every 2 vertices form a line
			// - 'point-list': Each vertex is a point
			cullMode: 'none' // Don't cull any faces (yet)
		}
	});
}

/**
 * Create a pipeline with depth testing (for 3D).
 * This will be useful in Phase 3.
 *
 * @param {GPUDevice} device
 * @param {Object} config
 * @param {GPUShaderModule} config.shaderModule
 * @param {GPUTextureFormat} config.format
 * @param {GPUTextureFormat} config.depthFormat - Depth texture format
 * @param {GPUVertexBufferLayout[]} config.vertexBuffers
 * @param {GPUPrimitiveTopology} [config.topology='triangle-list']
 * @param {GPUCullMode} [config.cullMode='back']
 * @param {string} [config.label]
 * @returns {GPURenderPipeline}
 */
export function create3DPipeline(device, config) {
	const {
		shaderModule,
		format,
		depthFormat,
		vertexBuffers,
		topology = 'triangle-list',
		cullMode = 'back',
		label
	} = config;

	return device.createRenderPipeline({
		label,
		layout: 'auto',

		vertex: {
			module: shaderModule,
			entryPoint: 'vs_main',
			buffers: vertexBuffers
		},

		fragment: {
			module: shaderModule,
			entryPoint: 'fs_main',
			targets: [{ format }]
		},

		primitive: {
			topology,
			cullMode, // 'back', 'front', or 'none'
			frontFace: 'ccw' // Counter-clockwise winding order
		},

		depthStencil: {
			format: depthFormat,
			depthWriteEnabled: true,
			depthCompare: 'less' // Closer fragments pass the test
		}
	});
}

/**
 * Pipeline creation presets for common scenarios.
 */
export const PipelinePresets = {
	/**
	 * Standard 2D colored geometry (Phase 1).
	 */
	basic2D: {
		topology: 'triangle-list',
		vertexEntryPoint: 'vs_main',
		fragmentEntryPoint: 'fs_main'
	},

	/**
	 * 3D geometry with depth testing (Phase 3).
	 */
	basic3D: {
		topology: 'triangle-list',
		cullMode: 'back',
		depthFormat: 'depth24plus'
	}
};

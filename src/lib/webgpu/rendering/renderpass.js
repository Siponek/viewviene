/**
 * @fileoverview Render pass utilities
 *
 * LEARNING NOTE:
 * A render pass is a sequence of drawing operations.
 * It defines what to render into (color + depth attachments)
 * and how to clear/load/store those attachments.
 */

/**
 * Begin a basic render pass for 2D rendering.
 *
 * @param {GPUCommandEncoder} encoder
 * @param {GPUTextureView} textureView - Where to render (usually canvas texture)
 * @param {Object} [options]
 * @param {GPUColor} [options.clearColor] - Background color
 * @param {GPULoadOp} [options.loadOp='clear'] - Load operation
 * @param {GPUStoreOp} [options.storeOp='store'] - Store operation
 * @returns {GPURenderPassEncoder}
 *
 * @example
 * const pass = beginRenderPass(encoder, canvasTexture.createView(), {
 *   clearColor: { r: 0.1, g: 0.1, b: 0.1, a: 1.0 }
 * });
 * // ... draw commands ...
 * pass.end();
 */
export function beginRenderPass(encoder, textureView, options = {}) {
	const { clearColor = { r: 0, g: 0, b: 0, a: 1 }, loadOp = 'clear', storeOp = 'store' } = options;

	return encoder.beginRenderPass({
		colorAttachments: [
			{
				view: textureView,
				clearValue: clearColor,
				loadOp, // 'clear' = clear before rendering, 'load' = keep existing content
				storeOp // 'store' = save result, 'discard' = don't save (for temp textures)
			}
		]
	});
}

/**
 * Begin a render pass with depth testing (for 3D).
 *
 * @param {GPUCommandEncoder} encoder
 * @param {GPUTextureView} colorView - Color attachment
 * @param {GPUTextureView} depthView - Depth attachment
 * @param {Object} [options]
 * @param {GPUColor} [options.clearColor]
 * @param {number} [options.clearDepth=1.0]
 * @returns {GPURenderPassEncoder}
 *
 * @example
 * const pass = beginRenderPassWithDepth(encoder, colorView, depthView);
 */
export function beginRenderPassWithDepth(encoder, colorView, depthView, options = {}) {
	const { clearColor = { r: 0, g: 0, b: 0, a: 1 }, clearDepth = 1.0 } = options;

	return encoder.beginRenderPass({
		colorAttachments: [
			{
				view: colorView,
				clearValue: clearColor,
				loadOp: 'clear',
				storeOp: 'store'
			}
		],
		depthStencilAttachment: {
			view: depthView,
			depthClearValue: clearDepth, // 1.0 = far plane, 0.0 = near plane
			depthLoadOp: 'clear',
			depthStoreOp: 'store'
		}
	});
}

/**
 * Common clear colors.
 */
export const ClearColors = {
	black: { r: 0, g: 0, b: 0, a: 1 },
	white: { r: 1, g: 1, b: 1, a: 1 },
	darkGray: { r: 0.1, g: 0.1, b: 0.1, a: 1 },
	blue: { r: 0, g: 0, b: 1, a: 1 },
	cornflowerBlue: { r: 0.392, g: 0.584, b: 0.929, a: 1 } // Classic 3D app color!
};

/**
 * Execute a simple render pass with a callback.
 * Handles encoder creation and command submission.
 *
 * @param {GPUDevice} device
 * @param {GPUTextureView} textureView
 * @param {Function} drawCallback - Function that receives the render pass encoder
 * @param {Object} [options] - Clear color options
 *
 * @example
 * executeRenderPass(device, canvasView, (pass) => {
 *   pass.setPipeline(pipeline);
 *   pass.setVertexBuffer(0, vertexBuffer);
 *   pass.draw(3);
 * });
 */
export function executeRenderPass(device, textureView, drawCallback, options = {}) {
	const encoder = device.createCommandEncoder();
	const pass = beginRenderPass(encoder, textureView, options);

	// Execute the drawing commands
	drawCallback(pass);

	pass.end();

	// Submit to GPU
	device.queue.submit([encoder.finish()]);
}

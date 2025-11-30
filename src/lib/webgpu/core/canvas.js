/**
 * @fileoverview Canvas context configuration utilities
 *
 * LEARNING NOTE:
 * The canvas context is the bridge between HTML and WebGPU.
 * It provides textures that you render into, which then display on screen.
 *
 * Proper canvas configuration is crucial for:
 * - Hi-DPI display support (Retina, 4K)
 * - Correct aspect ratios
 * - Performance optimization
 */

/**
 * Configure a canvas for WebGPU rendering.
 *
 * @param {HTMLCanvasElement} canvas - The canvas element
 * @param {GPUDevice} device - The WebGPU device
 * @param {Object} options - Configuration options
 * @param {GPUTextureFormat} [options.format] - Texture format (auto-detected if not provided)
 * @param {GPUCanvasAlphaMode} [options.alphaMode='opaque'] - Alpha mode
 * @param {number} [options.devicePixelRatio] - Custom DPR (auto-detected if not provided)
 * @returns {{context: GPUCanvasContext, format: GPUTextureFormat}}
 *
 * @example
 * const { context, format } = configureCanvas(canvas, device);
 */
export function configureCanvas(canvas, device, options = {}) {
	// Get the WebGPU context from the canvas
	const context = canvas.getContext('webgpu');

	if (!context) {
		throw new Error('Failed to get WebGPU context from canvas');
	}

	// Determine the texture format
	// This is usually 'bgra8unorm' on most systems
	const format = options.format || navigator.gpu.getPreferredCanvasFormat();

	// Handle high-DPI displays
	const dpr = options.devicePixelRatio || window.devicePixelRatio || 1;

	// Set the actual rendering resolution
	// This is different from the CSS display size!
	canvas.width = canvas.clientWidth * dpr;
	canvas.height = canvas.clientHeight * dpr;

	// Configure the context
	context.configure({
		device,
		format,
		alphaMode: options.alphaMode || 'opaque'
		// Note: 'alphaMode' options:
		// - 'opaque': Canvas is fully opaque (best performance)
		// - 'premultiplied': Canvas can be transparent with premultiplied alpha
	});

	return { context, format };
}

/**
 * Resize a canvas and reconfigure its context.
 * Call this when the window or canvas size changes.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {GPUCanvasContext} context
 * @param {number} [devicePixelRatio] - Custom DPR
 *
 * @example
 * window.addEventListener('resize', () => {
 *   resizeCanvas(canvas, context);
 * });
 */
export function resizeCanvas(canvas, context, devicePixelRatio) {
	const dpr = devicePixelRatio || window.devicePixelRatio || 1;

	// Update canvas resolution
	canvas.width = canvas.clientWidth * dpr;
	canvas.height = canvas.clientHeight * dpr;

	// Note: You don't need to call context.configure() again
	// The context automatically uses the new size
}

/**
 * Get the current aspect ratio of the canvas.
 * Useful for setting up cameras and projections.
 *
 * @param {HTMLCanvasElement} canvas
 * @returns {number} Width / Height
 */
export function getAspectRatio(canvas) {
	return canvas.width / canvas.height;
}

/**
 * Create a full-screen canvas setup with auto-resize.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {GPUDevice} device
 * @param {Function} [onResize] - Callback when canvas resizes
 * @returns {{context: GPUCanvasContext, format: GPUTextureFormat, cleanup: Function}}
 *
 * @example
 * const { context, format, cleanup } = setupFullscreenCanvas(canvas, device, () => {
 *   console.log('Canvas resized!');
 * });
 *
 * // Later, when component unmounts:
 * cleanup();
 */
export function setupFullscreenCanvas(canvas, device, onResize) {
	// Initial configuration
	const { context, format } = configureCanvas(canvas, device);

	// Set up resize handler
	const handleResize = () => {
		resizeCanvas(canvas, context);
		if (onResize) {
			onResize({
				width: canvas.width,
				height: canvas.height,
				aspectRatio: getAspectRatio(canvas)
			});
		}
	};

	window.addEventListener('resize', handleResize);

	// Return cleanup function
	const cleanup = () => {
		window.removeEventListener('resize', handleResize);
	};

	return { context, format, cleanup };
}

/**
 * Canvas configuration presets for common scenarios.
 */
export const CanvasPresets = {
	/**
	 * Standard opaque rendering (most common).
	 */
	standard: {
		alphaMode: 'opaque'
	},

	/**
	 * Transparent canvas (for overlays).
	 */
	transparent: {
		alphaMode: 'premultiplied'
	},

	/**
	 * High-quality rendering (force 2x DPR).
	 */
	highQuality: {
		alphaMode: 'opaque',
		devicePixelRatio: 2
	},

	/**
	 * Performance mode (force 1x DPR).
	 */
	performance: {
		alphaMode: 'opaque',
		devicePixelRatio: 1
	}
};

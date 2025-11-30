/**
 * @fileoverview WebGPU Device initialization utilities
 *
 * LEARNING NOTE:
 * The device is your main interface to the GPU. All GPU resources
 * (buffers, textures, pipelines) are created through the device.
 *
 * This module encapsulates the initialization boilerplate so you don't
 * have to repeat it in every example.
 */

/**
 * Check if WebGPU is supported in the current browser.
 *
 * @returns {boolean}
 */
export function isWebGPUSupported() {
	return 'gpu' in navigator;
}

/**
 * Initialize WebGPU and return the adapter and device.
 *
 * @returns {Promise<{adapter: GPUAdapter, device: GPUDevice}>}
 * @throws {Error} If WebGPU is not supported or initialization fails
 *
 * @example
 * try {
 *   const { adapter, device } = await initWebGPU();
 *   // Use device to create resources
 * } catch (error) {
 *   console.error('WebGPU not available:', error);
 * }
 */
export async function initWebGPU() {
	// Step 1: Check if WebGPU is available
	if (!isWebGPUSupported()) {
		throw new Error(
			'WebGPU is not supported in this browser. ' +
				'Please use Chrome 113+, Edge 113+, or a browser with WebGPU support.'
		);
	}

	// Step 2: Request a GPU adapter
	// The adapter represents a physical/virtual GPU
	const adapter = await navigator.gpu.requestAdapter();

	if (!adapter) {
		throw new Error(
			'Failed to get GPU adapter. ' +
				'Your system might not have a compatible GPU or drivers.'
		);
	}

	// Step 3: Request a logical device from the adapter
	// The device is your handle for creating GPU resources
	const device = await adapter.requestDevice();

	// Optional: Log GPU info for debugging (helpful for learning)
	console.log('WebGPU initialized:', {
		adapterInfo: adapter.info || 'N/A',
		limits: device.limits
	});

	return { adapter, device };
}

/**
 * Request a device with specific features and limits.
 * Useful for advanced scenarios (compute shaders, advanced texture formats, etc.)
 *
 * @param {GPUDeviceDescriptor} descriptor - Device configuration
 * @returns {Promise<{adapter: GPUAdapter, device: GPUDevice}>}
 *
 * @example
 * const { device } = await initWebGPUWithFeatures({
 *   requiredFeatures: ['timestamp-query'],
 *   requiredLimits: {
 *     maxBufferSize: 256 * 1024 * 1024, // 256MB
 *   }
 * });
 */
export async function initWebGPUWithFeatures(descriptor) {
	if (!isWebGPUSupported()) {
		throw new Error('WebGPU is not supported in this browser.');
	}

	const adapter = await navigator.gpu.requestAdapter();
	if (!adapter) {
		throw new Error('Failed to get GPU adapter.');
	}

	const device = await adapter.requestDevice(descriptor);

	return { adapter, device };
}

/**
 * Set up error handling for the device.
 * WebGPU errors can be captured asynchronously.
 *
 * @param {GPUDevice} device
 *
 * @example
 * const { device } = await initWebGPU();
 * setupDeviceErrorHandling(device);
 */
export function setupDeviceErrorHandling(device) {
	// Listen for uncaptured errors
	device.addEventListener('uncapturederror', (event) => {
		console.error('Uncaptured GPU error:', event.error);
	});

	// Listen for device loss (GPU crash, driver update, etc.)
	device.lost.then((info) => {
		console.error('GPU device lost:', info.message, info.reason);
	});
}

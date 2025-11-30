/**
 * Core WebGPU utilities
 *
 * Re-exports device and canvas initialization helpers.
 */

export {
	isWebGPUSupported,
	initWebGPU,
	initWebGPUWithFeatures,
	setupDeviceErrorHandling
} from './device.js';

export {
	configureCanvas,
	resizeCanvas,
	getAspectRatio,
	setupFullscreenCanvas,
	CanvasPresets
} from './canvas.js';

export { Buffers } from './buffers.js';

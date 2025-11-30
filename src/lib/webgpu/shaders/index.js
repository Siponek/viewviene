/**
 * @fileoverview Shader loading utilities
 *
 * LEARNING NOTE:
 * In Vite, you can import text files (like .wgsl shaders) using the `?raw` suffix.
 * This gives you the file contents as a string at build time.
 */

// Import shaders as raw strings
import basicShader from './basic.wgsl?raw';
import animatedShader from './animated.wgsl?raw';
import basic3dShader from './basic3d.wgsl?raw';

/**
 * Pre-loaded shader source code.
 * Use these instead of embedding shader code in your JavaScript.
 */
export const Shaders = {
	/** Basic vertex + fragment shader for colored geometry (Phase 1) */
	basic: basicShader,

	/** Animated shader with uniform time (Phase 2) */
	animated: animatedShader,

	/** 3D shader with MVP matrix transformations (Phase 3) */
	basic3d: basic3dShader
};

/**
 * Create a shader module from source code.
 *
 * @param {GPUDevice} device
 * @param {string} code - WGSL shader source code
 * @param {string} [label] - Optional label for debugging
 * @returns {GPUShaderModule}
 *
 * @example
 * const shaderModule = createShaderModule(device, Shaders.basic, 'Basic Shader');
 */
export function createShaderModule(device, code, label) {
	return device.createShaderModule({
		label,
		code
	});
}

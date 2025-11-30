/**
 * WebGPU utilities for clean, readable graphics code
 *
 * This is your main entry point for all WebGPU functionality.
 * Organized by feature for easy navigation and learning.
 */

// Core utilities (device & canvas setup)
export * from './core/index.js';

// Geometry (vertices, shapes, buffers)
export * from './geometry/index.js';

// Shaders (WGSL code & loading)
export * from './shaders/index.js';

// Rendering (pipelines & render passes)
export * from './rendering/index.js';

// Uniforms (passing data to shaders)
export * from './uniforms/index.js';

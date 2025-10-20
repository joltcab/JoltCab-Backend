/**
 * Image Quality Verification Service
 * Checks image quality before processing
 */

const sharp = require('sharp');
const Jimp = require('jimp');

class ImageQualityService {
    constructor() {
        this.minWidth = 1920;
        this.minHeight = 1080;
        this.maxFileSize = 5 * 1024 * 1024; // 5MB
        this.minBrightnessScore = 40;
        this.maxBrightnessScore = 220;
        this.minSharpnessScore = 100;
    }

    /**
     * Main quality check function
     */
    async checkQuality(imageBuffer) {
        try {
            const results = {
                passed: true,
                issues: [],
                scores: {},
                metadata: {}
            };

            // Get image metadata
            const metadata = await sharp(imageBuffer).metadata();
            results.metadata = {
                width: metadata.width,
                height: metadata.height,
                format: metadata.format,
                size: imageBuffer.length
            };

            // Check resolution
            if (!this.checkResolution(metadata, results)) {
                results.passed = false;
            }

            // Check file size
            if (!this.checkFileSize(imageBuffer.length, results)) {
                results.passed = false;
            }

            // Check blur/sharpness
            const sharpnessScore = await this.checkSharpness(imageBuffer);
            results.scores.sharpness = sharpnessScore;
            if (sharpnessScore < this.minSharpnessScore) {
                results.passed = false;
                results.issues.push({
                    type: 'blur',
                    message: 'Image is too blurry. Please take a clearer photo.',
                    score: sharpnessScore
                });
            }

            // Check brightness/lighting
            const brightnessScore = await this.checkBrightness(imageBuffer);
            results.scores.brightness = brightnessScore;
            if (brightnessScore < this.minBrightnessScore) {
                results.passed = false;
                results.issues.push({
                    type: 'dark',
                    message: 'Image is too dark. Please take photo in better lighting.',
                    score: brightnessScore
                });
            } else if (brightnessScore > this.maxBrightnessScore) {
                results.passed = false;
                results.issues.push({
                    type: 'bright',
                    message: 'Image is too bright. Please avoid direct light.',
                    score: brightnessScore
                });
            }

            // Check edge detection (document completeness)
            const edgeScore = await this.checkEdges(imageBuffer);
            results.scores.edges = edgeScore;
            if (edgeScore < 70) {
                results.passed = false;
                results.issues.push({
                    type: 'incomplete',
                    message: 'Document edges are cut off. Please capture the entire document.',
                    score: edgeScore
                });
            }

            return results;
        } catch (error) {
            console.error('Image quality check error:', error);
            throw new Error('Failed to check image quality: ' + error.message);
        }
    }

    /**
     * Check image resolution
     */
    checkResolution(metadata, results) {
        if (metadata.width < this.minWidth || metadata.height < this.minHeight) {
            results.issues.push({
                type: 'resolution',
                message: `Image resolution too low. Minimum: ${this.minWidth}x${this.minHeight}`,
                current: `${metadata.width}x${metadata.height}`
            });
            return false;
        }
        return true;
    }

    /**
     * Check file size
     */
    checkFileSize(size, results) {
        if (size > this.maxFileSize) {
            results.issues.push({
                type: 'filesize',
                message: 'File size too large. Maximum: 5MB',
                current: `${(size / 1024 / 1024).toFixed(2)}MB`
            });
            return false;
        }
        return true;
    }

    /**
     * Check image sharpness (blur detection)
     */
    async checkSharpness(imageBuffer) {
        try {
            const image = await Jimp.read(imageBuffer);
            const { data, width, height } = image.bitmap;

            // Laplacian variance method for blur detection
            let sum = 0;
            let count = 0;

            for (let y = 1; y < height - 1; y++) {
                for (let x = 1; x < width - 1; x++) {
                    const idx = (y * width + x) * 4;
                    const gray = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;

                    const neighbors = [
                        (data[((y - 1) * width + x) * 4] + data[((y - 1) * width + x) * 4 + 1] + data[((y - 1) * width + x) * 4 + 2]) / 3,
                        (data[((y + 1) * width + x) * 4] + data[((y + 1) * width + x) * 4 + 1] + data[((y + 1) * width + x) * 4 + 2]) / 3,
                        (data[(y * width + (x - 1)) * 4] + data[(y * width + (x - 1)) * 4 + 1] + data[(y * width + (x - 1)) * 4 + 2]) / 3,
                        (data[(y * width + (x + 1)) * 4] + data[(y * width + (x + 1)) * 4 + 1] + data[(y * width + (x + 1)) * 4 + 2]) / 3
                    ];

                    const laplacian = Math.abs(4 * gray - neighbors.reduce((a, b) => a + b, 0));
                    sum += laplacian;
                    count++;
                }
            }

            return sum / count;
        } catch (error) {
            console.error('Sharpness check error:', error);
            return 0;
        }
    }

    /**
     * Check image brightness
     */
    async checkBrightness(imageBuffer) {
        try {
            const { data } = await sharp(imageBuffer)
                .greyscale()
                .raw()
                .toBuffer({ resolveWithObject: true });

            let sum = 0;
            for (let i = 0; i < data.length; i++) {
                sum += data[i];
            }

            return sum / data.length;
        } catch (error) {
            console.error('Brightness check error:', error);
            return 0;
        }
    }

    /**
     * Check edges (document completeness)
     */
    async checkEdges(imageBuffer) {
        try {
            const image = await Jimp.read(imageBuffer);
            const { data, width, height } = image.bitmap;

            // Check edges for dark pixels (document boundaries)
            let edgePixels = 0;
            const threshold = 50;
            const edgeWidth = 20;

            // Check top and bottom edges
            for (let x = 0; x < width; x++) {
                for (let y = 0; y < edgeWidth; y++) {
                    const topIdx = (y * width + x) * 4;
                    const bottomIdx = ((height - 1 - y) * width + x) * 4;
                    
                    const topGray = (data[topIdx] + data[topIdx + 1] + data[topIdx + 2]) / 3;
                    const bottomGray = (data[bottomIdx] + data[bottomIdx + 1] + data[bottomIdx + 2]) / 3;
                    
                    if (topGray < threshold) edgePixels++;
                    if (bottomGray < threshold) edgePixels++;
                }
            }

            // Check left and right edges
            for (let y = 0; y < height; y++) {
                for (let x = 0; x < edgeWidth; x++) {
                    const leftIdx = (y * width + x) * 4;
                    const rightIdx = (y * width + (width - 1 - x)) * 4;
                    
                    const leftGray = (data[leftIdx] + data[leftIdx + 1] + data[leftIdx + 2]) / 3;
                    const rightGray = (data[rightIdx] + data[rightIdx + 1] + data[rightIdx + 2]) / 3;
                    
                    if (leftGray < threshold) edgePixels++;
                    if (rightGray < threshold) edgePixels++;
                }
            }

            const totalEdgePixels = (width + height) * 2 * edgeWidth;
            return (edgePixels / totalEdgePixels) * 100;
        } catch (error) {
            console.error('Edge check error:', error);
            return 0;
        }
    }

    /**
     * Enhance image quality if needed
     */
    async enhanceImage(imageBuffer) {
        try {
            return await sharp(imageBuffer)
                .normalize() // Auto-adjust brightness/contrast
                .sharpen() // Sharpen slightly
                .toBuffer();
        } catch (error) {
            console.error('Image enhancement error:', error);
            return imageBuffer;
        }
    }
}

module.exports = new ImageQualityService();

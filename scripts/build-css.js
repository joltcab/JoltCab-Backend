#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const postcss = require('postcss');
const tailwindcss = require('@tailwindcss/postcss');
const autoprefixer = require('autoprefixer');

const inputFile = path.join(__dirname, '../public/css/tailwind.css');
const outputFile = path.join(__dirname, '../public/css/tailwind.min.css');

async function buildCSS() {
    console.log('🔨 Building Tailwind CSS...');
    
    try {
        const css = fs.readFileSync(inputFile, 'utf8');
        
        const result = await postcss([
            tailwindcss,
            autoprefixer,
        ]).process(css, {
            from: inputFile,
            to: outputFile,
        });
        
        fs.writeFileSync(outputFile, result.css);
        
        if (result.map) {
            fs.writeFileSync(outputFile + '.map', result.map.toString());
        }
        
        console.log('✅ Tailwind CSS built successfully!');
        console.log(`   Output: ${outputFile}`);
    } catch (error) {
        console.error('❌ Error building CSS:', error);
        process.exit(1);
    }
}

buildCSS();

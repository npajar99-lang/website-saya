#!/bin/sh
# Merakit web/avatar3d.js. Butuh Node: npm i three esbuild di folder ini (node_modules tidak ikut di-commit).
npx esbuild "$(dirname "$0")/avatar3d.src.js" --bundle --minify --format=iife --legal-comments=inline --outfile="$(dirname "$0")/../web/avatar3d.js"

# 3D Model Viewer Setup Guide

## Overview
The Robowars page now includes an interactive 3D model viewer that allows users to rotate, zoom, and examine the Raudra combat robot from all angles.

## How to Add Your 3D Model

### Step 1: Prepare Your 3D Model

1. **Export your model** in one of these formats:
   - `.glb` (Binary GLTF - Recommended)
   - `.gltf` (Text GLTF + separate files)

2. **Model Requirements:**
   - Recommended size: Under 10MB
   - Polygon count: Keep under 100k triangles for smooth performance
   - Textures: Use compressed textures (JPG for color, PNG for transparency)
   - Scale: Model should be roughly 1-2 units in size

3. **Software Options for Export:**
   - **Blender** (Free): Export → glTF 2.0 (.glb/.gltf)
   - **Fusion 360**: File → Export → Select glTF
   - **SolidWorks**: Use plugins for glTF export
   - **Online Converters**: Upload .obj/.stl files to convert to .glb

### Step 2: Add Model to Your Project

1. Create this directory structure:
   ```
   d:\Git\Texcelerators\
   └── Assets/
       └── models/
           └── raudra.glb  ← Your model file here
   ```

2. Place your exported `.glb` file here and name it `raudra.glb`

### Step 3: (Optional) Use a Different File Name

If you want to use a different filename or format:

1. Open `Robowars.js`
2. Find this line (around line 1150):
   ```javascript
   const modelPath = 'Assets/models/raudra.glb';
   ```
3. Change it to your filename:
   ```javascript
   const modelPath = 'Assets/models/your-model-name.glb';
   ```

## Features Included

✅ **Interactive Controls:**
- Drag to rotate
- Scroll to zoom
- Right-click to pan

✅ **Camera Presets:**
- Default View (perspective)
- Top View (overhead)
- Front View
- Side View

✅ **Professional Lighting:**
- Three-point lighting setup
- Shadow casting
- Metallic/roughness materials

✅ **Fallback Support:**
- Shows a placeholder cube if model is unavailable
- Graceful error handling

## Recommended Blender Export Settings

If using Blender:

1. Select your model
2. File → Export → glTF 2.0 (.glb)
3. Use these settings:
   - Format: glTF Binary (.glb)
   - Include: Selected Objects
   - Transform: +Y Up
   - Compression: Enabled
   - Apply Modifiers: Yes
   - UVs: Yes
   - Normals: Yes
   - Materials: Export

## Testing

1. Open `Robowars.html` in a browser
2. Scroll to the "Explore Raudra in 3D" section
3. You should see:
   - Loading spinner (briefly)
   - Your 3D model (if file exists)
   - OR a blue placeholder cube (if file doesn't exist)

## Troubleshooting

**Model not showing?**
- Check browser console (F12) for errors
- Verify file path is correct
- Ensure file is under 10MB
- Try using .glb format instead of .gltf

**Model too big/small?**
- The viewer auto-scales models, but you can adjust the scale in `Robowars.js` around line 1120

**Model looks dark?**
- Adjust light intensity in `Robowars.js` around lines 1070-1090

**Performance issues?**
- Reduce polygon count in your 3D software
- Compress textures
- Use smaller texture sizes (1024x1024 or less)

## Need Help?

The viewer will work with a placeholder cube even without a 3D model file, so your page won't break. When you're ready, just add your .glb file to the Assets/models/ folder!

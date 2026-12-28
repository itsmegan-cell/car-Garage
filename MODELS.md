# Adding the car models
No model files are included. Download each from Sketchfab (free account; choose GLB or convert the glTF), and save with this exact name in assets/models/.

| File | Source (CC BY as listed by uploader) |
|---|---|
| hellcat.glb | https://sketchfab.com/3d-models/2018-dodge-challenger-srt-hellcat-e31b4430d9934f61b212f55f194c9ef7 (1.2M triangles) |
| gtr.glb | https://sketchfab.com/3d-models/nissan-gtr-r35-51c912a8310c4e00a82ad7673d84228a (567k) |
| aventador.glb | https://sketchfab.com/3d-models/free-lamborghini-aventador-lp-700-4-df69d51ba10146f79c8c765810ca2132 (1.5M) |
| charger.glb | Not found: no clearly licensed free 2013 SRT8 model turned up |
| viper.glb | Not found (ACR) |
| durango.glb | Not found with a confirmed license |
| custom.glb | Any model you have the right to use (or pick it in the app) |

Check the license on the page before downloading. An uploader's CC label does not prove the mesh is original (game rips are common), and it does not cover car makers' trademarks. If you use a different model, update its credit in CREDIT in script.js.

## Shrink for iPhone (needs Node.js)
    npx @gltf-transform/cli optimize raw.glb assets/models/gtr.glb --compress draco --texture-size 1024
Aim for under about 15 MB and 300k triangles per car; reduce heavier meshes in Blender (Decimate modifier).

## Run
Upload the whole folder to GitHub, then Settings > Pages > deploy from a branch. To test locally: `python3 -m http.server` (opening index.html directly will not load models). File names are case-sensitive.

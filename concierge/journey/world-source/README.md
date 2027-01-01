# How the world was built

These scripts made the files in `cinematic-journey/media/`. The site does not run them. They are kept so the world can be changed later, and they are working scripts, not a one-command build: they expect a working folder with `src/`, `ph/`, `out/` and `pub/`, and some inputs that are not in the repository (the reference pictures and the downloads listed below).

1. `lay.py`: the shared layout. Walkway, corridor, gallery, lift, station and the line of light. Change positions here first.
2. `dem.py`, `far2.py`: real terrain round the fjord. `xrock.py`, `near.py`, `deci.py`: the stone X, the rocks and their lighter versions.
3. `kit.py`, `arch.py`, `space.py`: buildings and space station. `pano.py`, `sky2.py`: the sky.
4. `scene.py`, `look.py`, `look2.py`: the Blender scene and quick previews. `bake.py`, `bake2.py`: traced light. `dn2.py`: noise removal. `env.py`, `envpack.py`: surroundings for reflections.
5. `tex.py`, `maps.py`, `asst.py`, `loops.py`: surfaces, Earth, the assistant and the gallery loops.
6. `pack.py` writes `world.bin`, `pack.py s` the phone version.

Tools: Blender 5.3 as a Python module (`bpy`), numpy, scipy, OpenCV, scikit-image, trimesh, fast-simplification, pyoidn.

Sources: surfaces and one sky from Poly Haven (CC0), terrain from the public Terrain Tiles on AWS, sunbeams, Earth and the assistant from the reference pictures supplied for this project, loops from our own cinematic pages.

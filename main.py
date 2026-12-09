"""Hand in the Astral Age pilot's sheet of stills.

Copies keyframes.jpg (the 8-still sheet made from video.mp4 with the kit's
exact ffmpeg commands) to /output/entry.png and prints that path.
Standard library only.
"""

import os
import shutil

out = os.path.join(os.environ.get("MAKEFUN_OUTPUT_DIR", "/output"), "entry.png")
shutil.copyfile(
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "keyframes.jpg"),
    out,
)
print(out)

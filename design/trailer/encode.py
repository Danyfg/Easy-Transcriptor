"""Lee fotogramas BGRA por la entrada estándar y los une con docs/trailer/audio.wav en un MP4. Lo llama render.mjs."""
import sys
from fractions import Fraction
from pathlib import Path

import av
import numpy as np

target, height, fps = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
with av.open(target, "w", options={"movflags": "+faststart"}) as out:
    video = out.add_stream("libx264", rate=fps, options={"crf": "17", "preset": "veryfast", "tune": "animation"})
    cc = video.codec_context
    cc.width, cc.height, cc.pix_fmt, cc.time_base = 1080, height, "yuv420p", Fraction(1, fps)
    cc.color_range, cc.colorspace, cc.color_primaries, cc.color_trc = 1, 1, 1, 1
    audio = out.add_stream("aac", rate=48000, options={"b": "192000"})
    i = 0
    while len(pixels := sys.stdin.buffer.read(1080 * height * 4)) == 1080 * height * 4:
        frame = av.VideoFrame.from_ndarray(np.frombuffer(pixels, np.uint8).reshape(height, 1080, 4), format="bgra")
        frame = frame.reformat(format="yuv420p", dst_colorspace="ITU709", dst_color_range="MPEG")
        frame.pts, frame.time_base = i, Fraction(1, fps)
        out.mux(video.encode(frame))
        i += 1
    out.mux(video.encode(None))
    with av.open(str(Path(__file__).resolve().parents[2] / "docs/trailer/audio.wav")) as sound:
        for frame in sound.decode(audio=0):
            out.mux(audio.encode(frame))
        out.mux(audio.encode(None))
print(f"{target}: {i} fotogramas")

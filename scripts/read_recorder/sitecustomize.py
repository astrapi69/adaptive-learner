"""Start the read recorder in every Python process of a recorded run (#4294).

Python imports ``sitecustomize`` at startup when its directory is on
``PYTHONPATH``; ``read_recorder.py`` says how.
"""

import os

if os.environ.get("EXTERNAL_READS_OUT"):
    from read_recorder_hook import install

    install()

"""The entry point of the independent program (python3 -m scripts.independent)."""

import sys

from .cli import main

if __name__ == "__main__":
    sys.exit(main())

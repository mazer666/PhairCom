"""Constants of the PhairCom profile of the Open Board Format.

The profile keeps the published vocabulary of the Open Board Format for the
board, the buttons, the grid and the pictures. The container of this
profile (a ZIP file with a "metadata.json" whose "format" is the number 1,
the pages of a board and the pictures of the symbols) is the part that this
project defines, because no normative published text for it was reachable.
"""

# Version of the metadata document of this profile.
FORMAT_VERSION = 1

# Format versions this program reads.
SUPPORTED_FORMAT_VERSIONS = (1,)

# Name of the metadata document inside the container.
METADATA_NAME = "metadata.json"

# Folder of the symbol pictures inside the container.
SYMBOLS_DIR = "symbols"

# Folder of the further board documents inside an OBZ package.
DOCUMENTS_DIR = "documents"

# Key of the project extension inside a button.
EXTENSION_KEY = "ext_phaircom"

# Name of the program that writes a container.
GENERATOR = "phaircom-independent 0.1.0"

# Content types of the pictures the program accepts.
SUPPORTED_IMAGE_TYPES = ("image/svg+xml", "image/png", "image/jpeg", "image/gif", "image/webp")

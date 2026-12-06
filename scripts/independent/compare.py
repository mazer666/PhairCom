"""The comparison of two boards after a round trip (INT-02 preparation).

The comparison names every difference it finds. It compares the fields that
the exchange can carry: the board, its grid, and every cell with its label,
its speech text, its symbol, its position and its target.
"""

# The fields of a board that the comparison always looks at.
BOARD_FIELDS = ("id", "title", "locale", "columns", "rows")

# The fields that the format cannot carry; they are compared on request.
LOSS_FIELDS = ("revision", "status")


def _tiles(board: dict) -> dict:
    """The cells of a board, addressed by their id."""
    return {str(tile.get("id", "")): tile for tile in board.get("tiles", [])}


def _tile_differences(first: dict, second: dict, tile_id: str) -> list:
    """The differences of one cell of the board."""
    names = []
    for field in ("label", "speechText", "destinationBoardId"):
        if first.get(field) != second.get(field):
            names.append(f"the field \"{field}\" of the cell {tile_id} differs")
    if bool(first.get("hidden", False)) != bool(second.get("hidden", False)):
        names.append(f"the cell {tile_id} differs in the field \"hidden\"")
    for field in ("row", "column"):
        left = first.get("position", {}).get(field)
        right = second.get("position", {}).get(field)
        if left != right:
            names.append(f"the position of the cell {tile_id} differs in the field \"{field}\"")
    left_art = first.get("artwork", {})
    right_art = second.get("artwork", {})
    if isinstance(left_art, dict) and isinstance(right_art, dict):
        for field in ("id", "version"):
            if left_art.get(field) != right_art.get(field):
                names.append(f"the symbol of the cell {tile_id} differs in the field \"{field}\"")
    return names


def compare_boards(first: dict, second: dict, include_losses: bool = False) -> list:
    """Every difference between two boards of the application."""
    differences = []
    for field in BOARD_FIELDS:
        if first.get(field) != second.get(field):
            differences.append(f"the board differs in the field \"{field}\"")
    if include_losses:
        for field in LOSS_FIELDS:
            if first.get(field) != second.get(field):
                differences.append(f"the board differs in the field \"{field}\"")
    left = _tiles(first)
    right = _tiles(second)
    for tile_id in sorted(set(left) | set(right)):
        if tile_id not in left:
            differences.append(f"the cell {tile_id} is missing in the first board")
        elif tile_id not in right:
            differences.append(f"the cell {tile_id} is missing in the second board")
        else:
            differences.extend(_tile_differences(left[tile_id], right[tile_id], tile_id))
    return differences

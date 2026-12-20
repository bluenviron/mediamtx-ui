import type { UIViewPath } from '#lib/services/api/config/types.ts';

type Tile = Required<UIViewPath>;

export type PlacedTile = Tile & { row: number; col: number };

type GridPage = { offset: number; tiles: PlacedTile[] };

const tileCells = (tile: Tile, start: number, cols: number): number[] => {
	const cells: number[] = [];
	for (let row = 0; row < tile.rows; row++) {
		for (let col = 0; col < tile.cols; col++) {
			cells.push(start + row * cols + col);
		}
	}
	return cells;
};

const placeTile = (
	tile: Tile,
	rows: number,
	cols: number,
	start: number,
	occupied: Set<number>
): number => {
	for (let i = start; i < (rows - tile.rows + 1) * cols; i++) {
		if ((i % cols) + tile.cols > cols) {
			continue;
		}
		const cells = tileCells(tile, i, cols);
		if (cells.every((cell) => !occupied.has(cell))) {
			for (const cell of cells) {
				occupied.add(cell);
			}
			return i;
		}
	}
	return -1;
};

export const paginateTiles = (paths: Tile[], rows: number, cols: number): GridPage[] => {
	const pages: GridPage[] = [];
	const occupied = new Set<number>();
	let offset = 0;
	let start = 0;
	let tiles: PlacedTile[] = [];

	for (const path of paths) {
		let position = placeTile(path, rows, cols, start, occupied);
		if (position === -1) {
			pages.push({ offset, tiles });
			offset += tiles.length;
			tiles = [];
			occupied.clear();
			position = placeTile(path, rows, cols, 0, occupied);
		}
		tiles.push({ ...path, row: Math.floor(position / cols) + 1, col: (position % cols) + 1 });
		start = position + 1;
	}
	if (tiles.length > 0) {
		pages.push({ offset, tiles });
	}
	return pages;
};

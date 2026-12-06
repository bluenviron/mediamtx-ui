export type ProfileRow = { name: string; flat: number; cum: number };

export type Profile = {
	unit: string;
	type: string;
	total: number;
	rows: ProfileRow[];
};

type Field = { num: number; wire: number; value: number; bytes?: Uint8Array };

const decoder = new TextDecoder();

const readVarint = (buf: Uint8Array, pos: number): [number, number] => {
	let result = 0;
	let mul = 1;
	while (pos < buf.length) {
		const b = buf[pos++];
		result += (b & 0x7f) * mul;
		if (!(b & 0x80)) {
			break;
		}
		mul *= 128;
	}
	return [result, pos];
};

const readFields = (buf: Uint8Array): Field[] => {
	const fields: Field[] = [];
	let pos = 0;
	while (pos < buf.length) {
		let tag: number;
		[tag, pos] = readVarint(buf, pos);
		const num = tag >>> 3;
		const wire = tag & 7;
		if (wire === 0) {
			let value: number;
			[value, pos] = readVarint(buf, pos);
			fields.push({ num, wire, value });
		} else if (wire === 2) {
			let len: number;
			[len, pos] = readVarint(buf, pos);
			fields.push({ num, wire, value: 0, bytes: buf.subarray(pos, pos + len) });
			pos += len;
		} else if (wire === 1) {
			pos += 8;
		} else if (wire === 5) {
			pos += 4;
		} else {
			throw new Error(`unsupported wire type ${wire}`);
		}
	}
	return fields;
};

const readPacked = (field: Field): number[] => {
	if (field.wire === 0) {
		return [field.value];
	}
	const out: number[] = [];
	const buf = field.bytes!;
	let pos = 0;
	while (pos < buf.length) {
		let v: number;
		[v, pos] = readVarint(buf, pos);
		out.push(v);
	}
	return out;
};

const gunzip = async (data: ArrayBuffer): Promise<Uint8Array> => {
	const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
	return new Uint8Array(await new Response(stream).arrayBuffer());
};

const bufferStartsWithGzip = (data: ArrayBuffer): boolean => {
	const b = new Uint8Array(data);
	return b[0] === 0x1f && b[1] === 0x8b;
};

const preferredTypes = ['inuse_space', 'cpu', 'goroutine'];

export const decodeProfile = async (data: ArrayBuffer): Promise<Profile> => {
	const raw = bufferStartsWithGzip(data) ? await gunzip(data) : new Uint8Array(data);
	const top = readFields(raw);

	const strings = top.filter((f) => f.num === 6).map((f) => decoder.decode(f.bytes));

	const valueTypes = top
		.filter((f) => f.num === 1)
		.map((f) => {
			const sub = readFields(f.bytes!);
			return {
				type: strings[sub.find((s) => s.num === 1)?.value ?? 0],
				unit: strings[sub.find((s) => s.num === 2)?.value ?? 0]
			};
		});
	let valueIdx = valueTypes.findIndex((v) => preferredTypes.includes(v.type));
	if (valueIdx < 0) {
		valueIdx = valueTypes.length - 1;
	}

	const functionNames = new Map<number, string>();
	for (const f of top.filter((f) => f.num === 5)) {
		const sub = readFields(f.bytes!);
		const id = sub.find((s) => s.num === 1)?.value ?? 0;
		functionNames.set(id, strings[sub.find((s) => s.num === 2)?.value ?? 0]);
	}

	const locationFunctions = new Map<number, string[]>();
	for (const l of top.filter((f) => f.num === 4)) {
		const sub = readFields(l.bytes!);
		const id = sub.find((s) => s.num === 1)?.value ?? 0;
		const names = sub
			.filter((s) => s.num === 4)
			.map((line) => readFields(line.bytes!).find((s) => s.num === 1)?.value ?? 0)
			.map((fid) => functionNames.get(fid) ?? '?');
		locationFunctions.set(id, names);
	}

	const stats = new Map<string, ProfileRow>();
	let total = 0;
	for (const s of top.filter((f) => f.num === 2)) {
		const sub = readFields(s.bytes!);
		const locs = sub.filter((x) => x.num === 1).flatMap(readPacked);
		const values = sub.filter((x) => x.num === 2).flatMap(readPacked);
		const value = values[valueIdx] ?? 0;
		total += value;

		const stack = locs.flatMap((id) => locationFunctions.get(id) ?? []);
		const seen = new Set<string>();
		stack.forEach((name, i) => {
			let row = stats.get(name);
			if (!row) {
				row = { name, flat: 0, cum: 0 };
				stats.set(name, row);
			}
			if (i === 0) {
				row.flat += value;
			}
			if (!seen.has(name)) {
				row.cum += value;
				seen.add(name);
			}
		});
	}

	const rows = [...stats.values()].sort((a, b) => b.flat - a.flat || b.cum - a.cum);
	return {
		unit: valueTypes[valueIdx]?.unit ?? '',
		type: valueTypes[valueIdx]?.type ?? '',
		total,
		rows
	};
};

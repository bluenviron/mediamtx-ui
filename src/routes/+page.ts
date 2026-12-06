import { resolve } from '$app/paths';
import { redirect } from '@sveltejs/kit';

import { ALL_VIEW, VIEWS } from '#lib/config.ts';

import type { PageLoad } from './$types';

export const load: PageLoad = () => {
	redirect(
		302,
		resolve('/streams/[view]', { view: encodeURIComponent(VIEWS[0]?.name ?? ALL_VIEW) })
	);
};

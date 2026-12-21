import { resolve } from '$app/paths';
import { redirect } from '@sveltejs/kit';

import { ALL_VIEW } from '#lib/config.ts';

import type { PageLoad } from './$types';

export const load: PageLoad = () => {
	redirect(302, resolve('/streams/[view]', { view: ALL_VIEW }));
};

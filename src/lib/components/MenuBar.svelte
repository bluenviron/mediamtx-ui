<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	import globalIcon from '#lib/assets/icons/global-conf.svg';
	import internalUsersIcon from '#lib/assets/icons/internal-users.svg';
	import pathDefaultsIcon from '#lib/assets/icons/path-defaults.svg';
	import pathsIcon from '#lib/assets/icons/paths.svg';
	import serverLoadIcon from '#lib/assets/icons/server-load.svg';
	import sessionsIcon from '#lib/assets/icons/sessions.svg';
	import streamsIcon from '#lib/assets/icons/streams.svg';
	import logo from '#lib/assets/logo.png';
	import { ALL_VIEW, VIEWS } from '#lib/config.ts';

	const currentLocation = (path: string) => {
		const routeId = page.route.id;
		if (routeId === path) {
			return 'page';
		}
		return routeId?.startsWith(`${path}/`) ? 'location' : undefined;
	};

	const currentView = (view: string) => (page.params.view === view ? 'page' : undefined);
</script>

<aside>
	<div class="logo">
		<a href={resolve('/streams/[view]', { view: ALL_VIEW })} aria-label="All streams">
			<img src={logo} alt="" />
		</a>
	</div>
	<ul>
		<li>
			<span class="group-title">Streams</span>
			<ul>
				<li>
					<a
						href={resolve('/streams/[view]', { view: ALL_VIEW })}
						aria-current={page.route.id?.startsWith('/streams/[view]')
							? currentView(ALL_VIEW)
							: undefined}
					>
						<img src={streamsIcon} alt="" />
						All streams
					</a>
				</li>
				{#each VIEWS as view (view.name)}
					<li>
						<a
							href={resolve('/streams/[view]', { view: encodeURIComponent(view.name) })}
							aria-current={page.route.id?.startsWith('/streams/[view]')
								? currentView(view.name)
								: undefined}
						>
							<img src={streamsIcon} alt="" />
							{view.name}
						</a>
					</li>
				{/each}
			</ul>
		</li>
		<li>
			<span class="group-title">Monitor</span>
			<ul>
				<li>
					<a
						href={resolve('/monitor/sessions')}
						aria-current={currentLocation('/monitor/sessions')}
					>
						<img src={sessionsIcon} alt="" />
						Sessions
					</a>
				</li>
				<li>
					<a href={resolve('/monitor/load')} aria-current={currentLocation('/monitor/load')}>
						<img src={serverLoadIcon} alt="" />
						Server load
					</a>
				</li>
			</ul>
		</li>
		<li>
			<span class="group-title">Configuration</span>
			<ul>
				<li>
					<a href={resolve('/conf/global')} aria-current={currentLocation('/conf/global')}>
						<img src={globalIcon} alt="" />
						Global
					</a>
				</li>
				<li>
					<a
						href={resolve('/conf/internal-users')}
						aria-current={currentLocation('/conf/internal-users')}
					>
						<img src={internalUsersIcon} alt="" />
						Internal Users
					</a>
				</li>
				<li>
					<a
						href={resolve('/conf/path-defaults')}
						aria-current={currentLocation('/conf/path-defaults')}
					>
						<img src={pathDefaultsIcon} alt="" />
						Path defaults
					</a>
				</li>
				<li>
					<a href={resolve('/conf/paths')} aria-current={currentLocation('/conf/paths')}>
						<img src={pathsIcon} alt="" />
						Paths
					</a>
				</li>
			</ul>
		</li>
	</ul>
</aside>

<style>
	aside {
		--menu-item-inset: 8px;
		width: 300px;
		padding: 20px 0 20px 10px;
		flex-shrink: 0;
	}
	.logo {
		height: 45px;
		margin-bottom: 60px;
	}
	.logo a img {
		height: 100%;
		width: 100%;
		object-fit: contain;
	}
	ul {
		list-style: none;
		padding: 0;
		margin: 0;
	}
	aside > ul > li {
		margin-bottom: 30px;
	}
	.group-title {
		display: block;
		color: #999;
		font-weight: 600;
		margin-bottom: 5px;
		padding-inline-start: var(--menu-item-inset);
		text-transform: uppercase;
	}
	a {
		display: flex;
		line-height: 1.5;
		align-items: center;
		gap: 10px;
		padding: 5px var(--menu-item-inset);
		border: 1px solid transparent;
		border-radius: 4px;
	}
	a:hover {
		background: rgba(128, 128, 128, 0.15);
	}
	a[aria-current] {
		background: rgb(255 255 255 / 10%);
		border-color: #666;
	}
	.logo a {
		height: 100%;
		padding: 0;
		border: 0;
	}
	.logo a:hover {
		background: none;
	}
	a img {
		width: 20px;
		height: 20px;
		flex-shrink: 0;
	}
</style>

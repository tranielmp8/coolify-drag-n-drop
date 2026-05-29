<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData } from './$types';

	// form contains data returned by fail(...) from +page.server.ts.
	// It starts as undefined, then updates after a failed form submission.
	let { form }: { form: ActionData } = $props();
</script>

<main class="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
	<div class="space-y-2">
		<p class="text-sm font-medium text-blue-700">Drag-n-drop</p>
		<h1 class="text-3xl font-semibold text-gray-950">Sign in</h1>
		<p class="text-gray-600">Use your account to continue building your board.</p>
	</div>

	<!-- use:enhance keeps the form working without a full page reload when JavaScript is available. -->
	<form method="post" use:enhance class="mt-8 space-y-5">
		<label class="block text-sm font-medium text-gray-800">
			Email
			<input
				type="email"
				name="email"
				value={form?.email ?? ''}
				autocomplete="email"
				required
				class="mt-2 block w-full rounded-md border-gray-300 px-3 py-2 shadow-sm focus:border-blue-600 focus:ring-blue-600"
			/>
		</label>

		<label class="block text-sm font-medium text-gray-800">
			Password
			<input
				type="password"
				name="password"
				autocomplete="current-password"
				required
				class="mt-2 block w-full rounded-md border-gray-300 px-3 py-2 shadow-sm focus:border-blue-600 focus:ring-blue-600"
			/>
		</label>

		<!-- Server validation and Better Auth errors show here. -->
		{#if form?.message}
			<p class="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
				{form.message}
			</p>
		{/if}

		<button
			type="submit"
			class="w-full rounded-md bg-blue-700 px-4 py-2.5 font-medium text-white transition hover:bg-blue-800"
		>
			Sign in
		</button>
	</form>

	<p class="mt-6 text-sm text-gray-600">
		Need an account?
		<a href="/auth/signup" class="font-medium text-blue-700 hover:text-blue-800">Create one</a>
	</p>
</main>

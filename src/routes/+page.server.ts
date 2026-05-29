import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

// The root route is the app entry point.
// It sends signed-in users to the dashboard and signed-out users to login.
export const load: PageServerLoad = (event) => {
	if (event.locals.user) {
		return redirect(302, '/app/dashboard');
	}

	return redirect(302, '/auth/login');
};

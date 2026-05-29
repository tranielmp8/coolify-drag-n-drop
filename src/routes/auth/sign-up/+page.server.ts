import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

// Friendly alias route:
// /auth/signup is the real signup page, but /auth/sign-up redirects there too.
export const load: PageServerLoad = () => {
	return redirect(302, '/auth/signup');
};

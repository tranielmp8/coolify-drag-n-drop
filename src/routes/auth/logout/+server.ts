import { redirect, type RequestHandler } from '@sveltejs/kit';
import { auth } from '$lib/server/auth';

// POST /auth/logout is the real signout endpoint.
// It uses the request headers so Better Auth can find and clear the session cookie.
export const POST: RequestHandler = async (event) => {
	await auth.api.signOut({
		headers: event.request.headers
	});

	return redirect(302, '/auth/login');
};

// GET keeps the route harmless if someone opens /auth/logout directly in the browser.
// It does not sign out; actual logout should be a POST.
export const GET: RequestHandler = () => {
	return redirect(302, '/auth/login');
};

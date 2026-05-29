import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { APIError } from 'better-auth/api';
import { auth } from '$lib/server/auth';

// load runs on the server before the login page renders.
// If a user is already signed in, there is no reason to show the login form.
export const load: PageServerLoad = (event) => {
	if (event.locals.user) {
		return redirect(302, '/app/dashboard');
	}

	return {};
};

export const actions: Actions = {
	// The default action runs when the form submits without a named action.
	default: async (event) => {
		const formData = await event.request.formData();
		const email = formData.get('email')?.toString().trim() ?? '';
		const password = formData.get('password')?.toString() ?? '';

		// fail returns validation data back to the same page without redirecting.
		if (!email || !password) {
			return fail(400, { message: 'Email and password are required.', email });
		}

		try {
			// Better Auth checks the email/password and sets the session cookie.
			await auth.api.signInEmail({
				body: {
					email,
					password,
					callbackURL: '/app/dashboard'
				}
			});
		} catch (error) {
			// APIError means Better Auth rejected the request in an expected way.
			if (error instanceof APIError) {
				return fail(400, { message: error.message || 'Sign in failed.', email });
			}

			return fail(500, { message: 'Unexpected error. Try again.', email });
		}

		// After a successful sign in, send the user to the protected dashboard.
		return redirect(302, '/app/dashboard');
	}
};

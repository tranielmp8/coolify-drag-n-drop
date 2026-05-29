import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { APIError } from 'better-auth/api';
import { auth } from '$lib/server/auth';

// load runs before rendering the signup page.
// Signed-in users should not create another account from this form.
export const load: PageServerLoad = (event) => {
	if (event.locals.user) {
		return redirect(302, '/app/dashboard');
	}

	return {};
};

export const actions: Actions = {
	// This default action receives the signup form POST.
	default: async (event) => {
		const formData = await event.request.formData();
		const name = formData.get('name')?.toString().trim() ?? '';
		const email = formData.get('email')?.toString().trim() ?? '';
		const password = formData.get('password')?.toString() ?? '';
		const confirmPassword = formData.get('confirmPassword')?.toString() ?? '';

		// Keep simple validation here so bad form data never reaches Better Auth.
		if (!name || !email || !password || !confirmPassword) {
			return fail(400, {
				message: 'Name, email, password, and password confirmation are required.',
				name,
				email
			});
		}

		// Confirm password is an app-level UX check, not something Better Auth does for us.
		if (password !== confirmPassword) {
			return fail(400, {
				message: 'Passwords do not match.',
				name,
				email
			});
		}

		try {
			// Better Auth creates the user, stores the password securely, and sets the session cookie.
			await auth.api.signUpEmail({
				body: {
					name,
					email,
					password,
					callbackURL: '/app/dashboard'
				}
			});
		} catch (error) {
			// Expected auth failures, like duplicate email, arrive as APIError.
			if (error instanceof APIError) {
				return fail(400, {
					message: error.message || 'Registration failed.',
					name,
					email
				});
			}

			return fail(500, {
				message: 'Unexpected error. Try again.',
				name,
				email
			});
		}

		// After signup, the user is signed in and can use the protected dashboard.
		return redirect(302, '/app/dashboard');
	}
};

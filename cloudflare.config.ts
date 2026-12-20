import { bindings, defineConfig } from 'cf/config';

const compatibilityDate = '2026-10-01';

function worker(options: {
	name: string;
	stripeMode: 'live' | 'test';
	domain: string;
	databaseName: string;
	databaseId: string;
}) {
	return {
		name: options.name,
		compatibilityDate,
		workersDev: false,
		previewUrls: false,
		observability: { enabled: true },
		domains: [options.domain],
		env: {
			STRIPE_MODE: bindings.text(options.stripeMode),
			PACKPAL_DB: bindings.d1({
				name: options.databaseName,
				id: options.databaseId
			}),
			OPENROUTER_API_KEY: bindings.secret(),
			STRIPE_SECRET_KEY: bindings.secret(),
			STRIPE_WEBHOOK_SECRET: bindings.secret()
		}
	};
}

// `dev` is the shared development Worker. Every other mode, including the
// default Vite `development` and `production` modes, uses the production Worker.
export default defineConfig(({ mode }) => {
	if (mode === 'dev') {
		return {
			worker: worker({
				name: 'packpal-dev',
				stripeMode: 'test',
				domain: 'dev.packpal.kripso-world.com',
				databaseName: 'packpal-dev',
				databaseId: '3689f38b-220d-40f3-bf60-5ce4a8684e57'
			})
		};
	}

	return {
		worker: worker({
			name: 'packpal',
			stripeMode: 'live',
			domain: 'packpal.kripso-world.com',
			databaseName: 'packpal',
			databaseId: 'e3144492-d46f-401b-8175-487eca7631c0'
		})
	};
});

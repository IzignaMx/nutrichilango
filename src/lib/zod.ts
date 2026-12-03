import { z } from 'zod';

// Preserve the site's strict CSP: Zod 4 must not generate validator functions.
// https://zod.dev/compile#content-security-policy
z.config({ jitless: true });

export { z };

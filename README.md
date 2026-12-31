# Jcreative OS, hosted copy

## Put it online (offline support, live prices)
1. Upload every file here to a GitHub repository.
2. Settings > Pages > deploy from the main branch.
3. Open the address on your iPhone in Safari > Share > Add to Home Screen.
4. Open it once while online. After that it opens with no signal.

Your data does not move over by itself. In the old copy use Setup > Make backup, then Restore in the new one.

## Backend (optional: sync and your own agent)
1. In Cloudflare, create a Worker and paste in worker.js.
2. Create a KV namespace and bind it as JCOS.
3. Add the secret SYNC_TOKEN (a long random string).
4. For the agent, add the secret ANTHROPIC_API_KEY. API use is billed separately from a Claude plan.
5. Add the variable ALLOW_ORIGIN = https://yourname.github.io (no path).
6. In the OS: Setup, enter the Worker address and token, Save and test.

Never put an API key in index.html or in the repository.

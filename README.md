# Wadiup Todo example

One Node.js process serves the HTML page at `/` and the Todo API at `/api/tasks`. No external dependencies, database, or disk are required. Tasks are shared within the demo and reset when the process restarts. Do not enter sensitive information.

Run `npm ci`, `npm test`, then `npm start`. Open `http://localhost:3000`; Wadiup can override the listening port with `PORT`.

For onboarding, publish this directory as the root of an approved public HTTPS Git repository. Set `WADIUP_TODO_REPO` to its clone URL and `WADIUP_TODO_REF` to a reviewed revision in the console server environment. Do not include credentials. Without both settings the review page cannot deploy. The action always requests one Free Web service with no disk and does not retry on a paid size.

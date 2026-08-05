# Demos are routes in this app, not separate deployments

Each Demo could have been its own repo and Vercel deployment, iframed cross-origin from its Case study — which would read as "these are genuinely separate systems." We made them routes in this app instead (`/demo/{slug}`), because that removes an entire class of problems for no loss the visitor can perceive: no `frame-ancestors` CSP negotiation per deployment, one cold start rather than four, one thing to deploy, and no version drift between the site and the demos it embeds.

## Consequences

The iframes are same-origin, so a future change that starts treating them as untrusted (removing `allow-same-origin` from the sandbox, say) will break them. If a Demo ever needs to be shared as a standalone link to someone who never visits the portfolio, it is already a real URL — that case is covered without splitting the deployment.

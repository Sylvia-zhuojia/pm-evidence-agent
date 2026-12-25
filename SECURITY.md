# Privacy and safety

- Treat all input, generated files and model prompts as sensitive. Work outside public checkouts. Never put real notes in examples, documentation, tests, screenshots, issue reports or commits. IDs should be opaque.
- The ledger is a human-reviewed source, **not an anonymizer**. Misclassified private text in a decision will appear in the brief. Markdown and HTML contain evidence; inspect both before sharing. Never distribute the whole output folder.
- check, build and reflect run offline. Only propose and ask use HTTP, to the loopback Ollama chat service with redirects disabled. A loopback server can still forward data. Use only an audited local model, disable cloud features and verify logging and retention. Agent hosts have their own policies; do not paste sensitive notes into a hosted assistant.
- Drafts contain verbatim source lines. Keep them on an access-controlled device. Output files are plaintext, not encrypted. Use a trusted local directory, not a shared or automatically synced drive.
- The default ignore rules and staged-file scan are guardrails, not guarantees. Review `git diff --cached`, file names, author metadata and full history before publishing. Never include locally tailored exclusion lists with real names or domains in source control.
- Report security issues privately via the repository's security reporting channel if available. Use synthetic reproductions only. If a credential leaks, revoke it immediately; removing a commit alone does not revoke access.

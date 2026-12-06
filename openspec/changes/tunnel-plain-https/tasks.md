## 1. Specs

- [x] 1.1 Require plain HTTPS requests between agent and relay in preview-tunnel
- [x] 1.2 Validate with `npx @fission-ai/openspec@~1.7.0 validate --all --strict`

## 2. Phase 4 implementation

- [ ] 2.1 Relay endpoints for long polling and responses, with the agent token checked on every request
- [ ] 2.2 Agent rewritten on `fetch`, keeping `HTTPS_PROXY` and the CA bundle support
- [ ] 2.3 Verify in a cloud session with the token as a network secret

## 3. Docs

- [x] 3.1 Add the work to Phase 4 in `docs/roadmap.md`
- [x] 3.2 Update CHANGELOG.md under Unreleased

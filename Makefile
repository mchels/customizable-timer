.PHONY: install
install:
	npm clean-install
	npx playwright install-deps
	npx playwright install chrome chromium firefox webkit
	npm install --global @anthropic-ai/claude-code
	uv tool run pre-commit@4.3.0 install
	uv tool run pre-commit@4.3.0 install-hooks

.PHONY: install-container
install-container:
	npm clean-install
	npx playwright install chrome chromium firefox webkit

.PHONY: build
build:
	npm run build:ts
	rsync -av --exclude='**/*.ts' static/ output/ 2>/dev/null || true

.PHONY: serve
serve:
	python3 -m http.server --directory output 8080

.PHONY: lint
lint:
	uv --offline tool run pre-commit@4.3.0 run --all-files

.PHONY: test
test: build test-typescript

.PHONY: test-typescript-unit
test-typescript-unit: build
	npx vitest run

.PHONY: test-typescript-e2e
test-typescript-e2e: build
	npx playwright test --reporter=line --quiet

.PHONY: test-cucumber
test-cucumber:
	npm run test:cucumber

.PHONY: test-typescript
test-typescript: build test-typescript-unit test-typescript-e2e

.PHONY: attach-to-devcontainer
attach-to-devcontainer:
	bash .devcontainer/attach.sh

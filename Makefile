APP := app

.PHONY: install dev build preview clean help

help:
	@echo "LEGO Displayer — available targets:"
	@echo "  make install   Install dependencies (in $(APP)/)"
	@echo "  make dev       Start the Vite dev server"
	@echo "  make build     Type-check and build for production"
	@echo "  make preview   Preview the production build"
	@echo "  make clean     Remove node_modules and dist"

install:
	cd $(APP) && npm install

dev: $(APP)/node_modules
	cd $(APP) && npm run dev

build: $(APP)/node_modules
	cd $(APP) && npm run build

preview: $(APP)/node_modules
	cd $(APP) && npm run preview

$(APP)/node_modules:
	cd $(APP) && npm install

clean:
	rm -rf $(APP)/node_modules $(APP)/dist

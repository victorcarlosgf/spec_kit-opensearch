COMPOSE=docker-compose -f docker-compose.yml

.PHONY: up build logs logs-api logs-sync down restart ps

up:
	$(COMPOSE) up -d --build

build:
	$(COMPOSE) build

logs:
	$(COMPOSE) logs -f --tail=200

logs-api:
	$(COMPOSE) logs -f orders-api

logs-sync:
	$(COMPOSE) logs -f orders-sync

down:
	$(COMPOSE) down

restart:
	$(COMPOSE) restart

ps:
	$(COMPOSE) ps

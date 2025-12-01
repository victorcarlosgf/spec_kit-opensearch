# Orders → OpenSearch Sync Project

## Visão Geral
Este projeto implementa um pipeline completo para ingestão, sincronização e consulta de pedidos (orders) usando MySQL, OpenSearch e serviços em TypeScript/Python. O objetivo é garantir que pedidos criados/atualizados no banco relacional sejam indexados rapidamente no OpenSearch, permitindo consultas rápidas via API REST.

## Componentes

- **orders-db**: Banco MySQL com schema de pedidos e itens, inicializado via SQL. Inclui um gerador de dados em Python para simular inserções em alta frequência.
- **orders-sync**: Serviço em TypeScript que lê novos/alterados pedidos do MySQL e indexa no OpenSearch. Mantém offset de sincronização.
- **orders-api**: API REST em TypeScript/Express que expõe endpoints para consulta de pedidos, saúde, métricas Prometheus e documentação OpenAPI.
- **opensearch**: Instância OpenSearch para indexação e busca dos pedidos.
- **docker-compose**: Orquestra todos os serviços em containers.
- **Makefile**: Comandos simplificados para subir, parar, logs, etc.

## Diagrama de Fluxo

```mermaid
graph TD
    subgraph MySQL
        A[orders-db]
        B[data-generator]
    end
    subgraph Sync
        C[orders-sync]
    end
    subgraph Search
        D[opensearch]
    end
    subgraph API
        E[orders-api]
    end

    B -->|Insere pedidos| A
    A -->|Novos pedidos| C
    C -->|Indexa| D
    E -->|Consulta| D
    E -->|/health, /metrics, /docs| E
```

## Fluxo Resumido
1. **Gerador** insere pedidos no MySQL.
2. **orders-sync** detecta novos pedidos e indexa no OpenSearch.
3. **orders-api** consulta pedidos indexados via REST.
4. Métricas e documentação disponíveis via endpoints dedicados.

## Endpoints Principais
- `GET /orders`: Lista pedidos indexados.
- `GET /orders/:id`: Consulta pedido por ID.
- `GET /health`: Verifica saúde da API e do OpenSearch.
- `GET /metrics`: Exibe métricas Prometheus.
- `GET /docs`: Documentação OpenAPI (Swagger UI).

## Como rodar

```bash
# Subir todos os serviços
make up

# Parar todos os serviços
make down

# Ver logs de um serviço
make logs-api
make logs-sync
make logs-db
make logs-generator
```

## Observações
- O sync é polling-based, mas pode ser evoluído para CDC (Debezium/Kafka).
- O OpenSearch está com segurança desabilitada para facilitar o desenvolvimento local.
- O schema e scripts de inicialização estão em `specs/001-orders-opensearch-sync/implementation/src/orders-db/init/01-init.sql`.
- O gerador de dados está em `specs/001-orders-opensearch-sync/implementation/src/orders-db/generator/generator.py`.
- O código dos serviços está em `specs/001-orders-opensearch-sync/implementation/src/orders-api` e `specs/001-orders-opensearch-sync/implementation/src/orders-sync`.

## Estrutura de Pastas
```
/Projects/opensearch/
├── specs/
│   └── 001-orders-opensearch-sync/
│       └── implementation/
│           ├── src/
│           │   ├── orders-db/
│           │   │   ├── init/
│           │   │   └── generator/
│           │   ├── orders-sync/
│           │   └── orders-api/
│           ├── docker-compose.yml
│           ├── Makefile
│           └── README.md
├── README.md
└── .gitignore
```

## Autores e Licença
- Projeto desenvolvido por Victor Freitas e colaboradores.
- Licença: MIT

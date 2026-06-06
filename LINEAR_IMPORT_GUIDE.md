# Importar Tarefas para Linear

Este guia explica como importar as 138 tarefas do projeto para o Linear.io.

## Prerequisites

1. **Conta Linear**: Acesse [linear.app](https://linear.app) e crie uma conta
2. **Team criado**: Você deve ter um team no Linear (default: `MILES`)
3. **API Key**: Gere uma chave API de autenticação

## Passo 1: Obter API Key do Linear

1. Acesse https://linear.app/settings/api
2. Clique em "Create API key"
3. Copie a chave gerada
4. Salve em local seguro

## Passo 2: Executar o Import

### Opção A: Com Python (Recomendado)

```bash
# Instalar requests se necessário
pip install requests

# Definir variáveis de ambiente
export LINEAR_API_KEY="lin_xxxxxxxxxxxxxxxxxxxx"
export LINEAR_TEAM_ID="MILES"  # Seu team ID no Linear

# Executar o script
cd /home/marlon/appclubmilhas
python3 scripts/import_tasks_to_linear.py
```

### Opção B: Com Node.js/TypeScript

```bash
# Instalar dependências
npm install axios

# Definir variáveis de ambiente
export LINEAR_API_KEY="lin_xxxxxxxxxxxxxxxxxxxx"
export LINEAR_TEAM_ID="MILES"

# Executar o script
npx ts-node scripts/import-tasks-to-linear.ts
```

## Passo 3: Verificar no Linear

Após a execução bem-sucedida:

1. Acesse: `https://linear.app/team/MILES/projects`
2. Procure pelo projeto "Airline Miles Agency Platform"
3. Todas as 138 tarefas devem estar criadas

## Estrutura de Tarefas

As tarefas são organizadas por seção:

| Seção | Tarefas | Prioridade |
|-------|---------|-----------|
| 1. Infrastructure & Setup | 6 | Urgente |
| 2. Database Design | 6 | Urgente |
| 3. Caching & Message Queue | 4 | Urgente |
| 4. Miles Management | 7 | Alto |
| 5. Airline API Integration | 11 | Alto |
| 6. Pricing & Optimization | 9 | Alto |
| 7. Booking Service | 14 | Alto |
| 8. Agency Management | 10 | Médio |
| 9. Authentication | 6 | Médio |
| 10. Notifications | 9 | Médio |
| 11. Frontend | 13 | Médio |
| 12-17. Testing & Deployment | 38 | Médio |

## Personalizando o Import

### Modificar Team ID

```bash
export LINEAR_TEAM_ID="CUSTOM_TEAM"
```

### Filtrar Seções Específicas

Edite `scripts/import_tasks_to_linear.py` e modifique a função `read_tasks()`:

```python
def read_tasks() -> List[Dict]:
    # ... código existente ...
    
    # Filtrar apenas seções de infraestrutura
    if "Infrastructure" in current_section or "Database" in current_section:
        tasks.append({...})
```

### Ajustar Prioridades

As prioridades padrão são:
- **Urgente**: Tarefas 1-20 (Infraestrutura)
- **Alto**: Tarefas 21-70 (Serviços)
- **Médio**: Tarefas 71+ (Testing/Deployment)

Para modificar, edite no script:

```python
if index < 30:
    priority = 1  # Urgente
elif index < 100:
    priority = 2  # Alto
else:
    priority = 3  # Médio
```

## Troubleshooting

### Erro: "LINEAR_API_KEY not set"

```bash
# Verificar se a variável está definida
echo $LINEAR_API_KEY

# Se vazio, definir novamente
export LINEAR_API_KEY="lin_xxxxxxxxxxxxxxxxxxxx"
```

### Erro: "Team not found"

- Verifique o `LINEAR_TEAM_ID`
- Acesse sua conta Linear e procure o ID do team
- O padrão é "MILES", ajuste conforme necessário

### Rate Limiting

Se receber erro de rate limit:
- O script já tem delay de 0.5s a cada 10 requisições
- Linear permite 60 requests/min
- Espere alguns minutos e execute novamente

### Tarefas Duplicadas

Se executar o script 2x, as tarefas serão duplicadas:

```bash
# Para limpar, você pode:
# 1. Deletar manualmente no Linear
# 2. Ou usar a API do Linear para bulk delete
```

## API Reference

### Query para criar issue

```graphql
mutation {
  issueCreate(
    input: {
      teamId: "MILES"
      title: "Task Title"
      description: "Task Description"
      priority: 2
    }
  ) {
    success
    issue {
      id
      identifier
      title
      url
    }
  }
}
```

## Próximos Passos

Após importar para Linear:

1. **Organize as Sprints**: Agrupe tarefas em sprints semanais/bi-semanais
2. **Atribua Responsáveis**: Distribua tarefas entre o time
3. **Defina Deadlines**: Estabeleça datas de entrega
4. **Configure Workflows**: Customize seus estados (Backlog → In Progress → Review → Done)
5. **Sincronize com Git**: Use integrações Linear/GitHub para auto-fechar issues

## Recursos Adicionais

- [Linear API Docs](https://developers.linear.app/)
- [Linear GraphQL Explorer](https://api.linear.app/graphql)
- [Linear CLI](https://linear.app/docs/cli)

## Suporte

Se encontrar problemas:

1. Verifique o formato da API Key (deve começar com `lin_`)
2. Confirme que seu team tem permissão de API
3. Tente com o GraphQL Explorer em https://api.linear.app/graphql
4. Consulte a documentação do Linear

---

**Pronto para começar?** Execute:

```bash
python3 scripts/import_tasks_to_linear.py
```

# Importar Tarefas para Linear 📋

Guia completo para importar as **138 tarefas** do projeto "Airline Miles Agency Platform" para o [Linear.io](https://linear.app).

## 🚀 Quick Start (5 minutos)

### 1️⃣ Obter API Key

1. Acesse: https://linear.app/settings/api
2. Clique em **"Create API key"**
3. Copie a chave (começa com `lin_`)

### 2️⃣ Testar Conexão

```bash
cd /home/marlon/appclubmilhas

# Dar permissão ao script
chmod +x scripts/test-linear-api.sh

# Testar a conexão
./scripts/test-linear-api.sh "lin_your_api_key_here"
```

### 3️⃣ Importar Tarefas

```bash
# Definir variáveis
export LINEAR_API_KEY="lin_your_api_key_here"
export LINEAR_TEAM_ID="MILES"  # Seu team ID

# Executar import
python3 scripts/import_tasks_to_linear.py
```

✅ Pronto! Todas as 138 tarefas foram criadas no Linear.

---

## 📊 O que será importado?

**138 tarefas organizadas em 17 seções:**

```
✓ 1. Infrastructure & Setup (6)
✓ 2. Database Design (6)
✓ 3. Caching & Message Queue (4)
✓ 4. Miles Management (7)
✓ 5. Airline API Integration (11)
✓ 6. Pricing & Optimization (9)
✓ 7. Booking Service (14)
✓ 8. Agency Management (10)
✓ 9. Authentication (6)
✓ 10. Notifications (9)
✓ 11. Frontend (13)
✓ 12. Integration Testing (7)
✓ 13. Load Testing (6)
✓ 14. Security & Compliance (9)
✓ 15. Documentation (6)
✓ 16. Deployment (9)
✓ 17. Post-Launch (6)
```

---

## 🔧 Encontrar seu Team ID

**Opção 1: No Linear Dashboard**
1. Acesse https://linear.app
2. Clique no seu team no selector à esquerda
3. Vá em **Settings → General**
4. O Team ID aparece como "KEY"

**Opção 2: Via API**
```bash
curl -s -X POST https://api.linear.app/graphql \
  -H "Authorization: Bearer lin_your_key" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "query { teams(first: 10) { nodes { id name key } } }"
  }' | jq '.data.teams.nodes'
```

---

## 📝 Pré-requisitos

- [ ] Conta Linear criada (https://linear.app)
- [ ] Team criado (ou use o padrão "MILES")
- [ ] API Key gerada (https://linear.app/settings/api)
- [ ] Python 3.6+ instalado
- [ ] `requests` library instalado: `pip install requests`

---

## 🎯 Opções de Importação

### Opção A: Python (Recomendado) ⭐

Mais simples e confiável:

```bash
pip install requests
export LINEAR_API_KEY="lin_xxxxxxxxxxxx"
python3 scripts/import_tasks_to_linear.py
```

**Vantagens:**
- Fácil de entender
- Bom tratamento de erros
- Rate limiting automático

### Opção B: Node.js/TypeScript

Para quem prefere TypeScript:

```bash
npm install axios
export LINEAR_API_KEY="lin_xxxxxxxxxxxx"
npx ts-node scripts/import-tasks-to-linear.ts
```

### Opção C: cURL Manual (Avançado)

Para criar uma tarefa manualmente:

```bash
curl -X POST https://api.linear.app/graphql \
  -H "Authorization: Bearer lin_your_key" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "mutation { issueCreate(input: { teamId: \"MILES\", title: \"Minha Tarefa\" }) { issue { identifier } } }"
  }'
```

---

## ⚙️ Personalizar o Import

### 1. Alterar Prioridades

Edite `scripts/import_tasks_to_linear.py`:

```python
def create_linear_issue(task: Dict, index: int):
    # Altere esta lógica:
    if index < 30:
        priority = 1  # Urgente
    elif index < 100:
        priority = 2  # Alto
    else:
        priority = 3  # Médio/Normal
```

### 2. Filtrar Seções

Para importar apenas algumas seções:

```python
# Na função read_tasks(), adicione:
if "Infrastructure" not in current_section and \
   "Database" not in current_section:
    continue  # Pular outras seções
```

### 3. Adicionar Labels

Modifique a mutação para incluir labels:

```graphql
mutation {
  issueCreate(
    input: {
      teamId: "MILES"
      title: "..."
      labelIds: ["..." ]  # IDs dos labels
    }
  ) { ... }
}
```

Para obter IDs dos labels:

```bash
curl -s -X POST https://api.linear.app/graphql \
  -H "Authorization: Bearer lin_your_key" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "query { team(id: \"MILES\") { labels(first: 50) { nodes { id name } } } }"
  }' | jq '.data.team.labels.nodes'
```

---

## 🔍 Troubleshooting

### Erro: "LINEAR_API_KEY not set"

```bash
# Verificar variável
echo $LINEAR_API_KEY

# Se vazio, definir:
export LINEAR_API_KEY="lin_xxxxxxxxxxxxxx"

# Para persistir (opcional):
echo 'export LINEAR_API_KEY="lin_xxxxxxxxxxxxxx"' >> ~/.bashrc
source ~/.bashrc
```

### Erro: "Team not found"

```bash
# Verificar team ID correto
export LINEAR_TEAM_ID="TEAM"  # Use o team key correto

# Listar todos os teams
curl -s -X POST https://api.linear.app/graphql \
  -H "Authorization: Bearer $LINEAR_API_KEY" \
  -d '{"query":"query{teams(first:10){nodes{id key name}}}"}' | jq
```

### Erro: "401 Unauthorized"

1. Verifique se a API Key está correta
2. Confirme que não expirou (algumas precisam ser renovadas)
3. Teste com o script: `./scripts/test-linear-api.sh "seu_key"`

### Tarefas Duplicadas

Se rodar 2x, terá duplicatas. Para limpar:

**Opção 1: Manual**
- Abra o projeto no Linear
- Selecione todas as duplicatas
- Delete

**Opção 2: Via API (Script Python)**

```python
# Criar script para bulk delete
# Usar query: query { issues(first: 100) { nodes { id } } }
# Depois: issueDelete(id: "...")
```

### Rate Limiting

Linear permite 60 requests/minuto. O script já tem delays:

```python
# Já configurado no import_tasks_to_linear.py
if i % 10 == 0 and i > 0:
    time.sleep(0.5)  # 0.5s a cada 10 tasks
```

Se receber erro "Rate Limit":
- Espere 2 minutos
- Execute novamente

---

## 📱 Próximos Passos no Linear

Após importar, configure seu projeto:

### 1. Organize em Sprints

```
Sprint 1: Infrastructure & Database (Semana 1-2)
  - Todas as tasks da seção 1 e 2

Sprint 2: Microservices (Semana 3-4)
  - Seções 4, 5, 6, 7

Sprint 3: Features & Testing (Semana 5-6)
  - Seções 8-13

Sprint 4: Deployment & Launch (Semana 7+)
  - Seções 14-17
```

### 2. Atribua Responsáveis

```
Backend Team: Seções 2, 4, 5, 6, 7, 8, 9
Frontend Team: Seção 11
DevOps Team: Seções 1, 13, 16
QA Team: Seções 12, 14
```

### 3. Configure Workflows

Workflow típico:
```
Backlog → Ready → In Progress → Review → Done
```

### 4. Integre com GitHub

1. Vá em **Settings → Integrations**
2. Conecte seu repositório GitHub
3. As issues serão fechadas automaticamente com commits

---

## 🔗 Links Úteis

- **Linear**: https://linear.app
- **API Key**: https://linear.app/settings/api
- **API Docs**: https://developers.linear.app
- **GraphQL Explorer**: https://api.linear.app/graphql
- **Seu Team**: https://linear.app/team/MILES (mudar MILES pelo seu)

---

## 💡 Dicas

1. **Criar projeto primeiro**: Execute o script - ele tenta criar automaticamente

2. **Usar labels para categorizar**:
   ```
   - backend
   - frontend
   - devops
   - testing
   - documentation
   ```

3. **Definir milestones**:
   - Phase 1: MVP (Semanas 1-4)
   - Phase 2: Features (Semanas 5-8)
   - Phase 3: Launch (Semanas 9+)

4. **Sincronizar com git**:
   ```bash
   # Commits fecham issues automaticamente
   git commit -m "Implement API gateway (#MILES-1)"
   ```

5. **Usar Linear CLI** (opcional):
   ```bash
   npm install -g @linear/cli
   linear auth
   linear issue list
   ```

---

## 🎓 Exemplos

### Exemplo 1: Import básico

```bash
export LINEAR_API_KEY="lin_1234567890"
export LINEAR_TEAM_ID="MILES"
python3 scripts/import_tasks_to_linear.py
```

### Exemplo 2: Teste antes de importar

```bash
chmod +x scripts/test-linear-api.sh
./scripts/test-linear-api.sh "lin_1234567890" "MILES"
```

### Exemplo 3: Buscar team ID

```bash
curl -s -X POST https://api.linear.app/graphql \
  -H "Authorization: Bearer lin_1234567890" \
  -d '{"query":"query{viewer{teams{nodes{id key name}}}}"}' | jq
```

---

## ✅ Checklist Final

- [ ] API Key obtida
- [ ] Team ID identificado
- [ ] Script testado com `test-linear-api.sh`
- [ ] Variáveis de ambiente definidas
- [ ] Import executado
- [ ] Tarefas aparecendo no Linear
- [ ] Projeto criado
- [ ] Sprints planejados
- [ ] Time atribuído

---

## 📞 Suporte

Se tiver problemas:

1. Verifique o **Troubleshooting** acima
2. Consulte [Linear Docs](https://linear.app/docs)
3. Teste manualmente com [GraphQL Explorer](https://api.linear.app/graphql)
4. Verifique os logs do script para mensagens de erro

---

**Pronto para começar? 🚀**

```bash
python3 scripts/import_tasks_to_linear.py
```

Boa sorte! 🎯

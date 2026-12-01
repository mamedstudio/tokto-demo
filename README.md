# TOKTO — Financial Intelligence Engine

> Demo funcional do motor financeiro-promocional descrito no Manual de Engenharia v1.0.

**URL pública:** https://tokto-demo.vercel.app

---

## 🎯 O que este demo mostra

Um ciclo financeiro-promocional completo, de ponta a ponta:

1. **Venda** → cliente compra em um estabelecimento
2. **Take Rate** → 15% calculado automaticamente (2% Fundo + 13% Receita Tokto)
3. **Cofres** → dinheiro distribuído em carteiras segregadas
4. **Cupom cruzado** → sistema emite desconto em loja parceira
5. **Resgate** → cliente usa cupom, dinheiro flui para a loja alvo
6. **Auditoria** → cada evento registrado com rastreabilidade total

---

## 🧮 Coerência contábil

Todos os saldos dos cofres são **derivados do ledger** (partidas dobradas).  
Nenhum número é "chutado": cada real tem origem, finalidade e histórico.

**Validação em tempo real:** se débitos ≠ créditos, o sistema mostra `DESBALANCEADO`.

---

## 🚀 Como usar

### Dashboard Principal
- Acesse https://tokto-demo.vercel.app
- Veja os KPIs, cofres ativos e ledger ao vivo
- Clique em **"🧪 Simular Venda"** para começar

### Simulador
1. Escolha um estabelecimento (ex: Padaria Sol)
2. Digite um valor (ex: R$ 100)
3. Escolha a modalidade (Pequena margem ou Produto-isca)
4. Clique em **"Simular Venda"**
5. Veja o cupom cruzado sendo emitido
6. Clique em **"Simular Resgate"** para completar o ciclo

### Auditoria
- Clique em **"🛡️ Auditoria"** no topo
- Veja a timeline de todos os eventos
- Cada evento tem ID, timestamp, valor e cofre afetado

---

## 📊 Exemplo de ciclo completo

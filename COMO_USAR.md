# Livro Caixa Inteligente Contabil Avancado

Arquivos principais:

- `C:\Users\Pompeu\Documents\New project\index.html`
- `C:\Users\Pompeu\Documents\New project\styles.css`
- `C:\Users\Pompeu\Documents\New project\app.js`
- `C:\Users\Pompeu\Documents\New project\js\chart-of-accounts.js`
- `C:\Users\Pompeu\Documents\New project\js\accounting-engine.js`
- `C:\Users\Pompeu\Documents\New project\js\reporting.js`
- `C:\Users\Pompeu\Documents\New project\js\storage.js`

## Como usar

1. Abra `index.html` no navegador.
2. Na aba `Lancamentos`, informe:
   - `Data`
   - `Fluxo` (`Automatico`, `Entrada` ou `Saida`)
   - `Valor`
   - `Historico`
3. O sistema faz automaticamente:
   - classificacao contabil completa
   - escolha do plano de contas
   - debito e credito
   - impacto financeiro
   - reflexo no balanco patrimonial
4. Se necessario, use o botao `Corrigir` para ajustar a classificacao e salvar aprendizado.

## Estrutura contabil

O motor sempre tenta classificar nos niveis:

- `Grupo`
- `Subgrupo`
- `Conta contabil`
- `Detalhamento maximo`

Grupos cobertos:

- `Ativo`
- `Passivo`
- `Patrimonio Liquido`
- `Receitas`
- `Despesas`

## Regras de inteligencia local

O sistema usa:

- palavras-chave
- contexto contabil
- prazo vs. a vista
- caixa vs. bancos vs. clientes
- aprendizado salvo por historico
- regras compostas para evitar erros por palavra isolada

Exemplos de comportamento:

- `compra + revenda` -> `Estoque`
- `compra + uso interno` -> `Despesa`
- `pagamento fornecedor` -> baixa de `Fornecedores`
- `venda a vista` -> `Caixa/Bancos x Receita`
- `aporte de socios` -> `Ativo x Capital Social`

## Abas do sistema

- `Lancamentos`: diario contabil automatico com saldo acumulado.
- `Balanco Patrimonial`: ativo, passivo e patrimonio liquido em tempo real.
- `DRE`: receita bruta, custos, despesas e lucro liquido.
- `Plano de Contas`: hierarquia completa com saldos por conta.

## Persistencia

- Os dados ficam salvos no `localStorage`.
- Correcoes manuais podem virar aprendizado.
- O aprendizado guarda historicos exatos e padroes de apoio.

## Exportacao

- O botao `Exportar CSV` gera um arquivo com:
  - data
  - historico
  - classificacao completa
  - debito
  - credito
  - entrada
  - saida
  - saldo

## Observacoes tecnicas

- O sistema foi organizado em modulos para futura integracao com IA real.
- `chart-of-accounts.js` centraliza o plano de contas.
- `accounting-engine.js` concentra a classificacao e o lancamento automatico.
- `reporting.js` calcula balanco, DRE e saldos.
- `storage.js` cuida de persistencia e migracao basica.

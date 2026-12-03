# LOGOS — Site de apresentação

Site institucional/blog para apresentar a plataforma LOGOS de assessoria de imprensa.

## Como abrir
1. Extraia o ZIP.
2. Abra `index.html` no navegador.
3. Não é necessário instalar Node ou qualquer servidor.

## Estrutura
- `index.html` — conteúdo e estrutura do site
- `style.css` — visual, responsividade e animações
- `script.js` — navegação e interações do simulador
- `release-workflow.js` — validação e armazenamento local dos rascunhos de releases

Os rascunhos são salvos neste navegador. O envio, o teste de e-mail e o agendamento são demonstrativos e não disparam mensagens.

Para verificar a validação e os rascunhos com Node, execute `node --test tests/release-workflow.test.cjs`.

O layout foi inspirado nas telas do aplicativo enviadas, usando a mesma linguagem visual: azul, branco, cards arredondados e interface limpa.

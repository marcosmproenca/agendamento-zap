# Agendamento via WhatsApp

Página estática para pequenos negócios receberem pedidos de agendamento formatados diretamente no WhatsApp. Toda a configuração fica concentrada no arquivo `config.js`, sem banco de dados nem etapa de build.

## Demonstração

https://marcosmproenca.github.io/agendamento-zap/

A demonstração usa a marca fictícia **Clínica Centro** e um número de exemplo (`5541999990000`).

## O que a página faz

1. Permite escolher um serviço com duração e preço.
2. Sugere automaticamente o próximo dia útil configurado e avisa se a data escolhida não tiver atendimento.
3. Exibe botões de horário para seleção rápida.
4. Coleta nome, telefone opcional e observações.
5. Mostra a prévia exata do texto que será enviado.
6. Valida os campos obrigatórios, abre o link `https://wa.me/...` em nova aba e também permite copiar a mensagem.

## Como adaptar para um cliente

Abra [`config.js`](config.js) e substitua os campos:

- `nome`, `subtitulo`, `endereco` e `horarioAtendimento`: informações exibidas no cabeçalho e na mensagem.
- `whatsapp`: número completo apenas com dígitos (código do país + DDD + número, ex.: `5541999990000`).
- `diasAbertos`: lista de dias da semana com atendimento (`0` = domingo até `6` = sábado).
- `horarios`: horários exibidos como opções na etapa 3.
- `servicos`: itens com `id`, `nome`, `duracao` e `preco`.
- `avisoRodape`: texto curto do rodapé (pode ficar vazio).

Não é necessário editar `index.html`, `styles.css` ou `app.js` para trocar dados, serviços ou horários.

## Como publicar

O projeto funciona em qualquer hospedagem de arquivos estáticos (GitHub Pages, Netlify, Cloudflare Pages ou servidor próprio):

1. Suba os arquivos para um repositório no GitHub.
2. Em **Settings > Pages**, selecione a branch principal e a pasta raiz (`/`).
3. O arquivo `.nojekyll` já está incluído para evitar processamento desnecessário no GitHub Pages.

## Limitações reais

- Não há consulta de agenda em tempo real nem bloqueio de horários já ocupados.
- O envio apenas abre o WhatsApp com a mensagem preenchida; o pedido só é confirmado quando o negócio responde.
- Não envia e-mails, não grava histórico de pedidos e não processa pagamentos.
- O número configurado em `config.js` fica público no código-fonte da página (mesmo efeito de divulgar o contato no site).

## Licença

MIT — consulte [LICENSE](LICENSE).

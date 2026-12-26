window.AGENDA_CONFIG = {
  // Nome exibido no cabeçalho, no título da aba e na mensagem do WhatsApp.
  nome: "Clínica Centro",

  // Linha curta logo abaixo do nome.
  subtitulo: "Solicitação de agendamento com hora marcada",

  // Endereço exibido no cabeçalho (opcional; deixe "" para ocultar).
  endereco: "Rua Exemplo, 120 — Centro, Curitiba - PR",

  // Texto livre com o horário de atendimento exibido ao visitante.
  horarioAtendimento: "Segunda a sexta, 09h às 18h",

  // Número do WhatsApp apenas com dígitos: código do país + DDD + número.
  // Exemplo fictício para demonstração — substitua pelo número real do cliente.
  whatsapp: "5541999990000",

  // Dias da semana disponíveis (0 = domingo, 1 = segunda, ..., 6 = sábado).
  diasAbertos: [1, 2, 3, 4, 5],

  // Horários sugeridos para escolha (exibidos em ordem).
  horarios: [
    "09:00",
    "09:30",
    "10:00",
    "10:30",
    "11:00",
    "13:30",
    "14:00",
    "14:30",
    "15:00",
    "15:30",
    "16:00",
    "16:30",
    "17:00",
    "17:30"
  ],

  // Lista de serviços exibida na etapa 1.
  // Use identificadores únicos em "id". Deixe "preco" ou "duracao" como "" se não quiser exibir.
  servicos: [
    {
      id: "avaliacao",
      nome: "Avaliação inicial",
      duracao: "40 min",
      preco: "R$ 120,00"
    },
    {
      id: "consulta",
      nome: "Consulta de rotina",
      duracao: "30 min",
      preco: "R$ 150,00"
    },
    {
      id: "retorno",
      nome: "Retorno",
      duracao: "20 min",
      preco: "R$ 80,00"
    },
    {
      id: "acompanhamento",
      nome: "Sessão de acompanhamento",
      duracao: "50 min",
      preco: "R$ 180,00"
    }
  ],

  // Texto exibido no rodapé. Deixe "" se não quiser exibir aviso de demonstração.
  avisoRodape: "Página de demonstração com dados fictícios. Edite config.js para adaptar a um negócio real."
};

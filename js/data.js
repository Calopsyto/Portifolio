/* ═══════════════════════════════════════════════════════════
   DATA — conteúdo editável do portfólio

   CONTATO: preencher somente com dados reais. Campos vazios ficam
   ocultos e nenhum link fictício é renderizado.

   PROJETOS: os textos abaixo vieram da versão anterior e ainda
   precisam de revisão do Arthur antes da publicação. Para adicionar
   links, preencher demo e/ou repo com URLs http(s) reais.
   ═══════════════════════════════════════════════════════════ */

window.CONTACT = {
  email: '',
  github: '',
  linkedin: ''
};

window.PROJECTS = [
  {
    id: 'smart-room-os',
    index: '01',
    name: 'Smart Room OS',
    tag: 'Automação & hardware',
    desc: [
      'Sistema de automação para ambientes inteligentes: sensores, controle de dispositivos e monitoramento em tempo real, unindo hardware e software em uma plataforma única.',
      'O projeto atravessa toda a stack — da leitura de sensores ao painel de controle — com backend em Python e interface web para acompanhar e comandar o ambiente.'
    ],
    stack: ['Python', 'APIs REST', 'Banco de dados', 'Web', 'Hardware'],
    visual: 'smartroom',
    links: { demo: '', repo: '' }
  },
  {
    id: 'soia-cli',
    index: '02',
    name: 'SOIA CLI',
    tag: 'Linha de comando',
    desc: [
      'Interface de linha de comando construída para automatizar fluxos de trabalho: rotinas repetitivas e tarefas assistidas por IA a um comando de distância.',
      'Ferramenta enxuta, pensada para viver no terminal — configuração simples, execução rápida e saída legível.'
    ],
    stack: ['Python', 'CLI', 'Automação', 'IA'],
    visual: 'soia',
    links: { demo: '', repo: '' }
  },
  {
    id: 'locallead-ai',
    index: '03',
    name: 'LocalLead AI',
    tag: 'IA aplicada',
    desc: [
      'Pipeline de inteligência artificial para prospecção local: coleta, organização e qualificação de informações de negócios locais, transformando dados dispersos em listas acionáveis.',
      'Automação ponta a ponta — da coleta à entrega — com foco em dados limpos e processos reproduzíveis.'
    ],
    stack: ['Python', 'IA', 'APIs', 'Automação', 'Dados'],
    visual: 'locallead',
    links: { demo: '', repo: '' }
  },
  {
    id: 'dashboards-web',
    index: '04',
    name: 'Dashboards & Web Apps',
    tag: 'Produto digital',
    desc: [
      'Coleção de aplicações web e painéis de dados com foco em clareza, desempenho e experiência — do backend que estrutura a informação à interface que a comunica.',
      'Cada interface nasce de um problema real: mostrar o que importa, sem ruído.'
    ],
    stack: ['JavaScript', 'HTML', 'CSS', 'APIs', 'Backend'],
    visual: 'dash',
    links: { demo: '', repo: '' }
  }
];

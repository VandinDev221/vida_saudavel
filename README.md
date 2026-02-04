# Vida Saudável

Dashboard de saúde e bem-estar: acompanhamento de calorias, exercícios, água, peso e nutrição.

## Estrutura do projeto

```
vida_saudavel/
├── index.html          # Página inicial (Dashboard)
├── nutricao.html       # Página Nutrição
├── exercicios.html     # Página Exercícios
├── README.md
├── assets/
│   └── images/
├── css/
│   └── styles.css      # Estilos globais + Dashboard + Nutrição + Exercícios
└── js/
    ├── app.js          # Tema (claro/escuro), gráficos do Dashboard
    ├── nutricao.js     # Gráfico de macronutrientes, abas Receitas
    └── exercicios.js   # Gráfico de atividade semanal
```

## Páginas

| Página     | Arquivo         | Conteúdo principal                                      |
|-----------|-----------------|---------------------------------------------------------|
| Dashboard | `index.html`    | Métricas, progresso semanal, dicas, refeição, atividade, água, peso |
| Nutrição  | `nutricao.html` | Métricas nutricionais, resumo (pizza), vitaminas/minerais, receitas, plano alimentar |
| Exercícios| `exercicios.html` | Métricas (tempo, calorias queimadas, treinos/semana, meta), atividade semanal, treino de hoje, tipos de treino, dicas |

## Como executar

- **Servidor local**: coloque a pasta no XAMPP (`htdocs/project/vida_saudavel`) e acesse  
  `http://localhost/project/vida_saudavel/`
- **Arquivo direto**: abra `index.html` no navegador (alguns recursos podem depender de servidor).

## Tecnologias

- HTML5, CSS3 (variáveis CSS, grid, flexbox)
- JavaScript (vanilla)
- [Chart.js](https://www.chartjs.org/) para gráficos
- Fonte: [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) (Google Fonts)

## Funcionalidades

- **Modo claro/escuro**: botão no header; preferência salva em `localStorage`
- **Responsivo**: sidebar no desktop/tablet; barra inferior no mobile
- **Navegação**: Home, Nutrição e Exercícios (links entre `index.html`, `nutricao.html`, `exercicios.html`)

## Organização do CSS (`styles.css`)

1. Variáveis e base  
2. Tema escuro  
3. Layout (app, sidebar, bottom-nav, main)  
4. Header  
5. Content e grid  
6. Cards de métricas  
7. Cards genéricos e componentes  
8. Estilos do Dashboard  
9. Media queries (responsivo)  
10. Estilos da página Nutrição  
11. Estilos da página Exercícios  

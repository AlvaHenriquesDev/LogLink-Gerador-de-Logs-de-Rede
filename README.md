# LogLink // Gerador de Logs de Conexão (SPA)

Uma aplicação web de página única (Single Page Application - SPA) moderna, intuitiva e responsiva desenvolvida em HTML, CSS e JavaScript puros (Vanilla). O principal objetivo da aplicação é registrar, gerenciar e exportar ocorrências de rede divididas em três categorias principais: **Desconexão**, **Conexão Lenta** e **Outros**.

---

## 👨‍💻 Autor
* **Criado por:** Alvaro Lopes Henriques Neto

---

## 🛠️ Tecnologias Utilizadas
* **HTML5:** Estruturação semântica de layouts.
* **Vanilla CSS3:** Folha de estilos avançada com variáveis nativas, animações personalizadas, efeitos de desfoque de fundo (glassmorphism) e design responsivo.
* **Vanilla JavaScript (ES6+):** Lógica de estado dos dados, filtros dinâmicos, manipulação do DOM e exportação de arquivos.

---

## ⚡ Principais Funcionalidades

1. **Dashboard com Métricas Ativas:**
   * Contadores dinâmicos no cabeçalho exibindo em tempo real o total geral de ocorrências registradas e os totais específicos por categoria.
2. **Formulário de Registro Inteligente:**
   * Seletores visuais coloridos por tipo de falha.
   * Definição automática da data e hora local no momento de abertura, permitindo reajustes manuais.
   * Sugestões de descrições prontas (tags rápidas) para inserção imediata.
   * Definição de duração estimada do incidente.
3. **Gerenciador de Ocorrências (Histórico):**
   * Exibição cronológica reversa (incidentes recentes primeiro) no formato de cards de detalhes com bordas coloridas indicativas.
   * Filtros rápidos por abas de categorias.
   * Campo de busca textual reativo que filtra descrições em tempo real.
   * Ação de exclusão individual de cada registro.
4. **Persistência de Estado (LocalStorage):**
   * O histórico de dados inserido permanece salvo localmente no navegador do usuário, suportando recarregamentos e fechamento do browser.
5. **Alternador de Temas Inteligente (Dark / Light):**
   * Um botão no canto superior direito transiciona a aplicação inteira entre uma paleta escurecida de alto contraste ou um tema claro limpo.
   * O tema selecionado é lembrado na próxima visita.
6. **Exportação de Relatórios:**
   * **Exportar CSV:** Gera e baixa planilha formatada compatível com Excel e Google Sheets.
   * **Exportar JSON:** Gera arquivo de dados estruturado para backup ou integrações.
7. **Utilitários Adicionais:**
   * **Logs de Exemplo:** Popula instantaneamente o histórico com 5 ocorrências fictícias realistas de diferentes datas para testes visuais.
   * **Limpar Tudo:** Exclui todos os registros após confirmação segura em um modal personalizado.
   * **Notificações Toasts:** Avisos flutuantes na tela detalhando as ações realizadas pelo sistema.

---

## 📂 Estrutura de Arquivos do Projeto

```
C:\Users\alvah\.gemini\antigravity\scratch\log-generator-spa\
│
├── index.html     # Layout estrutural e marcação da SPA
├── style.css      # Design system, temas claro/escuro e responsividade
├── app.js         # Lógica de negócio, persistência, filtros e exportações
└── README.md      # Documentação de guia do projeto (este arquivo)
```

---

## 🚀 Como Executar a Aplicação

### Método 1: Abertura Direta (Sem Servidores)
Como o projeto é construído sobre tecnologias nativas do navegador sem compiladores ou dependências de backend:
1. Vá até o diretório do projeto.
2. Dê um duplo clique no arquivo `index.html`.
3. A aplicação abrirá imediatamente no seu navegador padrão.

### Método 2: Execução com Servidor Local Estático
Para testar a aplicação em um ambiente simulado de produção usando Node.js, você pode subir um servidor local.
Execute o comando a seguir no terminal a partir do diretório raiz do projeto:
```bash
npx -y http-server .
```
Isso disponibilizará o servidor local em `http://localhost:8080` (ou similar) no seu navegador.

# YouTube Advanced Filter

Este é um projeto em desenvolvimento construído com Next.js, TypeScript e shadcn/ui. A aplicação tem como objetivo fornecer uma interface para filtrar e visualizar dados da API do YouTube de forma avançada.

## 🚀 Visão Geral

O objetivo principal é criar uma ferramenta que permita aos usuários fazer buscas detalhadas na API do YouTube, aplicando múltiplos filtros que não estão disponíveis na interface padrão do YouTube. Os resultados são apresentados de forma clara e organizada em uma tabela.

## ✨ Funcionalidades (Em Andamento)

*   **Painel de Filtros:** Um painel lateral para aplicar diversos filtros à busca.
*   **Tabela de Resultados:** Exibição dos dados retornados pela API em uma tabela com ordenação.
*   **Integração com a API do YouTube:** Rota de API própria para se comunicar com o serviço do YouTube.
*   **Tema Light/Dark:** Alternância de tema da interface.

## 🛠️ Tecnologias Utilizadas

*   **[Next.js](https://nextjs.org/)** - Framework React para produção.
*   **[React](https://reactjs.org/)** - Biblioteca para construção de interfaces de usuário.
*   **[TypeScript](https://www.typescriptlang.org/)** - Superset de JavaScript que adiciona tipagem estática.
*   **[Tailwind CSS](https://tailwindcss.com/)** - Framework de CSS utilitário.
*   **[shadcn/ui](https://ui.shadcn.com/)** - Componentes de UI reusáveis.
*   **[Zod](https://zod.dev/)** - Validação de esquemas e tipos.

## 🏁 Começando

Siga os passos abaixo para executar o projeto em seu ambiente local.

### Pré-requisitos

*   Node.js (v18 ou superior)
*   npm / yarn / pnpm

### Instalação

1.  **Clone o repositório:**
    ```bash
    git clone https://github.com/seu-usuario/seu-repositorio.git
    cd seu-repositorio
    ```

2.  **Instale as dependências:**
    ```bash
    npm install
    ```

3.  **Configure as Variáveis de Ambiente:**
    Crie um arquivo chamado `.env.local` na raiz do projeto e adicione sua chave da API do YouTube:
    ```
    YOUTUBE_API_KEY=SUA_CHAVE_DE_API_AQUI
    ```

4.  **Execute o servidor de desenvolvimento:**
    ```bash
    npm run dev
    ```

Abra [http://localhost:3000](http://localhost:3000) em seu navegador para ver a aplicação.

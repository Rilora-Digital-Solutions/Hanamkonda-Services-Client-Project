# React + Vite

## Local PIN lookup development

The booking form uses the India Post PIN lookup API through a small Express proxy because the postal API does not allow browser cross-origin requests.

1. In one terminal at the workspace root, run `npm --prefix client run server`.
2. In a second terminal at the workspace root, run `npm --prefix client run dev`.
3. Open the Vite URL shown in the second terminal.

The Vite development server forwards `/api` requests to the proxy on port 3001. For deployment, host the proxy alongside the frontend or configure the hosting platform to route `/api` to the server; the Vite development proxy is not included in the production build.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

/// <reference types="vite/client" />

declare module 'path-browserify' {
  const path: {
    dirname: (p: string) => string;
    join: (...paths: string[]) => string;
    basename: (p: string) => string;
    extname: (p: string) => string;
  };
  export default path;
}

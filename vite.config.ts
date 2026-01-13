
import { defineConfig } from 'vite';

export default defineConfig({
  // Reemplaza 'nombre-de-tu-repo' por el nombre de tu repositorio en GitHub
  // Si es el repositorio principal (usuario.github.io), usa '/'
  base: './', 
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  }
});

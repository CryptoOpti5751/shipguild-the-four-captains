import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  server: {
    fs: {
      allow: ['.'],
      deny: ['.env', '.env.*', '*.{crt,pem,key}', '**/.git/**', '**/*-import/**', '**/ShipGuild_Production_Assets/**']
    }
  }
})

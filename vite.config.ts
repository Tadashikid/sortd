import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins:[react()], build:{ target:'es2020', sourcemap:false, rollupOptions:{output:{manualChunks(id){if(id.includes('node_modules')){if(id.includes('/motion/')||id.includes('/framer-motion/')||id.includes('/motion-dom/')||id.includes('/motion-utils/'))return 'motion';if(id.includes('/react/')||id.includes('/react-dom/')||id.includes('/scheduler/'))return 'react';if(id.includes('/react-router'))return 'router'}}}} } });


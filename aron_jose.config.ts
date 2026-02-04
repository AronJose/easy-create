/**
 * Aron Jose Scaffolding Configuration
 * 
 * This configuration defines the templates and behavior for the `ag generate` command.
 * It enforces unified folder structures and API patterns across different frameworks.
 */

// Define local types since @antigravity/cli is a hypothetical package for this boilerplate
interface AronJoseConfig {
  projectName?: string;
  templates: Record<string, {
    display: string;
    framework: string;
    scaffold: {
      base: string;
      shared: string[];
    };
    scripts?: {
      dev: string;
      build: string;
    }
  }>;
  hooks?: {
    afterGenerate?: (ctx: { template: string; path: string; runCommand: (cmd: string) => Promise<void> }) => Promise<void>;
  };
}

const defineAronJoseConfig = (config: AronJoseConfig) => config;

export default defineAronJoseConfig({
  projectName: 'Easy-Create-App',
  
  // Define available project templates
  templates: {
    'web-react': {
      display: 'React Web (Vite)',
      framework: 'react',
      scaffold: {
        base: 'templates/react-vite', // Pointer to a template folder
        shared: ['src/api', 'src/hooks', 'src/utils', '.env'], // Folders to copy from shared
      },
      scripts: {
        dev: 'vite',
        build: 'vite build',
      }
    },
    'mobile-expo': {
      display: 'React Native (Expo)',
      framework: 'react-native',
      scaffold: {
        base: 'templates/expo',
        shared: ['src/api', 'src/hooks', 'src/utils', '.env'],
      },
      scripts: {
        dev: 'expo start',
        build: 'eas build',
      }
    },
    'web-next': {
      display: 'Top-tier Next.js App',
      framework: 'nextjs',
      scaffold: {
        base: 'templates/nextjs',
        shared: ['src/api', 'src/hooks', 'src/utils', '.env'],
      },
      scripts: {
        dev: 'next dev',
        build: 'next build',
      }
    },
    'web-vue': {
      display: 'Vue.js Web',
      framework: 'vue',
      scaffold: {
        base: 'templates/vue',
        shared: ['src/api', 'src/composables', 'src/utils', '.env'], // Note: uses composables instead of hooks
      },
      scripts: {
        dev: 'vite',
        build: 'vue-tsc && vite build',
      }
    }
  },

  // Post-generation hooks
  hooks: {
    afterGenerate: async ({ template, path, runCommand }) => {
      console.log(`🚀 Scaffolding ${template} in ${path}...`);
      
      // 1. Install Dependencies
      await runCommand('npm install axios');
      
      // 2. Setup Environment
      console.log('📝 creating .env from .env.example');
      // Logic to copy/create .env
      
      console.log('✅ Setup Complete! Run "npm run dev" to start.');
    }
  }
});

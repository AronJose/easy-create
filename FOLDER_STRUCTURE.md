# Unified Project Structure

This structure is enforced across **React Web (Vite)**, **React Native (Expo)**, **Next.js**, and **Vue.js**.

```
/project-root
├── src/
│   ├── api/                # 🌐 SHARED: Network logic
│   │   ├── apiClient.ts    # The core Axios instance (Singleton)
│   │   ├── endpoints.ts    # API URL definitions
│   │   └── types.ts        # Shared TypeScript interfaces for API responses
│   │
│   ├── components/         # 🧩 SHARED-PATTERN: UI Components
│   │   ├── internal/       # (Optional) Private components
│   │   └── shared/         # Reusable components across the app
│   │
│   ├── hooks/              # ⚡️ SHARED-PATTERN (React/Next/Expo)
│   │   └── useApi.ts       # Standardized API hook
│   │
│   ├── composables/        # ⚡️ SHARED-PATTERN (Vue)
│   │   └── useApi.ts       # Standardized API composable
│   │
│   ├── utils/              # 🛠 SHARED: Helper functions
│   │   ├── format.ts       # Date/Currency formatting
│   │   └── validate.ts     # Form validation
│   │
│   └── [Framework Specific Folders]
│       ├── app/ (Next.js / Expo Router)
│       ├── pages/ (Vite / Vue)
│       └── assets/
│
├── .env                    # 🔑 SHARED: Environment Variables
├── tsconfig.json           # ⚙️ SHARED: Base TypeScript Config
└── package.json
```

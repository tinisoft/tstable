// ✅ OPTION 2: Just augment vue-router directly (simpler)
declare module 'vue-router' {
  interface RouteMeta {
    title: string
    description: string
    icon: string
    category: 'basics' | 'features' | 'advanced' | 'integration'
    keywords: string[]
    badge?: 'Start Here' | 'New' | 'Performance' | 'Server'
  }
}

// Export a type alias for convenience
export type { RouteMeta } from 'vue-router'
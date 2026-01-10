<template>
  <div class="demo-app">
    <header class="demo-header">
      <div class="container">
        <h1>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="currentColor">
            <rect x="2" y="6" width="28" height="4" rx="1"/>
            <rect x="2" y="14" width="28" height="4" rx="1"/>
            <rect x="2" y="22" width="28" height="4" rx="1"/>
          </svg>
          TSDataGrid
        </h1>
        <p>Modern Vue 3 TypeScript Data Grid Library - Production Ready</p>
        <div class="demo-header-links">
          <a href="https://github.com/yourusername/tsdatagrid" target="_blank">
            <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
            </svg>
            GitHub
          </a>
          <a href="https://www.npmjs.com/package/tsdatagrid" target="_blank">
            <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor">
              <path d="M0 0v16h16V0H0zm13 13h-2V5H9v8H3V3h10v10z"/>
            </svg>
            npm
          </a>
        </div>
      </div>
    </header>

    <div class="demo-layout">
      <aside class="demo-sidebar">
        <div class="sidebar-search">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search examples..."
            class="sidebar-search-input"
          />
        </div>

        <nav class="sidebar-nav">
          <div 
            v-for="category in categories" 
            :key="category.id"
            class="nav-category"
          >
            <div class="category-header">
              <span class="category-icon">{{ category.icon }}</span>
              <span class="category-label">{{ category.label }}</span>
              <span class="category-count">{{ getCategoryCount(category.id) }}</span>
            </div>
            
            <div class="category-items">
              <router-link
                v-for="route in getRoutesByCategory(category.id)"
                :key="route.name"
                :to="{ name: route.name }"
                custom
                v-slot="{ navigate, isActive }"
              >
                <button
                  @click="navigate"
                  :class="['nav-item', { active: isActive }]"
                >
                  <span class="nav-item-icon">{{ route.meta.icon }}</span>
                  <span class="nav-item-label">{{ route.meta.title }}</span>
                  <span v-if="route.meta.badge" :class="['nav-item-badge', `badge-${route.meta.badge.toLowerCase().replace(' ', '-')}`]">
                    {{ route.meta.badge }}
                  </span>
                </button>
              </router-link>
            </div>
          </div>
        </nav>
      </aside>

      <main class="demo-content">
        <div class="content-wrapper">
          <router-view v-slot="{ Component }">
            <Transition name="fade" mode="out-in">
              <component :is="Component" />
            </Transition>
          </router-view>
        </div>
      </main>
    </div>

    <footer class="demo-footer">
      <div class="container">
        <div class="footer-content">
          <div class="footer-section">
            <h3>TSDataGrid</h3>
            <p>Modern Vue 3 TypeScript Data Grid Library</p>
            <div class="footer-badges">
              <span class="badge">MIT License</span>
              <span class="badge">Open Source</span>
              <span class="badge">TypeScript</span>
            </div>
          </div>
          <div class="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="#docs">Documentation</a></li>
              <li><a href="#api">API Reference</a></li>
              <li><a href="#guides">Guides</a></li>
              <li><a href="#changelog">Changelog</a></li>
            </ul>
          </div>
          <div class="footer-section">
            <h4>Examples</h4>
            <ul>
              <li><router-link to="/basic">Getting Started</router-link></li>
              <li><router-link to="/virtualization">Virtualization</router-link></li>
              <li><router-link to="/clipboard">Clipboard</router-link></li>
              <li><router-link to="/keyboard-navigation">Keyboard Navigation</router-link></li>
            </ul>
          </div>
          <div class="footer-section">
            <h4>Community</h4>
            <ul>
              <li><a href="https://github.com/yourusername/tsdatagrid" target="_blank">GitHub</a></li>
              <li><a href="https://github.com/yourusername/tsdatagrid/discussions" target="_blank">Discussions</a></li>
              <li><a href="https://github.com/yourusername/tsdatagrid/issues" target="_blank">Issues</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <p>© 2024 TSDataGrid - MIT License</p>
          <p>Built with ❤️ using Vue 3 and TypeScript</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, type RouteRecordNormalized } from 'vue-router'
import { routes } from './router'
import type { RouteMeta } from './types/router'

const router = useRouter()
const searchQuery = ref('')

const categories = [
  { id: 'basics' as const, label: 'Getting Started', icon: '🎯' },
  { id: 'features' as const, label: 'Core Features', icon: '⚡' },
  { id: 'advanced' as const, label: 'Advanced', icon: '🚀' },
  { id: 'integration' as const, label: 'Integration', icon: '🔌' },
]

type CategoryId = typeof categories[number]['id']

// ✅ Type guard to check if route has proper meta
function hasValidMeta(route: any): route is RouteRecordNormalized & { meta: RouteMeta } {
  return route.meta && 
         typeof route.meta === 'object' && 
         'category' in route.meta &&
         'title' in route.meta &&
         'keywords' in route.meta
}

// ✅ Properly typed route filtering
const getRoutesByCategory = (categoryId: CategoryId) => {
  // Filter routes with valid meta
  let filtered = routes.filter(hasValidMeta).filter(
    route => route.meta.category === categoryId
  )

  // Apply search filter
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(
      route =>
        route.meta.title.toLowerCase().includes(query) ||
        route.meta.keywords.some(kw => kw.toLowerCase().includes(query))
    )
  }

  return filtered.map(route => ({
    name: route.name,
    meta: route.meta,
  }))
}

const getCategoryCount = (categoryId: CategoryId) => {
  return getRoutesByCategory(categoryId).length
}
</script>

<style scoped lang="scss">
@import './styles/demo.scss';

/* Badge styles */
.nav-item-badge {
  margin-left: auto;
  padding: 2px 8px;
  font-size: 10px;
  font-weight: 600;
  border-radius: 10px;
  text-transform: uppercase;
  white-space: nowrap;
  
  // Default (New)
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  
  // Performance badge
  &.badge-performance {
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    animation: pulse-glow 2s ease-in-out infinite;
  }
  
  // Start Here badge
  &.badge-start-here {
    background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  }
  
  // Server badge
  &.badge-server {
    background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  }
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 10px 16px;
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
  color: #374151;
  font-size: 14px;

  &:hover {
    background: #f3f4f6;
  }

  &.active {
    background: #eff6ff;
    color: #2563eb;
    font-weight: 600;
  }
}

/* Enhanced animations */
@keyframes pulse-glow {
  0%, 100% {
    opacity: 1;
    box-shadow: 0 0 0 0 rgba(245, 87, 108, 0.4);
  }
  50% {
    opacity: 0.9;
    box-shadow: 0 0 8px 2px rgba(245, 87, 108, 0.6);
  }
}

/* Highlight performance items */
.nav-item {
  position: relative;
  
  &:has(.badge-performance) {
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 3px;
      height: 60%;
      background: linear-gradient(180deg, #f093fb 0%, #f5576c 100%);
      border-radius: 0 2px 2px 0;
      opacity: 0;
      transition: opacity 0.3s ease;
    }
    
    &:hover::before,
    &.active::before {
      opacity: 1;
    }
  }
}

/* Category count badge */
.category-count {
  margin-left: auto;
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 600;
  background: #e5e7eb;
  color: #6b7280;
  border-radius: 10px;
}

.category-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  background: #f9fafb;
  border-radius: 6px;
  margin-bottom: 8px;
}

.category-icon {
  font-size: 16px;
}

.category-items {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-bottom: 16px;
}

/* Router link reset */
a {
  text-decoration: none;
  color: inherit;
  display: block;
}

/* Transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
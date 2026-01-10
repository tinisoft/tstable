// examples/router/index.ts
import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import type { RouteMeta } from '../types/router';

// Getting Started
import BasicExample from '../views/BasicExample.vue';

// Core Features
import SortingExample from '../views/SortingExample.vue';
import FilteringExample from '../views/FilteringExample.vue';
import GroupingExample from '../views/GroupingExample.vue';
import PaginationExample from '../views/PaginationExample.vue';
import SelectionExample from '../views/SelectionExample.vue';
import EditingExample from '../views/EditingExample.vue';
import SummaryRowsExample from '../views/SummaryRowsExample.vue';
import ColumnManagementExample from '../views/ColumnManagementExample.vue';
import RowExpansionExample from '../views/RowExpansionExample.vue';

// Advanced
import VirtualizationExample from '../views/VirtualizationExample.vue';
import InfiniteScrollExample from '../views/InfiniteScrollExample.vue';
import ClipboardExample from '../views/ClipboardExample.vue';
import KeyboardNavigationExample from '../views/KeyboardNavigationExample.vue';
import StatePersistenceExample from '../views/StatePersistenceExample.vue';
import ExportExample from '../views/ExportExample.vue';

// Integration
import ODataExample from '../views/ODataExample.vue';
import ODataWithNavigationPropertiesExample from '../views/ODataWithNavigationPropertiesExample.vue';
import AngadiApiExample from '../views/AngadiApiExample.vue';
import ContextMenuExample from '../views/ContextMenuExample.vue';

// ✅ Properly typed routes
const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/basic' },

  // ===== GETTING STARTED =====
  {
    path: '/basic',
    name: 'basic',
    component: BasicExample,
    meta: {
      title: 'Basic Grid',
      description: 'Simple data grid with selection and sorting',
      icon: '📊',
      category: 'basics',
      keywords: ['simple', 'start', 'introduction', 'selection', 'sorting'],
      badge: 'Start Here',
    },
  },

  // ===== CORE FEATURES =====
  {
    path: '/sorting',
    name: 'sorting',
    component: SortingExample,
    meta: {
      title: 'Sorting',
      description: 'Single and multi-column sorting',
      icon: '↕️',
      category: 'features',
      keywords: ['sort', 'order', 'asc', 'desc', 'multi-sort'],
    },
  },
  {
    path: '/filtering',
    name: 'filtering',
    component: FilteringExample,
    meta: {
      title: 'Filtering',
      description: 'Advanced filtering with Excel-like UI',
      icon: '🔍',
      category: 'features',
      keywords: ['filter', 'search', 'excel', 'unique values'],
    },
  },
  {
    path: '/grouping',
    name: 'grouping',
    component: GroupingExample,
    meta: {
      title: 'Grouping',
      description: 'Hierarchical data grouping',
      icon: '📁',
      category: 'features',
      keywords: ['group', 'aggregate', 'hierarchy'],
      badge: 'New',
    },
  },
  {
    path: '/pagination',
    name: 'pagination',
    component: PaginationExample,
    meta: {
      title: 'Pagination',
      description: 'Client and server-side pagination',
      icon: '📄',
      category: 'features',
      keywords: ['page', 'paging', 'page size'],
    },
  },
  {
    path: '/selection',
    name: 'selection',
    component: SelectionExample,
    meta: {
      title: 'Selection',
      description: 'Single and multiple row selection',
      icon: '✅',
      category: 'features',
      keywords: ['select', 'checkbox', 'multi-select', 'single-select'],
    },
  },
  {
    path: '/editing',
    name: 'editing',
    component: EditingExample,
    meta: {
      title: 'Editing',
      description: 'Inline and batch editing',
      icon: '✏️',
      category: 'features',
      keywords: ['edit', 'inline', 'batch', 'validation'],
    },
  },
  {
    path: '/summary',
    name: 'summary',
    component: SummaryRowsExample,
    meta: {
      title: 'Summary Rows',
      description: 'Aggregate functions and summary rows',
      icon: '🧮',
      category: 'features',
      keywords: ['summary', 'aggregate', 'footer', 'totals'],
    },
  },
  {
    path: '/column-management',
    name: 'column-management',
    component: ColumnManagementExample,
    meta: {
      title: 'Column Management',
      description: 'Show/hide, reorder, resize columns',
      icon: '🔧',
      category: 'features',
      keywords: ['columns', 'show', 'hide', 'reorder', 'resize', 'lock', 'chooser', 'visibility'],
      badge: 'New',
    },
  },
  {
    path: '/row-expansion',
    name: 'row-expansion',
    component: RowExpansionExample,
    meta: {
      title: 'Row Expansion',
      description: 'Expandable master-detail rows',
      icon: '🎯',
      category: 'features',
      keywords: ['expand', 'collapse', 'master', 'detail', 'accordion', 'nested'],
      badge: 'New',
    },
  },

  // ===== ADVANCED =====
  {
    path: '/virtualization',
    name: 'virtualization',
    component: VirtualizationExample,
    meta: {
      title: 'Virtualization',
      description: 'Handle 100k+ rows with virtual scrolling',
      icon: '⚡',
      category: 'advanced',
      keywords: ['virtual', 'scroll', 'performance', 'large', 'dataset', 'fps', 'memory'],
      badge: 'Performance',
    },
  },
  {
    path: '/infinite-scroll',
    name: 'infinite-scroll',
    component: InfiniteScrollExample,
    meta: {
      title: 'Infinite Scroll',
      description: 'Load data on scroll',
      icon: '♾️',
      category: 'advanced',
      keywords: ['infinite', 'scroll', 'lazy', 'load', 'performance'],
      badge: 'New',
    },
  },
  {
    path: '/context-menu',
    name: 'context-menu',
    component: ContextMenuExample,
    meta: {
      title: 'Context Menu',
      description: 'Right-click menus with custom actions',
      icon: '🖱️',
      category: 'advanced',
      keywords: ['context', 'menu', 'right-click', 'actions', 'popup'],
      badge: 'New',
    },
  },
  {
    path: '/clipboard',
    name: 'clipboard',
    component: ClipboardExample,
    meta: {
      title: 'Clipboard',
      description: 'Copy, paste, cut with Excel-like functionality',
      icon: '📋',
      category: 'advanced',
      keywords: ['copy', 'paste', 'cut', 'clipboard', 'keyboard', 'shortcuts', 'excel'],
      badge: 'New',
    },
  },
  {
    path: '/keyboard-navigation',
    name: 'keyboard-navigation',
    component: KeyboardNavigationExample,
    meta: {
      title: 'Keyboard Navigation',
      description: 'Complete keyboard navigation and shortcuts',
      icon: '⌨️',
      category: 'advanced',
      keywords: ['keyboard', 'navigation', 'shortcuts', 'arrow', 'tab', 'enter'],
      badge: 'New',
    },
  },
  {
    path: '/state',
    name: 'state',
    component: StatePersistenceExample,
    meta: {
      title: 'State Persistence',
      description: 'Save and restore grid state',
      icon: '💾',
      category: 'advanced',
      keywords: ['save', 'restore', 'localStorage', 'session'],
    },
  },
  {
    path: '/export',
    name: 'export',
    component: ExportExample,
    meta: {
      title: 'Export Data',
      description: 'Export to CSV, Excel, PDF',
      icon: '📤',
      category: 'advanced',
      keywords: ['export', 'csv', 'excel', 'pdf', 'download'],
    },
  },

  // ===== INTEGRATION =====
  {
    path: '/odata',
    name: 'odata',
    component: ODataExample,
    meta: {
      title: 'OData Integration',
      description: 'Server-side operations with OData',
      icon: '🌐',
      category: 'integration',
      keywords: ['odata', 'api', 'server', 'remote', 'paging'],
      badge: 'Server',
    },
  },
  {
    path: '/odata-navigation',
    name: 'odata-navigation',
    component: ODataWithNavigationPropertiesExample,
    meta: {
      title: 'OData Navigation Properties',
      description: 'Nested properties with $expand and navigation',
      icon: '🔗',
      category: 'integration',
      keywords: ['odata', 'navigation', 'expand', 'nested', 'related', 'entities'],
      badge: 'New',
    },
  },
  {
    path: '/angadi-api',
    name: 'angadi-api',
    component: AngadiApiExample,
    meta: {
      title: 'Angadi API Integration',
      description: 'Real-world API with nested properties',
      icon: '🏪',
      category: 'integration',
      keywords: ['api', 'custom', 'nested', 'properties', 'rest', 'events'],
      badge: 'New',
    },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    return { top: 0 };
  },
});

// Optional: dynamic title
router.beforeEach((to, from, next) => {
  if (to.meta?.title) {
    document.title = `${to.meta.title} - TSDataGrid Examples`;
  }
  next();
});

export default router;
export { routes };
export type { RouteMeta };

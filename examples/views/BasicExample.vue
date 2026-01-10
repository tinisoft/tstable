<template>
  <div class="basic-example">
    <div class="example-header">
      <h2>🎯 Basic Example - Getting Started</h2>
      <p>Essential features: sorting, filtering, pagination, selection, and search</p>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <span class="stat-icon">📊</span>
        <div class="stat-info">
          <div class="stat-value">{{ gridStats.totalRecords }}</div>
          <div class="stat-label">Total Records</div>
        </div>
      </div>
      <div class="stat-card">
        <span class="stat-icon">✅</span>
        <div class="stat-info">
          <div class="stat-value">{{ gridStats.selectedCount }}</div>
          <div class="stat-label">Selected</div>
        </div>
      </div>
      <div class="stat-card">
        <span class="stat-icon">🔍</span>
        <div class="stat-info">
          <div class="stat-value">{{ gridStats.activeFilters }}</div>
          <div class="stat-label">Active Filters</div>
        </div>
      </div>
      <div class="stat-card">
        <span class="stat-icon">📄</span>
        <div class="stat-info">
          <div class="stat-value">{{ gridStats.currentPage }}/{{ gridStats.totalPages }}</div>
          <div class="stat-label">Current Page</div>
        </div>
      </div>
    </div>

    <!-- Main Grid -->
    <div class="grid-wrapper">
      <TSDataGrid ref="gridRef" :columns="columns" :data-source="dataSource" key-field="id" :allow-sorting="true"
        :allow-filtering="true" :allow-paging="true" :allow-column-reordering="true" :allow-column-resizing="true"
        :multi-sort="false" :allow-selection="true" :selection-mode="selectionMode" :allow-export="true"
        :allow-refresh="true" :show-toolbar="true" :show-search="true" :show-column-chooser="true"
        :show-pagination="true" :show-pagination-info="true" :show-page-sizes="true" :max-height="600" :row-height="40"
        :page-size="20" :page-sizes="[10, 20, 50, 100]" theme="default" state-key="basic-example-grid"
        @row-click="handleRowClick" @selection-changed="handleSelectionChanged" @data-loaded="handleDataLoaded"
        @filter-changed="handleFilterChanged" @page-changed="handlePageChanged" @sort-changed="handleSortChanged"
        @data-error="handleDataError">
        <!-- ===== CUSTOM CELL TEMPLATES ===== -->

        <!-- Status Badge -->
        <template #cell-status="{ value }">
          <span :class="['status-badge', `status-${getStatusClass(value)}`]" :title="value">
            {{ value }}
          </span>
        </template>

        <!-- Salary (Currency) -->
        <template #cell-salary="{ value }">
          <span class="currency">{{ formatCurrency(value) }}</span>
        </template>

        <!-- Hire Date -->
        <template #cell-hireDate="{ value }">
          <span class="date-value">{{ formatDate(value) }}</span>
        </template>

        <!-- Department with Icon -->
        <template #cell-department="{ value }">
          <span class="department-cell">
            <span class="dept-icon">{{ getDepartmentIcon(value) }}</span>
            {{ value }}
          </span>
        </template>

        <!-- Email (with mailto link) -->
        <template #cell-email="{ value }">
          <a :href="`mailto:${value}`" class="email-link" @click.stop>
            {{ value }}
          </a>
        </template>
      </TSDataGrid>
    </div>

    <!-- Selected Rows Summary -->
    <Transition name="slide-up">
      <div v-if="gridStats.selectedCount > 0" class="selected-summary">
        <div class="summary-header">
          <h3>✅ Selected Employees ({{ gridStats.selectedCount }})</h3>
          <div class="summary-actions">
            <button @click="exportSelected" class="btn-export">
              📊 Export Selected
            </button>
            <button @click="clearSelection" class="btn-clear">
              ✕ Clear All
            </button>
          </div>
        </div>

        <div class="selected-list">
          <div v-for="row in selectedRowsPreview" :key="row.id" class="selected-item">
            <div class="item-avatar">{{ getInitials(row.name) }}</div>
            <div class="item-info">
              <div class="item-name">{{ row.name }}</div>
              <div class="item-details">{{ row.department }} • {{ row.position }}</div>
            </div>
            <div class="item-salary">{{ formatCurrency(row.salary) }}</div>
          </div>

          <div v-if="gridStats.selectedCount > 5" class="selected-more">
            +{{ gridStats.selectedCount - 5 }} more employees...
          </div>
        </div>

        <div class="summary-totals">
          <div class="total-item">
            <span>Total Salary:</span>
            <strong>{{ formatCurrency(selectionTotals.totalSalary) }}</strong>
          </div>
          <div class="total-item">
            <span>Average Salary:</span>
            <strong>{{ formatCurrency(selectionTotals.averageSalary) }}</strong>
          </div>
          <div class="total-item">
            <span>Departments:</span>
            <strong>{{ selectionTotals.departments }}</strong>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Features List -->
    <div class="features-section">
      <h3>✨ Features in This Example</h3>
      <div class="features-grid">
        <div v-for="feature in features" :key="feature.text" class="feature-item"
          :class="{ 'feature-enabled': feature.enabled }">
          <span class="feature-icon">{{ feature.enabled ? '✓' : '○' }}</span>
          <span>{{ feature.text }}</span>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="quick-actions">
      <h3>🎮 Quick Actions</h3>
      <div class="actions-grid">
        <button @click="selectAll" class="action-btn">
          <span>✓</span> Select All
        </button>
        <button @click="clearSelection" class="action-btn">
          <span>✕</span> Clear Selection
        </button>
        <button @click="refreshData" class="action-btn">
          <span>🔄</span> Refresh Data
        </button>
        <button @click="clearAllFilters" class="action-btn">
          <span>🗑️</span> Clear Filters
        </button>
        <button @click="exportToCsv" class="action-btn">
          <span>📄</span> Export CSV
        </button>
        <button @click="exportToExcel" class="action-btn">
          <span>📊</span> Export Excel
        </button>
        <button @click="resetGrid" class="action-btn">
          <span>↺</span> Reset Grid
        </button>
        <button @click="showGridState" class="action-btn">
          <span>🔍</span> Show State
        </button>
      </div>
    </div>

    <!-- Grid State Inspector -->
    <Transition name="fade">
      <div v-if="showStateInspector" class="state-inspector">
        <div class="inspector-header">
          <h3>🔍 Grid State Inspector</h3>
          <button @click="showStateInspector = false" class="btn-close">✕</button>
        </div>
        <pre class="state-content">{{ gridStateFormatted }}</pre>
      </div>
    </Transition>

    <!-- Code Example (keep existing code tabs) -->
    <div class="code-section">
      <div class="code-header">
        <h3>📝 Complete Code Example</h3>
        <button @click="copyCode" class="btn-copy" :class="{ copied }">
          {{ copied ? '✓ Copied!' : '📋 Copy' }}
        </button>
      </div>

      <div class="code-tabs">
        <button v-for="tab in codeTabs" :key="tab.id" @click="activeTab = tab.id"
          :class="['tab-btn', { active: activeTab === tab.id }]">
          {{ tab.label }}
        </button>
      </div>

      <div class="code-content">
        <pre v-if="activeTab === 'template'"><code>{{ templateCode }}</code></pre>
        <pre v-if="activeTab === 'script'"><code>{{ scriptCode }}</code></pre>
        <pre v-if="activeTab === 'columns'"><code>{{ columnsCode }}</code></pre>
        <pre v-if="activeTab === 'api'"><code>{{ apiCode }}</code></pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { mockEmployees } from '../data/mockData'

import {
  ColumnType,
  Alignment,
  SelectionModeType,
  type ColumnDefinition,
  type DataSourceConfig,
  type SelectionMode,
  DataSourceType,
  SortDescriptor,
  FilterCondition,
  ActiveFilter
} from '../../src/types'
import TSDataGrid from '../../src/components/TSDataGrid.vue'

// ===== REFS =====
const gridRef = ref<InstanceType<typeof TSDataGrid>>()
const selectedRows = ref<any[]>([])
const showStateInspector = ref(false)
const copied = ref(false)
const activeTab = ref('template')

// ===== DATA =====
const employees = mockEmployees.slice(0, 100)

// ===== GRID STATS (REACTIVE) =====
const gridStats = ref({
  totalRecords: employees.length,
  selectedCount: 0,
  activeFilters: 0,
  currentPage: 1,
  totalPages: 5,
  visibleRows: 20,
})

// ===== SELECTION MODE =====
const selectionMode: SelectionMode = {
  mode: SelectionModeType.Multiple,
  checkboxes: true
}

// ===== COLUMNS =====
const columns: ColumnDefinition[] = [
  {
    field: 'id',
    title: 'ID',
    width: 80,
    type: ColumnType.Number,
    sortable: true,
    filterable: true,
  },
  {
    field: 'name',
    title: 'Employee Name',
    width: 200,
    sortable: true,
    filterable: true,
    searchable: true,
  },
  {
    field: 'email',
    title: 'Email Address',
    width: 250,
    sortable: true,
    filterable: true,
    searchable: true,
  },
  {
    field: 'department',
    title: 'Department',
    width: 150,
    sortable: true,
    filterable: true,
    groupable: true,
  },
  {
    field: 'position',
    title: 'Position',
    width: 180,
    sortable: true,
    filterable: true,
  },
  {
    field: 'salary',
    title: 'Annual Salary',
    width: 140,
    type: ColumnType.Number,
    alignment: Alignment.Right,
    sortable: true,
    filterable: true,
  },
  {
    field: 'hireDate',
    title: 'Hire Date',
    width: 130,
    type: ColumnType.Date,
    sortable: true,
    filterable: true,
  },
  {
    field: 'status',
    title: 'Employment Status',
    width: 140,
    sortable: true,
    filterable: true,
  },
]

// ===== DATA SOURCE =====
const dataSource: DataSourceConfig = {
  type: DataSourceType.Local,
  data: employees,
  pageSize: 20,
}

// ===== COMPUTED =====
const selectedRowsPreview = computed(() => {
  return selectedRows.value.slice(0, 5)
})

const selectionTotals = computed(() => {
  const total = selectedRows.value.reduce((sum, row) => sum + row.salary, 0)
  const avg = selectedRows.value.length > 0 ? total / selectedRows.value.length : 0
  const depts = new Set(selectedRows.value.map(r => r.department)).size

  return {
    totalSalary: total,
    averageSalary: Math.round(avg),
    departments: depts
  }
})

const gridStateFormatted = computed(() => {
  return JSON.stringify({
    stats: gridStats.value,
    selection: {
      count: selectedRows.value.length,
      rows: selectedRows.value.map(r => ({ id: r.id, name: r.name }))
    },
    columns: columns.map(c => ({ field: c.field, title: c.title }))
  }, null, 2)
})

const features = computed(() => [
  { text: 'Multi-row selection with checkboxes', enabled: true },
  { text: 'Column sorting (single & multi)', enabled: true },
  { text: 'Excel-style column filtering', enabled: true },
  { text: 'Global search across columns', enabled: true },
  { text: 'Pagination with page sizes', enabled: true },
  { text: 'Column resizing (drag edge)', enabled: true },
  { text: 'Column reordering (drag header)', enabled: true },
  { text: 'Column chooser (show/hide)', enabled: true },
  { text: 'Export to CSV/Excel/PDF', enabled: true },
  { text: 'State persistence (local storage)', enabled: true },
  { text: 'Custom cell templates', enabled: true },
  { text: 'Responsive design', enabled: true },
])

// ===== EVENT HANDLERS =====

const handleRowClick = (row: any) => {
  console.log('🖱️ Row clicked:', {
    id: row.id,
    name: row.name,
    department: row.department
  })
}

const handleSelectionChanged = (selected: any[]) => {
  selectedRows.value = selected
  gridStats.value.selectedCount = selected.length

  console.log('✅ Selection changed:', {
    count: selected.length,
    employees: selected.map(r => r.name)
  })
}

const handleDataLoaded = (data: any[]) => {
  gridStats.value.totalRecords = data.length

  console.log('📊 Data loaded:', {
    total: data.length,
    displayed: Math.min(20, data.length)
  })
}

const handleFilterChanged = (filters: FilterCondition[], activeFilters?: ActiveFilter[]) => {
  gridStats.value.activeFilters = activeFilters?.length || 0

  console.log('🔍 Filters changed:', {
    total: filters.length,
    active: activeFilters?.length || 0,
    details: activeFilters?.map(f => `${f.field} ${f.operator} ${f.displayValue}`)
  })
}

const handlePageChanged = (page: number, pageSize: number) => {
  gridStats.value.currentPage = page
  gridStats.value.visibleRows = pageSize
  gridStats.value.totalPages = Math.ceil(gridStats.value.totalRecords / pageSize)

  console.log('📄 Page changed:', {
    page,
    pageSize,
    totalPages: gridStats.value.totalPages
  })
}

const handleSortChanged = (descriptors: SortDescriptor[]) => {
  console.log('⬆️⬇️ Sort changed:', {
    count: descriptors.length,
    sorts: descriptors.map(d => `${d.field} ${d.direction}`)
  })
}

const handleDataError = (error: Error) => {
  console.error('❌ Data error:', error)
}

// ===== GRID METHODS (VIA REF) =====

const selectAll = () => {
  gridRef.value?.selectAll()
}

const clearSelection = () => {
  gridRef.value?.clearSelection()
}

const refreshData = async () => {
  await gridRef.value?.refresh()
  console.log('🔄 Data refreshed')
}

const clearAllFilters = () => {
  gridRef.value?.clearFilters()
  console.log('🗑️ Filters cleared')
}

const exportToCsv = () => {
  gridRef.value?.exportData('csv')
  console.log('📄 Exported to CSV')
}

const exportToExcel = () => {
  gridRef.value?.exportData('excel')
  console.log('📊 Exported to Excel')
}

const exportSelected = () => {
  // Get selected data and export
  const selected = gridRef.value?.getSelectedRows()
  console.log('📊 Exporting selected rows:', selected?.length)
  gridRef.value?.exportData('csv')
}

const resetGrid = () => {
  clearAllFilters()
  clearSelection()
  gridRef.value?.resetColumnWidths?.()
  console.log('↺ Grid reset')
}

const showGridState = () => {
  showStateInspector.value = !showStateInspector.value
}

// ===== FORMATTERS =====

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

const formatDate = (value: string | Date): string => {
  if (!value) return ''
  const date = typeof value === 'string' ? new Date(value) : value
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
}

const getStatusClass = (status: string): string => {
  return status.toLowerCase().replace(/\s+/g, '-')
}

const getDepartmentIcon = (dept: string): string => {
  const icons: Record<string, string> = {
    'Engineering': '⚙️',
    'Sales': '💼',
    'Marketing': '📢',
    'HR': '👥',
    'Finance': '💰',
    'IT': '💻',
    'Operations': '🔧',
  }
  return icons[dept] || '📁'
}

// ===== CODE EXAMPLES =====

const codeTabs = [
  { id: 'template', label: 'Template' },
  { id: 'script', label: 'Script Setup' },
  { id: 'columns', label: 'Columns Config' },
  { id: 'api', label: 'Grid API' }
]

const copyCode = async () => {
  const codes = {
    template: templateCode,
    script: scriptCode,
    columns: columnsCode,
    api: apiCode
  }

  try {
    await navigator.clipboard.writeText(codes[activeTab.value as keyof typeof codes])
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (err) {
    console.error('Failed to copy:', err)
  }
}

// ===== CODE STRINGS =====

const templateCode = `<template>
  <TSDataGrid
    ref="gridRef"
    :columns="columns"
    :data-source="dataSource"
    key-field="id"
    
    <!-- Core Features (ON by default) -->
    :allow-sorting="true"
    :allow-filtering="true"
    :allow-paging="true"
    
    <!-- Advanced Features (OFF by default - MUST ENABLE) -->
    :allow-selection="true"
    :selection-mode="selectionMode"
    :allow-export="true"
    
    <!-- UI Settings -->
    :show-toolbar="true"
    :show-search="true"
    :max-height="600"
    :page-size="20"
    
    <!-- State Persistence -->
    state-key="my-grid"
    
    <!-- Events -->
    @selection-changed="handleSelectionChanged"
    @row-click="handleRowClick"
    @data-loaded="handleDataLoaded"
    @filter-changed="handleFilterChanged"
    @page-changed="handlePageChanged"
  >
    <!-- Custom Cell Template -->
    <template #cell-status="{ value }">
      <span :class="'badge-' + value.toLowerCase()">
        {{ value }}
      </span>
    </template>
  </TSDataGrid>
</template>`

const scriptCode = `<script setup lang="ts">
import { ref } from 'vue'
import type { 
  ColumnDefinition, 
  DataSourceConfig, 
  SelectionMode 
} from 'tsdatagrid'
import { SelectionModeType } from 'tsdatagrid'
import TSDataGrid from 'tsdatagrid'

// ===== GRID REF =====
const gridRef = ref<InstanceType<typeof TSDataGrid>>()
const selectedRows = ref<any[]>([])

// ===== SELECTION MODE =====
const selectionMode: SelectionMode = {
  mode: SelectionModeType.Multiple,
  checkboxes: true
}

// ===== COLUMNS =====
const columns: ColumnDefinition[] = [
  {
    field: 'id',
    title: 'ID',
    width: 80,
    type: 'number',
    sortable: true,
    filterable: true,
  },
  {
    field: 'name',
    title: 'Name',
    width: 200,
    sortable: true,
    filterable: true,
    searchable: true, // ✅ Enables global search
  },
  {
    field: 'salary',
    title: 'Salary',
    width: 130,
    type: 'number',
    alignment: 'right',
    formatter: (value: number) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(value)
    }
  },
]

// ===== DATA SOURCE =====
const dataSource: DataSourceConfig = {
  type: 'local',
  data: employees,
  pageSize: 20,
}

// ===== EVENT HANDLERS =====
const handleSelectionChanged = (selected: any[]) => {
  selectedRows.value = selected
  console.log('Selected:', selected.length)
}

const handleRowClick = (row: any) => {
  console.log('Clicked:', row.name)
}

const handleDataLoaded = (data: any[]) => {
  console.log('Loaded:', data.length, 'rows')
}

const handleFilterChanged = (
  filters: FilterCondition[], 
  activeFilters?: ActiveFilter[]
) => {
  console.log('Active filters:', activeFilters?.length || 0)
}

const handlePageChanged = (page: number, pageSize: number) => {
  console.log('Page:', page, 'Size:', pageSize)
}

// ===== GRID API METHODS =====
const clearSelection = () => gridRef.value?.clearSelection()
const selectAll = () => gridRef.value?.selectAll()
const refresh = () => gridRef.value?.refresh()
const exportData = (format: 'csv' | 'excel' | 'pdf') => {
  gridRef.value?.exportData(format)
}
const getSelected = () => gridRef.value?.getSelectedRows()
const clearFilters = () => gridRef.value?.clearFilters()
<\/script>`

const columnsCode = `// ===== COLUMN CONFIGURATION - ALL OPTIONS =====

import type { ColumnDefinition } from 'tsdatagrid'

const columns: ColumnDefinition[] = [
  // ===== TEXT COLUMN =====
  {
    field: 'name',
    title: 'Employee Name',
    width: 200,
    type: 'string',           // Default
    sortable: true,
    filterable: true,
    searchable: true,         // ✅ Include in global search
    resizable: true,
    visible: true,
  },

  // ===== NUMBER COLUMN =====
  {
    field: 'salary',
    title: 'Salary',
    width: 130,
    type: 'number',           // ✅ Enables numeric filters & sort
    alignment: 'right',       // Auto right-align numbers
    sortable: true,
    filterable: true,
    formatter: (value: number) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(value)
    }
  },

  // ===== DATE COLUMN =====
  {
    field: 'hireDate',
    title: 'Hire Date',
    width: 130,
    type: 'date',             // ✅ Enables date filters & picker
    sortable: true,
    filterable: true,
    formatter: (value: Date | string) => {
      const date = new Date(value)
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    }
  },

  // ===== BOOLEAN COLUMN =====
  {
    field: 'isActive',
    title: 'Active',
    width: 100,
    type: 'boolean',
    formatter: (value: boolean) => value ? '✓ Yes' : '✗ No'
  },

  // ===== COLUMN WITH CUSTOM TEMPLATE =====
  // Use: <template #cell-status="{ value }">
  {
    field: 'status',
    title: 'Status',
    width: 120,
    sortable: true,
    filterable: true,
  },

  // ===== GROUPABLE COLUMN =====
  {
    field: 'department',
    title: 'Department',
    width: 150,
    sortable: true,
    filterable: true,
    groupable: true,          // ✅ Can group by this column
  },

  // ===== EDITABLE COLUMN (if editing enabled) =====
  {
    field: 'position',
    title: 'Position',
    width: 180,
    editable: true,
    editor: {
      type: 'text',
      maxLength: 50
    },
    validator: (value: string) => {
      if (!value || value.trim().length === 0) {
        return 'Position is required'
      }
      return true
    }
  },

  // ===== COLUMN WITH CSS CLASSES =====
  {
    field: 'performance',
    title: 'Performance',
    width: 120,
    cssClass: 'performance-column',
    cellCssClass: (row: any) => {
      if (row.performance > 90) return 'high-performance'
      if (row.performance > 70) return 'medium-performance'
      return 'low-performance'
    }
  },

  // ===== NON-SORTABLE, NON-FILTERABLE COLUMN =====
  {
    field: 'actions',
    title: 'Actions',
    width: 100,
    sortable: false,
    filterable: false,
    resizable: false,
    locked: true,             // ✅ Cannot hide this column
  },
]

// ===== COLUMN TYPES & THEIR EFFECTS =====

// type: 'string' (default)
// - Text filters (contains, starts with, equals, etc.)
// - Case-insensitive search

// type: 'number'
// - Numeric filters (>, <, =, between)
// - Right-aligned by default
// - Numeric sorting

// type: 'date' or 'datetime'
// - Date filters (before, after, between)
// - Date picker in filter UI
// - Date sorting

// type: 'boolean'
// - True/False filter
// - Shows Yes/No by default`

const apiCode = `// ===== GRID API - ALL AVAILABLE METHODS =====

const gridRef = ref<InstanceType<typeof TSDataGrid>>()

// ===== DATA OPERATIONS =====
gridRef.value?.refresh()              // Reload data from source
gridRef.value?.getData()              // Get current raw data
gridRef.value?.getProcessedData()     // Get filtered/sorted data

// ===== SELECTION =====
gridRef.value?.clearSelection()       // Clear all selected rows
gridRef.value?.selectAll()            // Select all visible rows
gridRef.value?.getSelectedRows()      // Get array of selected rows

// ===== FILTERING =====
gridRef.value?.clearFilters()         // Remove all filters

// ===== EXPORT =====
gridRef.value?.exportData('csv')      // Export to CSV
gridRef.value?.exportData('excel')    // Export to Excel
gridRef.value?.exportData('pdf')      // Export to PDF

// ===== GROUPING (if enabled) =====
gridRef.value?.groupBy('department')  // Group by single field
gridRef.value?.groupBy(['dept', 'pos']) // Group by multiple
gridRef.value?.clearGrouping()        // Remove all grouping
gridRef.value?.getGroupedData()       // Get grouped data structure
gridRef.value?.expandAllGroups()      // Expand all group rows
gridRef.value?.collapseAllGroups()    // Collapse all group rows

// ===== ROW EXPANSION (if enabled) =====
gridRef.value?.expandRow(rowKey)      // Expand specific row
gridRef.value?.collapseRow(rowKey)    // Collapse specific row
gridRef.value?.toggleRowExpansion(key) // Toggle expansion
gridRef.value?.expandAllRows()        // Expand all rows
gridRef.value?.collapseAllRows()      // Collapse all rows
gridRef.value?.getExpandedRows()      // Get array of expanded keys
gridRef.value?.isRowExpanded(key)     // Check if row expanded

// ===== COLUMNS =====
gridRef.value?.setColumnWidth('name', 250) // Set column width
gridRef.value?.getColumnWidth('name')  // Get column width
gridRef.value?.autoSizeColumn('name')  // Auto-fit column width
gridRef.value?.autoSizeAllColumns()    // Auto-fit all columns
gridRef.value?.resetColumnWidths()     // Reset to default widths
gridRef.value?.showColumn('email')     // Show hidden column
gridRef.value?.hideColumn('email')     // Hide column
gridRef.value?.getVisibleColumns()     // Get visible columns
gridRef.value?.getColumnOrder()        // Get current order
gridRef.value?.setColumnOrder(['id', 'name', ...]) // Set order
gridRef.value?.reorderColumn(0, 2)     // Move column by index

// ===== INFINITE SCROLL (if enabled) =====
gridRef.value?.infiniteScrollReset()   // Reset infinite scroll
gridRef.value?.infiniteScrollReload()  // Reload infinite data
gridRef.value?.getInfiniteScrollData() // Get loaded data
gridRef.value?.getInfiniteScrollProgress() // Get load progress

// ===== CLIPBOARD (if enabled) =====
gridRef.value?.copySelectedRows()      // Copy selected to clipboard
gridRef.value?.pasteRows()             // Paste from clipboard
gridRef.value?.cutSelectedRows()       // Cut selected rows
gridRef.value?.getClipboardSupport()   // Check clipboard support

// ===== UNDO/REDO (if editing enabled) =====
gridRef.value?.undo()                  // Undo last change
gridRef.value?.redo()                  // Redo last undo
gridRef.value?.canUndo()               // Check if can undo
gridRef.value?.canRedo()               // Check if can redo
gridRef.value?.clearUndoHistory()      // Clear undo stack

// ===== USAGE EXAMPLES =====

// Export selected rows
const exportSelected = () => {
  const selected = gridRef.value?.getSelectedRows()
  if (selected && selected.length > 0) {
    gridRef.value?.exportData('csv')
  }
}

// Refresh and select first row
const refreshAndSelect = async () => {
  await gridRef.value?.refresh()
  const data = gridRef.value?.getData()
  if (data && data.length > 0) {
    // Note: Direct selection API would be needed
    gridRef.value?.selectAll()
  }
}

// Auto-size all visible columns
const optimizeColumns = () => {
  gridRef.value?.autoSizeAllColumns()
}

// Group by department, then position
const groupByDeptAndPos = () => {
  gridRef.value?.groupBy(['department', 'position'])
  gridRef.value?.expandAllGroups()
}`

</script>

<style scoped lang="scss">
@import '../styles/basic.scss';
</style>
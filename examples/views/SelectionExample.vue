<template>
  <div class="example">
    <div class="example-header">
      <h2>✅ Selection Example</h2>
      <p>Single and multi-row selection with checkboxes, keyboard modifiers, and programmatic control</p>
    </div>

    <!-- Selection Stats -->
    <div class="selection-stats">
      <div class="stat-card primary">
        <div class="stat-icon">✅</div>
        <div class="stat-content">
          <div class="stat-value">{{ selectedRows.length }}</div>
          <div class="stat-label">Selected Rows</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📊</div>
        <div class="stat-content">
          <div class="stat-value">{{ totalRecords }}</div>
          <div class="stat-label">Total Records</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📈</div>
        <div class="stat-content">
          <div class="stat-value">{{ selectionPercentage }}%</div>
          <div class="stat-label">Selection Rate</div>
        </div>
      </div>
      <div class="stat-card" v-if="selectedRows.length > 0">
        <div class="stat-icon">💰</div>
        <div class="stat-content">
          <div class="stat-value">{{ formatCurrency(totalSalary) }}</div>
          <div class="stat-label">Total Salary</div>
        </div>
      </div>
    </div>

    <!-- Selection Mode Controls -->
    <div class="selection-controls">
      <div class="control-section">
        <h3>🎯 Selection Mode</h3>
        <div class="mode-buttons">
          <button
            @click="setSelectionMode(SelectionModeType.None)"
            :class="['mode-btn', { active: selectionMode === SelectionModeType.None }]"
          >
            <span class="mode-icon">🚫</span>
            <div class="mode-info">
              <span class="mode-title">None</span>
              <span class="mode-desc">Disabled</span>
            </div>
          </button>
          <button
            @click="setSelectionMode(SelectionModeType.Single)"
            :class="['mode-btn', { active: selectionMode === SelectionModeType.Single }]"
          >
            <span class="mode-icon">1️⃣</span>
            <div class="mode-info">
              <span class="mode-title">Single</span>
              <span class="mode-desc">One row only</span>
            </div>
          </button>
          <button
            @click="setSelectionMode(SelectionModeType.Multiple)"
            :class="['mode-btn', { active: selectionMode === SelectionModeType.Multiple }]"
          >
            <span class="mode-icon">☑️</span>
            <div class="mode-info">
              <span class="mode-title">Multiple</span>
              <span class="mode-desc">Multi-select</span>
            </div>
          </button>
        </div>

        <div class="mode-options">
          <label class="checkbox-label">
            <input type="checkbox" v-model="showCheckboxes" :disabled="selectionMode !== 'multiple'" />
            <span>Show Checkboxes</span>
          </label>
        </div>

        <div class="mode-description">
          <p>{{ selectionModeDescription }}</p>
        </div>
      </div>

      <div class="control-section">
        <h3>⚡ Quick Actions</h3>
        <div class="action-grid">
          <button @click="selectAll" class="action-btn" :disabled="selectionMode === 'none'">
            <span class="action-icon">✓</span>
            <span>Select All</span>
          </button>
          <button @click="selectNone" class="action-btn" :disabled="selectionMode === 'none' || selectedRows.length === 0">
            <span class="action-icon">✗</span>
            <span>Clear All</span>
          </button>
          <button @click="selectFirst5" class="action-btn" :disabled="selectionMode === 'none'">
            <span class="action-icon">1-5</span>
            <span>First 5</span>
          </button>
          <button @click="selectRandom10" class="action-btn" :disabled="selectionMode !== 'multiple'">
            <span class="action-icon">🎲</span>
            <span>Random 10</span>
          </button>
          <button @click="selectByDepartment('IT')" class="action-btn" :disabled="selectionMode !== 'multiple'">
            <span class="action-icon">💻</span>
            <span>IT Dept</span>
          </button>
          <button @click="selectByDepartment('Sales')" class="action-btn" :disabled="selectionMode !== 'multiple'">
            <span class="action-icon">📊</span>
            <span>Sales Dept</span>
          </button>
          <button @click="invertSelection" class="action-btn" :disabled="selectionMode !== 'multiple'">
            <span class="action-icon">🔄</span>
            <span>Invert</span>
          </button>
          <button @click="exportSelected" class="action-btn primary" :disabled="selectedRows.length === 0">
            <span class="action-icon">📤</span>
            <span>Export</span>
          </button>
        </div>
      </div>
    </div>

    <!-- How to Use -->
    <div class="usage-guide">
      <h3>💡 How to Select Rows</h3>
      <div class="guide-grid">
        <div class="guide-item">
          <span class="guide-icon">☑️</span>
          <div class="guide-content">
            <strong>Checkbox</strong>
            <p>Click checkbox to select/deselect row (multiple mode only)</p>
          </div>
        </div>
        <div class="guide-item">
          <span class="guide-icon">🖱️</span>
          <div class="guide-content">
            <strong>Row Click</strong>
            <p>Click anywhere on row to select it (based on mode)</p>
          </div>
        </div>
        <div class="guide-item">
          <span class="guide-icon">⌨️</span>
          <div class="guide-content">
            <strong>Ctrl + Click</strong>
            <p>Add/remove single row from selection (multiple mode)</p>
          </div>
        </div>
        <div class="guide-item">
          <span class="guide-icon">⇧</span>
          <div class="guide-content">
            <strong>Shift + Click</strong>
            <p>Select range of rows (multiple mode)</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Grid -->
    <div class="grid-wrapper">
      <TSDataGrid
        ref="gridRef"
        :key="gridKey"
        :columns="columns"
        :data-source="dataSource"
        key-field="id"
        
        :allow-selection="selectionMode !== 'none'"
        :selection-mode="{ 
          mode: selectionMode, 
          checkboxes: showCheckboxes,
          selectOnRowClick: true
        }"
        
        :allow-sorting="true"
        :allow-filtering="true"
        :allow-paging="true"
        :page-size="15"
        :page-sizes="[10, 15, 25, 50]"
        
        @selection-changed="handleSelectionChanged"
        @row-click="handleRowClick"
      />
    </div>

    <!-- Selected Data Display -->
    <Transition name="fade">
      <div v-if="selectedRows.length > 0" class="selected-panel">
        <div class="selected-header">
          <h3>📋 Selected Employees ({{ selectedRows.length }})</h3>
          <div class="selected-actions">
            <button @click="exportSelected" class="export-btn">
              📤 Export Selected
            </button>
            <button @click="selectNone" class="clear-btn">
              ✗ Clear Selection
            </button>
          </div>
        </div>

        <div class="selected-summary">
          <div class="summary-card">
            <div class="summary-label">Total Salary</div>
            <div class="summary-value">{{ formatCurrency(totalSalary) }}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">Average Salary</div>
            <div class="summary-value">{{ formatCurrency(averageSalary) }}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">Departments</div>
            <div class="summary-value">{{ uniqueDepartments.length }}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">Positions</div>
            <div class="summary-value">{{ uniquePositions.length }}</div>
          </div>
        </div>

        <div class="selected-list">
          <div v-for="row in displayedSelectedRows" :key="row.id" class="selected-item">
            <div class="selected-item-avatar">{{ getInitials(row.name) }}</div>
            <div class="selected-item-info">
              <div class="selected-item-name">{{ row.name }}</div>
              <div class="selected-item-details">
                <span class="badge">{{ row.department }}</span>
                <span class="separator">•</span>
                <span>{{ row.position }}</span>
              </div>
            </div>
            <div class="selected-item-meta">
              <div class="selected-item-salary">{{ formatCurrency(row.salary) }}</div>
              <div class="selected-item-status" :class="`status-${row.status.toLowerCase()}`">
                {{ row.status }}
              </div>
            </div>
            <button @click="deselectRow(row.id)" class="deselect-btn" title="Remove from selection">
              ×
            </button>
          </div>
          <div v-if="selectedRows.length > 10" class="selected-more">
            <button @click="showAllSelected = !showAllSelected" class="show-more-btn">
              {{ showAllSelected 
                ? `Show Less (${displayedSelectedRows.length - 10} hidden)` 
                : `Show All (+${selectedRows.length - 10} more)` 
              }}
            </button>
          </div>
        </div>

        <div class="selected-breakdown">
          <div class="breakdown-section">
            <h4>👥 By Department</h4>
            <div class="breakdown-list">
              <div v-for="dept in departmentBreakdown" :key="dept.name" class="breakdown-item">
                <span class="breakdown-label">{{ dept.name }}</span>
                <span class="breakdown-count">{{ dept.count }}</span>
                <div class="breakdown-bar">
                  <div class="breakdown-fill" :style="{ width: `${dept.percentage}%` }"></div>
                </div>
              </div>
            </div>
          </div>

          <div class="breakdown-section">
            <h4>💼 By Status</h4>
            <div class="breakdown-list">
              <div v-for="status in statusBreakdown" :key="status.name" class="breakdown-item">
                <span class="breakdown-label">{{ status.name }}</span>
                <span class="breakdown-count">{{ status.count }}</span>
                <div class="breakdown-bar">
                  <div class="breakdown-fill" :style="{ width: `${status.percentage}%` }"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="no-selection">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
          <rect x="16" y="16" width="32" height="32" rx="4" stroke="currentColor" stroke-width="2"/>
          <path d="M24 32l6 6 10-12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <p>No rows selected</p>
        <p class="hint">Use the buttons above or select rows in the grid</p>
      </div>
    </Transition>

    <!-- Code Examples -->
    <div class="example-code">
      <div class="code-header">
        <h3>📝 Code Examples</h3>
        <button @click="copyCode" class="copy-btn" :class="{ copied }">
          {{ copied ? '✓ Copied!' : '📋 Copy' }}
        </button>
      </div>

      <div class="code-tabs">
        <button 
          v-for="tab in codeTabs" 
          :key="tab.id"
          @click="activeTab = tab.id"
          :class="['code-tab', { active: activeTab === tab.id }]"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="code-content">
        <pre><code>{{ currentCode }}</code></pre>
      </div>
    </div>

    <!-- Features -->
    <div class="example-features">
      <h3>✨ Selection Features</h3>
      <div class="features-grid">
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Single row selection</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Multiple row selection</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Checkbox selection</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Row click selection</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Ctrl+Click multi-select</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Shift+Click range select</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Select all/none</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Invert selection</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Programmatic control</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Selection events</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Selection persistence</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Visual feedback</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { mockEmployees } from '../data/mockData'
import { Alignment, ColumnType, DataSourceType, SelectionModeType, type ColumnDefinition, type DataSourceConfig } from '../../src/types'
import TSDataGrid from '../../src/components/TSDataGrid.vue'

// ===== DATA =====
const employees = mockEmployees.slice(0, 100)
const totalRecords = employees.length

const gridRef = ref<InstanceType<typeof TSDataGrid>>()
const gridKey = ref(0)
const selectionMode = ref<SelectionModeType>('multiple' as SelectionModeType)
const showCheckboxes = ref(true)
const selectedRows = ref<any[]>([])
const copied = ref(false)
const activeTab = ref('basic')
const showAllSelected = ref(false)

// ===== COMPUTED =====
const selectionPercentage = computed(() => {
  if (totalRecords === 0) return 0
  return Math.round((selectedRows.value.length / totalRecords) * 100)
})

const totalSalary = computed(() => 
  selectedRows.value.reduce((sum, row) => sum + row.salary, 0)
)

const averageSalary = computed(() => 
  selectedRows.value.length > 0 
    ? Math.round(totalSalary.value / selectedRows.value.length) 
    : 0
)

const uniqueDepartments = computed(() => 
  [...new Set(selectedRows.value.map(row => row.department))]
)

const uniquePositions = computed(() => 
  [...new Set(selectedRows.value.map(row => row.position))]
)

const displayedSelectedRows = computed(() => {
  return showAllSelected.value ? selectedRows.value : selectedRows.value.slice(0, 10)
})

const departmentBreakdown = computed(() => {
  const counts: Record<string, number> = {}
  selectedRows.value.forEach(row => {
    counts[row.department] = (counts[row.department] || 0) + 1
  })
  
  return Object.entries(counts)
    .map(([name, count]) => ({
      name,
      count,
      percentage: (count / selectedRows.value.length) * 100
    }))
    .sort((a, b) => b.count - a.count)
})

const statusBreakdown = computed(() => {
  const counts: Record<string, number> = {}
  selectedRows.value.forEach(row => {
    counts[row.status] = (counts[row.status] || 0) + 1
  })
  
  return Object.entries(counts)
    .map(([name, count]) => ({
      name,
      count,
      percentage: (count / selectedRows.value.length) * 100
    }))
    .sort((a, b) => b.count - a.count)
})

const selectionModeDescription = computed(() => {
  const descriptions = {
    'none': '🚫 Selection is disabled. Rows cannot be selected.',
    'single': '1️⃣ Only one row can be selected at a time. Click a row to select it. Clicking another row will deselect the previous one.',
    'multiple': '☑️ Multiple rows can be selected. Use checkboxes, click rows, or use Ctrl+Click and Shift+Click for advanced selection.'
  }
  return descriptions[selectionMode.value]
})

// ===== COLUMNS =====
const columns: ColumnDefinition[] = [
  { 
    field: 'id', 
    title: 'ID', 
    width: 80, 
    type: ColumnType.Number,
    sortable: true,
    filterable: true,
    alignment: Alignment.Right
  },
  { 
    field: 'name', 
    title: 'Employee Name', 
    width: 200,
    sortable: true,
    filterable: true,
    searchable: true
  },
  { 
    field: 'department', 
    title: 'Department', 
    width: 150,
    sortable: true,
    filterable: true
  },
  { 
    field: 'position', 
    title: 'Position', 
    width: 180,
    sortable: true,
    filterable: true
  },
  { 
    field: 'salary', 
    title: 'Salary', 
    width: 130, 
    type: ColumnType.Number,
    sortable: true,
    filterable: true,
    alignment: Alignment.Right,
    formatter: (value) => `$${value?.toLocaleString() || 0}`
  },
  { 
    field: 'hireDate', 
    title: 'Hire Date', 
    width: 130, 
    type: ColumnType.Date,
    sortable: true,
    filterable: true
  },
  { 
    field: 'status', 
    title: 'Status', 
    width: 120,
    sortable: true,
    filterable: true
  },
]

const dataSource: DataSourceConfig = {
  type: DataSourceType.Local,
  data: employees,
}

// ===== METHODS =====
const handleSelectionChanged = (rows: any[]) => {
  selectedRows.value = rows
  console.log('✅ Selection changed:', rows.length, 'rows selected')
}

const handleRowClick = (row: any) => {
  console.log('🖱️ Row clicked:', row.name)
}

const setSelectionMode = (mode: SelectionModeType) => {
  selectionMode.value = mode
  showCheckboxes.value = mode === ('multiple' as SelectionModeType)
  selectedRows.value = []
  // Force grid re-render
  gridKey.value++
}

const selectAll = () => {
  if (gridRef.value) {
    gridRef.value.selectAll()
    console.log('✓ Select all')
  }
}

const selectNone = () => {
  if (gridRef.value) {
    gridRef.value.clearSelection()
    console.log('✗ Clear selection')
  }
}

const selectFirst5 = () => {
  if (gridRef.value) {
    const first5Keys = employees.slice(0, 5).map(emp => emp.id)
    gridRef.value.selectByKeys(first5Keys)
    console.log('1-5 Selected first 5')
  }
}

const selectRandom10 = () => {
  if (gridRef.value) {
    const shuffled = [...employees].sort(() => 0.5 - Math.random())
    const random10Keys = shuffled.slice(0, 10).map(emp => emp.id)
    gridRef.value.selectByKeys(random10Keys)
    console.log('🎲 Selected random 10')
  }
}

const selectByDepartment = (dept: string) => {
  if (gridRef.value) {
    const deptKeys = employees
      .filter(emp => emp.department === dept)
      .map(emp => emp.id)
    gridRef.value.selectByKeys(deptKeys)
    console.log(`💻 Selected ${dept} department:`, deptKeys.length, 'employees')
  }
}

const invertSelection = () => {
  if (gridRef.value) {
    gridRef.value.invertSelection()
    console.log('🔄 Inverted selection')
  }
}

const deselectRow = (id: number) => {
  if (gridRef.value) {
    gridRef.value.deselectRow(id)
    console.log('✗ Deselected row:', id)
  }
}

const exportSelected = () => {
  console.log('📤 Exporting selected:', selectedRows.value)
  
  // Create CSV
  const headers = columns.map(col => col.title).join(',')
  const rows = selectedRows.value.map(row => 
    columns.map(col => {
      const value = row[col.field]
      return typeof value === 'string' && value.includes(',') 
        ? `"${value}"` 
        : value
    }).join(',')
  ).join('\n')
  
  const csv = `${headers}\n${rows}`
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `selected-employees-${Date.now()}.csv`
  a.click()
  URL.revokeObjectURL(url)
  
  alert(`Exported ${selectedRows.value.length} selected rows to CSV`)
}

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(value)
}

const getInitials = (name: string): string => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase()
}

// ===== CODE EXAMPLES =====
const codeTabs = [
  { id: 'basic', label: 'Basic Setup' },
  { id: 'programmatic', label: 'Programmatic API' },
  { id: 'events', label: 'Events' },
  { id: 'advanced', label: 'Advanced' }
]

const codeExamples = {
  basic: `<template>
  <TSDataGrid
    ref="gridRef"
    :columns="columns"
    :data-source="dataSource"
    key-field="id"
    
    <!-- ✅ Enable Selection -->
    :allow-selection="true"
    :selection-mode="{ 
      mode: 'multiple',      // 'none' | 'single' | 'multiple'
      checkboxes: true,      // Show checkboxes
      selectOnRowClick: true // Allow row click selection
    }"
    
    @selection-changed="handleSelectionChanged"
    @row-click="handleRowClick"
  />
</template>

<script setup>
import { ref } from 'vue'

const gridRef = ref()
const selectedRows = ref([])

// Handle selection changes
const handleSelectionChanged = (rows) => {
  selectedRows.value = rows
  console.log('Selected:', rows.length, 'rows')
}

const handleRowClick = (row) => {
  console.log('Row clicked:', row)
}
<\/script>`,

  programmatic: `<script setup>
import { ref } from 'vue'

const gridRef = ref()

// ✅ Select all rows
const selectAll = () => {
  gridRef.value?.selectAll()
}

// ✅ Clear selection
const clearSelection = () => {
  gridRef.value?.clearSelection()
}

// ✅ Get selected rows
const getSelected = () => {
  const selected = gridRef.value?.getSelectedRows()
  console.log('Selected rows:', selected)
  return selected
}

// ✅ Get selected keys
const getSelectedKeys = () => {
  const keys = gridRef.value?.getSelectedKeys()
  console.log('Selected keys:', keys)
  return keys
}

// ✅ Select specific rows by keys
const selectSpecificRows = () => {
  gridRef.value?.selectByKeys([1, 2, 3, 4, 5])
}

// ✅ Deselect specific rows by keys
const deselectSpecificRows = () => {
  gridRef.value?.deselectByKeys([1, 2, 3])
}

// ✅ Select single row by key
const selectRow = (key) => {
  gridRef.value?.selectRow(key)
}

// ✅ Deselect single row by key
const deselectRow = (key) => {
  gridRef.value?.deselectRow(key)
}

// ✅ Toggle row selection
const toggleRow = (key) => {
  gridRef.value?.toggleRowSelection(key)
}

// ✅ Check if row is selected
const isRowSelected = (key) => {
  return gridRef.value?.isRowSelected(key)
}

// ✅ Invert selection
const invertSelection = () => {
  gridRef.value?.invertSelection()
}

// ✅ Select filtered rows (works with active filters)
const selectFiltered = () => {
  gridRef.value?.selectFiltered()
}
<\/script>`,

  events: `<template>
  <TSDataGrid
    @selection-changed="handleSelectionChanged"
    @row-click="handleRowClick"
  />
</template>

<script setup>
import type { SelectionEvent } from 'tsdatagrid'

// ✅ Selection changed event
const handleSelectionChanged = (selectedRows: any[]) => {
  console.log('Selection changed')
  console.log('Selected rows:', selectedRows)
  console.log('Count:', selectedRows.length)
  
  // Calculate aggregates
  const totalSalary = selectedRows.reduce((sum, row) => sum + row.salary, 0)
  const avgSalary = selectedRows.length > 0 ? totalSalary / selectedRows.length : 0
  
  console.log('Total salary:', totalSalary)
  console.log('Average salary:', avgSalary)
  
  // Get unique values
  const departments = [...new Set(selectedRows.map(r => r.department))]
  console.log('Departments:', departments)
}

// ✅ Row click event (fires before selection)
const handleRowClick = (row: any) => {
  console.log('Row clicked:', row)
  
  // You can prevent selection by handling it here
  // Or add custom logic before selection occurs
}

// ✅ Programmatic selection also triggers events
const selectAll = () => {
  gridRef.value?.selectAll()
  // This will trigger selection-changed event
}
<\/script>`,

  advanced: `<script setup>
// ✅ Selection Mode Configurations

// 1. Single selection (no checkboxes)
const singleMode = {
  mode: 'single',
  checkboxes: false,
  selectOnRowClick: true
}

// 2. Multiple selection with checkboxes
const multipleMode = {
  mode: 'multiple',
  checkboxes: true,
  selectOnRowClick: true
}

// 3. Multiple selection without checkboxes (Ctrl+Click)
const multipleNoCheckboxMode = {
  mode: 'multiple',
  checkboxes: false,
  selectOnRowClick: true
}

// 4. Selection disabled
const noSelectionMode = {
  mode: 'none'
}

// ✅ Complex Selection Scenarios

// Select by condition
const selectByCondition = (condition: (row: any) => boolean) => {
  const allRows = gridRef.value?.getData()
  const keysToSelect = allRows
    .filter(condition)
    .map(row => row.id)
  
  gridRef.value?.selectByKeys(keysToSelect)
}

// Example: Select high earners
const selectHighEarners = () => {
  selectByCondition(row => row.salary > 80000)
}

// Example: Select by department
const selectDepartment = (dept: string) => {
  selectByCondition(row => row.department === dept)
}

// Example: Select active employees
const selectActive = () => {
  selectByCondition(row => row.status === 'Active')
}

// ✅ Selection with Filtering
const selectFilteredRows = () => {
  // This selects all rows that match current filter
  gridRef.value?.selectFiltered()
}

// ✅ Selection Persistence
// Selection is automatically persisted if stateKey is provided
const persistedGrid = {
  stateKey: 'my-grid-selection',
  selectionMode: {
    mode: 'multiple',
    persistence: 'local' // or 'session'
  }
}

// ✅ Bulk Operations on Selected
const performBulkOperation = async () => {
  const selected = gridRef.value?.getSelectedRows()
  
  if (!selected || selected.length === 0) {
    alert('No rows selected')
    return
  }
  
  // Perform operation
  console.log('Performing bulk operation on', selected.length, 'rows')
  
  // Example: Update status
  // await updateEmployeeStatus(selected.map(r => r.id), 'Archived')
  
  // Clear selection after operation
  gridRef.value?.clearSelection()
}
<\/script>`
}

const currentCode = computed(() => codeExamples[activeTab.value as keyof typeof codeExamples])

const copyCode = () => {
  navigator.clipboard.writeText(currentCode.value).then(() => {
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  })
}
</script>

<style scoped lang="scss">
@import '../styles/example.scss';

// Selection-specific styles
.selection-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 15px;
  margin-bottom: 20px;

  .stat-card {
    display: flex;
    align-items: center;
    gap: 15px;
    padding: 20px;
    background: white;
    border: 1px solid #e1e8ed;
    border-radius: 8px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    transition: all 0.2s;

    &.primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;

      .stat-icon {
        filter: brightness(0) invert(1);
      }

      .stat-value,
      .stat-label {
        color: white;
      }
    }

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .stat-icon {
      font-size: 32px;
    }

    .stat-content {
      flex: 1;

      .stat-value {
        font-size: 28px;
        font-weight: 700;
        color: #2c3e50;
        line-height: 1;
      }

      .stat-label {
        margin-top: 4px;
        font-size: 13px;
        color: #6c757d;
      }
    }
  }
}

.selection-controls {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;

  .control-section {
    background: #f8f9fa;
    padding: 20px;
    border-radius: 8px;

    h3 {
      margin-top: 0;
      margin-bottom: 15px;
      color: #2c3e50;
    }

    .mode-buttons {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-bottom: 15px;
    }

    .mode-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 15px 10px;
      background: white;
      border: 2px solid #ddd;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        border-color: #3498db;
        transform: translateY(-2px);
      }

      &.active {
        border-color: #3498db;
        background: #3498db;
        color: white;

        .mode-title,
        .mode-desc {
          color: white;
        }
      }

      .mode-icon {
        font-size: 28px;
      }

      .mode-info {
        text-align: center;

        .mode-title {
          display: block;
          font-weight: 600;
          font-size: 14px;
          color: #2c3e50;
        }

        .mode-desc {
          display: block;
          font-size: 11px;
          color: #6c757d;
          margin-top: 2px;
        }
      }
    }

    .mode-options {
      margin-bottom: 15px;

      .checkbox-label {
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
        padding: 10px;
        background: white;
        border-radius: 6px;

        input[type="checkbox"] {
          cursor: pointer;
        }
      }
    }

    .mode-description {
      padding: 12px;
      background: white;
      border-radius: 6px;
      border-left: 3px solid #3498db;

      p {
        margin: 0;
        font-size: 14px;
        color: #555;
        line-height: 1.6;
      }
    }

    .action-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }

    .action-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      background: white;
      border: 2px solid #ddd;
      border-radius: 6px;
      cursor: pointer;
      font-size: 13px;
      font-weight: 500;
      transition: all 0.2s;

      &:hover:not(:disabled) {
        border-color: #3498db;
        background: #f0f7ff;
        transform: translateY(-1px);
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      &.primary {
        background: #3498db;
        border-color: #3498db;
        color: white;

        &:hover:not(:disabled) {
          background: #2980b9;
          border-color: #2980b9;
        }
      }

      .action-icon {
        font-size: 16px;
      }
    }
  }
}

.usage-guide {
  background: #fff;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;

  h3 {
    margin-top: 0;
    margin-bottom: 15px;
    color: #2c3e50;
  }

  .guide-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 15px;
  }

  .guide-item {
    display: flex;
    gap: 12px;
    align-items: flex-start;

    .guide-icon {
      font-size: 24px;
      flex-shrink: 0;
    }

    .guide-content {
      flex: 1;

      strong {
        display: block;
        margin-bottom: 4px;
        color: #2c3e50;
        font-size: 14px;
      }

      p {
        margin: 0;
        font-size: 13px;
        color: #6c757d;
        line-height: 1.5;
      }
    }
  }
}

.selected-panel {
  background: #fff;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  padding: 20px;
  margin: 20px 0;
  animation: slideIn 0.3s ease-out;

  .selected-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    h3 {
      margin: 0;
      color: #2c3e50;
    }

    .selected-actions {
      display: flex;
      gap: 10px;

      button {
        padding: 8px 16px;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-size: 14px;
        font-weight: 500;
        transition: all 0.2s;

        &.export-btn {
          background: #27ae60;
          color: white;

          &:hover {
            background: #229954;
          }
        }

        &.clear-btn {
          background: #e74c3c;
          color: white;

          &:hover {
            background: #c0392b;
          }
        }
      }
    }
  }

  .selected-summary {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 15px;
    margin-bottom: 20px;

    .summary-card {
      background: #f8f9fa;
      padding: 15px;
      border-radius: 6px;
      text-align: center;

      .summary-label {
        font-size: 13px;
        color: #6c757d;
        margin-bottom: 8px;
      }

      .summary-value {
        font-size: 20px;
        font-weight: 700;
        color: #2c3e50;
      }
    }
  }

  .selected-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 20px;

    .selected-item {
      display: flex;
      align-items: center;
      gap: 15px;
      padding: 15px;
      background: #f8f9fa;
      border-radius: 6px;
      transition: all 0.2s;

      &:hover {
        background: #e9ecef;
      }

      .selected-item-avatar {
        width: 48px;
        height: 48px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border-radius: 50%;
        font-weight: 600;
        font-size: 16px;
        flex-shrink: 0;
      }

      .selected-item-info {
        flex: 1;
        min-width: 0;

        .selected-item-name {
          font-weight: 600;
          color: #2c3e50;
          margin-bottom: 4px;
        }

        .selected-item-details {
          font-size: 13px;
          color: #6c757d;
          display: flex;
          align-items: center;
          gap: 8px;

          .badge {
            background: #3498db;
            color: white;
            padding: 2px 8px;
            border-radius: 10px;
            font-size: 11px;
          }

          .separator {
            color: #ddd;
          }
        }
      }

      .selected-item-meta {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 6px;

        .selected-item-salary {
          font-weight: 600;
          color: #27ae60;
          font-size: 15px;
        }

        .selected-item-status {
          padding: 4px 10px;
          border-radius: 10px;
          font-size: 11px;
          font-weight: 600;

          &.status-active {
            background: #d4edda;
            color: #155724;
          }

          &.status-inactive {
            background: #f8d7da;
            color: #721c24;
          }
        }
      }

      .deselect-btn {
        width: 28px;
        height: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #e74c3c;
        color: white;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        font-size: 20px;
        line-height: 1;
        transition: all 0.2s;

        &:hover {
          background: #c0392b;
          transform: scale(1.1);
        }
      }
    }

    .selected-more {
      text-align: center;
      padding: 10px;

      .show-more-btn {
        padding: 8px 16px;
        background: #3498db;
        color: white;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-size: 13px;
        transition: all 0.2s;

        &:hover {
          background: #2980b9;
        }
      }
    }
  }

  .selected-breakdown {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;

    .breakdown-section {
      h4 {
        margin-top: 0;
        margin-bottom: 10px;
        color: #34495e;
        font-size: 15px;
      }

      .breakdown-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .breakdown-item {
        display: grid;
        grid-template-columns: 1fr auto;
        grid-template-rows: auto auto;
        gap: 6px;

        .breakdown-label {
          grid-column: 1;
          grid-row: 1;
          font-size: 13px;
          color: #2c3e50;
          font-weight: 500;
        }

        .breakdown-count {
          grid-column: 2;
          grid-row: 1;
          font-size: 13px;
          color: #6c757d;
          font-weight: 600;
        }

        .breakdown-bar {
          grid-column: 1 / -1;
          grid-row: 2;
          height: 6px;
          background: #e1e8ed;
          border-radius: 3px;
          overflow: hidden;

          .breakdown-fill {
            height: 100%;
            background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
            border-radius: 3px;
            transition: width 0.3s ease;
          }
        }
      }
    }
  }
}

.no-selection {
  padding: 60px 20px;
  text-align: center;
  color: #6c757d;
  background: #f8f9fa;
  border-radius: 8px;
  margin: 20px 0;

  svg {
    opacity: 0.3;
    margin-bottom: 15px;
  }

  p {
    margin: 8px 0;
    font-size: 15px;

    &.hint {
      font-size: 13px;
      opacity: 0.8;
    }
  }
}

.code-tabs {
  display: flex;
  gap: 5px;
  margin-bottom: -1px;

  .code-tab {
    padding: 8px 16px;
    background: #f8f9fa;
    border: 1px solid #dee2e6;
    border-bottom: none;
    border-radius: 4px 4px 0 0;
    cursor: pointer;
    font-size: 13px;
    transition: all 0.2s;

    &:hover {
      background: #e9ecef;
    }

    &.active {
      background: white;
      border-color: #3498db;
      color: #3498db;
      font-weight: 600;
    }
  }
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s, transform 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
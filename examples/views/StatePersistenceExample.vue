<template>
  <div class="example">
    <div class="example-header">
      <h2>💾 State Persistence Example</h2>
      <p>Save and restore grid state using localStorage</p>
    </div>

    <div class="example-info">
      <div class="info-card">
        <div class="info-icon">💾</div>
        <div class="info-content">
          <div class="info-title">{{ stateKey }}</div>
          <div class="info-subtitle">State Key</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">📊</div>
        <div class="info-content">
          <div class="info-title">{{ savedStateSize }}</div>
          <div class="info-subtitle">State Size (KB)</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">⏰</div>
        <div class="info-content">
          <div class="info-title">{{ lastSaved }}</div>
          <div class="info-subtitle">Last Saved</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">✅</div>
        <div class="info-content">
          <div class="info-title">{{ persistedItems }}</div>
          <div class="info-subtitle">Items Saved</div>
        </div>
      </div>
    </div>

    <div class="control-section">
      <h3>🎯 State Management</h3>
      <div class="action-buttons">
        <button @click="refreshPage" class="action-btn">
          🔄 Refresh Page (Test Persistence)
        </button>
        <button @click="viewState" class="action-btn">
          👁️ View Saved State
        </button>
        <button @click="clearState" class="action-btn clear">
          🗑️ Clear Saved State
        </button>
        <button @click="exportState" class="action-btn">
          📤 Export State
        </button>
        <button @click="importState" class="action-btn">
          📥 Import State
        </button>
      </div>
      <p class="instructions">
        💡 <strong>Try this:</strong> Apply filters, sort columns, change page size, reorder columns, 
        then refresh the page. Your settings will be restored!
      </p>
    </div>

    <div class="grid-wrapper">
      <TSDataGrid
        ref="gridRef"
        :columns="columns"
        :data-source="dataSource"
        key-field="id"
        state-key="employee-grid-persistence-demo"
        :allow-sorting="true"
        :multi-sort="true"
        :allow-filtering="true"
        :allow-grouping="true"
        :show-group-panel="true"
        :allow-selection="true"
        :selection-mode="{ mode: SelectionModeType.Multiple, checkboxes: true }"
        :allow-column-reordering="true"
        :allow-column-resizing="true"
        :show-column-chooser="true"
        :page-size="15"
        @state-changed="handleStateChanged"
      />
    </div>

    <div class="example-stats">
      <h3>📋 Persisted State Items</h3>
      <div class="state-list">
        <div class="state-item" :class="{ active: currentState.sorting }">
          <span class="state-icon">{{ currentState.sorting ? '✅' : '⬜' }}</span>
          <strong>Sorting:</strong>
          <span v-if="currentState.sorting">{{ currentState.sorting.length }} active sorts</span>
          <span v-else>No sorting applied</span>
        </div>
        <div class="state-item" :class="{ active: currentState.filters }">
          <span class="state-icon">{{ currentState.filters ? '✅' : '⬜' }}</span>
          <strong>Filters:</strong>
          <span v-if="currentState.filters">{{ currentState.filters.length }} active filters</span>
          <span v-else>No filters applied</span>
        </div>
        <div class="state-item" :class="{ active: currentState.grouping }">
          <span class="state-icon">{{ currentState.grouping ? '✅' : '⬜' }}</span>
          <strong>Grouping:</strong>
          <span v-if="currentState.grouping">{{ currentState.grouping.length }} group levels</span>
          <span v-else>No grouping applied</span>
        </div>
        <div class="state-item active">
          <span class="state-icon">✅</span>
          <strong>Pagination:</strong>
          <span>Page {{ currentState.pagination?.page || 1 }}, Size {{ currentState.pagination?.pageSize || 15 }}</span>
        </div>
        <div class="state-item" :class="{ active: currentState.selection }">
          <span class="state-icon">{{ currentState.selection ? '✅' : '⬜' }}</span>
          <strong>Selection:</strong>
          <span v-if="currentState.selection">{{ currentState.selection.size }} rows selected</span>
          <span v-else>No selection</span>
        </div>
        <div class="state-item active">
          <span class="state-icon">✅</span>
          <strong>Column Visibility:</strong>
          <span>{{ visibleColumnCount }} visible columns</span>
        </div>
        <div class="state-item active">
          <span class="state-icon">✅</span>
          <strong>Column Order:</strong>
          <span>Custom order saved</span>
        </div>
        <div class="state-item" :class="{ active: hasColumnWidths }">
          <span class="state-icon">{{ hasColumnWidths ? '✅' : '⬜' }}</span>
          <strong>Column Widths:</strong>
          <span>{{ hasColumnWidths ? 'Custom widths saved' : 'Default widths' }}</span>
        </div>
      </div>
    </div>

    <div class="example-code">
      <div class="code-header">
        <h3>📝 Code Example</h3>
        <button @click="copyCode" class="copy-btn" :class="{ copied }">
          {{ copied ? '✓ Copied!' : '📋 Copy' }}
        </button>
      </div>
      <div class="code-content">
        <pre><code>{{ codeExample }}</code></pre>
      </div>
    </div>

    <div class="example-features">
      <h3>✨ Persistence Features</h3>
      <div class="features-grid">
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Column visibility</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Column order</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Column widths</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Sort state</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Filter state</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Grouping state</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Pagination state</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Selection state (optional)</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { mockEmployees } from '../data/mockData'
import { ColumnType, DataSourceType, SelectionModeType, type ColumnDefinition, type DataSourceConfig } from '../../src/types'
import TSDataGrid from '../../src/components/TSDataGrid.vue'

const employees = mockEmployees.slice(0, 50)
const stateKey = 'employee-grid-persistence-demo'

const gridRef = ref()
const currentState = ref<any>({})
const lastSaved = ref('Not yet')
const copied = ref(false)

const savedStateSize = computed(() => {
  const state = localStorage.getItem(`tsdatagrid-state-${stateKey}`)
  if (!state) return 0
  return Math.round(new Blob([state]).size / 1024)
})

const persistedItems = computed(() => {
  let count = 0
  if (currentState.value.sorting) count++
  if (currentState.value.filters) count++
  if (currentState.value.grouping) count++
  if (currentState.value.pagination) count++
  if (currentState.value.selection) count++
  if (currentState.value.columnOrder) count++
  if (currentState.value.columnVisibility) count++
  return count
})

const visibleColumnCount = computed(() => {
  if (!currentState.value.columnVisibility) return columns.length
  return Object.values(currentState.value.columnVisibility).filter(v => v).length
})

const hasColumnWidths = computed(() => {
  return currentState.value.columnWidths && 
         Object.keys(currentState.value.columnWidths).length > 0
})

const columns: ColumnDefinition[] = [
  { field: 'id', title: 'ID', width: 80, type: ColumnType.Number },
  { field: 'name', title: 'Name', width: 200 },
  { field: 'department', title: 'Department', width: 150, groupable: true },
  { field: 'position', title: 'Position', width: 180, groupable: true },
  { field: 'salary', title: 'Salary', width: 120, type: ColumnType.Number },
  { field: 'hireDate', title: 'Hire Date', width: 130, type: ColumnType.Date },
  { field: 'status', title: 'Status', width: 120, groupable: true },
]

const dataSource: DataSourceConfig = {
  type: DataSourceType.Local,
  data: employees,
}

const handleStateChanged = (state: any) => {
  currentState.value = state
  lastSaved.value = new Date().toLocaleTimeString()
  console.log('State changed:', state)
}

const refreshPage = () => {
  window.location.reload()
}

const viewState = () => {
  const state = localStorage.getItem(`tsdatagrid-state-${stateKey}`)
  if (state) {
    console.log('Saved state:', JSON.parse(state))
    alert('Saved state logged to console. Press F12 to view.')
  } else {
    alert('No saved state found.')
  }
}

const clearState = () => {
  if (confirm('Are you sure you want to clear the saved state?')) {
    localStorage.removeItem(`tsdatagrid-state-${stateKey}`)
    alert('State cleared! Refresh the page to see default state.')
  }
}

const exportState = () => {
  const state = localStorage.getItem(`tsdatagrid-state-${stateKey}`)
  if (state) {
    const blob = new Blob([state], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `grid-state-${stateKey}.json`
    a.click()
    URL.revokeObjectURL(url)
  } else {
    alert('No state to export.')
  }
}

const importState = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'application/json'
  input.onchange = (e: any) => {
    const file = e.target.files[0]
    const reader = new FileReader()
    reader.onload = (event: any) => {
      try {
        const state = event.target.result
        localStorage.setItem(`tsdatagrid-state-${stateKey}`, state)
        alert('State imported! Refresh the page to apply.')
      } catch (error) {
        alert('Invalid state file.')
      }
    }
    reader.readAsText(file)
  }
  input.click()
}

const codeExample = `<TSDataGrid
  :columns="columns"
  :data-source="dataSource"
  state-key="my-grid-state"
  :allow-sorting="true"
  :allow-filtering="true"
  :allow-grouping="true"
  @state-changed="handleStateChanged"
/>

<script setup>
// The grid automatically saves to localStorage:
// - Column visibility and order
// - Column widths
// - Sort state
// - Filter state
// - Grouping state
// - Pagination state
// - Selection state (optional)

// State is restored on mount
// State key must be unique per grid

const handleStateChanged = (state) => {
  console.log('State saved:', state)
  // {
  //   sorting: [...],
  //   filters: [...],
  //   grouping: [...],
  //   pagination: { page: 1, pageSize: 20 },
  //   columnOrder: [...],
  //   columnVisibility: { ... },
  //   columnWidths: { ... }
  // }
}
<\/script>`

const copyCode = () => {
  navigator.clipboard.writeText(codeExample).then(() => {
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  })
}
</script>

<style scoped>
@import '../styles/example.scss';

.state-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.state-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 6px;
  border-left: 3px solid #d1d5db;
  font-size: 0.875rem;

  &.active {
    background: #ecfdf5;
    border-left-color: #10b981;
  }
}

.state-icon {
  font-size: 1.25rem;
  line-height: 1;
}
</style>
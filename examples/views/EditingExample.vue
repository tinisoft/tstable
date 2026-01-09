<template>
  <div class="example">
    <div class="example-header">
      <h2>✏️ Inline Editing Example with Undo/Redo</h2>
      <p>Cell-level editing with validation, multiple editor types, real-time change tracking, and undo/redo support</p>
    </div>

    <!-- Stats -->
    <div class="example-info">
      <div class="info-card">
        <div class="info-icon">📊</div>
        <div class="info-content">
          <div class="info-title">{{ stats.totalRecords }}</div>
          <div class="info-subtitle">Total Records</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">✏️</div>
        <div class="info-content">
          <div class="info-title">{{ stats.totalEdits }}</div>
          <div class="info-subtitle">Total Edits</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">➕</div>
        <div class="info-content">
          <div class="info-title">{{ stats.insertCount }}</div>
          <div class="info-subtitle">Inserts</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">🔄</div>
        <div class="info-content">
          <div class="info-title">{{ stats.updateCount }}</div>
          <div class="info-subtitle">Updates</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">🗑️</div>
        <div class="info-content">
          <div class="info-title">{{ stats.deleteCount }}</div>
          <div class="info-subtitle">Deletes</div>
        </div>
      </div>
      
      <!-- ✅ Undo/Redo Stats -->
      <div class="info-card info-card--undo">
        <div class="info-icon">↩️</div>
        <div class="info-content">
          <div class="info-title">{{ undoRedoStats.undoCount }}</div>
          <div class="info-subtitle">Undo Actions</div>
        </div>
      </div>
      <div class="info-card info-card--redo">
        <div class="info-icon">↪️</div>
        <div class="info-content">
          <div class="info-title">{{ undoRedoStats.redoCount }}</div>
          <div class="info-subtitle">Redo Actions</div>
        </div>
      </div>
    </div>

    <!-- ✅ Undo/Redo Controls Panel -->
    <div class="undo-redo-panel">
      <div class="undo-redo-header">
        <h3>↩️ Undo/Redo Controls</h3>
        <div class="keyboard-hints">
          <kbd>Ctrl+Z</kbd> Undo
          <kbd>Ctrl+Y</kbd> Redo
          <kbd>Ctrl+Shift+Z</kbd> Redo (Alt)
        </div>
      </div>
      
      <div class="undo-redo-controls">
        <button 
          @click="handleUndo" 
          class="undo-btn" 
          :class="{ active: canUndo }"
          :disabled="!canUndo"
          title="Undo last change (Ctrl+Z)"
        >
          <span class="btn-icon">↩️</span>
          <span class="btn-text">Undo</span>
          <span v-if="canUndo" class="btn-badge">{{ undoRedoStats.historyIndex + 1 }}</span>
        </button>
        
        <div class="history-indicator">
          <div class="history-bar">
            <div 
              class="history-progress" 
              :style="{ width: historyProgressWidth }"
            ></div>
          </div>
          <div class="history-info">
            <span>{{ undoRedoStats.historyIndex + 1 }} / {{ undoRedoStats.historySize }}</span>
            <span class="history-label">History States</span>
          </div>
        </div>
        
        <button 
          @click="handleRedo" 
          class="redo-btn"
          :class="{ active: canRedo }"
          :disabled="!canRedo"
          title="Redo last undone change (Ctrl+Y)"
        >
          <span class="btn-text">Redo</span>
          <span class="btn-icon">↪️</span>
          <span v-if="canRedo" class="btn-badge">{{ undoRedoStats.historySize - undoRedoStats.historyIndex - 1 }}</span>
        </button>
      </div>
      
      <div class="undo-redo-actions">
        <button 
          @click="clearUndoHistory" 
          class="clear-history-btn"
          :disabled="undoRedoStats.historySize === 0"
        >
          🧹 Clear History ({{ undoRedoStats.historySize }} states)
        </button>
        
        <div class="auto-save-toggle">
          <label>
            <input type="checkbox" v-model="autoSaveEnabled" />
            <span>Auto-save changes (disable undo/redo)</span>
          </label>
        </div>
      </div>
    </div>

    <!-- Quick Actions Controls -->
    <div class="editing-controls">
      <div class="controls-section">
        <h3>🎯 Quick Actions</h3>
        <div class="action-buttons">
          <button @click="addEmployee" class="action-btn add">
            <span class="action-icon">➕</span>
            Add New Employee
          </button>
          <button @click="deleteSelected" class="action-btn delete" :disabled="selectedCount === 0">
            <span class="action-icon">🗑️</span>
            Delete Selected ({{ selectedCount }})
          </button>
          <button @click="resetData" class="action-btn reset">
            <span class="action-icon">🔄</span>
            Reset Data
          </button>
          <button @click="clearHistory" class="action-btn clear" :disabled="editHistory.length === 0">
            <span class="action-icon">🧹</span>
            Clear History
          </button>
        </div>
      </div>

      <div class="controls-section">
        <h3>📝 Editor Types Demo</h3>
        <div class="editor-badges">
          <div class="editor-badge" title="Text input editor">
            <span class="badge-icon">📝</span>
            <span>Text</span>
          </div>
          <div class="editor-badge" title="Number input with min/max">
            <span class="badge-icon">��</span>
            <span>Number</span>
          </div>
          <div class="editor-badge" title="Date picker">
            <span class="badge-icon">📅</span>
            <span>Date</span>
          </div>
          <div class="editor-badge" title="Dropdown select">
            <span class="badge-icon">📋</span>
            <span>Select</span>
          </div>
          <div class="editor-badge" title="Checkbox toggle">
            <span class="badge-icon">☑️</span>
            <span>Checkbox</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Grid -->
    <div class="grid-wrapper">
      <TSDataGrid
        ref="gridRef"
        :columns="columns"
        :data-source="dataSource"
        key-field="id"
        
        :allow-editing="true"
        :allow-adding="true"
        :allow-deleting="true"
        
        :allow-selection="true"
        :selection-mode="selectionMode"
        
        :allow-paging="true"
        :show-pagination="true"
        :page-size="10"
        :page-sizes="[5, 10, 20, 50]"
        
        :show-toolbar="true"
        :show-search="true"
        :show-column-chooser="true"
        :allow-refresh="true"
        
        :max-height="500"
        
        @edit-saved="handleEditSaved"
        @selection-changed="handleSelectionChanged"
        @data-loaded="handleDataLoaded"
        @state-changed="handleStateChanged"
      />
    </div>

    <!-- Editing Details -->
    <div class="editing-details">
      <h3>📊 Editing Statistics</h3>
      <div class="stats-grid">
        <div class="stat-card stat-card--total">
          <div class="stat-label">Total Employees</div>
          <div class="stat-value">{{ employees.length }}</div>
        </div>
        <div class="stat-card stat-card--insert">
          <div class="stat-label">Inserted</div>
          <div class="stat-value">{{ stats.insertCount }}</div>
        </div>
        <div class="stat-card stat-card--update">
          <div class="stat-label">Updated</div>
          <div class="stat-value">{{ stats.updateCount }}</div>
        </div>
        <div class="stat-card stat-card--delete">
          <div class="stat-label">Deleted</div>
          <div class="stat-value">{{ stats.deleteCount }}</div>
        </div>
      </div>

      <div v-if="editHistory.length > 0" class="field-breakdown">
        <h4>📋 Edits by Field</h4>
        <div class="breakdown-list">
          <div v-for="(count, field) in fieldEditCounts" :key="field" class="breakdown-item">
            <div class="breakdown-bar" :style="{ width: `${(count / stats.totalEdits) * 100}%` }"></div>
            <div class="breakdown-label">
              <span class="field-name">{{ field }}</span>
              <span class="field-count">{{ count }} edits</span>
            </div>
          </div>
        </div>
      </div>
    </div>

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
          class="code-tab"
          :class="{ active: activeTab === tab.id }"
        >
          {{ tab.label }}
        </button>
      </div>
      <div class="code-content">
        <pre><code>{{ currentCode }}</code></pre>
      </div>
    </div>

    <!-- Features Grid -->
    <div class="features-section">
      <h3>✨ Editing Features</h3>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon">📝</div>
          <div class="feature-title">Text Editor</div>
          <div class="feature-desc">Inline text input with auto-focus</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🔢</div>
          <div class="feature-title">Number Editor</div>
          <div class="feature-desc">Numeric input with min/max/step</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📋</div>
          <div class="feature-title">Select Dropdown</div>
          <div class="feature-desc">Auto-save dropdown selection</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📅</div>
          <div class="feature-title">Date Picker</div>
          <div class="feature-desc">Native date selection</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">☑️</div>
          <div class="feature-title">Checkbox</div>
          <div class="feature-desc">Instant toggle and save</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">✅</div>
          <div class="feature-title">Validation</div>
          <div class="feature-desc">Real-time field validation</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">➕</div>
          <div class="feature-title">Add Rows</div>
          <div class="feature-desc">Insert new records</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🗑️</div>
          <div class="feature-title">Delete Rows</div>
          <div class="feature-desc">Bulk delete with confirm</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">⌨️</div>
          <div class="feature-title">Keyboard Shortcuts</div>
          <div class="feature-desc">Enter to save, Esc to cancel</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📊</div>
          <div class="feature-title">Change Tracking</div>
          <div class="feature-desc">Real-time edit history</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🎯</div>
          <div class="feature-title">Cell-Level Editing</div>
          <div class="feature-desc">Edit individual cells</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">💾</div>
          <div class="feature-title">Auto-Save</div>
          <div class="feature-desc">Select & checkbox auto-save</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">↩️</div>
          <div class="feature-title">Undo/Redo</div>
          <div class="feature-desc">Full undo/redo support</div>
        </div>
      </div>
    </div>

    <!-- Important Notes -->
    <div class="limitations-panel">
      <h3>⚠️ Important Notes</h3>
      <ul class="limitations-list">
        <li>
          <strong>Editor Types:</strong> Supports <code>text</code>, <code>number</code>, <code>date</code>, <code>select</code>, and <code>checkbox</code> editors
        </li>
        <li>
          <strong>Auto-Save:</strong> Select dropdowns and checkboxes save immediately. Text/number/date editors require pressing <kbd>Enter</kbd> or blur
        </li>
        <li>
          <strong>Validation:</strong> Set <code>validator</code> on column definitions for field validation. Errors prevent save
        </li>
        <li>
          <strong>Keyboard Shortcuts:</strong> 
          <kbd>Enter</kbd> = Save, 
          <kbd>Esc</kbd> = Cancel, 
          <kbd>Tab</kbd> = Move to next cell,
          <kbd>Ctrl+Z</kbd> = Undo,
          <kbd>Ctrl+Y</kbd> = Redo
        </li>
        <li>
          <strong>Non-Editable Columns:</strong> Set <code>editable: false</code> on columns like ID to prevent editing
        </li>
        <li>
          <strong>Event Handling:</strong> Use <code>@edit-saved</code> event to sync changes with your backend/store
        </li>
        <li>
          <strong>Undo/Redo:</strong> Grid maintains internal history. Disable auto-save to use full undo/redo functionality
        </li>
        <li>
          <strong>Batch Operations:</strong> Select multiple rows and use "Delete Selected" button for bulk operations
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { mockEmployees } from '../data/mockData'
import { 
  ColumnType, 
  Alignment, 
  SelectionModeType,
  type ColumnDefinition, 
  type DataSourceConfig, 
  type EditorType,
  type SelectionMode,
  DataSourceType
} from '../../src/types'
import TSDataGrid from '../../src/components/TSDataGrid.vue'

// ===== DATA =====
const employees = ref([...mockEmployees.slice(0, 30)])
let nextId = Math.max(...employees.value.map(e => e.id)) + 1

const gridRef = ref<InstanceType<typeof TSDataGrid>>()
const editHistory = ref<any[]>([])
const selectedCount = ref(0)
const copied = ref(false)
const activeTab = ref('basic')

// ✅ Undo/Redo State
const canUndo = ref(false)
const canRedo = ref(false)
const autoSaveEnabled = ref(false)
const undoRedoStats = ref({
  undoCount: 0,
  redoCount: 0,
  historySize: 0,
  historyIndex: -1
})

// ===== SELECTION MODE =====
const selectionMode: SelectionMode = {
  mode: SelectionModeType.Multiple,
  checkboxes: true
}

// ===== COMPUTED =====
const stats = computed(() => ({
  totalRecords: employees.value.length,
  totalEdits: editHistory.value.length,
  insertCount: editHistory.value.filter(e => e.type === 'insert').length,
  updateCount: editHistory.value.filter(e => e.type === 'update').length,
  deleteCount: editHistory.value.filter(e => e.type === 'remove').length,
}))

const fieldEditCounts = computed(() => {
  const counts: Record<string, number> = {}
  editHistory.value
    .filter(e => e.type === 'update' && e.field)
    .forEach(e => {
      counts[e.field] = (counts[e.field] || 0) + 1
    })
  return Object.fromEntries(
    Object.entries(counts).sort(([,a], [,b]) => b - a)
  )
})

const historyProgressWidth = computed(() => {
  if (undoRedoStats.value.historySize === 0) return '0%'
  const progress = ((undoRedoStats.value.historyIndex + 1) / undoRedoStats.value.historySize) * 100
  return `${progress}%`
})

// ===== COLUMNS =====
const columns: ColumnDefinition[] = [
  { 
    field: 'id', 
    title: 'ID', 
    width: 80, 
    type: ColumnType.Number,  // ✅ Fixed
    editable: false,
    sortable: true,
    alignment: Alignment.Right,  // ✅ Fixed
    cssClass: 'cell-id'
  },
  { 
    field: 'name', 
    title: 'Employee Name', 
    width: 200, 
    type: ColumnType.String,  // ✅ Fixed
    editable: true,
    editor: { 
      type: 'text' as EditorType,
      placeholder: 'Enter full name' 
    },
    sortable: true,
    filterable: true,
    searchable: true
  },
  { 
    field: 'department', 
    title: 'Department', 
    width: 150, 
    editable: true,
    editor: {
      type: 'select' as EditorType,
      options: ['IT', 'HR', 'Sales', 'Marketing', 'Finance', 'Operations'],
      placeholder: 'Select department'
    },
    sortable: true,
    filterable: true,
    groupable: true
  },
  { 
    field: 'position', 
    title: 'Position', 
    width: 180, 
    type: ColumnType.String,  // ✅ Fixed
    editable: true,
    editor: { 
      type: 'text' as EditorType,
      placeholder: 'Enter job title' 
    },
    sortable: true,
    filterable: true
  },
  { 
    field: 'salary', 
    title: 'Salary', 
    width: 130, 
    type: ColumnType.Number,  // ✅ Fixed
    editable: true,
    editor: { 
      type: 'number' as EditorType,
      min: 0, 
      max: 500000,
      step: 1000,
      placeholder: '0'
    },
    formatter: (value) => value ? `$${Number(value).toLocaleString()}` : '$0',
    sortable: true,
    filterable: true,
    alignment: Alignment.Right  // ✅ Fixed
  },
  { 
    field: 'hireDate', 
    title: 'Hire Date', 
    width: 140, 
    type: ColumnType.Date,  // ✅ Fixed
    editable: true,
    editor: { 
      type: 'date' as EditorType
    },
    formatter: (value) => value ? new Date(value).toLocaleDateString() : '',
    sortable: true,
    filterable: true
  },
  { 
    field: 'active', 
    title: 'Active', 
    width: 90, 
    type: ColumnType.Boolean,  // ✅ Fixed
    editable: true,
    editor: { 
      type: 'checkbox' as EditorType
    },
    formatter: (value) => value ? '✅' : '❌',
    sortable: true,
    filterable: true
  },
  { 
    field: 'status', 
    title: 'Status', 
    width: 130, 
    editable: true,
    editor: {
      type: 'select' as EditorType,
      options: [
        { value: 'Active', label: '✅ Active' },
        { value: 'On Leave', label: '🏖️ On Leave' },
        { value: 'Inactive', label: '❌ Inactive' }
      ]
    },
    sortable: true,
    filterable: true
  },
]

const dataSource: DataSourceConfig = {
  type: DataSourceType.Local,
  data: employees.value,
}

// ===== METHODS =====
const handleEditSaved = (change: any, mode: string) => {
  console.log('📝 Edit saved:', change, mode)
  
  const edit = {
    type: change.type,
    rowName: change.row?.name || employees.value.find((e: any) => e.id === change.key)?.name || 'New Employee',
    field: change.field || null,
    oldValue: change.oldValue,
    newValue: change.newValue || change.data?.[change.field || ''],
    time: new Date().toLocaleTimeString()
  }
  
  editHistory.value.unshift(edit)

  // ✅ Auto-save disabled = undo/redo handles data sync
  if (!autoSaveEnabled.value) {
    console.log('🔄 Undo/redo mode: Grid manages data internally')
    return
  }

  // Manual data sync only if auto-save enabled
  if (change.type === 'insert') {
    const exists = employees.value.some((e: any) => e.id === change.key)
    if (!exists && change.row) {
      employees.value.unshift(change.row)
    }
  } else if (change.type === 'remove') {
    const index = employees.value.findIndex((e: any) => e.id === change.key)
    if (index !== -1) {
      employees.value.splice(index, 1)
    }
  }
}

const handleSelectionChanged = (rows: any[]) => {
  selectedCount.value = rows.length
  console.log('Selected rows:', rows)
}

const handleDataLoaded = (data: any[]) => {
  console.log('📊 Data loaded:', data.length, 'records')
}

// ✅ Handle state changes from grid (for undo/redo)
const handleStateChanged = (state: any) => {
  console.log('🔄 State changed:', state)
  
  // Update undo/redo state from grid
  if (state.undoHistory !== undefined) {
    undoRedoStats.value.historySize = state.undoHistory
  }
  if (state.canUndo !== undefined) {
    canUndo.value = state.canUndo
  }
  if (state.canRedo !== undefined) {
    canRedo.value = state.canRedo
  }
  
  // Track undo/redo state if available
  if (state.undoState) {
    console.log('↩️ Undo state restored:', state.undoState)
    undoRedoStats.value.historyIndex = Math.max(0, undoRedoStats.value.historyIndex - 1)
  }
  if (state.redoState) {
    console.log('↪️ Redo state restored:', state.redoState)
    undoRedoStats.value.historyIndex = Math.min(
      undoRedoStats.value.historySize - 1, 
      undoRedoStats.value.historyIndex + 1
    )
  }
}

// ✅ Undo/Redo Handlers
const handleUndo = () => {
  if (!gridRef.value || !canUndo.value) return
  
  console.log('↩️ Performing undo...')
  gridRef.value.undo()
  undoRedoStats.value.undoCount++
  
  // Add to edit history
  editHistory.value.unshift({
    type: 'undo',
    rowName: 'System',
    field: null,
    oldValue: null,
    newValue: null,
    time: new Date().toLocaleTimeString()
  })
}

const handleRedo = () => {
  if (!gridRef.value || !canRedo.value) return
  
  console.log('↪️ Performing redo...')
  gridRef.value.redo()
  undoRedoStats.value.redoCount++
  
  // Add to edit history
  editHistory.value.unshift({
    type: 'redo',
    rowName: 'System',
    field: null,
    oldValue: null,
    newValue: null,
    time: new Date().toLocaleTimeString()
  })
}

const clearUndoHistory = () => {
  if (!gridRef.value) return
  
  if (!confirm('Clear undo/redo history? This cannot be undone.')) {
    return
  }
  
  gridRef.value.clearUndoHistory()
  undoRedoStats.value = {
    undoCount: 0,
    redoCount: 0,
    historySize: 0,
    historyIndex: -1
  }
  canUndo.value = false
  canRedo.value = false
  
  console.log('🧹 Undo/redo history cleared')
}

const addEmployee = () => {
  if (gridRef.value) {
    alert('Click the "Add" button in the grid toolbar to add a new employee')
  }
}

const deleteSelected = async () => {
  if (selectedCount.value === 0) return
  
  if (!confirm(`Delete ${selectedCount.value} selected employee(s)?`)) {
    return
  }

  const selected = gridRef.value?.getSelectedRows() || []
  for (const row of selected) {
    const edit = {
      type: 'remove',
      rowName: row.name,
      field: null,
      oldValue: null,
      newValue: null,
      time: new Date().toLocaleTimeString()
    }
    editHistory.value.unshift(edit)
    
    const index = employees.value.findIndex((e: any) => e.id === row.id)
    if (index !== -1) {
      employees.value.splice(index, 1)
    }
  }
  
  gridRef.value?.clearSelection()
  gridRef.value?.refresh()
}

const resetData = () => {
  if (!confirm('Reset all data to original state? This will clear edit history.')) {
    return
  }

  employees.value = [...mockEmployees.slice(0, 30)]
  nextId = Math.max(...employees.value.map(e => e.id)) + 1
  editHistory.value = []
  gridRef.value?.clearSelection()
  gridRef.value?.clearUndoHistory()
  gridRef.value?.refresh()
}

const clearHistory = () => {
  if (confirm('Clear edit history?')) {
    editHistory.value = []
  }
}

const copyCode = () => {
  navigator.clipboard.writeText(currentCode.value).then(() => {
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  })
}

// ===== WATCH =====
watch(autoSaveEnabled, (enabled) => {
  if (enabled) {
    console.log('⚠️ Auto-save enabled: Undo/redo will be limited')
  } else {
    console.log('✅ Undo/redo mode enabled')
  }
})

// ✅ Watch grid ref to get initial undo/redo state
watch(gridRef, (grid) => {
  if (grid) {
    canUndo.value = grid.canUndo?.() || false
    canRedo.value = grid.canRedo?.() || false
  }
}, { immediate: true })

// ===== CODE EXAMPLES =====
const codeTabs = [
  { id: 'basic', label: 'Basic Setup' },
  { id: 'editors', label: 'Editor Types' },
  { id: 'undoredo', label: 'Undo/Redo' },
  { id: 'events', label: 'Events' },
  { id: 'validation', label: 'Validation' }
]

const codeExamples = {
  basic: `<template>
  <TSDataGrid
    ref="gridRef"
    :columns="columns"
    :data-source="dataSource"
    key-field="id"
    
    :allow-editing="true"
    :allow-adding="true"
    :allow-deleting="true"
    
    :allow-selection="true"
    :selection-mode="selectionMode"
    
    @edit-saved="handleEditSaved"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { SelectionModeType } from '@/types'
import type { SelectionMode } from '@/types'
import TSDataGrid from '@/components/TSDataGrid.vue'

const gridRef = ref()

const selectionMode: SelectionMode = {
  mode: SelectionModeType.Multiple,
  checkboxes: true
}

const handleEditSaved = (change: any, mode: string) => {
  console.log('Edit type:', change.type)
  console.log('Row key:', change.key)
  console.log('Changed field:', change.field)
  console.log('Old value:', change.oldValue)
  console.log('New value:', change.newValue)
}
<\/script>`,

  editors: `import { ColumnType, Alignment, type ColumnDefinition, type EditorType } from '@/types'

const columns: ColumnDefinition[] = [
  // TEXT EDITOR
  {
    field: 'name',
    title: 'Name',
    type: ColumnType.String,
    editable: true,
    editor: {
      type: 'text' as EditorType,
      placeholder: 'Enter name'
    }
  },
  
  // NUMBER EDITOR
  {
    field: 'salary',
    title: 'Salary',
    type: ColumnType.Number,
    editable: true,
    editor: {
      type: 'number' as EditorType,
      min: 0,
      max: 500000,
      step: 1000
    },
    alignment: Alignment.Right
  },
  
  // SELECT DROPDOWN
  {
    field: 'department',
    title: 'Department',
    editable: true,
    editor: {
      type: 'select' as EditorType,
      options: ['IT', 'HR', 'Sales', 'Marketing']
    }
  },
  
  // DATE PICKER
  {
    field: 'hireDate',
    title: 'Hire Date',
    type: ColumnType.Date,
    editable: true,
    editor: {
      type: 'date' as EditorType
    }
  },
  
  // CHECKBOX
  {
    field: 'active',
    title: 'Active',
    type: ColumnType.Boolean,
    editable: true,
    editor: {
      type: 'checkbox' as EditorType
    }
  }
]`,

  undoredo: `<template>
  <div>
    <!-- Undo/Redo Controls -->
    <div class="undo-controls">
      <button @click="undo" :disabled="!canUndo">
        ↩️ Undo (Ctrl+Z)
      </button>
      <button @click="redo" :disabled="!canRedo">
        ↪️ Redo (Ctrl+Y)
      </button>
      <button @click="clearHistory">
        🧹 Clear History
      </button>
    </div>

    <TSDataGrid
      ref="gridRef"
      :allow-editing="true"
      @state-changed="handleStateChanged"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import TSDataGrid from '@/components/TSDataGrid.vue'

const gridRef = ref()
const canUndo = ref(false)
const canRedo = ref(false)

const handleStateChanged = (state: any) => {
  if (state.canUndo !== undefined) {
    canUndo.value = state.canUndo
  }
  if (state.canRedo !== undefined) {
    canRedo.value = state.canRedo
  }
}

const undo = () => {
  if (gridRef.value && canUndo.value) {
    gridRef.value.undo()
  }
}

const redo = () => {
  if (gridRef.value && canRedo.value) {
    gridRef.value.redo()
  }
}

const clearHistory = () => {
  if (gridRef.value) {
    gridRef.value.clearUndoHistory()
  }
}
<\/script>`,

  events: `const handleEditSaved = (change: any, mode: string) => {
  switch (change.type) {
    case 'insert':
      console.log('New row:', change.row)
      await api.createRecord(change.row)
      break
      
    case 'update':
      console.log('Field changed:', change.field)
      console.log('From:', change.oldValue)
      console.log('To:', change.newValue)
      await api.updateRecord(change.key, change.data)
      break
      
    case 'remove':
      console.log('Row deleted:', change.key)
      await api.deleteRecord(change.key)
      break
  }
}`,

  validation: `// Built-in validators
import { required, minValue, email } from '@/validators'

const columns: ColumnDefinition[] = [
  {
    field: 'name',
    title: 'Name',
    editable: true,
    validator: required,
    validationError: 'Name is required'
  },
  
  // Custom validator
  {
    field: 'age',
    title: 'Age',
    type: ColumnType.Number,
    editable: true,
    validator: (value) => {
      if (!value) return 'Age is required'
      if (value < 18) return 'Must be 18 or older'
      if (value > 100) return 'Invalid age'
      return true
    }
  }
]`
}

const currentCode = computed(() => codeExamples[activeTab.value as keyof typeof codeExamples])

// ===== LIFECYCLE =====
onMounted(() => {
  console.log('🎬 Editing example mounted with', employees.value.length, 'records')
  console.log('✅ Undo/redo enabled')
})
</script>

<style scoped lang="scss">
@import '../styles/example.scss';

// ✅ Undo/Redo Panel Styles
.undo-redo-panel {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  color: white;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);

  .undo-redo-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
    }

    .keyboard-hints {
      display: flex;
      gap: 15px;
      font-size: 13px;
      opacity: 0.9;

      kbd {
        background: rgba(255, 255, 255, 0.2);
        padding: 4px 8px;
        border-radius: 4px;
        font-family: monospace;
        font-size: 12px;
        font-weight: 600;
      }
    }
  }

  .undo-redo-controls {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: 20px;
    align-items: center;
    margin-bottom: 20px;

    .undo-btn,
    .redo-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 20px;
      background: rgba(255, 255, 255, 0.15);
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-radius: 8px;
      color: white;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      position: relative;

      .btn-icon {
        font-size: 20px;
      }

      .btn-badge {
        position: absolute;
        top: -8px;
        right: -8px;
        background: #e74c3c;
        color: white;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        font-weight: 700;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
      }

      &.active {
        background: rgba(255, 255, 255, 0.25);
        border-color: rgba(255, 255, 255, 0.5);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }

      &:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.3);
        border-color: rgba(255, 255, 255, 0.6);
        transform: translateY(-2px);
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
      }

      &:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
    }

    .history-indicator {
      flex: 1;

      .history-bar {
        height: 8px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 4px;
        overflow: hidden;
        margin-bottom: 8px;

        .history-progress {
          height: 100%;
          background: linear-gradient(90deg, #27ae60, #2ecc71);
          transition: width 0.3s;
          border-radius: 4px;
        }
      }

      .history-info {
        display: flex;
        justify-content: space-between;
        font-size: 13px;
        opacity: 0.9;
      }
    }
  }

  .undo-redo-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .clear-history-btn {
      padding: 8px 16px;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 6px;
      color: white;
      cursor: pointer;
      transition: all 0.2s;

      &:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.2);
      }

      &:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
    }

    .auto-save-toggle label {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      font-size: 13px;
    }
  }
}

.info-card--undo,
.info-card--redo {
  border-left-color: #9b59b6;
}

// Rest of existing styles...
.editing-controls {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}


// Editing-specific styles
.editing-controls {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-bottom: 20px;

  .controls-section {
    background: #f8f9fa;
    padding: 20px;
    border-radius: 8px;

    h3 {
      margin-top: 0;
      margin-bottom: 15px;
      color: #2c3e50;
      font-size: 16px;
    }

    .action-buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;

      .action-btn {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 16px;
        background: white;
        border: 2px solid #ddd;
        border-radius: 6px;
        cursor: pointer;
        font-size: 14px;
        font-weight: 500;
        transition: all 0.2s;

        .action-icon {
          font-size: 18px;
        }

        &:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        &:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        &.add {
          border-color: #27ae60;
          color: #27ae60;
          &:hover:not(:disabled) {
            background: #eafaf1;
            border-color: #27ae60;
          }
        }

        &.delete {
          border-color: #e74c3c;
          color: #e74c3c;
          &:hover:not(:disabled) {
            background: #fdefef;
            border-color: #e74c3c;
          }
        }

        &.reset {
          border-color: #3498db;
          color: #3498db;
          &:hover:not(:disabled) {
            background: #ebf5fb;
            border-color: #3498db;
          }
        }

        &.clear {
          border-color: #95a5a6;
          color: #95a5a6;
          &:hover:not(:disabled) {
            background: #f4f6f7;
            border-color: #95a5a6;
          }
        }
      }
    }

    .editor-badges {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;

      .editor-badge {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 8px 12px;
        background: white;
        border: 1px solid #ddd;
        border-radius: 20px;
        font-size: 13px;
        font-weight: 500;

        .badge-icon {
          font-size: 16px;
        }
      }
    }
  }
}

.active-edits-panel {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  color: white;
  animation: slideIn 0.3s ease-out;

  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;

    h3 {
      margin: 0;
      font-size: 18px;
    }

    .edit-count {
      background: rgba(255, 255, 255, 0.2);
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 13px;
    }
  }

  .edits-timeline {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .timeline-item {
      display: flex;
      gap: 12px;
      background: rgba(255, 255, 255, 0.1);
      padding: 12px;
      border-radius: 6px;
      backdrop-filter: blur(10px);

      .timeline-marker {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        font-size: 14px;
        flex-shrink: 0;

        &.marker--insert {
          background: rgba(46, 204, 113, 0.3);
        }
        &.marker--update {
          background: rgba(52, 152, 219, 0.3);
        }
        &.marker--remove {
          background: rgba(231, 76, 60, 0.3);
        }
      }

      .timeline-content {
        flex: 1;

        .timeline-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 4px;

          .timeline-type {
            padding: 2px 8px;
            border-radius: 4px;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.5px;

            &.type--insert {
              background: rgba(46, 204, 113, 0.3);
            }
            &.type--update {
              background: rgba(52, 152, 219, 0.3);
            }
            &.type--remove {
              background: rgba(231, 76, 60, 0.3);
            }
          }

          .timeline-time {
            font-size: 12px;
            opacity: 0.8;
          }
        }

        .timeline-details {
          font-size: 14px;
          line-height: 1.5;

          strong {
            font-weight: 600;
          }

          .field-change {
            display: block;
            margin-top: 4px;
            font-size: 13px;

            em {
              opacity: 0.9;
            }

            .old-value {
              color: #ffcccc;
              text-decoration: line-through;
            }

            .new-value {
              color: #ccffcc;
              font-weight: 500;
            }
          }

          .deletion-msg,
          .insertion-msg {
            opacity: 0.9;
            font-size: 13px;
          }
        }
      }
    }
  }
}

.no-edits-panel {
  background: #f8f9fa;
  padding: 40px;
  border-radius: 8px;
  margin-bottom: 20px;

  .no-edits-content {
    text-align: center;
    color: #6c757d;

    svg {
      opacity: 0.3;
      margin-bottom: 15px;
    }

    p {
      margin: 0;
      font-size: 15px;
      line-height: 1.6;
    }
  }
}

.instructions-panel {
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

  .instructions-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 15px;
  }

  .instruction-item {
    display: flex;
    gap: 15px;
    align-items: flex-start;

    .instruction-number {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      background: #3498db;
      color: white;
      border-radius: 50%;
      font-weight: 700;
      flex-shrink: 0;
    }

    .instruction-content {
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

        kbd {
          background: #e1e8ed;
          padding: 2px 6px;
          border-radius: 3px;
          font-family: monospace;
          font-size: 12px;
        }
      }
    }
  }
}

.editing-details {
  background: #fff;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  padding: 20px;
  margin: 20px 0;

  h3 {
    margin-top: 0;
    color: #2c3e50;
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 15px;
    margin-bottom: 20px;

    .stat-card {
      background: #f8f9fa;
      padding: 15px;
      border-radius: 6px;
      text-align: center;
      border-left: 4px solid #95a5a6;

      &.stat-card--total {
        border-left-color: #3498db;
      }
      &.stat-card--insert {
        border-left-color: #27ae60;
      }
      &.stat-card--update {
        border-left-color: #f39c12;
      }
      &.stat-card--delete {
        border-left-color: #e74c3c;
      }

      .stat-label {
        font-size: 13px;
        color: #6c757d;
        margin-bottom: 8px;
      }

      .stat-value {
        font-size: 24px;
        font-weight: 700;
        color: #2c3e50;
      }
    }
  }

  .field-breakdown {
    h4 {
      margin-top: 0;
      margin-bottom: 15px;
      color: #34495e;
      font-size: 15px;
    }

    .breakdown-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .breakdown-item {
      position: relative;
      background: #f8f9fa;
      border-radius: 4px;
      overflow: hidden;

      .breakdown-bar {
        position: absolute;
        top: 0;
        left: 0;
        height: 100%;
        background: linear-gradient(90deg, #3498db20, #3498db10);
        transition: width 0.3s;
      }

      .breakdown-label {
        position: relative;
        display: flex;
        justify-content: space-between;
        padding: 10px 15px;
        z-index: 1;

        .field-name {
          font-weight: 500;
          color: #2c3e50;
        }

        .field-count {
          font-size: 13px;
          color: #6c757d;
        }
      }
    }
  }
}

.features-section {
  background: #fff;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  padding: 20px;
  margin: 20px 0;

  h3 {
    margin-top: 0;
    color: #2c3e50;
  }

  .features-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 15px;
  }

  .feature-card {
    background: #f8f9fa;
    padding: 15px;
    border-radius: 6px;
    text-align: center;

    .feature-icon {
      font-size: 32px;
      margin-bottom: 10px;
    }

    .feature-title {
      font-weight: 600;
      color: #2c3e50;
      margin-bottom: 6px;
      font-size: 14px;
    }

    .feature-desc {
      font-size: 12px;
      color: #6c757d;
      line-height: 1.4;
    }
  }
}

.limitations-panel {
  background: #fff3cd;
  border: 1px solid #ffc107;
  border-radius: 8px;
  padding: 20px;
  margin: 20px 0;

  h3 {
    margin-top: 0;
    color: #856404;
  }

  .limitations-list {
    margin: 0;
    padding-left: 20px;

    li {
      margin-bottom: 10px;
      line-height: 1.6;
      color: #856404;

      strong {
        color: #664d03;
      }

      code,
      kbd {
        background: rgba(0, 0, 0, 0.05);
        padding: 2px 6px;
        border-radius: 3px;
        font-size: 13px;
        font-family: monospace;
      }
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

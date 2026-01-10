<template>
  <div class="example">
    <div class="example-header">
      <h2>⌨️ Keyboard Navigation Example</h2>
      <p>Navigate the grid using keyboard shortcuts - Arrow keys, Tab, Enter, F2, and more</p>
    </div>

    <!-- Stats -->
    <div class="example-info">
      <div class="info-card">
        <div class="info-icon">🎯</div>
        <div class="info-content">
          <div class="info-title">{{ focusedCellInfo }}</div>
          <div class="info-subtitle">Focused Cell</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">📊</div>
        <div class="info-content">
          <div class="info-title">{{ employees.length }}</div>
          <div class="info-subtitle">Total Records</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">⌨️</div>
        <div class="info-content">
          <div class="info-title">{{ shortcutsEnabled ? 'Enabled' : 'Disabled' }}</div>
          <div class="info-subtitle">Keyboard Shortcuts</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">✏️</div>
        <div class="info-content">
          <div class="info-title">{{ editMode }}</div>
          <div class="info-subtitle">Edit Mode</div>
        </div>
      </div>
    </div>

    <!-- Keyboard Settings -->
    <div class="keyboard-settings">
      <h3>⚙️ Keyboard Settings</h3>
      <div class="settings-grid">
        <label class="setting-item">
          <input type="checkbox" v-model="navigationEnabled" />
          <span>Enable Keyboard Navigation</span>
        </label>
        <label class="setting-item">
          <input type="checkbox" v-model="cellNavigation" :disabled="!navigationEnabled" />
          <span>Cell Navigation (Arrow Keys)</span>
        </label>
        <label class="setting-item">
          <input type="checkbox" v-model="rowNavigation" :disabled="!navigationEnabled" />
          <span>Row Navigation (Up/Down)</span>
        </label>
        <label class="setting-item">
          <input type="checkbox" v-model="editingShortcuts" :disabled="!navigationEnabled" />
          <span>Editing Shortcuts (F2, Enter, Esc)</span>
        </label>
        <label class="setting-item">
          <input type="checkbox" v-model="selectionShortcuts" :disabled="!navigationEnabled" />
          <span>Selection Shortcuts (Space, Ctrl+A)</span>
        </label>
        <label class="setting-item">
          <input type="checkbox" v-model="clipboardShortcuts" :disabled="!navigationEnabled" />
          <span>Clipboard Shortcuts (Ctrl+C/V/X)</span>
        </label>
      </div>

      <div class="settings-options">
        <div class="option-group">
          <label>Enter Key Action:</label>
          <select v-model="enterKeyAction">
            <option value="startEdit">Start Edit</option>
            <option value="moveDown">Move Down</option>
            <option value="none">None</option>
          </select>
        </div>
        <div class="option-group">
          <label>Enter Key Direction:</label>
          <select v-model="enterKeyDirection">
            <option value="down">Down</option>
            <option value="right">Right</option>
            <option value="none">None</option>
          </select>
        </div>
        <div class="option-group">
          <label>Edit on Key Press:</label>
          <select v-model="editOnKeyPress">
            <option :value="true">Yes</option>
            <option :value="false">No</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Keyboard Shortcuts Reference -->
    <div class="shortcuts-reference">
      <h3>⌨️ Keyboard Shortcuts Reference</h3>
      <div class="shortcuts-grid">
        <!-- Navigation -->
        <div class="shortcut-category">
          <h4>🧭 Navigation</h4>
          <div class="shortcut-list">
            <div class="shortcut-item">
              <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd>
              <span>Navigate cells</span>
            </div>
            <div class="shortcut-item">
              <kbd>Home</kbd>
              <span>First column</span>
            </div>
            <div class="shortcut-item">
              <kbd>End</kbd>
              <span>Last column</span>
            </div>
            <div class="shortcut-item">
              <kbd>Ctrl</kbd> + <kbd>Home</kbd>
              <span>First cell</span>
            </div>
            <div class="shortcut-item">
              <kbd>Ctrl</kbd> + <kbd>End</kbd>
              <span>Last cell</span>
            </div>
            <div class="shortcut-item">
              <kbd>Page Up</kbd> / <kbd>Page Down</kbd>
              <span>Scroll page</span>
            </div>
          </div>
        </div>

        <!-- Editing -->
        <div class="shortcut-category">
          <h4>✏️ Editing</h4>
          <div class="shortcut-list">
            <div class="shortcut-item">
              <kbd>F2</kbd>
              <span>Start edit</span>
            </div>
            <div class="shortcut-item">
              <kbd>Enter</kbd>
              <span>Save & move down</span>
            </div>
            <div class="shortcut-item">
              <kbd>Esc</kbd>
              <span>Cancel edit</span>
            </div>
            <div class="shortcut-item">
              <kbd>Tab</kbd>
              <span>Next cell</span>
            </div>
            <div class="shortcut-item">
              <kbd>Shift</kbd> + <kbd>Tab</kbd>
              <span>Previous cell</span>
            </div>
            <div class="shortcut-item">
              <kbd>Delete</kbd>
              <span>Delete row</span>
            </div>
          </div>
        </div>

        <!-- Selection -->
        <div class="shortcut-category">
          <h4>☑️ Selection</h4>
          <div class="shortcut-list">
            <div class="shortcut-item">
              <kbd>Space</kbd>
              <span>Toggle row selection</span>
            </div>
            <div class="shortcut-item">
              <kbd>Ctrl</kbd> + <kbd>A</kbd>
              <span>Select all</span>
            </div>
            <div class="shortcut-item">
              <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>A</kbd>
              <span>Deselect all</span>
            </div>
          </div>
        </div>

        <!-- Clipboard -->
        <div class="shortcut-category">
          <h4>📋 Clipboard</h4>
          <div class="shortcut-list">
            <div class="shortcut-item">
              <kbd>Ctrl</kbd> + <kbd>C</kbd>
              <span>Copy</span>
            </div>
            <div class="shortcut-item">
              <kbd>Ctrl</kbd> + <kbd>V</kbd>
              <span>Paste</span>
            </div>
            <div class="shortcut-item">
              <kbd>Ctrl</kbd> + <kbd>X</kbd>
              <span>Cut</span>
            </div>
          </div>
        </div>

        <!-- Undo/Redo -->
        <div class="shortcut-category">
          <h4>↩️ Undo/Redo</h4>
          <div class="shortcut-list">
            <div class="shortcut-item">
              <kbd>Ctrl</kbd> + <kbd>Z</kbd>
              <span>Undo</span>
            </div>
            <div class="shortcut-item">
              <kbd>Ctrl</kbd> + <kbd>Y</kbd>
              <span>Redo</span>
            </div>
            <div class="shortcut-item">
              <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd>
              <span>Redo (alt)</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Current Focus Info -->
    <div class="focus-info-panel" v-if="currentFocus">
      <h3>🎯 Current Focus</h3>
      <div class="focus-details">
        <div class="focus-detail">
          <span class="label">Row:</span>
          <span class="value">{{ currentFocus.rowIndex + 1 }} / {{ employees.length }}</span>
        </div>
        <div class="focus-detail">
          <span class="label">Column:</span>
          <span class="value">{{ currentFocus.columnField }}</span>
        </div>
        <div class="focus-detail">
          <span class="label">Value:</span>
          <span class="value">{{ getCurrentCellValue() }}</span>
        </div>
        <div class="focus-detail">
          <span class="label">Row Key:</span>
          <span class="value">{{ currentFocus.rowKey }}</span>
        </div>
      </div>
      <div class="focus-actions">
        <button @click="moveToFirstCell" class="focus-btn">⬆️ First Cell</button>
        <button @click="moveToLastCell" class="focus-btn">⬇️ Last Cell</button>
        <button @click="clearFocus" class="focus-btn">✖️ Clear Focus</button>
      </div>
    </div>

    <!-- Key Event Log -->
    <div class="event-log-panel">
      <div class="log-header">
        <h3>📝 Keyboard Events Log</h3>
        <button @click="clearLog" class="clear-log-btn">🗑️ Clear</button>
      </div>
      <div class="event-log" ref="eventLogRef">
        <div v-if="keyEvents.length === 0" class="log-empty">
          Press any key to see events...
        </div>
        <div v-for="(event, index) in keyEvents" :key="index" class="log-event">
          <span class="log-time">{{ event.time }}</span>
          <span class="log-type" :class="`log-type--${event.type}`">{{ event.type }}</span>
          <span class="log-key">{{ event.key }}</span>
          <span class="log-modifiers" v-if="event.modifiers">{{ event.modifiers }}</span>
          <span class="log-action" v-if="event.action">{{ event.action }}</span>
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
        
        :enable-keyboard-navigation="navigationEnabled"
        :keyboard-navigation-config="keyboardConfig"
        
        :allow-editing="true"
        :allow-selection="true"
        :selection-mode="selectionMode"
        
        :allow-sorting="true"
        :allow-filtering="true"
        :allow-paging="true"
        :page-size="20"
        
        :max-height="500"
        
        @key-down="handleKeyDown"
        @key-up="handleKeyUp"
        @cell-click="handleCellClick"
        @selection-changed="handleSelectionChanged"
      />
    </div>

    <!-- Instructions -->
    <div class="instructions-panel">
      <h3>💡 Try These Actions</h3>
      <div class="instructions-list">
        <div class="instruction">
          <span class="instruction-number">1</span>
          <div class="instruction-content">
            <strong>Click on a cell</strong> to focus it, then use arrow keys to navigate
          </div>
        </div>
        <div class="instruction">
          <span class="instruction-number">2</span>
          <div class="instruction-content">
            <strong>Press F2 or double-click</strong> to start editing a cell
          </div>
        </div>
        <div class="instruction">
          <span class="instruction-number">3</span>
          <div class="instruction-content">
            <strong>Press Space</strong> on a row to toggle selection
          </div>
        </div>
        <div class="instruction">
          <span class="instruction-number">4</span>
          <div class="instruction-content">
            <strong>Use Ctrl+C/V</strong> to copy and paste cell values
          </div>
        </div>
        <div class="instruction">
          <span class="instruction-number">5</span>
          <div class="instruction-content">
            <strong>Press Ctrl+Home/End</strong> to jump to first/last cell
          </div>
        </div>
      </div>
    </div>

    <!-- Code Example -->
    <div class="example-code">
      <div class="code-header">
        <h3>📝 Code Example</h3>
        <button @click="copyCode" class="copy-btn" :class="{ copied }">
          {{ copied ? '✓ Copied!' : '📋 Copy' }}
        </button>
      </div>
      <pre><code>{{ codeExample }}</code></pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { mockEmployees } from '../data/mockData'
import { Alignment, ColumnType, DataSourceType, SelectionModeType, type ColumnDefinition, type DataSourceConfig, type SelectionMode } from '../../src/types'
import TSDataGrid from '../../src/components/TSDataGrid.vue'

// ===== DATA =====
const employees = mockEmployees.slice(0, 100)
const gridRef = ref<InstanceType<typeof TSDataGrid>>()
const eventLogRef = ref<HTMLDivElement>()
const copied = ref(false)

// Keyboard settings
const navigationEnabled = ref(true)
const cellNavigation = ref(true)
const rowNavigation = ref(true)
const editingShortcuts = ref(true)
const selectionShortcuts = ref(true)
const clipboardShortcuts = ref(true)
const enterKeyAction = ref<'startEdit' | 'moveDown' | 'none'>('startEdit')
const enterKeyDirection = ref<'down' | 'right' | 'none'>('down')
const editOnKeyPress = ref(true)

// State
const currentFocus = ref<any>(null)
const keyEvents = ref<any[]>([])
const editMode = ref('Cell')

// ===== COMPUTED =====
const keyboardConfig = computed(() => ({
  enabled: navigationEnabled.value,
  cellNavigation: cellNavigation.value,
  rowNavigation: rowNavigation.value,
  editingShortcuts: editingShortcuts.value,
  selectionShortcuts: selectionShortcuts.value,
  clipboardShortcuts: clipboardShortcuts.value,
  enterKeyAction: enterKeyAction.value,
  enterKeyDirection: enterKeyDirection.value,
  editOnKeyPress: editOnKeyPress.value,
}))

const focusedCellInfo = computed(() => {
  if (!currentFocus.value) return 'None'
  return `${currentFocus.value.columnField} (Row ${currentFocus.value.rowIndex + 1})`
})

const shortcutsEnabled = computed(() => {
  return editingShortcuts.value || selectionShortcuts.value || clipboardShortcuts.value
})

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
    editable: false,
    alignment: Alignment.Right
  },
  { 
    field: 'name', 
    title: 'Name', 
    width: 180,
    editable: true,
    searchable: true
  },
  { 
    field: 'email', 
    title: 'Email', 
    width: 220,
    editable: true,
    searchable: true
  },
  { 
    field: 'department', 
    title: 'Department', 
    width: 150,
    editable: true,
    filterable: true
  },
  { 
    field: 'position', 
    title: 'Position', 
    width: 170,
    editable: true,
    filterable: true
  },
  { 
    field: 'salary', 
    title: 'Salary', 
    width: 120, 
    type: ColumnType.Number,
    editable: true,
    alignment: Alignment.Right,
    formatter: (value) => `$${value?.toLocaleString() || 0}`
  },
  { 
    field: 'status', 
    title: 'Status', 
    width: 120,
    editable: true,
    filterable: true
  }
]

const dataSource: DataSourceConfig = {
  type: DataSourceType.Local,
  data: employees,
}

// ===== METHODS =====
const handleKeyDown = (event: any) => {
  addKeyEvent('key-down', event)
  
  // Update current focus from event if available
  if (gridRef.value) {
    // Access internal keyboard navigation state through the grid
    nextTick(() => {
      // This would be exposed by the grid component
      // currentFocus.value = gridRef.value?.getFocusedPosition()
    })
  }
}

const handleKeyUp = (event: any) => {
  addKeyEvent('key-up', event)
}

const handleCellClick = (row: any, column: ColumnDefinition) => {
  currentFocus.value = {
    rowKey: row.id,
    columnField: column.field,
    rowIndex: employees.findIndex(e => e.id === row.id),
    columnIndex: columns.findIndex(c => c.field === column.field)
  }
}

const handleSelectionChanged = (selectedRows: any[]) => {
  console.log('Selection changed:', selectedRows.length, 'rows')
}

const addKeyEvent = (type: string, event: any) => {
  const modifiers = []
  if (event.ctrlKey) modifiers.push('Ctrl')
  if (event.shiftKey) modifiers.push('Shift')
  if (event.altKey) modifiers.push('Alt')
  if (event.metaKey) modifiers.push('Meta')

  keyEvents.value.unshift({
    type,
    key: event.key,
    modifiers: modifiers.length > 0 ? modifiers.join('+') : null,
    action: getActionFromKey(event.key, modifiers.length > 0),
    time: new Date().toLocaleTimeString()
  })

  // Keep only last 50 events
  if (keyEvents.value.length > 50) {
    keyEvents.value.pop()
  }

  // Scroll to top of log
  nextTick(() => {
    if (eventLogRef.value) {
      eventLogRef.value.scrollTop = 0
    }
  })
}

const getActionFromKey = (key: string, hasModifiers: boolean): string | null => {
  const actions: Record<string, string> = {
    'ArrowUp': '↑ Navigate Up',
    'ArrowDown': '↓ Navigate Down',
    'ArrowLeft': '← Navigate Left',
    'ArrowRight': '→ Navigate Right',
    'Home': '⬅️ First Column',
    'End': '➡️ Last Column',
    'PageUp': '⬆️ Page Up',
    'PageDown': '⬇️ Page Down',
    'F2': '✏️ Start Edit',
    'Enter': '✅ Save/Move',
    'Escape': '❌ Cancel Edit',
    'Delete': '🗑️ Delete Row',
    ' ': '☑️ Toggle Selection',
  }

  if (hasModifiers) {
    return '⌨️ Shortcut'
  }

  return actions[key] || null
}

const clearLog = () => {
  keyEvents.value = []
}

const getCurrentCellValue = () => {
  if (!currentFocus.value) return '-'
  const row = employees.find(e => e.id === currentFocus.value.rowKey)
  if (!row) return '-'
  const value = row[currentFocus.value.columnField as keyof typeof row]
  return value ?? '-'
}

const moveToFirstCell = () => {
  if (gridRef.value) {
    // This would be an exposed method
    // gridRef.value.moveToFirstCell()
    console.log('Move to first cell')
  }
}

const moveToLastCell = () => {
  if (gridRef.value) {
    // This would be an exposed method
    // gridRef.value.moveToLastCell()
    console.log('Move to last cell')
  }
}

const clearFocus = () => {
  currentFocus.value = null
  if (gridRef.value) {
    // This would be an exposed method
    // gridRef.value.clearFocus()
    console.log('Clear focus')
  }
}

const copyCode = () => {
  navigator.clipboard.writeText(codeExample).then(() => {
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  })
}

const codeExample = `<template>
  <TSDataGrid
    ref="gridRef"
    :columns="columns"
    :data-source="dataSource"
    key-field="id"
    
    <!-- ✅ Enable Keyboard Navigation -->
    :enable-keyboard-navigation="true"
    :keyboard-navigation-config="keyboardConfig"
    
    <!-- ✅ Enable features that work with keyboard -->
    :allow-editing="true"
    :allow-selection="true"
    
    <!-- ✅ Listen to keyboard events -->
    @key-down="handleKeyDown"
    @key-up="handleKeyUp"
  />
</template>

<script setup>
import { ref, computed } from 'vue'
import TSDataGrid from '@/components/TSDataGrid.vue'

const gridRef = ref()

// ✅ Keyboard navigation configuration
const keyboardConfig = computed(() => ({
  enabled: true,
  cellNavigation: true,          // Arrow keys navigate cells
  rowNavigation: true,            // Up/Down navigate rows
  editingShortcuts: true,         // F2, Enter, Esc
  selectionShortcuts: true,       // Space, Ctrl+A
  clipboardShortcuts: true,       // Ctrl+C/V/X
  enterKeyAction: 'startEdit',    // What Enter does
  enterKeyDirection: 'down',      // Move down after Enter
  editOnKeyPress: true,           // Type to start editing
}))

// ✅ Handle keyboard events
const handleKeyDown = (event) => {
  console.log('Key:', event.key)
  console.log('Ctrl:', event.ctrlKey)
  console.log('Shift:', event.shiftKey)
}

const handleKeyUp = (event) => {
  console.log('Key released:', event.key)
}

// ✅ Programmatic navigation
const moveToFirstCell = () => {
  // gridRef.value?.moveToFirstCell()
}

const setFocus = (rowKey, columnField) => {
  // gridRef.value?.setFocus(rowKey, columnField)
}
<\/script>`
</script>

<style scoped lang="scss">
@import '../styles/example.scss';

</style>
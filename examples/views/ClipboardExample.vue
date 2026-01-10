<template>
  <div class="clipboard-example">
    <div class="example-header">
      <h2>📋 Clipboard Example - Copy, Cut & Paste</h2>
      <p>Keyboard shortcuts and clipboard operations with visual feedback</p>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <span class="stat-icon">📊</span>
        <div class="stat-info">
          <div class="stat-value">{{ totalRecords }}</div>
          <div class="stat-label">Total Records</div>
        </div>
      </div>
      <div class="stat-card">
        <span class="stat-icon">📋</span>
        <div class="stat-info">
          <div class="stat-value">{{ clipboardOperations }}</div>
          <div class="stat-label">Clipboard Ops</div>
        </div>
      </div>
      <div class="stat-card">
        <span class="stat-icon">✂️</span>
        <div class="stat-info">
          <div class="stat-value">{{ lastCutCount }}</div>
          <div class="stat-label">Last Cut</div>
        </div>
      </div>
      <div class="stat-card">
        <span class="stat-icon">📥</span>
        <div class="stat-info">
          <div class="stat-value">{{ lastPastedCount }}</div>
          <div class="stat-label">Last Pasted</div>
        </div>
      </div>
    </div>

    <!-- Keyboard Shortcuts Info -->
    <div class="shortcuts-panel">
      <h3>⌨️ Keyboard Shortcuts</h3>
      <div class="shortcuts-grid">
        <div class="shortcut-item">
          <kbd>Ctrl</kbd> + <kbd>C</kbd>
          <span>Copy selected rows or focused cell</span>
        </div>
        <div class="shortcut-item">
          <kbd>Ctrl</kbd> + <kbd>X</kbd>
          <span>Cut selected rows</span>
        </div>
        <div class="shortcut-item">
          <kbd>Ctrl</kbd> + <kbd>V</kbd>
          <span>Paste rows from clipboard</span>
        </div>
        <div class="shortcut-item">
          <kbd>Arrow Keys</kbd>
          <span>Navigate cells</span>
        </div>
      </div>
    </div>

    <!-- Main Grid -->
    <div class="grid-wrapper">
      <TSDataGrid
        ref="gridRef"
        :columns="columns"
        :data-source="dataSource"
        key-field="id"
        :allow-sorting="true"
        :allow-filtering="true"
        :allow-paging="true"
        :allow-selection="true"
        :selection-mode="selectionMode"
        :enable-keyboard-navigation="true"
        :keyboard-navigation-config="keyboardConfig"
        :allow-adding="true"
        :allow-deleting="true"
        :show-toolbar="true"
        :show-search="true"
        :max-height="500"
        :row-height="40"
        :page-size="10"
        theme="default"
        @row-click="handleRowClick"
        @selection-changed="handleSelectionChanged"
        @data-loaded="handleDataLoaded"
        @key-down="handleKeyDown"
      >
        <template #cell-id="{ value }">
          <span class="cell-id">#{{ value }}</span>
        </template>

        <template #cell-salary="{ value }">
          <span class="currency">{{ formatCurrency(value) }}</span>
        </template>

        <template #cell-status="{ value }">
          <span :class="['status-badge', `status-${value.toLowerCase().replace(' ', '-')}`]">
            {{ value }}
          </span>
        </template>
      </TSDataGrid>
    </div>

    <!-- Clipboard Operation Feedback -->
    <Transition name="fade">
      <div v-if="showClipboardToast" class="clipboard-toast" :class="`toast-${toastType}`">
        <span class="toast-icon">{{ toastIcon }}</span>
        <span class="toast-message">{{ toastMessage }}</span>
      </div>
    </Transition>

    <!-- Clipboard Data Preview -->
    <div v-if="clipboardDataPreview" class="clipboard-preview">
      <div class="preview-header">
        <h3>📋 Clipboard Contents</h3>
        <button @click="clearClipboard" class="btn-clear-clipboard">
          Clear
        </button>
      </div>
      <div class="preview-content">
        <div class="preview-meta">
          <span><strong>Format:</strong> {{ clipboardFormat }}</span>
          <span><strong>Rows:</strong> {{ clipboardDataPreview.length }}</span>
          <span><strong>Operation:</strong> {{ lastOperation }}</span>
        </div>
        <div class="preview-table">
          <table>
            <thead>
              <tr>
                <th v-for="col in previewColumns" :key="col">{{ col }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, idx) in clipboardDataPreview.slice(0, 3)" :key="idx">
                <td v-for="col in previewColumns" :key="col">
                  {{ formatPreviewValue(row[col]) }}
                </td>
              </tr>
            </tbody>
          </table>
          <div v-if="clipboardDataPreview.length > 3" class="preview-more">
            +{{ clipboardDataPreview.length - 3 }} more rows
          </div>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="action-panel">
      <h3>🎬 Actions</h3>
      <div class="action-buttons">
        <button 
          @click="copySelected" 
          :disabled="selectedCount === 0"
          class="action-btn"
        >
          <span class="btn-icon">📋</span>
          Copy Selected ({{ selectedCount }})
        </button>
        <button 
          @click="cutSelected" 
          :disabled="selectedCount === 0"
          class="action-btn"
        >
          <span class="btn-icon">✂️</span>
          Cut Selected ({{ selectedCount }})
        </button>
        <button 
          @click="pasteData" 
          :disabled="!hasClipboardData"
          class="action-btn"
        >
          <span class="btn-icon">📥</span>
          Paste from Clipboard
        </button>
        <button 
          @click="exportToClipboard" 
          class="action-btn"
        >
          <span class="btn-icon">📤</span>
          Export All to Clipboard
        </button>
      </div>
    </div>

    <!-- Features List -->
    <div class="features-section">
      <h3>✨ Clipboard Features</h3>
      <div class="features-grid">
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Copy selected rows (Ctrl+C)</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Copy focused cell value</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Cut rows with deletion (Ctrl+X)</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Paste rows (Ctrl+V)</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>TSV & HTML clipboard formats</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Excel-compatible paste</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Visual operation feedback</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Keyboard navigation integration</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Type-aware parsing</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Clipboard preview</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Operation history</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Browser API support detection</span>
        </div>
      </div>
    </div>

    <!-- Code Example -->
    <div class="code-section">
      <div class="code-header">
        <h3>📝 Clipboard Code Example</h3>
        <button @click="copyCode" class="btn-copy" :class="{ copied }">
          {{ copied ? '✓ Copied!' : '📋 Copy' }}
        </button>
      </div>

      <div class="code-tabs">
        <button
          v-for="tab in codeTabs"
          :key="tab.id"
          @click="activeTab = tab.id"
          :class="['tab-btn', { active: activeTab === tab.id }]"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="code-content">
        <pre v-if="activeTab === 'template'"><code>{{ templateCode }}</code></pre>
        <pre v-if="activeTab === 'script'"><code>{{ scriptCode }}</code></pre>
        <pre v-if="activeTab === 'composable'"><code>{{ composableCode }}</code></pre>
        <pre v-if="activeTab === 'advanced'"><code>{{ advancedCode }}</code></pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { mockEmployees } from '../data/mockData'
import {
  Alignment,
  ColumnType,
  DataSourceType,
  SelectionModeType,
  type ColumnDefinition,
  type DataSourceConfig,
  type SelectionMode
} from '../../src/types'
import TSDataGrid from '../../src/components/TSDataGrid.vue'

// ===== DATA =====
const employees = ref(mockEmployees.slice(0, 50))
const totalRecords = computed(() => employees.value.length)

// ===== REFS =====
const gridRef = ref<InstanceType<typeof TSDataGrid>>()
const selectedRows = ref<any[]>([])
const selectedCount = ref(0)
const clipboardOperations = ref(0)
const lastCutCount = ref(0)
const lastPastedCount = ref(0)
const clipboardDataPreview = ref<any[] | null>(null)
const clipboardFormat = ref<'TSV' | 'HTML'>('TSV')
const lastOperation = ref<'Copy' | 'Cut' | 'Paste' | ''>('')
const hasClipboardData = ref(false)
const copied = ref(false)
const activeTab = ref('template')

// Toast notifications
const showClipboardToast = ref(false)
const toastMessage = ref('')
const toastType = ref<'success' | 'info' | 'warning'>('success')
const toastIcon = ref('✓')

const codeTabs = [
  { id: 'template', label: 'Template' },
  { id: 'script', label: 'Script' },
  { id: 'composable', label: 'Composable' },
  { id: 'advanced', label: 'Advanced' }
]

// ===== SELECTION MODE =====
const selectionMode: SelectionMode = {
  mode: SelectionModeType.Multiple,
  checkboxes: true
}

// ===== KEYBOARD CONFIG =====
const keyboardConfig = {
  enabled: true,
  cellNavigation: true,
  rowNavigation: true,
  clipboardShortcuts: true,
  enterKeyAction: 'none',
}

// ===== COMPUTED =====
const previewColumns = computed(() => {
  if (!clipboardDataPreview.value || clipboardDataPreview.value.length === 0) {
    return []
  }
  return Object.keys(clipboardDataPreview.value[0])
})

// ===== COLUMNS =====
const columns: ColumnDefinition[] = [
  {
    field: 'id',
    title: 'ID',
    width: 80,
    type: ColumnType.Number,
    sortable: true,
  },
  {
    field: 'name',
    title: 'Name',
    width: 200,
    sortable: true,
    searchable: true,
  },
  {
    field: 'email',
    title: 'Email',
    width: 250,
    sortable: true,
  },
  {
    field: 'department',
    title: 'Department',
    width: 150,
    sortable: true,
  },
  {
    field: 'salary',
    title: 'Salary',
    width: 130,
    type: ColumnType.Number,
    alignment: Alignment.Right,
  },
  {
    field: 'status',
    title: 'Status',
    width: 120,
  },
]

// ===== DATA SOURCE =====
const dataSource: DataSourceConfig = {
  type: DataSourceType.Local,
  data: employees.value,
}

// ===== EVENT HANDLERS =====
const handleRowClick = (row: any) => {
  console.log('Row clicked:', row.name)
}

const handleSelectionChanged = (selected: any[]) => {
  selectedRows.value = selected
  selectedCount.value = selected.length
}

const handleDataLoaded = (data: any[]) => {
  console.log('Data loaded:', data.length)
}

const handleKeyDown = (payload: any) => {
  console.log('Key pressed:', payload)
}

// ===== CLIPBOARD OPERATIONS =====
const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
  toastMessage.value = message
  toastType.value = type
  toastIcon.value = type === 'success' ? '✓' : type === 'info' ? 'ℹ' : '⚠'
  showClipboardToast.value = true
  
  setTimeout(() => {
    showClipboardToast.value = false
  }, 3000)
}

const copySelected = async () => {
  if (selectedRows.value.length === 0) return
  
  const success = await gridRef.value?.copySelectedRows()
  
  if (success) {
    clipboardOperations.value++
    lastOperation.value = 'Copy'
    clipboardDataPreview.value = [...selectedRows.value]
    hasClipboardData.value = true
    clipboardFormat.value = 'TSV'
    
    showToast(`✓ Copied ${selectedRows.value.length} rows to clipboard`, 'success')
  }
}

const cutSelected = async () => {
  if (selectedRows.value.length === 0) return
  
  const success = await gridRef.value?.cutSelectedRows()
  
  if (success) {
    clipboardOperations.value++
    lastOperation.value = 'Cut'
    lastCutCount.value = selectedRows.value.length
    clipboardDataPreview.value = [...selectedRows.value]
    hasClipboardData.value = true
    
    // Remove cut rows from data
    const cutIds = selectedRows.value.map(r => r.id)
    employees.value = employees.value.filter(e => !cutIds.includes(e.id))
    
    showToast(`✂️ Cut ${lastCutCount.value} rows`, 'success')
    
    // Update data source
    dataSource.data = employees.value
  }
}

const pasteData = async () => {
  const pastedRows = await gridRef.value?.pasteRows()
  
  if (pastedRows && pastedRows.length > 0) {
    clipboardOperations.value++
    lastOperation.value = 'Paste'
    lastPastedCount.value = pastedRows.length
    
    // Add pasted rows with new IDs
    const maxId = Math.max(...employees.value.map(e => e.id))
    const newRows = pastedRows.map((row, index) => ({
      ...row,
      id: maxId + index + 1
    }))
    
    employees.value = [...employees.value, ...newRows]
    dataSource.data = employees.value
    
    showToast(`📥 Pasted ${pastedRows.length} rows`, 'success')
  } else {
    showToast('⚠ No data in clipboard', 'warning')
  }
}

const exportToClipboard = async () => {
  const allData = gridRef.value?.getProcessedData() || employees.value
  
  // Create TSV format
  const headers = columns.map(c => c.title).join('\t')
  const rows = allData.map(row => 
    columns.map(col => String(row[col.field] || '')).join('\t')
  ).join('\n')
  
  const tsvData = `${headers}\n${rows}`
  
  try {
    await navigator.clipboard.writeText(tsvData)
    clipboardOperations.value++
    lastOperation.value = 'Copy'
    clipboardDataPreview.value = allData
    hasClipboardData.value = true
    
    showToast(`📤 Exported ${allData.length} rows to clipboard`, 'success')
  } catch (error) {
    showToast('❌ Failed to export to clipboard', 'warning')
  }
}

const clearClipboard = () => {
  clipboardDataPreview.value = null
  hasClipboardData.value = false
  lastOperation.value = ''
  showToast('🗑️ Clipboard cleared', 'info')
}

// ===== METHODS =====
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(value)
}

const formatPreviewValue = (value: any): string => {
  if (value == null) return ''
  if (typeof value === 'number') return value.toLocaleString()
  if (value instanceof Date) return value.toLocaleDateString()
  return String(value)
}

const copyCode = () => {
  const codes = {
    template: templateCode,
    script: scriptCode,
    composable: composableCode,
    advanced: advancedCode
  }

  navigator.clipboard.writeText(codes[activeTab.value as keyof typeof codes]).then(() => {
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  })
}

// ===== CODE EXAMPLES =====
const templateCode = `<template>
  <TSDataGrid
    ref="gridRef"
    :columns="columns"
    :data-source="dataSource"
    key-field="id"
    
    <!-- Enable clipboard -->
    :enable-keyboard-navigation="true"
    :keyboard-navigation-config="keyboardConfig"
    
    <!-- Allow selection for copy/cut -->
    :allow-selection="true"
    :selection-mode="{ mode: SelectionModeType.Multiple, checkboxes: true }"
    
    <!-- Allow adding for paste -->
    :allow-adding="true"
    :allow-deleting="true"
    
    @key-down="handleKeyDown"
  />
  
  <!-- Action buttons -->
  <button @click="copySelected" :disabled="selectedCount === 0">
    Copy Selected
  </button>
  <button @click="cutSelected" :disabled="selectedCount === 0">
    Cut Selected
  </button>
  <button @click="pasteData">
    Paste
  </button>
</template>`

const scriptCode = `<script setup lang="ts">
import { ref } from 'vue'
import TSDataGrid from 'tsdatagrid'

const gridRef = ref<InstanceType<typeof TSDataGrid>>()
const selectedCount = ref(0)

// Keyboard config with clipboard enabled
const keyboardConfig = {
  enabled: true,
  cellNavigation: true,
  clipboardShortcuts: true  // ✅ Enable Ctrl+C/X/V
}

// Copy selected rows
const copySelected = async () => {
  const success = await gridRef.value?.copySelectedRows()
  
  if (success) {
    console.log('✓ Copied to clipboard')
  }
}

// Cut selected rows (copy + delete)
const cutSelected = async () => {
  const success = await gridRef.value?.cutSelectedRows()
  
  if (success) {
    console.log('✂️ Cut to clipboard')
    // Rows are automatically removed
  }
}

// Paste from clipboard
const pasteData = async () => {
  const pastedRows = await gridRef.value?.pasteRows()
  
  if (pastedRows) {
    console.log(\`📥 Pasted \${pastedRows.length} rows\`)
    // Add pasted rows to your data source
    employees.value = [...employees.value, ...pastedRows]
  }
}

// Check clipboard support
const isSupported = gridRef.value?.getClipboardSupport()
console.log('Clipboard supported:', isSupported)
<\/script>`

const composableCode = `// Using useClipboard composable directly

import { useClipboard } from 'tsdatagrid'

const {
  // State
  isClipboardSupported,
  lastPastedRows,
  
  // Methods
  copy,
  paste,
  cut,
  copySelection,
  copyCell,
  
  // Utilities
  generateTSV,
  generateHTMLTable,
  parseTSV
} = useClipboard(
  () => columns,
  'id',  // key field
  emit   // optional emit function
)

// Copy rows
await copy(selectedRows)

// Copy with specific columns
await copy(selectedRows, visibleColumns)

// Copy single cell value
await copyCell('John Doe')

// Cut rows
await cut(selectedRows)

// Paste
const pastedData = await paste()
if (pastedData) {
  // Handle pasted data
  data.value = [...data.value, ...pastedData]
}

// Generate TSV for export
const tsvString = generateTSV(rows, columns)

// Parse TSV from clipboard
const parsedRows = parseTSV(clipboardText, columns)
console.log('Parsed:', parsedRows)`

const advancedCode = `// Advanced clipboard scenarios

// ===== 1. CUSTOM CLIPBOARD FORMAT =====
const copyWithCustomFormat = async () => {
  const selectedData = getSelectedRows()
  
  // Create custom format
  const json = JSON.stringify(selectedData, null, 2)
  const csv = selectedData.map(row => 
    columns.map(c => row[c.field]).join(',')
  ).join('\\n')
  
  // Write both formats
  await navigator.clipboard.write([
    new ClipboardItem({
      'text/plain': new Blob([csv], { type: 'text/plain' }),
      'application/json': new Blob([json], { type: 'application/json' })
    })
  ])
}

// ===== 2. PASTE WITH VALIDATION =====
const pasteWithValidation = async () => {
  const pastedRows = await gridRef.value?.pasteRows()
  
  if (!pastedRows) return
  
  // Validate each row
  const validRows = []
  const errors = []
  
  for (const row of pastedRows) {
    // Check required fields
    if (!row.name || !row.email) {
      errors.push(\`Invalid row: \${JSON.stringify(row)}\`)
      continue
    }
    
    // Check email format
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(row.email)) {
      errors.push(\`Invalid email: \${row.email}\`)
      continue
    }
    
    validRows.push(row)
  }
  
  if (errors.length > 0) {
    console.warn('Validation errors:', errors)
  }
  
  if (validRows.length > 0) {
    data.value = [...data.value, ...validRows]
    console.log(\`Pasted \${validRows.length} valid rows\`)
  }
}

// ===== 3. COPY WITH TRANSFORMATION =====
const copyTransformed = async () => {
  const selected = getSelectedRows()
  
  // Transform data before copying
  const transformed = selected.map(row => ({
    ...row,
    salary: row.salary * 1.1,  // 10% increase
    department: row.department.toUpperCase(),
    exportedAt: new Date().toISOString()
  }))
  
  await copy(transformed)
}

// ===== 4. PASTE FROM EXCEL =====
// Excel uses TSV format with tabs
// Grid automatically handles this!
const pasteFromExcel = async () => {
  const text = await navigator.clipboard.readText()
  
  // Check if it looks like Excel data (has tabs)
  if (text.includes('\\t')) {
    const pastedRows = await paste()
    console.log('Pasted from Excel:', pastedRows)
  }
}

// ===== 5. CLIPBOARD HISTORY =====
const clipboardHistory = ref<any[][]>([])

const copyWithHistory = async (rows: any[]) => {
  await copy(rows)
  
  // Save to history
  clipboardHistory.value.unshift([...rows])
  
  // Keep last 10 operations
  if (clipboardHistory.value.length > 10) {
    clipboardHistory.value.pop()
  }
}

const pasteFromHistory = async (index: number) => {
  const historicalData = clipboardHistory.value[index]
  if (historicalData) {
    data.value = [...data.value, ...historicalData]
  }
}

// ===== 6. SELECTIVE COLUMN COPY =====
const copyColumns = async (columnFields: string[]) => {
  const selectedRows = getSelectedRows()
  const selectedColumns = columns.filter(c => 
    columnFields.includes(c.field)
  )
  
  await copy(selectedRows, selectedColumns)
  console.log(\`Copied \${columnFields.length} columns\`)
}

// Example: Copy only name and email
await copyColumns(['name', 'email'])

// ===== 7. COPY CELL ON FOCUS =====
const handleCellFocus = async (cell: any) => {
  if (autocopyCellValue) {
    await copyCell(cell.value)
    console.log('Auto-copied cell:', cell.value)
  }
}

// ===== 8. KEYBOARD SHORTCUT CUSTOMIZATION =====
const handleCustomKeyDown = async (event: KeyboardEvent) => {
  const isCtrlOrCmd = event.ctrlKey || event.metaKey
  
  // Ctrl+Shift+C: Copy as JSON
  if (isCtrlOrCmd && event.shiftKey && event.key === 'c') {
    event.preventDefault()
    const json = JSON.stringify(getSelectedRows(), null, 2)
    await navigator.clipboard.writeText(json)
  }
  
  // Ctrl+Shift+V: Paste and append
  if (isCtrlOrCmd && event.shiftKey && event.key === 'v') {
    event.preventDefault()
    const pastedRows = await paste()
    if (pastedRows) {
      // Append instead of insert
      data.value = [...data.value, ...pastedRows]
    }
  }
}`
</script>

<style scoped lang="scss">
.clipboard-example {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.2s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
}

.stat-icon {
  font-size: 2.5rem;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #1976d2;
  line-height: 1;
}

.stat-label {
  font-size: 0.875rem;
  color: #666;
  margin-top: 0.25rem;
}

.shortcuts-panel {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  
  h3 {
    margin: 0 0 1rem 0;
    font-size: 1.25rem;
  }
}

.shortcuts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.shortcut-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  backdrop-filter: blur(10px);
  
  kbd {
    padding: 0.25rem 0.5rem;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 4px;
    font-family: monospace;
    font-size: 0.875rem;
    font-weight: 600;
    border: 1px solid rgba(255, 255, 255, 0.3);
  }
  
  span {
    flex: 1;
    font-size: 0.875rem;
  }
}

.grid-wrapper {
  margin-bottom: 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.clipboard-toast {
  position: fixed;
  top: 2rem;
  right: 2rem;
  padding: 1rem 1.5rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  gap: 0.75rem;
  z-index: 10000;
  
  &.toast-success {
    border-left: 4px solid #10b981;
  }
  
  &.toast-info {
    border-left: 4px solid #3b82f6;
  }
  
  &.toast-warning {
    border-left: 4px solid #f59e0b;
  }
}

.toast-icon {
  font-size: 1.5rem;
}

.toast-message {
  font-weight: 500;
  color: #1a1a1a;
}

.clipboard-preview {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-left: 4px solid #8b5cf6;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  
  h3 {
    margin: 0;
    color: #1a1a1a;
  }
}

.btn-clear-clipboard {
  padding: 0.5rem 1rem;
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
  
  &:hover {
    background: #dc2626;
  }
}

.preview-meta {
  display: flex;
  gap: 2rem;
  margin-bottom: 1rem;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 6px;
  font-size: 0.875rem;
  
  strong {
    color: #1a1a1a;
  }
}

.preview-table {
  overflow: auto;
  
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.875rem;
    
    th {
      background: #f3f4f6;
      padding: 0.75rem;
      text-align: left;
      font-weight: 600;
      color: #374151;
      border-bottom: 2px solid #e5e7eb;
    }
    
    td {
      padding: 0.75rem;
      border-bottom: 1px solid #e5e7eb;
    }
  }
}

.preview-more {
  padding: 0.75rem;
  text-align: center;
  color: #666;
  font-style: italic;
  background: #f9fafb;
}

.action-panel {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  
  h3 {
    margin: 0 0 1rem 0;
  }
}

.action-buttons {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: #1976d2;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover:not(:disabled) {
    background: #1565c0;
    transform: translateY(-2px);
  }
  
  &:disabled {
    background: #e5e7eb;
    color: #9ca3af;
    cursor: not-allowed;
  }
}

.btn-icon {
  font-size: 1.25rem;
}

.cell-id {
  font-family: monospace;
  color: #6b7280;
  font-weight: 600;
}

.currency {
  font-weight: 600;
  color: #2e7d32;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.status-active {
  background: #d4edda;
  color: #155724;
}

.status-inactive {
  background: #f8d7da;
  color: #721c24;
}

.status-on-leave {
  background: #fff3cd;
  color: #856404;
}

.features-section {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  
  h3 {
    margin: 0 0 1.5rem 0;
    color: #1a1a1a;
  }
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 8px;
}

.feature-icon {
  color: #10b981;
  font-weight: bold;
  font-size: 1.25rem;
}

.code-section {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.code-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  
  h3 {
    margin: 0;
    color: #1a1a1a;
  }
}

.btn-copy {
  padding: 0.5rem 1rem;
  background: #1976d2;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
  
  &:hover {
    background: #1565c0;
  }
  
  &.copied {
    background: #10b981;
  }
}

.code-tabs {
  display: flex;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.tab-btn {
  padding: 0.75rem 1.5rem;
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  font-weight: 500;
  color: #666;
  transition: all 0.2s;
  
  &:hover {
    color: #1976d2;
  }
  
  &.active {
    color: #1976d2;
    font-weight: 600;
    border-bottom-color: #1976d2;
    background: white;
  }
}

.code-content {
  background: #1e1e1e;
  color: #d4d4d4;
  padding: 1.5rem;
  max-height: 500px;
  overflow: auto;
  
  pre {
    margin: 0;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 0.875rem;
    line-height: 1.6;
    
    code {
      display: block;
      white-space: pre-wrap;
    }
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: all 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
</style>
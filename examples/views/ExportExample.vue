<template>
  <div class="example">
    <div class="example-header">
      <h2>📤 Export Example</h2>
      <p>Export grid data to CSV, Excel, PDF, and JSON with full customization</p>
    </div>

    <div class="export-stats">
      <div class="stat-card card-csv">
        <div class="stat-icon">📄</div>
        <div class="stat-content">
          <div class="stat-label">CSV Exports</div>
          <div class="stat-value">{{ exportCounts.csv }}</div>
        </div>
      </div>
      <div class="stat-card card-pdf">
        <div class="stat-icon">📕</div>
        <div class="stat-content">
          <div class="stat-label">PDF Exports</div>
          <div class="stat-value">{{ exportCounts.pdf }}</div>
        </div>
      </div>
      <div class="stat-card card-json">
        <div class="stat-icon">📦</div>
        <div class="stat-content">
          <div class="stat-label">JSON Exports</div>
          <div class="stat-value">{{ exportCounts.json }}</div>
        </div>
      </div>
      <div class="stat-card card-excel">
        <div class="stat-icon">📗</div>
        <div class="stat-content">
          <div class="stat-label">Excel Exports</div>
          <div class="stat-value">{{ exportCounts.excel }}</div>
        </div>
      </div>
    </div>

    <div class="control-section">
      <h3>🎯 Export Controls</h3>
      
      <div class="export-info">
        <div class="info-badge">
          <strong>Total Rows:</strong> {{ employees.length }}
        </div>
        <div class="info-badge">
          <strong>Selected:</strong> {{ selectedCount }}
        </div>
        <div class="info-badge">
          <strong>Filtered:</strong> {{ filteredCount }}
        </div>
      </div>

      <div class="instructions">
        <p>
          💡 <strong>How to export:</strong> Use the <strong>Export</strong> button in the grid toolbar 
          to export data in various formats. You can also filter, search, or select specific rows before exporting.
        </p>
      </div>

      <div class="custom-export-section">
        <h4>📋 Programmatic Export (Custom Options)</h4>
        <div class="custom-export-buttons">
          <button @click="exportAllToCSV" class="export-btn btn-csv">
            📄 Export All to CSV
          </button>
          <button @click="exportSelectedToPDF" class="export-btn btn-pdf" :disabled="selectedCount === 0">
            📕 Export Selected to PDF ({{ selectedCount }})
          </button>
          <button @click="exportVisibleToJSON" class="export-btn btn-json">
            📦 Export Visible to JSON
          </button>
          <button @click="exportWithCustomConfig" class="export-btn btn-excel">
            📗 Export with Custom Config
          </button>
        </div>
      </div>
    </div>

    <div class="grid-wrapper">
      <TSDataGrid
        ref="gridRef"
        :columns="columns"
        :data-source="dataSource"
        key-field="id"
        :allow-export="true"
        :allow-selection="true"
        :selection-mode="selectionMode"
        :allow-filtering="true"
        :allow-sorting="true"
        :show-search="true"
        :page-size="15"
        :max-height="500"
        @selection-changed="handleSelectionChanged"
        @export="handleToolbarExport"
      />
    </div>

    <Transition name="fade">
      <div v-if="exportHistory.length > 0" class="export-history">
        <div class="history-header">
          <h3>📜 Export History (Last {{ Math.min(exportHistory.length, 10) }})</h3>
          <button @click="clearHistory" class="clear-btn">Clear</button>
        </div>
        <div class="history-list">
          <div
            v-for="(item, index) in exportHistory.slice(0, 10)"
            :key="index"
            class="history-item"
            :class="`history-item--${item.format}`"
          >
            <div class="history-icon">{{ getFormatIcon(item.format) }}</div>
            <div class="history-details">
              <div class="history-format">{{ item.format.toUpperCase() }}</div>
              <div class="history-info">
                {{ item.rows }} rows • {{ item.columns }} columns
                <span v-if="item.config.title"> • {{ item.config.title }}</span>
              </div>
            </div>
            <div class="history-meta">
              <div class="history-size">{{ formatBytes(item.size) }}</div>
              <div class="history-time">{{ item.time }}</div>
            </div>
          </div>
        </div>
      </div>
    </Transition>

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
      <h3>✨ Export Features</h3>
      <div class="features-grid">
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span><strong>Multiple Formats</strong> - CSV, Excel, PDF, JSON</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span><strong>Toolbar Integration</strong> - Built-in export dropdown</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span><strong>Programmatic Export</strong> - Custom export functions</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span><strong>Filtered Data</strong> - Export only filtered/searched rows</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span><strong>Selected Rows</strong> - Export only selected data</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span><strong>Custom Headers</strong> - Include/exclude headers</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span><strong>PDF Options</strong> - Portrait/landscape, page numbers</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span><strong>Auto Download</strong> - Automatic file download</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span><strong>Column Formatting</strong> - Apply formatters during export</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span><strong>Export Events</strong> - Track export start/completion</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import TSDataGrid from '../../src/components/TSDataGrid.vue'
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
  ActiveFilter,
  ExportConfig,
  ExportFormat,
  PDFOrientation
} from '../../src/types'

const gridRef = ref()
const employees = ref([...mockEmployees.slice(0, 50)])
const selectedCount = ref(0)
const filteredCount = ref(employees.value.length)
const copied = ref(false)

const exportCounts = ref({
  csv: 0,
  pdf: 0,
  json: 0,
  excel: 0
})

const exportHistory = ref<Array<{
  format: string
  rows: number
  columns: number
  size: number
  time: string
  config: ExportConfig
}>>([])

// ===== SELECTION MODE =====
const selectionMode: SelectionMode = {
  mode: SelectionModeType.Multiple,
  checkboxes: true
}

const columns: ColumnDefinition[] = [
  { field: 'id', title: 'ID', width: 70, type: ColumnType.Number },
  { field: 'name', title: 'Full Name', width: 180, type: ColumnType.String },
  { field: 'email', title: 'Email', width: 220, type: ColumnType.String },
  { field: 'department', title: 'Department', width: 130, type: ColumnType.String },
  { field: 'position', title: 'Position', width: 150, type: ColumnType.String },
  { 
    field: 'salary', 
    title: 'Salary', 
    width: 120, 
    type: ColumnType.Number,
    formatter: (value) => value ? `$${Number(value).toLocaleString()}` : '$0'
  },
  { 
    field: 'hireDate', 
    title: 'Hire Date', 
    width: 120, 
    type: ColumnType.Date,
    formatter: (value) => value ? new Date(value).toLocaleDateString() : ''
  },
  { field: 'status', title: 'Status', width: 100, type: ColumnType.String },
  { field: 'country', title: 'Country', width: 110, type:  ColumnType.String },
]

const dataSource: DataSourceConfig = {
  type: DataSourceType.Local,
  data: employees.value,
}

const handleSelectionChanged = (rows: any[]) => {
  selectedCount.value = rows.length
}

// ✅ Handle toolbar export button
const handleToolbarExport = (format: string) => {
  console.log('📤 Toolbar export triggered:', format)
  // The grid handles this automatically via useExport composable
  // We just track it in history via the exposed exportData method
}

// ✅ Programmatic exports using grid's exposed methods
const exportAllToCSV = () => {
  const data = gridRef.value?.getData() || []
  const config: ExportConfig = {
    format: ExportFormat.CSV,
    fileName: `employees-all-${Date.now()}`,
    includeHeaders: true,
    delimiter: ',',
  }
  
  performExport(data, config)
}

const exportSelectedToPDF = () => {
  const selectedRows = gridRef.value?.getSelectedRows() || []
  if (selectedRows.length === 0) {
    alert('⚠️ Please select rows to export')
    return
  }

  const config: ExportConfig = {
    format: ExportFormat.PDF,
    fileName: `employees-selected-${Date.now()}`,
    includeHeaders: true,
    title: `Selected Employees (${selectedRows.length} rows)`,
    orientation: PDFOrientation.Landscape,
    pageNumbers: true,
  }

  performExport(selectedRows, config)
}

const exportVisibleToJSON = () => {
  // Get processed (filtered/sorted) data
  const data = gridRef.value?.getProcessedData() || []
  const config: ExportConfig = {
    format: ExportFormat.JSON,
    fileName: `employees-visible-${Date.now()}`,
  }

  performExport(data, config)
}

const exportWithCustomConfig = () => {
  const data = gridRef.value?.getData() || []
  const config: ExportConfig = {
    format: ExportFormat.Excel,
    fileName: `employees-report-${Date.now()}`,
    includeHeaders: true,
    title: 'Employee Directory Report',
    orientation: PDFOrientation.Landscape,
    pageNumbers: true,
    headerColor: [41, 128, 185], // Custom blue
    fontSize: 9,
  }

  performExport(data, config)
}

// ✅ Perform export using grid's exportData method
const performExport = (data: any[], config: ExportConfig) => {
  // Use the grid's exportData composable directly
  gridRef.value?.exportData(config.format)
  
  // Track in history
  trackExport(data.length, columns.length, config)
}

const trackExport = (rows: number, cols: number, config: ExportConfig) => {
  exportCounts.value[config.format as keyof typeof exportCounts.value]++
  
  exportHistory.value.unshift({
    format: config.format,
    rows,
    columns: cols,
    size: rows * cols * 50, // Estimated
    time: new Date().toLocaleTimeString(),
    config,
  })

  if (exportHistory.value.length > 20) {
    exportHistory.value.pop()
  }
}

const clearHistory = () => {
  exportHistory.value = []
}

const getFormatIcon = (format: string) => {
  const icons: Record<string, string> = {
    csv: '📄',
    pdf: '📕',
    json: '📦',
    excel: '📗'
  }
  return icons[format] || '📄'
}

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const codeExample = `<TSDataGrid
  ref="gridRef"
  :columns="columns"
  :data-source="dataSource"
  :allow-export="true"
  :allow-selection="true"
  :selection-mode="{ mode: 'multiple', checkboxes: true }"
  @export="handleExport"
/>

<script setup>
import { ref } from 'vue'
import type { ExportConfig } from '@/types'

const gridRef = ref()

// ✅ Use toolbar export (automatic)
// Just enable :allow-export="true"

// ✅ Programmatic export - All data
const exportAllToCSV = () => {
  const data = gridRef.value?.getData() || []
  gridRef.value?.exportData('csv')
}

// ✅ Export selected rows only
const exportSelected = () => {
  const selected = gridRef.value?.getSelectedRows() || []
  // Export selected data with custom config
  gridRef.value?.exportData('pdf')
}

// ✅ Export with custom configuration
const exportCustom = () => {
  const config: ExportConfig = {
    format: 'pdf',
    fileName: 'custom-report',
    title: 'Employee Report',
    orientation: 'landscape',
    pageNumbers: true,
    includeHeaders: true
  }
  // Use the export composable with custom config
}

// ✅ Available formats: 'csv' | 'excel' | 'pdf' | 'json'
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
@import '../styles/export.scss';

</style>
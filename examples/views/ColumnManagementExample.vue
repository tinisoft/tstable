<template>
  <div class="example">
    <div class="example-header">
      <h2>🔧 Column Management Example</h2>
      <p>Show/hide columns, reorder, resize, lock, and persist column preferences</p>
    </div>

    <!-- Stats -->
    <div class="example-info">
      <div class="info-card">
        <div class="info-icon">📊</div>
        <div class="info-content">
          <div class="info-title">{{ stats.totalColumns }}</div>
          <div class="info-subtitle">Total Columns</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">👁️</div>
        <div class="info-content">
          <div class="info-title">{{ stats.visibleColumns }}</div>
          <div class="info-subtitle">Visible</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">🔒</div>
        <div class="info-content">
          <div class="info-title">{{ stats.lockedColumns }}</div>
          <div class="info-subtitle">Locked</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">📏</div>
        <div class="info-content">
          <div class="info-title">{{ stats.totalWidth }}px</div>
          <div class="info-subtitle">Total Width</div>
        </div>
      </div>
    </div>

    <!-- Quick Actions Controls -->
    <div class="column-controls">
      <div class="controls-section">
        <h3>🎯 Quick Column Visibility</h3>
        <div class="action-buttons">
          <button @click="showAllColumns" class="action-btn show-all">
            <span class="action-icon">👁️</span>
            Show All Columns
          </button>
          <button @click="hideOptionalColumns" class="action-btn hide-optional">
            <span class="action-icon">👁️‍🗨️</span>
            Hide Optional
          </button>
          <button @click="showEssentialOnly" class="action-btn show-essential">
            <span class="action-icon">⭐</span>
            Essential Only
          </button>
          <button @click="resetToDefault" class="action-btn reset">
            <span class="action-icon">↺</span>
            Reset to Default
          </button>
        </div>
      </div>

      <div class="controls-section">
        <h3>📏 Column Width Management</h3>
        <div class="action-buttons">
          <button @click="autoSizeAll" class="action-btn auto-size">
            <span class="action-icon">📐</span>
            Auto-Size All
          </button>
          <button @click="resetWidths" class="action-btn reset-width">
            <span class="action-icon">📏</span>
            Reset Widths
          </button>
          <button @click="makeNarrow" class="action-btn narrow">
            <span class="action-icon">⬅️</span>
            Make Narrow
          </button>
          <button @click="makeWide" class="action-btn wide">
            <span class="action-icon">➡️</span>
            Make Wide
          </button>
        </div>
      </div>
    </div>

    <!-- Active Column Configuration Display -->
    <Transition name="fade">
      <div v-if="visibleColumnsList.length > 0" class="active-columns-panel">
        <div class="panel-header">
          <h3>👁️ Visible Columns ({{ visibleColumnsList.length }})</h3>
          <span class="column-count">Total Width: {{ stats.totalWidth }}px</span>
        </div>
        <div class="columns-list">
          <div 
            v-for="(col, index) in visibleColumnsList" 
            :key="col.field" 
            class="column-card"
            :class="{ 'column-card--locked': col.locked }"
          >
            <div class="column-index">{{ index + 1 }}</div>
            <div class="column-info">
              <div class="column-title">
                {{ col.title }}
                <span v-if="col.locked" class="locked-badge">🔒 Locked</span>
              </div>
              <div class="column-details">
                <span class="detail-item">Field: <code>{{ col.field }}</code></span>
                <span class="detail-item">Type: <span class="type-badge">{{ col.type || 'string' }}</span></span>
                <span class="detail-item">Width: <strong>{{ getColumnWidth(col.field) }}px</strong></span>
              </div>
            </div>
            <div class="column-actions">
              <button 
                v-if="!col.locked" 
                @click="hideColumn(col.field)" 
                class="btn-hide"
                title="Hide column"
              >
                👁️‍🗨️
              </button>
              <button 
                @click="autoSizeColumn(col.field)" 
                class="btn-auto-size"
                title="Auto-size column"
              >
                📐
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Hidden Columns -->
    <Transition name="fade">
      <div v-if="hiddenColumnsList.length > 0" class="hidden-columns-panel">
        <div class="panel-header">
          <h3>👁️‍🗨️ Hidden Columns ({{ hiddenColumnsList.length }})</h3>
          <button @click="showAllColumns" class="btn-show-all">Show All</button>
        </div>
        <div class="hidden-chips">
          <button
            v-for="col in hiddenColumnsList"
            :key="col.field"
            @click="showColumn(col.field)"
            class="hidden-chip"
          >
            {{ col.title }}
            <span class="chip-icon">➕</span>
          </button>
        </div>
      </div>
    </Transition>

    <!-- Instructions -->
    <div class="instructions-panel">
      <h3>💡 How to Manage Columns</h3>
      <div class="instructions-grid">
        <div class="instruction-item">
          <span class="instruction-number">1</span>
          <div class="instruction-content">
            <strong>Show/Hide</strong>
            <p>Click the <strong>"Columns"</strong> button in the toolbar to open the column chooser modal.</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">2</span>
          <div class="instruction-content">
            <strong>Reorder</strong>
            <p>Drag column headers in the grid or drag items in the column chooser to reorder.</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">3</span>
          <div class="instruction-content">
            <strong>Resize</strong>
            <p>Drag the column edge in the header to resize. Double-click to auto-fit content.</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">4</span>
          <div class="instruction-content">
            <strong>Search</strong>
            <p>Use the search box in the column chooser to filter columns by name.</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">5</span>
          <div class="instruction-content">
            <strong>Quick Actions</strong>
            <p>Use buttons above to quickly show/hide groups of columns or adjust widths.</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">6</span>
          <div class="instruction-content">
            <strong>Persistence</strong>
            <p>Your column preferences are saved automatically and restored on page reload.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Resize & Reorder Demo -->
<div class="resize-reorder-demo">
  <h3>🎯 Interactive Demo</h3>
  <div class="demo-grid">
    <div class="demo-card">
      <h4>📏 Column Resizing</h4>
      <ul class="demo-list">
        <li>
          <span class="demo-icon">🖱️</span>
          <span>Hover over column edge to see resize handle</span>
        </li>
        <li>
          <span class="demo-icon">↔️</span>
          <span>Drag to resize column width</span>
        </li>
        <li>
          <span class="demo-icon">⏸️</span>
          <span>Double-click edge to auto-fit content</span>
        </li>
        <li>
          <span class="demo-icon">⚠️</span>
          <span>Min/max width constraints apply</span>
        </li>
      </ul>
    </div>

    <div class="demo-card">
      <h4>🔄 Column Reordering</h4>
      <ul class="demo-list">
        <li>
          <span class="demo-icon">🖱️</span>
          <span>Grab column header's drag handle (☰)</span>
        </li>
        <li>
          <span class="demo-icon">↔️</span>
          <span>Drag to new position</span>
        </li>
        <li>
          <span class="demo-icon">📍</span>
          <span>Blue line shows drop position</span>
        </li>
        <li>
          <span class="demo-icon">🔒</span>
          <span>Locked columns cannot be moved</span>
        </li>
      </ul>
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
        
        :allow-column-reordering="true"
        :allow-column-resizing="true"
        :show-column-chooser="true"
        
        :allow-sorting="true"
        :allow-filtering="true"
        :allow-paging="true"
        :show-pagination="true"
        :page-size="15"
        
        :show-toolbar="true"
        :show-search="true"
        
        :max-height="500"
        
        state-key="column-management-example"
        
        @column-visibility-changed="handleColumnVisibilityChanged"
        @column-reordered="handleColumnReordered"
        @column-resized="handleColumnResized"
        @data-loaded="handleDataLoaded"
      />
    </div>

    <!-- Column Details -->
    <div class="column-details">
      <h3>📊 Column Configuration Details</h3>
      
      <div class="details-grid">
        <div class="detail-card">
          <h4>🎯 Column Features</h4>
          <ul class="feature-list">
            <li>
              <strong>Visibility Toggle:</strong> Show/hide individual columns
            </li>
            <li>
              <strong>Drag & Drop Reorder:</strong> Change column order
            </li>
            <li>
              <strong>Resize:</strong> Drag column edge or double-click to auto-fit
            </li>
            <li>
              <strong>Lock Columns:</strong> Prevent hiding critical columns
            </li>
            <li>
              <strong>Search Columns:</strong> Filter column list by name
            </li>
            <li>
              <strong>State Persistence:</strong> Remember preferences
            </li>
          </ul>
        </div>

        <div class="detail-card">
          <h4>📋 Column Types</h4>
          <div class="type-examples">
            <div class="type-item">
              <span class="type-badge">string</span>
              <span>Text columns (Name, Email, Position)</span>
            </div>
            <div class="type-item">
              <span class="type-badge">number</span>
              <span>Numeric columns (ID, Salary, Age)</span>
            </div>
            <div class="type-item">
              <span class="type-badge">date</span>
              <span>Date columns (Hire Date, Birth Date)</span>
            </div>
            <div class="type-item">
              <span class="type-badge">boolean</span>
              <span>Boolean columns (Active, Verified)</span>
            </div>
          </div>
        </div>

        <div class="detail-card">
          <h4>🔒 Locked Columns</h4>
          <p>Columns marked with <code>locked: true</code> cannot be hidden or reordered. This ensures critical data remains visible.</p>
          <div class="locked-list">
            <span 
              v-for="col in columns.filter(c => c.locked)" 
              :key="col.field"
              class="locked-chip"
            >
              🔒 {{ col.title }}
            </span>
          </div>
        </div>

        <div class="detail-card">
          <h4>💾 State Persistence</h4>
          <p>Column preferences are saved to <code>localStorage</code> and restored automatically:</p>
          <ul class="feature-list">
            <li>Column visibility (show/hide)</li>
            <li>Column order (reordering)</li>
            <li>Column widths (resizing)</li>
            <li>Sort order (if sorting enabled)</li>
          </ul>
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
      <h3>✨ Column Management Features</h3>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon">👁️</div>
          <div class="feature-title">Show/Hide</div>
          <div class="feature-desc">Toggle column visibility with checkboxes</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🔄</div>
          <div class="feature-title">Reorder</div>
          <div class="feature-desc">Drag & drop columns to change order</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📏</div>
          <div class="feature-title">Resize</div>
          <div class="feature-desc">Drag column edge or auto-fit content</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🔒</div>
          <div class="feature-title">Lock</div>
          <div class="feature-desc">Prevent hiding critical columns</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🔍</div>
          <div class="feature-title">Search</div>
          <div class="feature-desc">Filter columns in chooser modal</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">💾</div>
          <div class="feature-title">Persist</div>
          <div class="feature-desc">Save preferences to localStorage</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📐</div>
          <div class="feature-title">Auto-Size</div>
          <div class="feature-desc">Auto-fit columns to content</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">↺</div>
          <div class="feature-title">Reset</div>
          <div class="feature-desc">Restore default configuration</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🎨</div>
          <div class="feature-title">Styling</div>
          <div class="feature-desc">Custom CSS classes per column</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">⚡</div>
          <div class="feature-title">Performance</div>
          <div class="feature-desc">Efficient rendering of many columns</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📱</div>
          <div class="feature-title">Responsive</div>
          <div class="feature-desc">Mobile-friendly column chooser</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🎯</div>
          <div class="feature-title">API</div>
          <div class="feature-desc">Programmatic column control</div>
        </div>
      </div>
    </div>

    <!-- Important Notes -->
    <div class="limitations-panel">
      <h3>⚠️ Important Notes</h3>
      <ul class="limitations-list">
        <li>
          <strong>Locked Columns:</strong> Set <code>locked: true</code> on column definitions to prevent hiding. Locked columns cannot be reordered.
        </li>
        <li>
          <strong>Minimum Visible:</strong> At least one column must remain visible. The grid prevents hiding all columns.
        </li>
        <li>
          <strong>Column Chooser:</strong> Enable with <code>:show-column-chooser="true"</code> prop. Button appears in toolbar.
        </li>
        <li>
          <strong>Drag to Reorder:</strong> Set <code>:allow-column-reordering="true"</code> to enable drag & drop column reordering in the grid header.
        </li>
        <li>
          <strong>Resize Columns:</strong> Set <code>:allow-column-resizing="true"</code> to enable resizing by dragging column edges.
        </li>
        <li>
          <strong>State Persistence:</strong> Use <code>state-key="unique-key"</code> prop to enable automatic saving/loading of column preferences.
        </li>
        <li>
          <strong>Auto-Size:</strong> Double-click column edge or use <code>gridRef.autoSizeColumn('fieldName')</code> to fit content.
        </li>
        <li>
          <strong>Width Constraints:</strong> Set <code>minWidth</code> and <code>maxWidth</code> on columns to limit resizing range.
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { mockEmployees } from '../data/mockData'
import { Alignment, ColumnType, DataSourceType, type ColumnDefinition, type DataSourceConfig } from '../../src/types'
import TSDataGrid from '../../src/components/TSDataGrid.vue'

// ===== DATA =====
const employees = mockEmployees.slice(0, 50)
const gridRef = ref<InstanceType<typeof TSDataGrid>>()
const copied = ref(false)
const activeTab = ref('basic')

// ===== STATS =====
const stats = ref({
  totalColumns: 0,
  visibleColumns: 0,
  lockedColumns: 0,
  totalWidth: 0,
})

// ===== COLUMNS (MORE COLUMNS FOR DEMO) =====
const columns: ColumnDefinition[] = [
  { 
    field: 'id', 
    title: 'Employee ID', 
    width: 100, 
    type: ColumnType.Number, 
    locked: true,  // ✅ Cannot hide
    sortable: true,
    filterable: true,
    alignment: Alignment.Right
  },
  { 
    field: 'name', 
    title: 'Full Name', 
    width: 200, 
    sortable: true,
    filterable: true,
    searchable: true,
    locked: true  // ✅ Cannot hide
  },
  { 
    field: 'email', 
    title: 'Email Address', 
    width: 250, 
    sortable: true,
    filterable: true,
    searchable: true,
    visible: true
  },
  { 
    field: 'phone', 
    title: 'Phone Number', 
    width: 140, 
    sortable: true,
    filterable: true,
    visible: false  // ✅ Hidden by default
  },
  { 
    field: 'department', 
    title: 'Department', 
    width: 150, 
    sortable: true,
    filterable: true,
    groupable: true
  },
  { 
    field: 'position', 
    title: 'Job Position', 
    width: 180, 
    sortable: true,
    filterable: true
  },
  { 
    field: 'salary', 
    title: 'Annual Salary', 
    width: 140, 
    type: ColumnType.Number, 
    alignment: Alignment.Right,
    sortable: true,
    filterable: true,
    formatter: (value) => `$${value?.toLocaleString() || 0}`
  },
  { 
    field: 'hireDate', 
    title: 'Hire Date', 
    width: 130, 
    type: ColumnType.Date, 
    sortable: true,
    filterable: true,
    formatter: (value) => value ? new Date(value).toLocaleDateString() : ''
  },
  { 
    field: 'status', 
    title: 'Employment Status', 
    width: 140, 
    sortable: true,
    filterable: true
  },
  { 
    field: 'age', 
    title: 'Age', 
    width: 80, 
    type: ColumnType.Number, 
    alignment: Alignment.Right,
    sortable: true,
    filterable: true,
    visible: false  // ✅ Hidden by default
  },
  { 
    field: 'city', 
    title: 'City', 
    width: 130, 
    sortable: true,
    filterable: true,
    visible: false  // ✅ Hidden by default
  },
  { 
    field: 'country', 
    title: 'Country', 
    width: 120, 
    sortable: true,
    filterable: true,
    visible: false  // ✅ Hidden by default
  },
]

const dataSource: DataSourceConfig = {
  type: DataSourceType.Local,
  data: employees,
}

// ===== COMPUTED =====
const visibleColumnsList = computed(() => {
  const visible = gridRef.value?.getVisibleColumns() || []
  return visible
})

const hiddenColumnsList = computed(() => {
  const allCols = columns
  const visibleFields = visibleColumnsList.value.map(c => c.field)
  return allCols.filter(c => !visibleFields.includes(c.field) && !c.locked)
})

// ===== METHODS =====
const updateStats = () => {
  const visible = gridRef.value?.getVisibleColumns() || []
  const locked = columns.filter(c => c.locked).length
  const totalWidth = visible.reduce((sum, col) => {
    const width = getColumnWidth(col.field)
    return sum + (width || col.width || 150)
  }, 0)

  stats.value = {
    totalColumns: columns.length,
    visibleColumns: visible.length,
    lockedColumns: locked,
    totalWidth: Math.round(totalWidth)
  }
}

const getColumnWidth = (field: string): number => {
  return gridRef.value?.getColumnWidth(field) || 150
}

const showAllColumns = () => {
  columns.forEach(col => {
    if (!col.locked) {
      gridRef.value?.showColumn(col.field)
    }
  })
  updateStats()
}

const hideOptionalColumns = () => {
  const optionalFields = ['phone', 'age', 'city', 'country']
  optionalFields.forEach(field => {
    gridRef.value?.hideColumn(field)
  })
  updateStats()
}

const showEssentialOnly = () => {
  const essentialFields = ['id', 'name', 'email', 'department', 'position', 'salary']
  columns.forEach(col => {
    if (!essentialFields.includes(col.field) && !col.locked) {
      gridRef.value?.hideColumn(col.field)
    } else if (essentialFields.includes(col.field)) {
      gridRef.value?.showColumn(col.field)
    }
  })
  updateStats()
}

const resetToDefault = () => {
  // Reset to initial column visibility
  columns.forEach(col => {
    if (col.visible !== false && !col.locked) {
      gridRef.value?.showColumn(col.field)
    } else if (col.visible === false && !col.locked) {
      gridRef.value?.hideColumn(col.field)
    }
  })
  
  // Reset widths
  gridRef.value?.resetColumnWidths()
  updateStats()
}

const autoSizeAll = () => {
  gridRef.value?.autoSizeAllColumns()
  setTimeout(updateStats, 100)
}

const resetWidths = () => {
  gridRef.value?.resetColumnWidths()
  setTimeout(updateStats, 100)
}

const makeNarrow = () => {
  visibleColumnsList.value.forEach(col => {
    const currentWidth = getColumnWidth(col.field)
    const newWidth = Math.max(80, currentWidth * 0.8)
    gridRef.value?.setColumnWidth(col.field, newWidth)
  })
  setTimeout(updateStats, 100)
}

const makeWide = () => {
  visibleColumnsList.value.forEach(col => {
    const currentWidth = getColumnWidth(col.field)
    const newWidth = Math.min(400, currentWidth * 1.2)
    gridRef.value?.setColumnWidth(col.field, newWidth)
  })
  setTimeout(updateStats, 100)
}

const showColumn = (field: string) => {
  gridRef.value?.showColumn(field)
  updateStats()
}

const hideColumn = (field: string) => {
  gridRef.value?.hideColumn(field)
  updateStats()
}

const autoSizeColumn = (field: string) => {
  gridRef.value?.autoSizeColumn(field)
  setTimeout(updateStats, 100)
}

// ===== EVENT HANDLERS =====
const handleColumnVisibilityChanged = (visibleFields: string[]) => {
  console.log('👁️ Column visibility changed:', visibleFields)
  updateStats()
}

const handleColumnReordered = (order: string[]) => {
  console.log('🔄 Columns reordered:', order)
  updateStats()
}

const handleColumnResized = (column: ColumnDefinition, width: number) => {
  console.log('📏 Column resized:', column.field, width)
  updateStats()
}

const handleDataLoaded = (data: any[]) => {
  console.log('📊 Data loaded:', data.length)
  updateStats()
}

// ===== CODE EXAMPLES =====
const codeTabs = [
  { id: 'basic', label: 'Basic Setup' },
  { id: 'columns', label: 'Column Config' },
  { id: 'api', label: 'Programmatic API' },
  { id: 'events', label: 'Events' }
]

const codeExamples = {
  basic: `<template>
  <TSDataGrid
    ref="gridRef"
    :columns="columns"
    :data-source="dataSource"
    key-field="id"
    
    <!-- ✅ Enable Column Features -->
    :allow-column-reordering="true"
    :allow-column-resizing="true"
    :show-column-chooser="true"
    
    <!-- ✅ State Persistence -->
    state-key="my-grid-columns"
    
    <!-- ✅ Events -->
    @column-visibility-changed="handleVisibilityChanged"
    @column-reordered="handleReordered"
    @column-resized="handleResized"
  />
</template>

<script setup>
import { ref } from 'vue'
import TSDataGrid from '@/components/TSDataGrid.vue'

const gridRef = ref()

// ✅ Event handlers
const handleVisibilityChanged = (visibleFields: string[]) => {
  console.log('Visible columns:', visibleFields)
}

const handleReordered = (order: string[]) => {
  console.log('New order:', order)
}

const handleResized = (column, width) => {
  console.log(\`\${column.field} resized to \${width}px\`)
}
<\/script>`,

  columns: `import type { ColumnDefinition } from 'tsdatagrid'

const columns: ColumnDefinition[] = [
  // ✅ LOCKED COLUMN (cannot hide or reorder)
  {
    field: 'id',
    title: 'ID',
    width: 80,
    locked: true,           // ✅ Prevents hiding
    sortable: true
  },
  
  // ✅ VISIBLE BY DEFAULT
  {
    field: 'name',
    title: 'Name',
    width: 200,
    visible: true,          // Default, can omit
    sortable: true,
    filterable: true,
    resizable: true,        // ✅ Allow resizing
    reorderable: true       // ✅ Allow reordering
  },
  
  // ✅ HIDDEN BY DEFAULT
  {
    field: 'phone',
    title: 'Phone',
    width: 140,
    visible: false,         // ✅ Starts hidden
    sortable: true
  },
  
  // ✅ WITH WIDTH CONSTRAINTS
  {
    field: 'email',
    title: 'Email',
    width: 250,
    minWidth: 150,          // ✅ Cannot resize below
    maxWidth: 400,          // ✅ Cannot resize above
    sortable: true
  },
  
  // ✅ WITH ALIGNMENT
  {
    field: 'salary',
    title: 'Salary',
    width: 130,
    type: 'number',
    alignment: 'right',     // ✅ Auto right-align
    formatter: (value) => \`$\${value?.toLocaleString()}\`
  },
  
  // ✅ NON-RESIZABLE
  {
    field: 'actions',
    title: 'Actions',
    width: 100,
    resizable: false,       // ✅ Cannot resize
    reorderable: false,     // ✅ Cannot reorder
    sortable: false,
    filterable: false
  },
  
  // ✅ WITH CUSTOM CSS
  {
    field: 'status',
    title: 'Status',
    width: 120,
    cssClass: 'status-column',
    cellCssClass: (row) => {
      return \`status-\${row.status.toLowerCase()}\`
    }
  }
]

// ✅ IMPORTANT NOTES:
// - locked: true → Cannot hide, always visible, cannot reorder
// - visible: false → Starts hidden, user can show via column chooser
// - minWidth/maxWidth → Limits resize range
// - resizable: false → Prevents resizing
// - reorderable: false → Prevents reordering`,

  api: `// ===== COLUMN MANAGEMENT API =====

const gridRef = ref<InstanceType<typeof TSDataGrid>>()

// ===== SHOW/HIDE COLUMNS =====
gridRef.value?.showColumn('email')      // Show specific column
gridRef.value?.hideColumn('phone')      // Hide specific column

gridRef.value?.getVisibleColumns()      // Get array of visible columns
gridRef.value?.getColumnOrder()         // Get current column order

// ✅ Show multiple columns
['email', 'phone', 'city'].forEach(field => {
  gridRef.value?.showColumn(field)
})

// ===== COLUMN WIDTH =====
gridRef.value?.setColumnWidth('name', 250)  // Set width to 250px
gridRef.value?.getColumnWidth('name')       // Get current width

gridRef.value?.autoSizeColumn('name')       // Auto-fit to content
gridRef.value?.autoSizeAllColumns()         // Auto-fit all columns
gridRef.value?.resetColumnWidths()          // Reset to default widths

// ===== COLUMN ORDER =====
gridRef.value?.setColumnOrder(['id', 'name', 'email', ...])
gridRef.value?.reorderColumn(0, 2)          // Move first column to 3rd position

// ===== BULK OPERATIONS =====

// Show only essential columns
const essentialFields = ['id', 'name', 'email', 'department']
const allColumns = columns

allColumns.forEach(col => {
  if (essentialFields.includes(col.field)) {
    gridRef.value?.showColumn(col.field)
  } else if (!col.locked) {
    gridRef.value?.hideColumn(col.field)
  }
})

// Make all columns narrow
const visibleCols = gridRef.value?.getVisibleColumns() || []
visibleCols.forEach(col => {
  const currentWidth = gridRef.value?.getColumnWidth(col.field) || 150
  gridRef.value?.setColumnWidth(col.field, currentWidth * 0.8)
})

// Auto-size all visible columns
gridRef.value?.autoSizeAllColumns()

// Reset everything to defaults
gridRef.value?.resetColumnWidths()
columns.forEach(col => {
  if (col.visible !== false) {
    gridRef.value?.showColumn(col.field)
  } else if (!col.locked) {
    gridRef.value?.hideColumn(col.field)
  }
})

// ===== PROGRAMMATIC COLUMN CHOOSER =====
// The column chooser modal is opened by user clicking toolbar button
// But you can detect changes via events:

const handleColumnVisibilityChanged = (visibleFields: string[]) => {
  console.log('Now visible:', visibleFields)
  
  // Update your UI
  updateColumnStats()
  
  // Persist to backend if needed
  saveUserPreferences({ visibleColumns: visibleFields })
}`,

  events: `<template>
  <TSDataGrid
    @column-visibility-changed="handleVisibilityChanged"
    @column-reordered="handleReordered"
    @column-resized="handleResized"
  />
</template>

<script setup>
import type { ColumnDefinition } from 'tsdatagrid'

// ✅ Column visibility changed
// Fired when user shows/hides columns via column chooser
const handleVisibilityChanged = (visibleFields: string[]) => {
  console.log('Visible columns:', visibleFields)
  // visibleFields: ['id', 'name', 'email', 'department', ...]
  
  // Update your stats
  stats.value.visibleCount = visibleFields.length
  
  // Persist to backend
  await api.saveUserPreferences({
    visibleColumns: visibleFields
  })
}

// ✅ Columns reordered
// Fired when user drags column headers or reorders in chooser
const handleReordered = (order: string[]) => {
  console.log('New column order:', order)
  // order: ['id', 'name', 'email', ...]
  
  // Save to backend
  await api.saveColumnOrder(order)
}

// ✅ Column resized
// Fired when user drags column edge
const handleResized = (column: ColumnDefinition, width: number) => {
  console.log(\`Column "\${column.field}" resized to \${width}px\`)
  
  // Update stats
  recalculateTotalWidth()
  
  // Save to backend
  await api.saveColumnWidth(column.field, width)
}

// ✅ USAGE: React to changes
watch(visibleFields, (newFields) => {
  if (newFields.length < 3) {
    alert('Show at least 3 columns for best experience')
  }
})

// ✅ USAGE: Sync with backend on change
const handleVisibilityChanged = async (visibleFields: string[]) => {
  try {
    await api.saveUserPreferences({
      gridId: 'employees-grid',
      visibleColumns: visibleFields,
      timestamp: new Date()
    })
    toast.success('Column preferences saved')
  } catch (error) {
    console.error('Failed to save preferences:', error)
    toast.error('Failed to save preferences')
  }
}
<\/script>`
}

const currentCode = computed(() => {
  return codeExamples[activeTab.value as keyof typeof codeExamples]
})

const copyCode = async () => {
  try {
    await navigator.clipboard.writeText(currentCode.value)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch (err) {
    console.error('Failed to copy:', err)
  }
}

// ===== LIFECYCLE =====
watch([visibleColumnsList, hiddenColumnsList], () => {
  updateStats()
}, { deep: true })

// Initial stats update
setTimeout(updateStats, 500)
</script>

<style scoped lang="scss">
@import '../styles/example.scss';

</style>
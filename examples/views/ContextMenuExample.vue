<template>
  <div class="example">
    <div class="example-header">
      <h2>🖱️ Context Menu Example</h2>
      <p>Right-click on rows, cells, or headers to open context menus with custom actions</p>
    </div>

    <!-- Stats Dashboard -->
    <div class="stats-dashboard">
      <div class="stat-card stat-events">
        <div class="stat-header">
          <div class="stat-icon">📊</div>
          <h4>Menu Events</h4>
        </div>
        <div class="stat-value">{{ menuEvents.length }}</div>
        <div class="stat-details">
          <span class="detail-item">
            <span class="detail-label">Last Action:</span>
            <span class="detail-value">{{ lastAction || 'None' }}</span>
          </span>
        </div>
      </div>

      <div class="stat-card stat-position">
        <div class="stat-header">
          <div class="stat-icon">🎯</div>
          <h4>Last Position</h4>
        </div>
        <div class="stat-value">
          <span v-if="lastMenuPosition">
            {{ lastMenuPosition.x }}, {{ lastMenuPosition.y }}
          </span>
          <span v-else>-</span>
        </div>
        <div class="stat-details">
          <span class="detail-item">
            <span class="detail-label">Context:</span>
            <span class="detail-value">{{ lastMenuContext }}</span>
          </span>
        </div>
      </div>

      <div class="stat-card stat-items">
        <div class="stat-header">
          <div class="stat-icon">📋</div>
          <h4>Menu Items</h4>
        </div>
        <div class="stat-value">{{ menuItemsCount }}</div>
        <div class="stat-details">
          <span class="detail-item">
            <span class="detail-label">Custom Items:</span>
            <span class="detail-value">{{ customMenuEnabled ? 'Enabled' : 'Disabled' }}</span>
          </span>
        </div>
      </div>

      <div class="stat-card stat-selected">
        <div class="stat-header">
          <div class="stat-icon">✅</div>
          <h4>Selected Rows</h4>
        </div>
        <div class="stat-value">{{ selectedRows.length }}</div>
        <div class="stat-details">
          <span class="detail-item">
            <span class="detail-label">Bulk Actions:</span>
            <span class="detail-value success">{{ selectedRows.length > 1 ? 'Available' : 'N/A' }}</span>
          </span>
        </div>
      </div>
    </div>

    <!-- Controls -->
    <div class="controls-section">
      <div class="controls-group">
        <h3>⚙️ Context Menu Settings</h3>
        <div class="settings-grid">
          <label class="setting-item">
            <input type="checkbox" v-model="customMenuEnabled" />
            <span class="setting-label">
              <strong>Enable Custom Menu Items</strong>
              <small>Add custom actions to context menu</small>
            </span>
          </label>
          <label class="setting-item">
            <input type="checkbox" v-model="showRowActions" />
            <span class="setting-label">
              <strong>Show Row Actions</strong>
              <small>Edit, Delete, Copy actions</small>
            </span>
          </label>
          <label class="setting-item">
            <input type="checkbox" v-model="showColumnActions" />
            <span class="setting-label">
              <strong>Show Column Actions</strong>
              <small>Sort, Filter, Group actions</small>
            </span>
          </label>
          <label class="setting-item">
            <input type="checkbox" v-model="showBulkActions" />
            <span class="setting-label">
              <strong>Show Bulk Actions</strong>
              <small>Actions for multiple selected rows</small>
            </span>
          </label>
          <label class="setting-item">
            <input type="checkbox" v-model="confirmActions" />
            <span class="setting-label">
              <strong>Confirm Destructive Actions</strong>
              <small>Show confirmation for delete actions</small>
            </span>
          </label>
          <label class="setting-item">
            <input type="checkbox" v-model="logActions" />
            <span class="setting-label">
              <strong>Log Menu Actions</strong>
              <small>Track all context menu actions</small>
            </span>
          </label>
        </div>
      </div>

      <div class="controls-group">
        <h3>🎮 Quick Actions</h3>
        <div class="control-buttons">
          <button @click="clearEventLog" class="control-btn reset">
            <span class="btn-icon">🗑️</span>
            Clear Event Log
          </button>
          <button @click="clearSelection" class="control-btn" :disabled="selectedRows.length === 0">
            <span class="btn-icon">✖️</span>
            Clear Selection
          </button>
          <button @click="selectRandomRows" class="control-btn">
            <span class="btn-icon">🎲</span>
            Select Random Rows
          </button>
        </div>
      </div>
    </div>

    <!-- Live Activity Log -->
    <Transition name="slide-up">
      <div v-if="menuEvents.length > 0" class="activity-log">
        <div class="log-header">
          <h3>📋 Context Menu Activity Log (Last {{ Math.min(menuEvents.length, 20) }})</h3>
          <div class="log-controls">
            <span class="log-count">{{ menuEvents.length }} events</span>
            <button @click="clearEventLog" class="btn-clear-log">Clear</button>
          </div>
        </div>
        <div class="log-items" ref="eventLogRef">
          <TransitionGroup name="log-item">
            <div
              v-for="event in menuEvents.slice(0, 20)"
              :key="event.id"
              :class="['log-item', `log-${event.type}`]"
            >
              <span class="log-time">{{ event.time }}</span>
              <span class="log-type">{{ event.type }}</span>
              <span class="log-action">{{ event.action }}</span>
              <span class="log-context" v-if="event.context">{{ event.context }}</span>
            </div>
          </TransitionGroup>
        </div>
      </div>
    </Transition>

    <!-- Instructions Panel -->
    <div class="info-panel">
      <h3>💡 How to Use Context Menu</h3>
      <div class="info-grid">
        <div class="info-item">
          <span class="info-number">1</span>
          <div class="info-content">
            <strong>Right-Click on Row</strong>
            <p>Opens menu with row-specific actions like Edit, Delete, Copy</p>
          </div>
        </div>
        <div class="info-item">
          <span class="info-number">2</span>
          <div class="info-content">
            <strong>Right-Click on Header</strong>
            <p>Shows column actions like Sort, Filter, Group by column</p>
          </div>
        </div>
        <div class="info-item">
          <span class="info-number">3</span>
          <div class="info-content">
            <strong>Select Multiple Rows</strong>
            <p>Right-click to see bulk actions for all selected rows</p>
          </div>
        </div>
        <div class="info-item">
          <span class="info-number">4</span>
          <div class="info-content">
            <strong>Click Outside</strong>
            <p>Menu automatically closes when clicking outside</p>
          </div>
        </div>
      </div>
    </div>

    <!-- The Grid -->
    <div class="grid-wrapper">
      <TSDataGrid
        ref="gridRef"
        :columns="columns"
        :data-source="dataSource"
        key-field="id"
        
        :allow-selection="true"
        :selection-mode="selectionMode"
        
        :allow-sorting="true"
        :allow-filtering="true"
        :allow-grouping="true"
        :allow-editing="true"
        
        :allow-paging="true"
        :page-size="20"
        
        :max-height="500"
        
        @row-context-menu="handleRowContextMenu"
        @selection-changed="handleSelectionChanged"
      >
        <template #cell-status="{ value }">
          <span :class="['status-badge', `status-${value.toLowerCase()}`]">
            {{ value }}
          </span>
        </template>
        
        <template #cell-salary="{ value }">
          <span class="currency">{{ formatCurrency(value) }}</span>
        </template>
      </TSDataGrid>
    </div>

    <!-- Selected Summary -->
    <Transition name="slide-up">
      <div v-if="selectedRows.length > 0" class="selected-summary">
        <div class="summary-header">
          <h3>✅ Selected Employees ({{ selectedRows.length }})</h3>
          <div class="summary-actions">
            <button @click="bulkEdit" class="action-btn edit" :disabled="selectedRows.length === 0">
              <span>✏️</span> Bulk Edit
            </button>
            <button @click="bulkDelete" class="action-btn delete" :disabled="selectedRows.length === 0">
              <span>🗑️</span> Bulk Delete
            </button>
            <button @click="bulkExport" class="action-btn export" :disabled="selectedRows.length === 0">
              <span>📤</span> Export Selected
            </button>
            <button @click="clearSelection" class="btn-clear">Clear</button>
          </div>
        </div>
        <div class="selected-grid">
          <div v-for="row in selectedRows.slice(0, 6)" :key="row.id" class="selected-card">
            <div class="selected-name">{{ row.name }}</div>
            <div class="selected-details">
              {{ row.department }} - {{ row.position }}
            </div>
          </div>
          <div v-if="selectedRows.length > 6" class="selected-more">
            +{{ selectedRows.length - 6 }} more selected
          </div>
        </div>
      </div>
    </Transition>

    <!-- Available Menu Actions Reference -->
    <div class="menu-actions-reference">
      <h3>🎯 Available Context Menu Actions</h3>
      <div class="actions-grid">
        <!-- Row Actions -->
        <div class="action-category">
          <h4>📝 Row Actions</h4>
          <div class="action-list">
            <div class="action-item">
              <span class="action-icon">✏️</span>
              <div class="action-details">
                <span class="action-name">Edit Row</span>
                <span class="action-desc">Start editing the row</span>
              </div>
            </div>
            <div class="action-item">
              <span class="action-icon">📋</span>
              <div class="action-details">
                <span class="action-name">Copy Row</span>
                <span class="action-desc">Copy row data to clipboard</span>
              </div>
            </div>
            <div class="action-item">
              <span class="action-icon">📑</span>
              <div class="action-details">
                <span class="action-name">Duplicate Row</span>
                <span class="action-desc">Create a copy of the row</span>
              </div>
            </div>
            <div class="action-item">
              <span class="action-icon">🗑️</span>
              <div class="action-details">
                <span class="action-name">Delete Row</span>
                <span class="action-desc">Remove the row (with confirmation)</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Column Actions -->
        <div class="action-category">
          <h4>📊 Column Actions</h4>
          <div class="action-list">
            <div class="action-item">
              <span class="action-icon">↑</span>
              <div class="action-details">
                <span class="action-name">Sort Ascending</span>
                <span class="action-desc">Sort A to Z / 0 to 9</span>
              </div>
            </div>
            <div class="action-item">
              <span class="action-icon">↓</span>
              <div class="action-details">
                <span class="action-name">Sort Descending</span>
                <span class="action-desc">Sort Z to A / 9 to 0</span>
              </div>
            </div>
            <div class="action-item">
              <span class="action-icon">🔍</span>
              <div class="action-details">
                <span class="action-name">Filter</span>
                <span class="action-desc">Open filter panel</span>
              </div>
            </div>
            <div class="action-item">
              <span class="action-icon">📁</span>
              <div class="action-details">
                <span class="action-name">Group By</span>
                <span class="action-desc">Group rows by this column</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Bulk Actions -->
        <div class="action-category">
          <h4>⚡ Bulk Actions</h4>
          <div class="action-list">
            <div class="action-item">
              <span class="action-icon">✏️</span>
              <div class="action-details">
                <span class="action-name">Bulk Edit</span>
                <span class="action-desc">Edit all selected rows</span>
              </div>
            </div>
            <div class="action-item">
              <span class="action-icon">🗑️</span>
              <div class="action-details">
                <span class="action-name">Bulk Delete</span>
                <span class="action-desc">Delete all selected rows</span>
              </div>
            </div>
            <div class="action-item">
              <span class="action-icon">📤</span>
              <div class="action-details">
                <span class="action-name">Export Selected</span>
                <span class="action-desc">Export selected rows to CSV</span>
              </div>
            </div>
            <div class="action-item">
              <span class="action-icon">📧</span>
              <div class="action-details">
                <span class="action-name">Email Selected</span>
                <span class="action-desc">Send email to selected employees</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Custom Actions -->
        <div class="action-category">
          <h4>🎨 Custom Actions</h4>
          <div class="action-list">
            <div class="action-item">
              <span class="action-icon">🎯</span>
              <div class="action-details">
                <span class="action-name">Set Active</span>
                <span class="action-desc">Mark employee as active</span>
              </div>
            </div>
            <div class="action-item">
              <span class="action-icon">💰</span>
              <div class="action-details">
                <span class="action-name">Adjust Salary</span>
                <span class="action-desc">Update employee salary</span>
              </div>
            </div>
            <div class="action-item">
              <span class="action-icon">📅</span>
              <div class="action-details">
                <span class="action-name">View History</span>
                <span class="action-desc">Show employee history</span>
              </div>
            </div>
            <div class="action-item">
              <span class="action-icon">📊</span>
              <div class="action-details">
                <span class="action-name">Generate Report</span>
                <span class="action-desc">Create employee report</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Features -->
    <div class="features-section">
      <h3>✨ Context Menu Features</h3>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon">🖱️</div>
          <div class="feature-title">Right-Click Support</div>
          <div class="feature-desc">Native context menu on rows and headers</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📋</div>
          <div class="feature-title">Custom Items</div>
          <div class="feature-desc">Add your own menu items and actions</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">⚡</div>
          <div class="feature-title">Bulk Actions</div>
          <div class="feature-desc">Actions for multiple selected rows</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🎯</div>
          <div class="feature-title">Smart Positioning</div>
          <div class="feature-desc">Menu stays within viewport</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🔒</div>
          <div class="feature-title">Disabled States</div>
          <div class="feature-desc">Conditionally disable menu items</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">➖</div>
          <div class="feature-title">Separators</div>
          <div class="feature-desc">Visual grouping of menu items</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🎨</div>
          <div class="feature-title">Icons Support</div>
          <div class="feature-desc">Add icons to menu items</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">✖️</div>
          <div class="feature-title">Auto Close</div>
          <div class="feature-desc">Closes on click outside</div>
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

    <!-- Important Notes -->
    <div class="limitations-panel">
      <h3>⚠️ Important Notes</h3>
      <ul class="limitations-list">
        <li>
          <strong>Event Handling:</strong> Use <code>@row-context-menu</code> event to handle context menu opens
        </li>
        <li>
          <strong>Menu Positioning:</strong> Menu automatically adjusts position to stay within viewport
        </li>
        <li>
          <strong>Click Outside:</strong> Menu closes automatically when clicking outside using event listener
        </li>
        <li>
          <strong>Separators:</strong> Use <code>{ text: '-' }</code> to add separators between menu items
        </li>
        <li>
          <strong>Disabled Items:</strong> Set <code>disabled: true</code> to disable menu items conditionally
        </li>
        <li>
          <strong>Bulk Actions:</strong> Check selected rows count to show/hide bulk action menu items
        </li>
        <li>
          <strong>Custom Actions:</strong> Add custom actions via <code>onClick</code> handler on menu items
        </li>
        <li>
          <strong>Icons:</strong> Use emoji or icon fonts in the <code>icon</code> property
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { mockEmployees } from '../data/mockData'
import type { ColumnDefinition, DataSourceConfig, ContextMenuItem } from '../../src/types'
import { ColumnType, Alignment, SelectionModeType, DataSourceType } from '../../src/types'
import TSDataGrid from '../../src/components/TSDataGrid.vue'

// ===== STATE =====
const gridRef = ref<InstanceType<typeof TSDataGrid>>()
const eventLogRef = ref<HTMLDivElement>()
const copied = ref(false)
const activeTab = ref('basic')
let eventIdCounter = 0

// Data
const employees = mockEmployees.slice(0, 100)

// Settings
const customMenuEnabled = ref(true)
const showRowActions = ref(true)
const showColumnActions = ref(true)
const showBulkActions = ref(true)
const confirmActions = ref(true)
const logActions = ref(true)

// State
const selectedRows = ref<any[]>([])
const menuEvents = ref<any[]>([])
const lastAction = ref<string>('')
const lastMenuPosition = ref<{ x: number; y: number } | null>(null)
const lastMenuContext = ref<string>('None')

// ===== COMPUTED =====
const menuItemsCount = computed(() => {
  // This would be populated when menu is shown
  return 0
})

const selectionMode = {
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
    type: ColumnType.String,
    editable: true,
    searchable: true
  },
  { 
    field: 'email', 
    title: 'Email', 
    width: 220,
    type: ColumnType.String,
    editable: true,
    searchable: true
  },
  { 
    field: 'department', 
    title: 'Department', 
    width: 150,
    type: ColumnType.String,
    editable: true,
    filterable: true,
    groupable: true
  },
  { 
    field: 'position', 
    title: 'Position', 
    width: 170,
    type: ColumnType.String,
    editable: true,
    filterable: true
  },
  { 
    field: 'salary', 
    title: 'Salary', 
    width: 120, 
    type: ColumnType.Number,
    editable: true,
    alignment: Alignment.Right
  },
  { 
    field: 'status', 
    title: 'Status', 
    width: 120,
    type: ColumnType.String,
    editable: true,
    filterable: true
  }
]

const dataSource: DataSourceConfig = {
  type: DataSourceType.Local,
  data: employees,
}

// ===== METHODS =====
const handleRowContextMenu = (payload: any) => {
  console.log('🖱️ Row context menu:', payload)
  
  lastMenuPosition.value = { x: payload.event.clientX, y: payload.event.clientY }
  lastMenuContext.value = selectedRows.value.length > 1 
    ? `${selectedRows.value.length} rows selected` 
    : `Row: ${payload.row.name}`
  
  addMenuEvent('menu-opened', lastMenuContext.value)
  
  // Build custom menu items
  const items = buildContextMenuItems(payload.row)
  
  // Replace default items
  payload.items = items
}

const buildContextMenuItems = (row: any): ContextMenuItem[] => {
  const items: ContextMenuItem[] = []
  
  // Row Actions
  if (showRowActions.value) {
    items.push(
      {
        text: '✏️ Edit',
        icon: '✏️',
        onClick: () => handleEdit(row)
      },
      {
        text: '📋 Copy',
        icon: '📋',
        onClick: () => handleCopy(row)
      },
      {
        text: '📑 Duplicate',
        icon: '📑',
        onClick: () => handleDuplicate(row)
      },
      { text: '-' }
    )
  }
  
  // Bulk Actions (if multiple rows selected)
  if (showBulkActions.value && selectedRows.value.length > 1) {
    items.push(
      {
        text: `⚡ Bulk Edit (${selectedRows.value.length} rows)`,
        icon: '⚡',
        onClick: () => bulkEdit()
      },
      {
        text: `🗑️ Bulk Delete (${selectedRows.value.length} rows)`,
        icon: '🗑️',
        onClick: () => bulkDelete()
      },
      {
        text: `📤 Export Selected (${selectedRows.value.length} rows)`,
        icon: '📤',
        onClick: () => bulkExport()
      },
      { text: '-' }
    )
  }
  
  // Custom Actions
  if (customMenuEnabled.value) {
    items.push(
      {
        text: '🎯 Set Active',
        icon: '🎯',
        onClick: () => handleSetStatus(row, 'Active'),
        disabled: row.status === 'Active'
      },
      {
        text: '⏸️ Set Inactive',
        icon: '⏸️',
        onClick: () => handleSetStatus(row, 'Inactive'),
        disabled: row.status === 'Inactive'
      },
      { text: '-' },
      {
        text: '💰 Adjust Salary',
        icon: '💰',
        onClick: () => handleAdjustSalary(row)
      },
      {
        text: '📅 View History',
        icon: '📅',
        onClick: () => handleViewHistory(row)
      },
      { text: '-' }
    )
  }
  
  // Delete
  items.push({
    text: '🗑️ Delete',
    icon: '🗑️',
    onClick: () => handleDelete(row)
  })
  
  return items
}

const handleEdit = (row: any) => {
  addMenuEvent('edit', `Editing: ${row.name}`)
  console.log('Edit:', row)
}

const handleCopy = (row: any) => {
  const text = JSON.stringify(row, null, 2)
  navigator.clipboard.writeText(text).then(() => {
    addMenuEvent('copy', `Copied: ${row.name}`)
    console.log('Copied:', row)
  })
}

const handleDuplicate = (row: any) => {
  addMenuEvent('duplicate', `Duplicated: ${row.name}`)
  console.log('Duplicate:', row)
}

const handleDelete = (row: any) => {
  if (confirmActions.value) {
    if (confirm(`Delete ${row.name}?`)) {
      addMenuEvent('delete', `Deleted: ${row.name}`)
      console.log('Delete:', row)
    }
  } else {
    addMenuEvent('delete', `Deleted: ${row.name}`)
    console.log('Delete:', row)
  }
}

const handleSetStatus = (row: any, status: string) => {
  addMenuEvent('set-status', `Set ${row.name} to ${status}`)
  console.log('Set status:', row, status)
}

const handleAdjustSalary = (row: any) => {
  const newSalary = prompt(`Enter new salary for ${row.name}:`, row.salary.toString())
  if (newSalary) {
    addMenuEvent('adjust-salary', `Adjusted salary for ${row.name} to $${newSalary}`)
    console.log('Adjust salary:', row, newSalary)
  }
}

const handleViewHistory = (row: any) => {
  addMenuEvent('view-history', `Viewing history for ${row.name}`)
  console.log('View history:', row)
}

const bulkEdit = () => {
  addMenuEvent('bulk-edit', `Bulk editing ${selectedRows.value.length} rows`)
  console.log('Bulk edit:', selectedRows.value.length, 'rows')
}

const bulkDelete = () => {
  if (confirmActions.value) {
    if (confirm(`Delete ${selectedRows.value.length} selected rows?`)) {
      addMenuEvent('bulk-delete', `Deleted ${selectedRows.value.length} rows`)
      console.log('Bulk delete:', selectedRows.value.length, 'rows')
      clearSelection()
    }
  } else {
    addMenuEvent('bulk-delete', `Deleted ${selectedRows.value.length} rows`)
    console.log('Bulk delete:', selectedRows.value.length, 'rows')
    clearSelection()
  }
}

const bulkExport = () => {
  addMenuEvent('bulk-export', `Exported ${selectedRows.value.length} rows`)
  console.log('Bulk export:', selectedRows.value.length, 'rows')
}

const handleSelectionChanged = (rows: any[]) => {
  selectedRows.value = rows
}

const clearSelection = () => {
  if (gridRef.value) {
    gridRef.value.clearSelection()
  }
}

const selectRandomRows = () => {
  const count = Math.floor(Math.random() * 5) + 3
  const randomRows: any[] = []
  
  for (let i = 0; i < count; i++) {
    const randomIndex = Math.floor(Math.random() * employees.length)
    randomRows.push(employees[randomIndex].id)
  }
  
  if (gridRef.value) {
    gridRef.value.selectByKeys(randomRows)
  }
  
  addMenuEvent('select-random', `Selected ${count} random rows`)
}

const addMenuEvent = (type: string, action: string) => {
  if (!logActions.value) return
  
  lastAction.value = action
  
  menuEvents.value.unshift({
    id: eventIdCounter++,
    type,
    action,
    context: lastMenuContext.value,
    time: new Date().toLocaleTimeString()
  })
  
  // Keep only last 100 events
  if (menuEvents.value.length > 100) {
    menuEvents.value = menuEvents.value.slice(0, 100)
  }
  
  // Scroll to top of log
  nextTick(() => {
    if (eventLogRef.value) {
      eventLogRef.value.scrollTop = 0
    }
  })
}

const clearEventLog = () => {
  menuEvents.value = []
  lastAction.value = ''
}

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0
  }).format(value)
}

const copyCode = () => {
  navigator.clipboard.writeText(currentCode.value).then(() => {
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  })
}

// ===== CODE EXAMPLES =====
const codeTabs = [
  { id: 'basic', label: 'Basic Setup' },
  { id: 'custom', label: 'Custom Items' },
  { id: 'bulk', label: 'Bulk Actions' },
]

const codeExamples = {
  basic: `<template>
  <TSDataGrid
    ref="gridRef"
    :columns="columns"
    :data-source="dataSource"
    
    @row-context-menu="handleRowContextMenu"
  />
</template>

<script setup>
const handleRowContextMenu = (payload) => {
  console.log('Context menu:', payload)
  
  // Modify menu items
  payload.items = [
    {
      text: '✏️ Edit',
      onClick: () => console.log('Edit:', payload.row)
    },
    {
      text: '🗑️ Delete',
      onClick: () => console.log('Delete:', payload.row)
    }
  ]
}
<\/script>`,

  custom: `// Build custom menu items
const buildContextMenuItems = (row: any): ContextMenuItem[] => {
  return [
    {
      text: '✏️ Edit',
      icon: '✏️',
      onClick: () => handleEdit(row)
    },
    {
      text: '📋 Copy',
      icon: '📋',
      onClick: () => handleCopy(row)
    },
    { text: '-' }, // Separator
    {
      text: '🎯 Set Active',
      icon: '🎯',
      onClick: () => setStatus(row, 'Active'),
      disabled: row.status === 'Active'
    },
    { text: '-' },
    {
      text: '🗑️ Delete',
      icon: '🗑️',
      onClick: () => handleDelete(row)
    }
  ]
}`,

  bulk: `// Bulk actions for selected rows
const buildBulkMenu = (row: any): ContextMenuItem[] => {
  const items: ContextMenuItem[] = []
  
  // Add bulk actions if multiple rows selected
  if (selectedRows.value.length > 1) {
    items.push(
      {
        text: \`⚡ Bulk Edit (\${selectedRows.value.length} rows)\`,
        onClick: () => handleBulkEdit()
      },
      {
        text: \`🗑️ Bulk Delete (\${selectedRows.value.length} rows)\`,
        onClick: () => handleBulkDelete()
      },
      { text: '-' }
    )
  }
  
  return items
}`
}

const currentCode = computed(() => codeExamples[activeTab.value as keyof typeof codeExamples])
</script>

<style scoped lang="scss">
@import '../styles/example.scss';

// Additional styles for context menu example

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.action-category {
  background: #f9fafb;
  padding: 20px;
  border-radius: 8px;
  
  h4 {
    margin: 0 0 16px 0;
    font-size: 15px;
    color: #111827;
    padding-bottom: 8px;
    border-bottom: 2px solid #e5e7eb;
  }
}

.action-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.action-item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 12px;
  background: white;
  border-radius: 6px;
  border-left: 3px solid #3b82f6;
  
  .action-icon {
    font-size: 20px;
    flex-shrink: 0;
  }
  
  .action-details {
    flex: 1;
    
    .action-name {
      display: block;
      font-weight: 600;
      color: #111827;
      font-size: 14px;
      margin-bottom: 4px;
    }
    
    .action-desc {
      display: block;
      font-size: 12px;
      color: #6b7280;
    }
  }
}

.menu-actions-reference {
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  
  h3 {
    margin: 0 0 20px 0;
    font-size: 18px;
    color: #111827;
  }
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.setting-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  background: #f9fafb;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: #f3f4f6;
  }
  
  input[type="checkbox"] {
    margin-top: 2px;
    cursor: pointer;
  }
  
  .setting-label {
    flex: 1;
    
    strong {
      display: block;
      font-size: 14px;
      color: #111827;
      margin-bottom: 4px;
    }
    
    small {
      display: block;
      font-size: 12px;
      color: #6b7280;
    }
  }
}

.selected-summary {
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.summary-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 16px;
  
  h3 {
    margin: 0;
    font-size: 18px;
    color: #111827;
  }
}

.summary-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  
  .action-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border: none;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    
    &.edit {
      background: #3b82f6;
      color: white;
      
      &:hover:not(:disabled) {
        background: #2563eb;
      }
    }
    
    &.delete {
      background: #ef4444;
      color: white;
      
      &:hover:not(:disabled) {
        background: #dc2626;
      }
    }
    
    &.export {
      background: #10b981;
      color: white;
      
      &:hover:not(:disabled) {
        background: #059669;
      }
    }
    
    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }
  
  .btn-clear {
    padding: 8px 16px;
    background: #f3f4f6;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    
    &:hover {
      background: #e5e7eb;
    }
  }
}

.selected-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 12px;
}

.selected-card {
  padding: 12px;
  background: #f9fafb;
  border-radius: 6px;
  border-left: 3px solid #3b82f6;
  
  .selected-name {
    font-weight: 600;
    color: #111827;
    margin-bottom: 4px;
  }
  
  .selected-details {
    font-size: 12px;
    color: #6b7280;
  }
}

.selected-more {
  padding: 12px;
  background: #f3f4f6;
  border-radius: 6px;
  text-align: center;
  color: #6b7280;
  font-weight: 500;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  
  &.status-active {
    background: #d1fae5;
    color: #065f46;
  }
  
  &.status-inactive {
    background: #fee2e2;
    color: #991b1b;
  }
}

.currency {
  font-weight: 600;
  color: #059669;
}
.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}

.action-category {
  background: #f9fafb;
  padding: 20px;
  border-radius: 8px;
  
  h4 {
    margin: 0 0 16px 0;
    font-size: 15px;
    color: #111827;
    padding-bottom: 8px;
    border-bottom: 2px solid #e5e7eb;
  }
}

.action-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.action-item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 8px;
  background: white;
  border-radius: 6px;
  border-left: 3px solid #3b82f6;
  
  .action-icon {
    font-size: 18px;
    flex-shrink: 0;
  }
  
  .action-name {
    font-weight: 600;
    color: #111827;
    font-size: 14px;
    flex: 1;
  }
  
  .action-desc {
    font-size: 12px;
    color: #6b7280;
    display: block;
    margin-top: 2px;
  }
}

.menu-actions-reference {
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  
  h3 {
    margin: 0 0 20px 0;
    font-size: 18px;
    color: #111827;
  }
}

.summary-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  
  .action-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border: none;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    
    &.edit {
      background: #3b82f6;
      color: white;
      
      &:hover:not(:disabled) {
        background: #2563eb;
      }
    }
    
    &.delete {
      background: #ef4444;
      color: white;
      
      &:hover:not(:disabled) {
        background: #dc2626;
      }
    }
    
    &.export {
      background: #10b981;
      color: white;
      
      &:hover:not(:disabled) {
        background: #059669;
      }
    }
    
    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }
}


.stats-dashboard {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  
  &.stat-loaded {
    border-left: 4px solid #3b82f6;
  }
  
  &.stat-progress {
    border-left: 4px solid #10b981;
  }
  
  &.stat-status {
    border-left: 4px solid #f59e0b;
  }
  
  &.stat-total {
    border-left: 4px solid #8b5cf6;
  }
}

.stat-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  
  .stat-icon {
    font-size: 24px;
  }
  
  h4 {
    margin: 0;
    font-size: 14px;
    font-weight: 500;
    color: #6b7280;
  }
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 12px;
}

.stat-details {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  
  .detail-item {
    display: flex;
    gap: 6px;
    font-size: 13px;
    
    .detail-label {
      color: #6b7280;
    }
    
    .detail-value {
      color: #111827;
      font-weight: 600;
      
      &.success {
        color: #10b981;
      }
    }
  }
}

.progress-bar-container {
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
  
  .progress-bar {
    height: 100%;
    background: linear-gradient(90deg, #10b981 0%, #3b82f6 100%);
    transition: width 0.3s ease;
  }
}

.status-badge {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  
  &.loading {
    background: #fef3c7;
    color: #f59e0b;
  }
  
  &.active {
    background: #d1fae5;
    color: #10b981;
  }
  
  &.complete {
    background: #e0e7ff;
    color: #6366f1;
  }
}

.controls-section {
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.controls-group {
  margin-bottom: 24px;
  
  &:last-child {
    margin-bottom: 0;
  }
  
  h3 {
    margin: 0 0 16px 0;
    font-size: 16px;
    color: #111827;
  }
}

.control-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.control-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border: 2px solid #e5e7eb;
  background: white;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  .btn-icon {
    font-size: 16px;
  }
  
  &:hover:not(:disabled) {
    border-color: #3b82f6;
    background: #eff6ff;
    transform: translateY(-2px);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  &.reset {
    border-color: #f59e0b;
    color: #f59e0b;
    
    &:hover:not(:disabled) {
      background: #fef3c7;
      border-color: #f59e0b;
    }
  }
  
  &.load-more {
    border-color: #10b981;
    color: #10b981;
    
    &:hover:not(:disabled) {
      background: #d1fae5;
      border-color: #10b981;
    }
  }
  
  &.active {
    background: #3b82f6;
    border-color: #3b82f6;
    color: white;
  }
}

.config-controls {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.config-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  
  label {
    font-size: 13px;
    font-weight: 500;
    color: #6b7280;
  }
  
  select {
    padding: 8px 12px;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-size: 14px;
    cursor: pointer;
    
    &:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }
  }
}

.activity-log {
  background: #1e293b;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 30px;
  color: white;
  max-height: 300px;
  overflow: hidden;
}

.log-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  
  h3 {
    margin: 0;
    font-size: 14px;
    color: #f1f5f9;
  }
  
  .btn-clear-log {
    padding: 4px 12px;
    background: #334155;
    border: none;
    border-radius: 4px;
    color: #f1f5f9;
    font-size: 12px;
    cursor: pointer;
    
    &:hover {
      background: #475569;
    }
  }
}

.log-items {
  max-height: 220px;
  overflow-y: auto;
  
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #475569;
    border-radius: 3px;
  }
}

.log-item {
  display: flex;
  gap: 12px;
  padding: 8px 0;
  font-size: 13px;
  font-family: 'Monaco', 'Courier New', monospace;
  border-bottom: 1px solid #334155;
  
  &:last-child {
    border-bottom: none;
  }
  
  .log-time {
    color: #64748b;
    flex-shrink: 0;
  }
  
  .log-message {
    color: #f1f5f9;
  }
  
  &.log-loading {
    .log-message {
      color: #fbbf24;
    }
  }
  
  &.log-success {
    .log-message {
      color: #34d399;
    }
  }
  
  &.log-error {
    .log-message {
      color: #f87171;
    }
  }
  
  &.log-info {
    .log-message {
      color: #60a5fa;
    }
  }
}

.infinite-scroll-wrapper {
  position: relative;
  margin-bottom: 30px;
}

.info-panel {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  padding: 32px;
  margin-bottom: 30px;
  color: white;
  
  h3 {
    margin: 0 0 24px 0;
    font-size: 20px;
  }
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.info-item {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  
  .info-number {
    flex-shrink: 0;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    font-weight: 700;
  }
  
  .info-content {
    strong {
      display: block;
      margin-bottom: 4px;
      font-size: 15px;
    }
    
    p {
      margin: 0;
      font-size: 13px;
      opacity: 0.9;
    }
  }
}

// Animations
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.slide-up-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

.log-item-enter-active {
  transition: all 0.3s ease;
}

.log-item-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}
</style>
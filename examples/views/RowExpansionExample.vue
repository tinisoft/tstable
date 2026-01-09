<template>
  <div class="example">
    <div class="example-header">
      <h2>🎯 Row Expansion (Master-Detail) Example</h2>
      <p>Expandable rows with custom detail templates, animations, and flexible configuration</p>
    </div>

    <!-- Stats -->
    <div class="example-info">
      <div class="info-card">
        <div class="info-icon">📊</div>
        <div class="info-content">
          <div class="info-title">{{ stats.totalRecords }}</div>
          <div class="info-subtitle">Total Rows</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">📂</div>
        <div class="info-content">
          <div class="info-title">{{ stats.expandedCount }}</div>
          <div class="info-subtitle">Expanded Rows</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">📈</div>
        <div class="info-content">
          <div class="info-title">{{ stats.expansionRate }}%</div>
          <div class="info-subtitle">Expansion Rate</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">⚙️</div>
        <div class="info-content">
          <div class="info-title">{{ expansionConfig.allowMultiple ? 'Multiple' : 'Single' }}</div>
          <div class="info-subtitle">Expansion Mode</div>
        </div>
      </div>
    </div>

    <!-- Quick Actions Controls -->
    <div class="column-controls">
      <div class="controls-section">
        <h3>🎯 Quick Actions</h3>
        <div class="action-buttons">
          <button @click="expandAllRows" class="action-btn show-all" :disabled="allExpanded">
            <span class="action-icon">📂</span>
            Expand All
          </button>
          <button @click="collapseAllRows" class="action-btn hide-optional" :disabled="noneExpanded">
            <span class="action-icon">📁</span>
            Collapse All
          </button>
          <button @click="expandFirstFive" class="action-btn show-essential">
            <span class="action-icon">🔢</span>
            Expand First 5
          </button>
          <button @click="toggleRandomRows" class="action-btn reset">
            <span class="action-icon">🎲</span>
            Random Toggle
          </button>
        </div>
      </div>

      <div class="controls-section">
        <h3>⚙️ Expansion Settings</h3>
        <div class="action-buttons">
          <label class="toggle-label">
            <input type="checkbox" v-model="expansionConfig.allowMultiple" />
            <span class="toggle-text">Allow Multiple</span>
          </label>
          <label class="toggle-label">
            <input type="checkbox" v-model="expansionConfig.expandOnRowClick" />
            <span class="toggle-text">Expand on Row Click</span>
          </label>
          <label class="toggle-label">
            <input type="checkbox" v-model="expansionConfig.autoCollapse" :disabled="!expansionConfig.allowMultiple" />
            <span class="toggle-text">Auto-Collapse Others</span>
          </label>
          <label class="toggle-label">
            <input type="checkbox" v-model="showDetailTemplate" />
            <span class="toggle-text">Custom Detail Template</span>
          </label>
        </div>
      </div>
    </div>

    <!-- Active Expanded Rows Panel -->
    <Transition name="fade">
      <div v-if="expandedRowsList.length > 0" class="active-columns-panel">
        <div class="panel-header">
          <h3>📂 Expanded Rows ({{ expandedRowsList.length }})</h3>
          <button @click="collapseAllRows" class="btn-clear">Collapse All</button>
        </div>
        <div class="columns-list">
          <div 
            v-for="(row, index) in expandedRowsList" 
            :key="row.id" 
            class="column-card"
          >
            <div class="column-index">{{ index + 1 }}</div>
            <div class="column-info">
              <div class="column-title">
                {{ row.name }}
                <span class="scope-badge scope-badge--all">
                  ID: {{ row.id }}
                </span>
              </div>
              <div class="column-details">
                <span class="detail-item">Department: <code>{{ row.department }}</code></span>
                <span class="detail-item">Position: {{ row.position }}</span>
                <span class="detail-item">Salary: <strong>{{ formatCurrency(row.salary) }}</strong></span>
              </div>
            </div>
            <div class="column-actions">
              <button 
                @click="collapseRow(row.id)" 
                class="btn-remove"
                title="Collapse row"
              >
                📁
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Instructions -->
    <div class="instructions-panel">
      <h3>💡 How to Use Row Expansion</h3>
      <div class="instructions-grid">
        <div class="instruction-item">
          <span class="instruction-number">1</span>
          <div class="instruction-content">
            <strong>Toggle Expansion</strong>
            <p>Click the <strong>chevron icon</strong> in the first column to expand/collapse row details.</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">2</span>
          <div class="instruction-content">
            <strong>Multiple Expansion</strong>
            <p>When enabled, you can expand multiple rows simultaneously. When disabled, expanding a new row collapses the previous one.</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">3</span>
          <div class="instruction-content">
            <strong>Expand on Row Click</strong>
            <p>Enable this to expand/collapse rows by clicking anywhere on the row, not just the icon.</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">4</span>
          <div class="instruction-content">
            <strong>Auto-Collapse</strong>
            <p>When enabled (and multiple expansion is on), expanding a row automatically collapses others.</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">5</span>
          <div class="instruction-content">
            <strong>Custom Templates</strong>
            <p>Use the <code>#detail</code> slot to provide custom content for expanded rows (forms, charts, nested grids, etc.).</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">6</span>
          <div class="instruction-content">
            <strong>Programmatic Control</strong>
            <p>Use grid API methods to expand/collapse rows programmatically: <code>expandRow(key)</code>, <code>collapseRow(key)</code>, etc.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Row Expansion Demo -->
    <div class="resize-reorder-demo">
      <h3>🎯 Expansion Behaviors</h3>
      <div class="demo-grid">
        <div class="demo-card">
          <h4>📂 Single Expansion</h4>
          <ul class="demo-list">
            <li>
              <span class="demo-icon">1️⃣</span>
              <span>Only one row expanded at a time</span>
            </li>
            <li>
              <span class="demo-icon">🔄</span>
              <span>Expanding new row collapses current</span>
            </li>
            <li>
              <span class="demo-icon">💡</span>
              <span>Best for focused viewing</span>
            </li>
            <li>
              <span class="demo-icon">⚡</span>
              <span>Better performance with large datasets</span>
            </li>
          </ul>
        </div>

        <div class="demo-card">
          <h4>📂📂 Multiple Expansion</h4>
          <ul class="demo-list">
            <li>
              <span class="demo-icon">♾️</span>
              <span>Expand as many rows as needed</span>
            </li>
            <li>
              <span class="demo-icon">🔍</span>
              <span>Compare multiple row details</span>
            </li>
            <li>
              <span class="demo-icon">📊</span>
              <span>View all details simultaneously</span>
            </li>
            <li>
              <span class="demo-icon">✅</span>
              <span>Default behavior</span>
            </li>
          </ul>
        </div>

        <div class="demo-card">
          <h4>🎨 Detail Templates</h4>
          <ul class="demo-list">
            <li>
              <span class="demo-icon">📋</span>
              <span>Display additional row data</span>
            </li>
            <li>
              <span class="demo-icon">📈</span>
              <span>Embed charts and graphs</span>
            </li>
            <li>
              <span class="demo-icon">📝</span>
              <span>Show edit forms</span>
            </li>
            <li>
              <span class="demo-icon">🔗</span>
              <span>Nested grids (child records)</span>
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
        
        :allow-row-expansion="true"
        :allow-multiple-expansion="expansionConfig.allowMultiple"
        :expand-on-row-click="expansionConfig.expandOnRowClick"
        :auto-collapse-expanded="expansionConfig.autoCollapse"
        
        :allow-sorting="true"
        :allow-filtering="true"
        :allow-paging="true"
        :show-pagination="true"
        :page-size="15"
        
        :show-toolbar="true"
        :show-search="true"
        
        :max-height="700"
        
        state-key="row-expansion-example"
        
        @row-expansion-changed="handleRowExpansionChanged"
        @data-loaded="handleDataLoaded"
      >
        <!-- ✅ Custom Detail Template -->
        <template #detail="{ row }" v-if="showDetailTemplate">
          <div class="custom-detail">
            <div class="detail-header">
              <h4>📋 Employee Details: {{ row.name }}</h4>
              <span class="detail-badge">ID: {{ row.id }}</span>
            </div>
            
            <div class="detail-grid">
              <!-- Personal Information -->
              <div class="detail-section">
                <h5>👤 Personal Information</h5>
                <div class="detail-items">
                  <div class="detail-row">
                    <span class="detail-label">Full Name:</span>
                    <span class="detail-value">{{ row.name }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Email:</span>
                    <span class="detail-value">{{ row.email }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Phone:</span>
                    <span class="detail-value">{{ row.phone }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Age:</span>
                    <span class="detail-value">{{ row.age }} years</span>
                  </div>
                </div>
              </div>

              <!-- Employment Information -->
              <div class="detail-section">
                <h5>💼 Employment Information</h5>
                <div class="detail-items">
                  <div class="detail-row">
                    <span class="detail-label">Department:</span>
                    <span class="detail-value">{{ row.department }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Position:</span>
                    <span class="detail-value">{{ row.position }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Salary:</span>
                    <span class="detail-value">{{ formatCurrency(row.salary) }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Hire Date:</span>
                    <span class="detail-value">{{ formatDate(row.hireDate) }}</span>
                  </div>
                </div>
              </div>

              <!-- Additional Details -->
              <div class="detail-section">
                <h5>📊 Performance Metrics</h5>
                <div class="detail-items">
                  <div class="detail-row">
                    <span class="detail-label">Projects:</span>
                    <span class="detail-value">{{ Math.floor(Math.random() * 20) + 5 }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Tasks Completed:</span>
                    <span class="detail-value">{{ Math.floor(Math.random() * 100) + 50 }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Performance Rating:</span>
                    <span class="detail-value">
                      <span class="rating-stars">⭐⭐⭐⭐☆</span>
                    </span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Status:</span>
                    <span class="status-badge status-badge--active">Active</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Actions -->
            <div class="detail-actions">
              <button class="detail-btn detail-btn--primary">
                ✏️ Edit Employee
              </button>
              <button class="detail-btn detail-btn--secondary">
                📧 Send Email
              </button>
              <button class="detail-btn detail-btn--secondary">
                📊 View Reports
              </button>
              <button class="detail-btn detail-btn--danger" @click="collapseRow(row.id)">
                📁 Collapse
              </button>
            </div>
          </div>
        </template>

        <!-- ✅ Simple Detail Template (fallback) -->
        <template #detail="{ row }" v-else>
          <div class="simple-detail">
            <strong>Details for {{ row.name }}:</strong>
            <div style="margin-top: 12px; display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px;">
              <div><strong>Email:</strong> {{ row.email }}</div>
              <div><strong>Phone:</strong> {{ row.phone }}</div>
              <div><strong>Department:</strong> {{ row.department }}</div>
              <div><strong>Position:</strong> {{ row.position }}</div>
              <div><strong>Salary:</strong> {{ formatCurrency(row.salary) }}</div>
              <div><strong>Hire Date:</strong> {{ formatDate(row.hireDate) }}</div>
            </div>
          </div>
        </template>
      </TSDataGrid>
    </div>

    <!-- Expansion Stats Display -->
    <div class="column-details">
      <h3>📊 Expansion Statistics</h3>
      
      <div class="details-grid">
        <div class="detail-card">
          <h4>📈 Current State</h4>
          <div class="stats-list">
            <div class="stat-row">
              <span class="stat-label">Total Rows:</span>
              <span class="stat-value">{{ stats.totalRecords }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Expanded:</span>
              <span class="stat-value">{{ stats.expandedCount }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Collapsed:</span>
              <span class="stat-value">{{ stats.collapsedCount }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Expansion Rate:</span>
              <span class="stat-value">{{ stats.expansionRate }}%</span>
            </div>
          </div>
        </div>

        <div class="detail-card">
          <h4>⚙️ Configuration</h4>
          <div class="stats-list">
            <div class="stat-row">
              <span class="stat-label">Allow Multiple:</span>
              <span class="stat-value">{{ expansionConfig.allowMultiple ? '✅ Yes' : '❌ No' }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Expand on Row Click:</span>
              <span class="stat-value">{{ expansionConfig.expandOnRowClick ? '✅ Yes' : '❌ No' }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Auto-Collapse:</span>
              <span class="stat-value">{{ expansionConfig.autoCollapse ? '✅ Yes' : '❌ No' }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Custom Template:</span>
              <span class="stat-value">{{ showDetailTemplate ? '✅ Yes' : '❌ No' }}</span>
            </div>
          </div>
        </div>

        <div class="detail-card">
          <h4>🎯 Use Cases</h4>
          <ul class="feature-list">
            <li><strong>Master-Detail:</strong> Show related child records</li>
            <li><strong>Form Editing:</strong> Inline edit forms</li>
            <li><strong>Data Visualization:</strong> Charts and graphs</li>
            <li><strong>Nested Grids:</strong> Child data grids</li>
            <li><strong>Additional Info:</strong> Extended details</li>
          </ul>
        </div>

        <div class="detail-card">
          <h4>💡 Best Practices</h4>
          <ul class="feature-list">
            <li>Use single expansion for large datasets</li>
            <li>Keep detail templates lightweight</li>
            <li>Lazy-load detail data when expanded</li>
            <li>Use animations for smooth transitions</li>
            <li>Save expansion state for user convenience</li>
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
      <h3>✨ Row Expansion Features</h3>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon">📂</div>
          <div class="feature-title">Expand/Collapse</div>
          <div class="feature-desc">Toggle row details on demand</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">1️⃣</div>
          <div class="feature-title">Single Expansion</div>
          <div class="feature-desc">Only one row expanded at a time</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">♾️</div>
          <div class="feature-title">Multiple Expansion</div>
          <div class="feature-desc">Expand multiple rows simultaneously</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🖱️</div>
          <div class="feature-title">Click to Expand</div>
          <div class="feature-desc">Expand on row click (optional)</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🔄</div>
          <div class="feature-title">Auto-Collapse</div>
          <div class="feature-desc">Auto-collapse when expanding new row</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🎨</div>
          <div class="feature-title">Custom Templates</div>
          <div class="feature-desc">Flexible detail content via slots</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📊</div>
          <div class="feature-title">Master-Detail</div>
          <div class="feature-desc">Show related child data</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📝</div>
          <div class="feature-title">Inline Forms</div>
          <div class="feature-desc">Edit forms in expanded rows</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🎞️</div>
          <div class="feature-title">Animations</div>
          <div class="feature-desc">Smooth expand/collapse transitions</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🎯</div>
          <div class="feature-title">Programmatic API</div>
          <div class="feature-desc">Control expansion via code</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">💾</div>
          <div class="feature-title">State Persistence</div>
          <div class="feature-desc">Save expanded state</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">⚡</div>
          <div class="feature-title">Performance</div>
          <div class="feature-desc">Efficient rendering</div>
        </div>
      </div>
    </div>

    <!-- Important Notes -->
    <div class="limitations-panel">
      <h3>⚠️ Important Notes</h3>
      <ul class="limitations-list">
        <li>
          <strong>Enable Row Expansion:</strong> Set <code>:allow-row-expansion="true"</code> to enable the expansion toggle column.
        </li>
        <li>
          <strong>Multiple Expansion:</strong> Use <code>:allow-multiple-expansion="true"</code> to allow multiple rows expanded simultaneously (default: true).
        </li>
        <li>
          <strong>Single Expansion:</strong> Set <code>:allow-multiple-expansion="false"</code> for accordion-style behavior (only one row expanded at a time).
        </li>
        <li>
          <strong>Expand on Row Click:</strong> Enable <code>:expand-on-row-click="true"</code> to expand/collapse by clicking anywhere on the row.
        </li>
        <li>
          <strong>Auto-Collapse:</strong> Use <code>:auto-collapse-expanded="true"</code> to automatically collapse other rows when expanding a new one.
        </li>
        <li>
          <strong>Detail Template:</strong> Use the <code>#detail="{ row }"</code> slot to provide custom content for expanded rows. Access row data via the <code>row</code> prop.
        </li>
        <li>
          <strong>Lazy Loading:</strong> For performance, consider lazy-loading detail data only when a row is expanded (use watch on expansion state).
        </li>
        <li>
          <strong>Nested Grids:</strong> You can embed another TSDataGrid inside the detail template for hierarchical data.
        </li>
        <li>
          <strong>State Persistence:</strong> Expansion state is automatically saved/restored when using <code>state-key</code> prop.
        </li>
        <li>
          <strong>Events:</strong> Listen to <code>@row-expansion-changed</code> event to react to expansion state changes.
        </li>
        <li>
          <strong>Programmatic Control:</strong> Use <code>gridRef.expandRow(key)</code>, <code>gridRef.collapseRow(key)</code>, <code>gridRef.expandAll()</code>, and <code>gridRef.collapseAll()</code> for programmatic control.
        </li>
        <li>
          <strong>Performance:</strong> For large datasets, use single expansion mode and avoid heavy templates in detail rows.
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { mockEmployees } from '../data/mockData'
import { Alignment, ColumnType, DataSourceType, type ColumnDefinition, type DataSourceConfig } from '../../src/types'
import TSDataGrid from '../../src/components/TSDataGrid.vue'

// ===== DATA =====
const employees = mockEmployees.slice(0, 50)
const gridRef = ref<InstanceType<typeof TSDataGrid>>()
const copied = ref(false)
const activeTab = ref('basic')

// ===== STATE =====
const expansionConfig = ref({
  allowMultiple: true,
  expandOnRowClick: false,
  autoCollapse: false,
})

const showDetailTemplate = ref(true)
const expandedRowKeys = ref<Set<any>>(new Set())

// ===== COLUMNS =====
const columns: ColumnDefinition[] = [
  { field: 'id', title: 'ID', width: 80, type:ColumnType.Number },
  { field: 'name', title: 'Name', width: 200 },
  { field: 'department', title: 'Department', width: 150 },
  { field: 'position', title: 'Position', width: 180 },
  { 
    field: 'salary', 
    title: 'Salary', 
    width: 130, 
    type: ColumnType.Number, 
    alignment: Alignment.Right,
    formatter: (value) => formatCurrency(value)
  },
  { field: 'hireDate', title: 'Hire Date', width: 120, type: ColumnType.Date  },
]

const dataSource: DataSourceConfig = {
  type: DataSourceType.Local,
  data: employees,
}

// ===== COMPUTED STATS =====
const stats = computed(() => {
  const expandedCount = expandedRowKeys.value.size
  const collapsedCount = employees.length - expandedCount
  const expansionRate = employees.length > 0 
    ? Math.round((expandedCount / employees.length) * 100)
    : 0

  return {
    totalRecords: employees.length,
    expandedCount,
    collapsedCount,
    expansionRate
  }
})

const expandedRowsList = computed(() => {
  return employees.filter(emp => expandedRowKeys.value.has(emp.id))
})

const allExpanded = computed(() => {
  return stats.value.expandedCount === stats.value.totalRecords
})

const noneExpanded = computed(() => {
  return stats.value.expandedCount === 0
})

// ===== METHODS =====
const formatCurrency = (value: number | null | undefined): string => {
  if (value == null) return '-'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(value)
}

const formatDate = (value: string | Date | null | undefined): string => {
  if (!value) return '-'
  const date = typeof value === 'string' ? new Date(value) : value
  return date.toLocaleDateString()
}

const expandAllRows = () => {
  gridRef.value?.expandAllRows()
}

const collapseAllRows = () => {
  gridRef.value?.collapseAllRows()
}

const expandFirstFive = () => {
  collapseAllRows()
  employees.slice(0, 5).forEach(emp => {
    gridRef.value?.expandRow(emp.id)
  })
}

const toggleRandomRows = () => {
  collapseAllRows()
  const count = Math.floor(Math.random() * 10) + 3
  const indices = new Set<number>()
  
  while (indices.size < count) {
    indices.add(Math.floor(Math.random() * employees.length))
  }
  
  Array.from(indices).forEach(index => {
    gridRef.value?.expandRow(employees[index].id)
  })
}

const collapseRow = (key: any) => {
  gridRef.value?.collapseRow(key)
}

// ===== EVENT HANDLERS =====
const handleRowExpansionChanged = (payload: any) => {
  console.log('📂 Row expansion changed:', payload)
  expandedRowKeys.value = new Set(payload.expandedRows.map((r: any) => typeof r === 'object' ? r.id : r))
}

const handleDataLoaded = (data: any[]) => {
  console.log('📊 Data loaded:', data.length)
}

// ===== CODE EXAMPLES =====
const codeTabs = [
  { id: 'basic', label: 'Basic Setup' },
  { id: 'config', label: 'Configuration' },
  { id: 'template', label: 'Custom Template' },
  { id: 'api', label: 'Programmatic API' }
]

const codeExamples = {
  basic: `<template>
  <TSDataGrid
    :columns="columns"
    :data-source="dataSource"
    
    <!-- ✅ Enable Row Expansion -->
    :allow-row-expansion="true"
    :allow-multiple-expansion="true"
    
    @row-expansion-changed="handleExpansionChanged"
  >
    <!-- ✅ Detail Template -->
    <template #detail="{ row }">
      <div class="row-detail">
        <h4>Details for {{ row.name }}</h4>
        <p>Email: {{ row.email }}</p>
        <p>Phone: {{ row.phone }}</p>
        <p>Department: {{ row.department }}</p>
      </div>
    </template>
  </TSDataGrid>
</template>

<script setup>
import { ref } from 'vue'
import TSDataGrid from '@/components/TSDataGrid.vue'

const handleExpansionChanged = (payload) => {
  console.log('Expanded rows:', payload.expandedRows)
  console.log('Expanded:', payload.expanded)
  console.log('Row:', payload.row)
}
<\/script>`,

  config: `<template>
  <TSDataGrid
    <!-- ===== EXPANSION CONFIGURATION ===== -->
    
    <!-- ✅ Enable row expansion -->
    :allow-row-expansion="true"
    
    <!-- ✅ Allow multiple rows expanded simultaneously (default: true) -->
    :allow-multiple-expansion="true"
    
    <!-- ✅ Expand/collapse on row click (default: false) -->
    :expand-on-row-click="false"
    
    <!-- ✅ Auto-collapse other rows when expanding new one -->
    :auto-collapse-expanded="false"
    
    <!-- ===== EVENTS ===== -->
    @row-expansion-changed="handleExpansionChanged"
  >
    <template #detail="{ row }">
      <!-- Detail content -->
    </template>
  </TSDataGrid>
</template>

<script setup>
// ===== SINGLE EXPANSION MODE =====
// Only one row can be expanded at a time (accordion-style)
const allowMultipleExpansion = ref(false)

// ===== EXPAND ON ROW CLICK =====
// Click anywhere on row to expand/collapse
const expandOnRowClick = ref(true)

// ===== AUTO-COLLAPSE =====
// When expanding a row, auto-collapse others
const autoCollapse = ref(true)

// ===== HANDLE EXPANSION CHANGED =====
const handleExpansionChanged = (payload) => {
  console.log('Row key:', payload.rowKey)
  console.log('Expanded:', payload.expanded)
  console.log('All expanded rows:', payload.expandedRows)
  
  // Track expansion state
  if (payload.expanded) {
    console.log('Row expanded:', payload.row.name)
  } else {
    console.log('Row collapsed:', payload.row.name)
  }
}
<\/script>`,

  template: `<template>
  <TSDataGrid :allow-row-expansion="true">
    <!-- ===== CUSTOM DETAIL TEMPLATE ===== -->
    <template #detail="{ row }">
      <div class="custom-detail">
        <!-- ✅ TABS EXAMPLE -->
        <div class="detail-tabs">
          <button 
            v-for="tab in ['Info', 'Activity', 'Documents']"
            :key="tab"
            @click="activeTab = tab"
            :class="{ active: activeTab === tab }"
          >
            {{ tab }}
          </button>
        </div>

        <div class="detail-content">
          <!-- Tab content based on activeTab -->
          <div v-if="activeTab === 'Info'">
            <h4>{{ row.name }}</h4>
            <p>Email: {{ row.email }}</p>
            <p>Phone: {{ row.phone }}</p>
          </div>
          
          <!-- ✅ FORM EXAMPLE -->
          <div v-if="activeTab === 'Activity'">
            <form @submit.prevent="saveRow(row)">
              <input v-model="row.name" />
              <input v-model="row.email" />
              <button type="submit">Save</button>
            </form>
          </div>
          
          <!-- ✅ NESTED GRID EXAMPLE -->
          <div v-if="activeTab === 'Documents'">
            <TSDataGrid
              :columns="documentColumns"
              :data-source="{ type: 'local', data: row.documents }"
            />
          </div>
        </div>

        <!-- ✅ CHART EXAMPLE -->
        <div class="detail-chart">
          <BarChart :data="getChartData(row)" />
        </div>

        <!-- ✅ ACTIONS -->
        <div class="detail-actions">
          <button @click="editRow(row)">Edit</button>
          <button @click="deleteRow(row)">Delete</button>
          <button @click="collapseRow(row.id)">Close</button>
        </div>
      </div>
    </template>
  </TSDataGrid>
</template>

<script setup>
const activeTab = ref('Info')

const editRow = (row) => {
  // Open edit modal
}

const deleteRow = (row) => {
  // Delete row with confirmation
}

const collapseRow = (rowKey) => {
  gridRef.value?.collapseRow(rowKey)
}
<\/script>

<style scoped>
.custom-detail {
  padding: 20px;
  background: #f9f9f9;
  border-radius: 4px;
}

.detail-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  border-bottom: 1px solid #ddd;
}

.detail-tabs button {
  padding: 8px 16px;
  border: none;
  background: transparent;
  cursor: pointer;
  border-bottom: 2px solid transparent;
}

.detail-tabs button.active {
  border-bottom-color: #1976d2;
  color: #1976d2;
  font-weight: 500;
}

.detail-actions {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}

.detail-actions button {
  padding: 8px 16px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: white;
  cursor: pointer;
}
</style>`,

  api: `// ===== PROGRAMMATIC ROW EXPANSION API =====

import { ref } from 'vue'

const gridRef = ref()

// ===== EXPAND ROW =====
gridRef.value?.expandRow(123)  // Expand row with key 123

// ===== COLLAPSE ROW =====
gridRef.value?.collapseRow(123)  // Collapse row with key 123

// ===== TOGGLE ROW =====
gridRef.value?.toggleRowExpansion(123)  // Toggle expansion state

// ===== EXPAND ALL ROWS =====
gridRef.value?.expandAllRows()

// ===== COLLAPSE ALL ROWS =====
gridRef.value?.collapseAllRows()

// ===== CHECK IF ROW IS EXPANDED =====
const isExpanded = gridRef.value?.isRowExpanded(123)
console.log('Row 123 expanded:', isExpanded)

// ===== GET EXPANDED ROWS =====
const expandedRows = gridRef.value?.getExpandedRows()
console.log('Expanded row keys:', expandedRows)

// ===== SET EXPANDED ROWS =====
gridRef.value?.setExpandedRows([123, 456, 789])

// ===== EXPAND FIRST N ROWS =====
const expandFirstN = (count) => {
  const data = gridRef.value?.getData()
  if (data) {
    data.slice(0, count).forEach(row => {
      gridRef.value?.expandRow(row.id)
    })
  }
}

expandFirstN(5)  // Expand first 5 rows

// ===== EXPAND FILTERED ROWS =====
const expandFiltered = () => {
  const filteredData = gridRef.value?.getProcessedData()
  filteredData?.forEach(row => {
    gridRef.value?.expandRow(row.id)
  })
}

// ===== EXPAND BY CONDITION =====
const expandByCondition = (predicate) => {
  const data = gridRef.value?.getData()
  data?.filter(predicate).forEach(row => {
    gridRef.value?.expandRow(row.id)
  })
}

// Example: Expand all rows in Engineering department
expandByCondition(row => row.department === 'Engineering')

// ===== LAZY LOAD DETAIL DATA =====
const detailDataCache = new Map()

const handleExpansionChanged = async (payload) => {
  if (payload.expanded && !detailDataCache.has(payload.rowKey)) {
    // Load detail data on first expansion
    const detailData = await fetchDetailData(payload.rowKey)
    detailDataCache.set(payload.rowKey, detailData)
  }
}

// ===== SAVE EXPANSION STATE TO BACKEND =====
watch(
  () => gridRef.value?.getExpandedRows(),
  async (expandedRows) => {
    await api.saveUserPreferences({
      expandedRows: expandedRows
    })
  }
)

// ===== RESTORE EXPANSION STATE =====
onMounted(async () => {
  const preferences = await api.getUserPreferences()
  if (preferences.expandedRows) {
    nextTick(() => {
      preferences.expandedRows.forEach(key => {
        gridRef.value?.expandRow(key)
      })
    })
  }
})

// ===== EXPANSION WITH ANIMATION CALLBACK =====
const expandWithCallback = (rowKey) => {
  gridRef.value?.expandRow(rowKey)
  
  // Wait for animation to complete
  setTimeout(() => {
    // Scroll to expanded row
    const rowElement = document.querySelector(\`[data-row-key="\${rowKey}"]\`)
    rowElement?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, 300)
}`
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
</script>

<style scoped lang="scss">
@import '../styles/example.scss';

// ===== CUSTOM DETAIL TEMPLATE =====
.custom-detail {
  padding: 24px;
  background: linear-gradient(to bottom, #ffffff 0%, #f9fafb 100%);
  border-left: 4px solid #1976d2;
  animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    max-height: 0;
  }
  to {
    opacity: 1;
    max-height: 1000px;
  }
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid #e0e0e0;

  h4 {
    margin: 0;
    color: #1976d2;
    font-size: 1.125rem;
  }
}

.detail-badge {
  padding: 4px 12px;
  background: #e3f2fd;
  color: #1976d2;
  border-radius: 12px;
  font-size: 0.875rem;
  font-weight: 500;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.detail-section {
  padding: 16px;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;

  h5 {
    margin: 0 0 12px 0;
    color: #424242;
    font-size: 1rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
  }
}

.detail-items {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
}

.detail-label {
  font-size: 0.875rem;
  color: #666;
  font-weight: 500;
}

.detail-value {
  font-size: 0.875rem;
  color: #212121;
  font-weight: 500;
}

.rating-stars {
  color: #ffa726;
  font-size: 0.875rem;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  
  &--active {
    background: #e8f5e9;
    color: #2e7d32;
  }
}

.detail-actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #e0e0e0;
}

.detail-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &--primary {
    background: #1976d2;
    color: white;

    &:hover {
      background: #1565c0;
    }
  }

  &--secondary {
    background: #f5f5f5;
    color: #424242;
    border: 1px solid #ddd;

    &:hover {
      background: #e0e0e0;
    }
  }

  &--danger {
    background: #ffebee;
    color: #c62828;
    border: 1px solid #ef9a9a;

    &:hover {
      background: #ffcdd2;
    }
  }
}

// ===== SIMPLE DETAIL =====
.simple-detail {
  padding: 20px;
  background: #f5f7fa;
  border-left: 3px solid #1976d2;
  font-size: 0.875rem;
  line-height: 1.6;
}

// ===== TOGGLE LABELS =====
.toggle-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: #1976d2;
    background: #f5f9ff;
  }

  input[type="checkbox"] {
    cursor: pointer;
  }

  input[type="checkbox"]:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .toggle-text {
    font-size: 0.875rem;
    font-weight: 500;
  }
}

// ===== SCOPE BADGES =====
.scope-badge {
  display: inline-block;
  padding: 2px 8px;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 4px;
  
  &--all {
    background: #e3f2fd;
    color: #1976d2;
  }
}

// ===== STATS LIST =====
.stats-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
}

.stat-label {
  font-size: 0.875rem;
  color: #666;
}

.stat-value {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1976d2;
}

.btn-clear {
  padding: 6px 16px;
  background: #f44336;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #d32f2f;
  }
}

.btn-remove {
  padding: 6px 10px;
  background: #f44336;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1.25rem;
  transition: all 0.2s;

  &:hover {
    background: #d32f2f;
  }
}
</style>
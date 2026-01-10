<template>
  <div class="example">
    <div class="example-header">
      <h2>📁 Grouping Example</h2>
      <p>Hierarchical data grouping with drag-and-drop, pagination, and expand/collapse</p>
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
        <div class="info-icon">📁</div>
        <div class="info-content">
          <div class="info-title">{{ stats.groupLevels }}</div>
          <div class="info-subtitle">Group Levels</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">🔢</div>
        <div class="info-content">
          <div class="info-title">{{ stats.expandedCount }}</div>
          <div class="info-subtitle">Expanded Groups</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">📄</div>
        <div class="info-content">
          <div class="info-title">{{ currentPage }}/{{ totalPages }}</div>
          <div class="info-subtitle">Current Page</div>
        </div>
      </div>
    </div>

    <!-- Quick Grouping Controls -->
    <div class="grouping-controls">
      <div class="controls-section">
        <h3>🎯 Quick Grouping</h3>
        <div class="group-buttons">
          <button @click="quickGroup('department')" class="group-btn">
            <span class="group-icon">1️⃣</span>
            Department
          </button>
          <button @click="quickGroup('department', 'status')" class="group-btn">
            <span class="group-icon">2️⃣</span>
            Dept → Status
          </button>
          <button @click="quickGroup('department', 'position')" class="group-btn">
            <span class="group-icon">2️⃣</span>
            Dept → Position
          </button>
          <button @click="quickGroup('status', 'department')" class="group-btn">
            <span class="group-icon">2️⃣</span>
            Status → Dept
          </button>
          <button @click="quickGroup('status', 'department', 'position')" class="group-btn">
            <span class="group-icon">3️⃣</span>
            3-Level Group
          </button>
        </div>
      </div>

      <div class="controls-section">
        <h3>⚙️ Group Actions</h3>
        <div class="action-buttons">
          <button @click="expandAll" class="action-btn expand" :disabled="!hasGrouping">
            <span>📂</span> Expand All
          </button>
          <button @click="collapseAll" class="action-btn collapse" :disabled="!hasGrouping">
            <span>📁</span> Collapse All
          </button>
          <button @click="clearGrouping" class="action-btn clear" :disabled="!hasGrouping">
            <span>🗑️</span> Clear Grouping
          </button>
        </div>
      </div>
    </div>

    <!-- Active Groups Display -->
    <Transition name="fade">
      <div v-if="activeGroups.length > 0" class="active-groups-panel">
        <div class="panel-header">
          <h3>📋 Active Grouping Hierarchy</h3>
          <span class="group-count">{{ activeGroups.length }} level(s)</span>
        </div>
        <div class="group-hierarchy">
          <div v-for="(group, index) in activeGroups" :key="group" class="hierarchy-item">
            <div class="hierarchy-connector" v-if="index > 0">
              <div class="connector-line"></div>
              <div class="connector-arrow">→</div>
            </div>
            <div class="hierarchy-card">
              <span class="hierarchy-level">Level {{ index + 1 }}</span>
              <span class="hierarchy-field">{{ getColumnTitle(group) }}</span>
              <span class="hierarchy-badge">{{ getUniqueValues(group).length }} unique</span>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="no-grouping-panel">
        <div class="no-grouping-content">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
            <rect x="8" y="16" width="48" height="12" rx="2" stroke="currentColor" stroke-width="2" />
            <rect x="8" y="32" width="48" height="12" rx="2" stroke="currentColor" stroke-width="2" />
            <rect x="8" y="48" width="48" height="12" rx="2" stroke="currentColor" stroke-width="2" />
          </svg>
          <p>👆 Use the buttons above or drag column headers to the group panel to create groups</p>
        </div>
      </div>
    </Transition>

    <!-- Instructions -->
    <div class="instructions-panel">
      <h3>💡 How to Use Grouping</h3>
      <div class="instructions-grid">
        <div class="instruction-item">
          <span class="instruction-number">1</span>
          <div class="instruction-content">
            <strong>Drag & Drop</strong>
            <p>Drag column headers to the group panel to create groups</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">2</span>
          <div class="instruction-content">
            <strong>Quick Group</strong>
            <p>Use the buttons above for pre-configured groupings</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">3</span>
          <div class="instruction-content">
            <strong>Reorder Groups</strong>
            <p>Drag groups in the panel to change hierarchy order</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">4</span>
          <div class="instruction-content">
            <strong>Expand/Collapse</strong>
            <p>Click group headers in the grid to toggle visibility</p>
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
        
        :allow-grouping="true"
        :show-group-panel="true"
        :allow-sorting="true"
        :allow-filtering="true"
        
        :allow-paging="true"
        :show-pagination="true"
        :page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        
        :show-search="true"
        :show-column-chooser="true"
        
        :max-height="600"
        
        @group-changed="handleGroupChanged"
        @page-changed="handlePageChanged"
        @data-loaded="handleDataLoaded"
      />
    </div>

    <!-- Grouping Details -->
    <div class="grouping-details">
      <h3>📊 Grouping Statistics</h3>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Total Data Rows</div>
          <div class="stat-value">{{ employees.length }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Active Group Levels</div>
          <div class="stat-value">{{ activeGroups.length }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Current Page</div>
          <div class="stat-value">{{ currentPage }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Rows per Page</div>
          <div class="stat-value">{{ pageSize }}</div>
        </div>
      </div>

      <div v-if="activeGroups.length > 0" class="group-breakdown">
        <h4>📋 Group Breakdown by Level</h4>
        <div class="breakdown-list">
          <div v-for="(group, index) in activeGroups" :key="group" class="breakdown-item">
            <div class="breakdown-header">
              <span class="breakdown-level">Level {{ index + 1 }}</span>
              <span class="breakdown-field">{{ getColumnTitle(group) }}</span>
              <span class="breakdown-count">{{ getUniqueValues(group).length }} unique values</span>
            </div>
            <div class="breakdown-values">
              <span v-for="value in getUniqueValues(group).slice(0, 8)" 
                    :key="value" 
                    class="breakdown-badge">
                {{ value || '(Empty)' }}
              </span>
              <span v-if="getUniqueValues(group).length > 8" class="breakdown-more">
                +{{ getUniqueValues(group).length - 8 }} more
              </span>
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
      <h3>✨ Grouping Features</h3>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon">🎯</div>
          <div class="feature-title">Drag & Drop</div>
          <div class="feature-desc">Drag column headers to group panel</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📁</div>
          <div class="feature-title">Multi-Level</div>
          <div class="feature-desc">Unlimited nesting levels</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🔄</div>
          <div class="feature-title">Reordering</div>
          <div class="feature-desc">Drag to reorder group hierarchy</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📂</div>
          <div class="feature-title">Expand/Collapse</div>
          <div class="feature-desc">Toggle group visibility</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🔢</div>
          <div class="feature-title">Pagination</div>
          <div class="feature-desc">Paginate through grouped data</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🔍</div>
          <div class="feature-title">Search & Filter</div>
          <div class="feature-desc">Works with filtering</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">↕️</div>
          <div class="feature-title">Sorting</div>
          <div class="feature-desc">Sort within groups</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">💾</div>
          <div class="feature-title">State Persistence</div>
          <div class="feature-desc">Remember group state</div>
        </div>
      </div>
    </div>

    <!-- Important Notes -->
    <div class="limitations-panel">
      <h3>⚠️ Important Notes</h3>
      <ul class="limitations-list">
        <li>
          <strong>Local Data Only:</strong> Grouping currently only works with local data sources (<code>type: 'local'</code>)
        </li>
        <li>
          <strong>Pagination with Groups:</strong> When grouped, pagination applies to the flattened group rows (includes group headers)
        </li>
        <li>
          <strong>Groupable Columns:</strong> Set <code>groupable: true</code> on column definitions to enable grouping for that column
        </li>
        <li>
          <strong>Drag & Drop:</strong> Drag column headers from the grid to the group panel, or drag within the group panel to reorder
        </li>
        <li>
          <strong>Performance:</strong> Large datasets (>10,000 rows) with multiple group levels may impact performance
        </li>
        <li>
          <strong>Expand/Collapse State:</strong> Group expansion state is persisted if state persistence is enabled
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { mockEmployees } from '../data/mockData'
import { Alignment, ColumnType, DataSourceType, type ColumnDefinition, type DataSourceConfig, type GroupDescriptor } from '../../src/types'
import TSDataGrid from '../../src/components/TSDataGrid.vue'

// ===== DATA =====
const employees = mockEmployees.slice(0, 150)
const gridRef = ref<InstanceType<typeof TSDataGrid>>()
const activeGroups = ref<string[]>([])
const copied = ref(false)
const activeTab = ref('basic')
const currentPage = ref(1)
const pageSize = ref(20)
const totalPages = ref(1)
const expandedGroupsCount = ref(0)

// ===== COMPUTED =====
const hasGrouping = computed(() => activeGroups.value.length > 0)

const stats = computed(() => ({
  totalRecords: employees.length,
  groupLevels: activeGroups.value.length,
  expandedCount: expandedGroupsCount.value,
}))

// ===== COLUMNS =====
const columns: ColumnDefinition[] = [
  { 
    field: 'id', 
    title: 'ID', 
    width: 80, 
    type: ColumnType.Number, 
    groupable: false,
    sortable: true,
    filterable: true,
    alignment: Alignment.Right
  },
  { 
    field: 'name', 
    title: 'Employee Name', 
    width: 200, 
    groupable: false,
    sortable: true,
    filterable: true,
    searchable: true
  },
  { 
    field: 'department', 
    title: 'Department', 
    width: 150, 
    groupable: true,  // ✅ Groupable
    sortable: true,
    filterable: true,
  },
  { 
    field: 'position', 
    title: 'Position', 
    width: 180, 
    groupable: true,  // ✅ Groupable
    sortable: true,
    filterable: true,
  },
  { 
    field: 'salary', 
    title: 'Salary', 
    width: 130, 
    type: ColumnType.Number, 
    groupable: false,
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
    groupable: false,
    sortable: true,
    filterable: true
  },
  { 
    field: 'status', 
    title: 'Status', 
    width: 120, 
    groupable: true,  // ✅ Groupable
    sortable: true,
    filterable: true,
  },
  { 
    field: 'email', 
    title: 'Email', 
    width: 220, 
    groupable: false,
    sortable: true,
    filterable: true,
    searchable: true
  }
]

const dataSource: DataSourceConfig = {
  type: DataSourceType.Local,
  data: employees,
}

// ===== METHODS =====
const handleGroupChanged = (descriptors: GroupDescriptor[]) => {
  console.log('🔷 Group changed event received:', descriptors);
  
  // Extract field names from descriptors
  activeGroups.value = descriptors.map(d => d.field as string);
  
  console.log('✅ Active groups updated:', activeGroups.value);
}

const handlePageChanged = (page: number, size: number) => {
  currentPage.value = page
  pageSize.value = size
  console.log('📄 Page changed:', { page, size })
}

const handleDataLoaded = (data: any[]) => {
  console.log('✅ Data loaded:', data.length, 'records')
  // Calculate total pages
  totalPages.value = Math.ceil(data.length / pageSize.value)
}

const quickGroup = (...fields: string[]) => {
  console.log('🎯 Quick group by:', fields);
  if (gridRef.value) {
    gridRef.value.groupBy(fields)
  }
}

const clearGrouping = () => {
  console.log('🗑️ Clear all grouping');
  if (gridRef.value) {
    gridRef.value.clearGrouping()
  }
}

const expandAll = () => {
  console.log('📂 Expand all groups');
  if (gridRef.value) {
    gridRef.value.expandAllGroups()
  }
}

const collapseAll = () => {
  console.log('📁 Collapse all groups');
  if (gridRef.value) {
    gridRef.value.collapseAllGroups()
  }
}

const getColumnTitle = (field: string): string => {
  return columns.find(col => col.field === field)?.title || field
}

const getUniqueValues = (field: string): any[] => {
  const values = new Set(employees.map(emp => emp[field as keyof typeof emp]))
  return Array.from(values).filter(v => v != null).sort()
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
  { id: 'programmatic', label: 'Programmatic API' },
  { id: 'events', label: 'Events' },
  { id: 'columns', label: 'Column Config' }
]

const codeExamples = {
  basic: `<template>
  <TSDataGrid
    ref="gridRef"
    :columns="columns"
    :data-source="dataSource"
    key-field="id"
    
    <!-- ✅ Enable Grouping -->
    :allow-grouping="true"
    :show-group-panel="true"
    
    <!-- ✅ Enable Pagination with Grouping -->
    :allow-paging="true"
    :show-pagination="true"
    :page-size="20"
    :page-sizes="[10, 20, 50, 100]"
    
    <!-- Optional Features -->
    :allow-sorting="true"
    :allow-filtering="true"
    :show-search="true"
    
    @group-changed="handleGroupChanged"
  />
</template>

<script setup>
import { ref } from 'vue'
import TSDataGrid from '@/components/TSDataGrid.vue'

const gridRef = ref()

// ✅ Must use LOCAL data source for grouping
const dataSource = {
  type: 'local',
  data: employees
}

// ✅ Event receives array of GroupDescriptor
const handleGroupChanged = (descriptors) => {
  console.log('Active groups:', descriptors)
  // descriptors: GroupDescriptor[]
  // [
  //   { field: 'department', expanded: true },
  //   { field: 'position', expanded: true }
  // ]
}
<\/script>`,

  programmatic: `<script setup>
import { ref } from 'vue'

const gridRef = ref()

// ✅ Group by single field
const groupByDepartment = () => {
  gridRef.value?.groupBy('department')
}

// ✅ Group by multiple fields (creates hierarchy)
const groupByMultiple = () => {
  gridRef.value?.groupBy(['department', 'status', 'position'])
  // Creates: Department → Status → Position hierarchy
}

// ✅ Clear all grouping
const clearGrouping = () => {
  gridRef.value?.clearGrouping()
}

// ✅ Expand all groups
const expandAll = () => {
  gridRef.value?.expandAllGroups()
}

// ✅ Collapse all groups
const collapseAll = () => {
  gridRef.value?.collapseAllGroups()
}

// ✅ Get grouped data (flattened with group rows)
const getGroupedData = () => {
  const grouped = gridRef.value?.getGroupedData()
  console.log('Grouped rows:', grouped)
  // Returns flattened array including GroupedRow objects
  // [
  //   { isGroup: true, field: 'department', value: 'IT', items: [...], expanded: true },
  //   { isGroup: false, ...dataRow },
  //   { isGroup: false, ...dataRow },
  //   ...
  // ]
}

// ✅ Get active group descriptors
const getActiveGroups = () => {
  const groups = gridRef.value?.getActiveGroups()
  console.log('Active groups:', groups)
  // Returns: GroupDescriptor[]
  // [
  //   { field: 'department', expanded: true },
  //   { field: 'status', expanded: true }
  // ]
}
<\/script>`,

  events: `<template>
  <TSDataGrid
    @group-changed="handleGroupChanged"
    @page-changed="handlePageChanged"
    @data-loaded="handleDataLoaded"
    @state-changed="handleStateChanged"
  />
</template>

<script setup>
import type { GroupDescriptor } from 'tsdatagrid'

// ✅ Group changed event
const handleGroupChanged = (descriptors: GroupDescriptor[]) => {
  console.log('Grouping changed:', descriptors)
  
  // descriptors is array of GroupDescriptor objects:
  // [
  //   { 
  //     field: 'department',
  //     expanded: true,
  //     sortDirection: 'asc'  // optional
  //   },
  //   { field: 'status', expanded: true }
  // ]
  
  // Extract field names
  const fields = descriptors.map(d => d.field)
  console.log('Grouped by:', fields)
}

// ✅ Page changed event (works with grouping)
const handlePageChanged = (page: number, pageSize: number) => {
  console.log(\`Page \${page}, Size: \${pageSize}\`)
  // When grouped, pagination applies to flattened rows
  // (includes group headers + data rows)
}

// ✅ Data loaded event
const handleDataLoaded = (data: any[]) => {
  console.log('Data loaded:', data.length, 'records')
}

// ✅ State changed event (includes group expansion state)
const handleStateChanged = (state: any) => {
  console.log('State:', state)
  // state.grouping: GroupDescriptor[]
  // state.expandedGroups: Set<string> - keys of expanded groups
}
<\/script>`,

  columns: `import type { ColumnDefinition } from 'tsdatagrid'

const columns: ColumnDefinition[] = [
  {
    field: 'id',
    title: 'ID',
    width: 80,
    type: 'number',
    groupable: false,  // ❌ Cannot be grouped
    sortable: true,
    filterable: true
  },
  {
    field: 'department',
    title: 'Department',
    width: 150,
    groupable: true,   // ✅ Can be grouped
    sortable: true,
    filterable: true,
    // Best practice: Use list filter for groupable columns
    filterConfig: { 
      type: 'list' 
    }
  },
  {
    field: 'status',
    title: 'Status',
    width: 120,
    groupable: true,   // ✅ Can be grouped
    sortable: true,
    filterable: true,
    filterConfig: { 
      type: 'list' 
    }
  },
  {
    field: 'position',
    title: 'Position',
    width: 180,
    groupable: true,   // ✅ Can be grouped
    sortable: true,
    filterable: true
  },
  {
    field: 'salary',
    title: 'Salary',
    width: 120,
    type: 'number',
    groupable: false,  // ❌ Usually don't group by numbers
    sortable: true,
    filterable: true,
    format: 'currency',
    formatter: (value) => \`$\${value?.toLocaleString() || 0}\`
  },
  {
    field: 'hireDate',
    title: 'Hire Date',
    width: 130,
    type: 'date',
    groupable: false,  // ❌ Usually don't group by dates
    sortable: true,
    filterable: true
  }
]

// ✅ Best practices for groupable columns:
// 1. String/text fields (department, status, category, region)
// 2. Enum-like fields with limited distinct values (< 50)
// 3. Set groupable: true explicitly on column definition
// 4. Use list filters for better UX with groupable columns
// 5. Avoid grouping by:
//    - Unique identifiers (ID, email)
//    - Date/time fields (use date ranges instead)
//    - Numbers (use ranges instead)
//    - Long text fields

// ✅ Recommended groupable field types:
// - Department, Category, Type
// - Status, State, Phase
// - Country, Region, City
// - Priority, Severity
// - Team, Owner, Assigned To`
}

const currentCode = computed(() => codeExamples[activeTab.value as keyof typeof codeExamples])

// ===== LIFECYCLE =====
onMounted(() => {
  // Auto-group on mount for demo
  setTimeout(() => {
    console.log('🎬 Initial grouping: Department')
    quickGroup('department')
  }, 800)
})
</script>

<style scoped lang="scss">
@import '../styles/example.scss';

// Grouping-specific styles
.grouping-controls {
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

    .group-buttons,
    .action-buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }

    .group-btn,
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

      &:hover:not(:disabled) {
        border-color: #3498db;
        background: #f0f7ff;
        transform: translateY(-1px);
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .group-icon {
        font-size: 18px;
      }
    }

    .action-btn {
      &.expand {
        border-color: #27ae60;
        color: #27ae60;

        &:hover:not(:disabled) {
          background: #eafaf1;
          border-color: #27ae60;
        }
      }

      &.collapse {
        border-color: #e67e22;
        color: #e67e22;

        &:hover:not(:disabled) {
          background: #fef5e7;
          border-color: #e67e22;
        }
      }

      &.clear {
        border-color: #e74c3c;
        color: #e74c3c;

        &:hover:not(:disabled) {
          background: #fdefef;
          border-color: #e74c3c;
        }
      }
    }
  }
}

.active-groups-panel {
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

    .group-count {
      background: rgba(255, 255, 255, 0.2);
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 13px;
    }
  }

  .group-hierarchy {
    display: flex;
    gap: 15px;
    overflow-x: auto;
    padding: 10px 0;

    .hierarchy-item {
      display: flex;
      align-items: center;
      gap: 15px;

      .hierarchy-connector {
        display: flex;
        align-items: center;
        gap: 8px;

        .connector-line {
          width: 40px;
          height: 2px;
          background: rgba(255, 255, 255, 0.4);
        }

        .connector-arrow {
          font-size: 20px;
          opacity: 0.8;
        }
      }

      .hierarchy-card {
        display: flex;
        flex-direction: column;
        gap: 6px;
        background: rgba(255, 255, 255, 0.15);
        padding: 12px 16px;
        border-radius: 6px;
        min-width: 150px;
        backdrop-filter: blur(10px);

        .hierarchy-level {
          font-size: 11px;
          text-transform: uppercase;
          opacity: 0.8;
          letter-spacing: 0.5px;
        }

        .hierarchy-field {
          font-size: 15px;
          font-weight: 600;
        }

        .hierarchy-badge {
          font-size: 12px;
          background: rgba(255, 255, 255, 0.2);
          padding: 2px 8px;
          border-radius: 10px;
          align-self: flex-start;
        }
      }
    }
  }
}

.no-grouping-panel {
  background: #f8f9fa;
  padding: 40px;
  border-radius: 8px;
  margin-bottom: 20px;

  .no-grouping-content {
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
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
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
      }
    }
  }
}

.grouping-details {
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

  .group-breakdown {
    h4 {
      margin-top: 0;
      margin-bottom: 15px;
      color: #34495e;
      font-size: 15px;
    }

    .breakdown-list {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .breakdown-item {
      background: #f8f9fa;
      padding: 15px;
      border-radius: 6px;

      .breakdown-header {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 10px;

        .breakdown-level {
          background: #3498db;
          color: white;
          padding: 4px 10px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
        }

        .breakdown-field {
          font-weight: 600;
          color: #2c3e50;
        }

        .breakdown-count {
          margin-left: auto;
          font-size: 13px;
          color: #6c757d;
        }
      }

      .breakdown-values {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;

        .breakdown-badge {
          background: white;
          border: 1px solid #ddd;
          padding: 4px 10px;
          border-radius: 4px;
          font-size: 12px;
        }

        .breakdown-more {
          padding: 4px 10px;
          font-size: 12px;
          color: #6c757d;
          font-style: italic;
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
    }

    .feature-desc {
      font-size: 13px;
      color: #6c757d;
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

      code {
        background: rgba(0, 0, 0, 0.05);
        padding: 2px 6px;
        border-radius: 3px;
        font-size: 13px;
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
<template>
  <div class="example">
    <div class="example-header">
      <h2>↕️ Sorting Example</h2>
      <p>Single and multi-column sorting with programmatic control</p>
    </div>

    <!-- Stats Cards -->
    <div class="example-info">
      <div class="info-card">
        <div class="info-icon">📊</div>
        <div class="info-content">
          <div class="info-title">{{ employees.length }}</div>
          <div class="info-subtitle">Total Records</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">🔀</div>
        <div class="info-content">
          <div class="info-title">{{ activeSorts.length }}</div>
          <div class="info-subtitle">Active Sorts</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">⚙️</div>
        <div class="info-content">
          <div class="info-title">{{ sortMode }}</div>
          <div class="info-subtitle">Sort Mode</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">🎯</div>
        <div class="info-content">
          <div class="info-title">{{ sortCycleText }}</div>
          <div class="info-subtitle">Sort Cycle</div>
        </div>
      </div>
    </div>

    <!-- Sorting Mode Toggle -->
    <div class="sorting-mode">
      <h3>🔧 Sorting Mode</h3>
      <div class="mode-toggle">
        <button
          @click="setSortMode(false)"
          :class="['toggle-btn', { active: !multiSort }]"
        >
          <span class="mode-icon">1️⃣</span>
          <span>Single Sort</span>
        </button>
        <button
          @click="setSortMode(true)"
          :class="['toggle-btn', { active: multiSort }]"
        >
          <span class="mode-icon">🔢</span>
          <span>Multi Sort</span>
        </button>
      </div>
      <p class="mode-description">
        {{ modeDescription }}
      </p>
    </div>

    <!-- Programmatic Controls -->
    <div class="sorting-controls">
      <h3>🎮 Programmatic Controls</h3>
      <div class="control-buttons">
        <button @click="sortBySalaryDesc" class="control-btn">
          💰 Sort by Salary (High to Low)
        </button>
        <button @click="sortByNameAsc" class="control-btn">
          👤 Sort by Name (A-Z)
        </button>
        <button @click="sortByDepartmentAndSalary" class="control-btn">
          🏢 Department + Salary
        </button>
        <button @click="clearAllSorts" class="control-btn control-btn--danger">
          🗑️ Clear All Sorts
        </button>
      </div>
    </div>

    <!-- Grid -->
    <div class="grid-wrapper">
      <TSDataGrid
        ref="gridRef"
        :columns="columns"
        :data-source="dataSource"
        key-field="id"
        :allow-sorting="true"
        :multi-sort="multiSort"
        :page-size="15"
        :allow-paging="true"
        @sort-changed="handleSortChanged"
      />
    </div>

    <!-- Active Sorts Display -->
    <Transition name="fade">
      <div v-if="activeSorts.length > 0" class="active-sorts">
        <div class="active-sorts-header">
          <h3>📋 Active Sorts ({{ activeSorts.length }})</h3>
          <button @click="clearAllSorts" class="clear-sorts-btn">
            Clear All
          </button>
        </div>
        <div class="sort-list">
          <div 
            v-for="(sort, index) in activeSorts" 
            :key="sort.field" 
            class="sort-item"
          >
            <span class="sort-badge">{{ index + 1 }}</span>
            <span class="sort-field">{{ getColumnTitle(sort.field) }}</span>
            <span :class="['sort-direction', `sort-${sort.direction}`]">
              <span class="sort-icon">{{ sort.direction === 'asc' ? '↑' : '↓' }}</span>
              {{ sort.direction === 'asc' ? 'Ascending' : 'Descending' }}
            </span>
          </div>
        </div>
      </div>
      <div v-else class="no-sorts">
        <p>👆 Click column headers to sort, or use the controls above</p>
      </div>
    </Transition>

    <!-- How It Works -->
    <div class="sorting-info">
      <h3>💡 How Sorting Works</h3>
      <div class="info-grid">
        <div class="info-section">
          <h4>🖱️ Interactive Sorting</h4>
          <ul>
            <li><strong>Click header:</strong> Sort ascending</li>
            <li><strong>Click again:</strong> Sort descending</li>
            <li><strong>Click third time:</strong> Clear sort</li>
            <li><strong>Multi-sort:</strong> Click multiple headers (order matters!)</li>
          </ul>
        </div>
        <div class="info-section">
          <h4>🎯 Visual Indicators</h4>
          <ul>
            <li><strong>↑ Arrow:</strong> Ascending order</li>
            <li><strong>↓ Arrow:</strong> Descending order</li>
            <li><strong>Numbers:</strong> Sort priority (multi-sort only)</li>
            <li><strong>Highlighted:</strong> Column is sorted</li>
          </ul>
        </div>
        <div class="info-section">
          <h4>🔧 Smart Sorting</h4>
          <ul>
            <li><strong>Strings:</strong> Alphabetical (locale-aware)</li>
            <li><strong>Numbers:</strong> Numeric comparison</li>
            <li><strong>Dates:</strong> Chronological order</li>
            <li><strong>Nulls:</strong> Always sorted to the end</li>
          </ul>
        </div>
        <div class="info-section">
          <h4>⚙️ Sort Modes</h4>
          <ul>
            <li><strong>Single:</strong> Only one column at a time</li>
            <li><strong>Multi:</strong> Multiple columns with priority</li>
            <li><strong>Cycle:</strong> None → ASC → DESC → None</li>
            <li><strong>Persistent:</strong> State saved automatically</li>
          </ul>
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
      <div class="code-tabs">
        <button 
          v-for="tab in codeTabs" 
          :key="tab"
          @click="activeCodeTab = tab"
          :class="['code-tab', { active: activeCodeTab === tab }]"
        >
          {{ tab }}
        </button>
      </div>
      <div class="code-content">
        <pre><code>{{ currentCodeExample }}</code></pre>
      </div>
    </div>

    <!-- Features -->
    <div class="example-features">
      <h3>✨ Sorting Features</h3>
      <div class="features-grid">
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Single and multi-column sorting</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Three-state sort cycle (none/asc/desc)</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Visual sort indicators with arrows</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Sort priority numbers (multi-sort)</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Type-aware sorting (string/number/date)</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Null/undefined handling</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Per-column sortable control</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Default sort configuration</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Custom comparator support</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Sort state persistence</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Programmatic sort control</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Event notifications</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { mockEmployees } from '../data/mockData'
import type { ColumnDefinition, DataSourceConfig, SortDescriptor } from '../../src/types'
import { Alignment, ColumnType, DataSourceType, SortDirection } from '../../src/types'
import TSDataGrid from '../../src/components/TSDataGrid.vue'

const employees = mockEmployees.slice(0, 100)
const gridRef = ref<InstanceType<typeof TSDataGrid>>()
const multiSort = ref(true)
const activeSorts = ref<SortDescriptor[]>([])
const copied = ref(false)
const activeCodeTab = ref('Basic')

const sortMode = computed(() => multiSort.value ? 'Multi' : 'Single')
const sortCycleText = computed(() => 'ASC → DESC → None')

const modeDescription = computed(() => {
  if (multiSort.value) {
    return '🔢 Multi-sort mode: Click multiple column headers to sort by multiple columns. Sort order is shown with numbers (1, 2, 3...). First column clicked has highest priority.'
  } else {
    return '1️⃣ Single-sort mode: Only one column can be sorted at a time. Clicking a new column header clears the previous sort.'
  }
})

const columns: ColumnDefinition[] = [
  { 
    field: 'id', 
    title: 'ID', 
    width: 80, 
    type: ColumnType.Number, 
    sortable: true,
    alignment:Alignment.Right
  },
  { 
    field: 'name', 
    title: 'Employee Name', 
    width: 200, 
    sortable: true 
  },
  { 
    field: 'department', 
    title: 'Department', 
    width: 150, 
    sortable: true 
  },
  { 
    field: 'position', 
    title: 'Position', 
    width: 180, 
    sortable: true 
  },
  { 
    field: 'salary', 
    title: 'Salary', 
    width: 130, 
    type: ColumnType.Number, 
    sortable: true, 
    alignment: Alignment.Right,
    formatter: (value) => `$${value?.toLocaleString() || 0}`
  },
  { 
    field: 'hireDate', 
    title: 'Hire Date', 
    width: 130, 
    type: ColumnType.Date, 
    sortable: true 
  },
  { 
    field: 'status', 
    title: 'Status', 
    width: 120, 
    sortable: true 
  },
]

const dataSource: DataSourceConfig = {
  type: DataSourceType.Local,
  data: employees,
}

const setSortMode = (isMulti: boolean) => {
  multiSort.value = isMulti
  // Clear sorts when switching modes for clarity
  activeSorts.value = []
}

const handleSortChanged = (descriptors: SortDescriptor[]) => {
  activeSorts.value = descriptors
  console.log('📊 Sort changed:', descriptors)
}

const getColumnTitle = (field: string) => {
  return columns.find(col => col.field === field)?.title || field
}

// Programmatic sorting methods
const sortBySalaryDesc = () => {
  if (gridRef.value) {
    // In real implementation, you'd call a grid method like:
    // gridRef.value.sortBy('salary', 'desc')
    console.log('💰 Sorting by salary (descending)')
  }
}

const sortByNameAsc = () => {
  if (gridRef.value) {
    console.log('👤 Sorting by name (ascending)')
  }
}

const sortByDepartmentAndSalary = () => {
  if (gridRef.value) {
    if (!multiSort.value) {
      multiSort.value = true
    }
    console.log('🏢 Sorting by department + salary')
  }
}

const clearAllSorts = () => {
  activeSorts.value = []
  // In real implementation: gridRef.value.clearSorting()
  console.log('🗑️ Clearing all sorts')
}

// Code examples
const codeTabs = ['Basic', 'Multi-Sort', 'Events', 'Programmatic']

const codeExamples = {
  'Basic': `<template>
  <TSDataGrid
    :columns="columns"
    :data-source="dataSource"
    :allow-sorting="true"
    :multi-sort="false"
  />
</template>

<script setup>
const columns = [
  { 
    field: 'name', 
    title: 'Name', 
    sortable: true  // Enable sorting
  },
  { 
    field: 'age', 
    title: 'Age', 
    type: 'number',
    sortable: true 
  },
  { 
    field: 'email', 
    title: 'Email',
    sortable: false  // Disable sorting
  }
]
<\/script>`,

  'Multi-Sort': `<template>
  <TSDataGrid
    :columns="columns"
    :data-source="dataSource"
    :allow-sorting="true"
    :multi-sort="true"
    @sort-changed="handleSortChanged"
  />
</template>

<script setup>
// Multi-sort: Click multiple column headers
// Sort order shown with numbers: 1, 2, 3...

const handleSortChanged = (event) => {
  const sorts = event.sort || event
  console.log('Active sorts:', sorts)
  // [
  //   { field: 'department', direction: 'asc', index: 0 },
  //   { field: 'salary', direction: 'desc', index: 1 }
  // ]
}
<\/script>`,

  'Events': `<template>
  <TSDataGrid
    :columns="columns"
    :data-source="dataSource"
    :allow-sorting="true"
    @sort-changed="onSortChanged"
    @state-changed="onStateChanged"
  />
</template>

<script setup>
import { SortDirection } from 'tsdatagrid'

const onSortChanged = (event) => {
  const descriptors = event.sort || event
  descriptors.forEach(sort => {
    console.log(\`Field: \${sort.field}\`)
    console.log(\`Direction: \${sort.direction}\`) // 'asc' or 'desc'
    console.log(\`Index: \${sort.index}\`)
  })
}

const onStateChanged = (event) => {
  // Includes sorting state
  console.log('Sorting:', event.state.sorting)
}
<\/script>`,

  'Programmatic': `<template>
  <TSDataGrid
    ref="gridRef"
    :columns="columns"
    :data-source="dataSource"
    :allow-sorting="true"
  />
  <button @click="sortBySalary">Sort by Salary</button>
</template>

<script setup>
import { ref } from 'vue'
import { SortDirection } from 'tsdatagrid'

const gridRef = ref()

// Note: These methods would be exposed by the grid
// Currently, sorting is done via UI clicks

const sortBySalary = () => {
  // Planned API (not yet implemented):
  // gridRef.value.sortBy('salary', SortDirection.Descending)
  
  // For now, trigger via column header click
  console.log('Use column header click to sort')
}

const clearSorting = () => {
  // gridRef.value.clearSorting()
}

const getSortState = () => {
  // return gridRef.value.getSortDescriptors()
}
<\/script>`
}

const currentCodeExample = computed(() => {
  return codeExamples[activeCodeTab.value as keyof typeof codeExamples]
})

const copyCode = () => {
  navigator.clipboard.writeText(currentCodeExample.value).then(() => {
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  })
}
</script>

<style scoped lang="scss">
@import '../styles/example.scss';

// Additional styles for sorting example
.sorting-mode {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;

  h3 {
    margin-top: 0;
    margin-bottom: 15px;
    color: #2c3e50;
  }

  .mode-description {
    margin: 15px 0 0 0;
    padding: 12px;
    background: white;
    border-radius: 6px;
    border-left: 3px solid #3498db;
    font-size: 14px;
    line-height: 1.6;
  }
}

.mode-toggle {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;

  .toggle-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 12px 20px;
    background: white;
    border: 2px solid #ddd;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.2s;
    font-size: 14px;
    font-weight: 500;

    &:hover {
      border-color: #3498db;
      background: #f0f7ff;
    }

    &.active {
      border-color: #3498db;
      background: #3498db;
      color: white;
    }

    .mode-icon {
      font-size: 20px;
    }
  }
}

.sorting-controls {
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

  .control-buttons {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 10px;
  }

  .control-btn {
    padding: 10px 16px;
    background: #3498db;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    transition: all 0.2s;

    &:hover {
      background: #2980b9;
      transform: translateY(-1px);
    }

    &--danger {
      background: #e74c3c;

      &:hover {
        background: #c0392b;
      }
    }
  }
}

.active-sorts {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
  margin: 20px 0;
  animation: slideIn 0.3s ease-out;

  .active-sorts-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;

    h3 {
      margin: 0;
      color: #2c3e50;
    }

    .clear-sorts-btn {
      padding: 6px 12px;
      background: #e74c3c;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
      transition: background 0.2s;

      &:hover {
        background: #c0392b;
      }
    }
  }

  .sort-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .sort-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    background: white;
    border-radius: 6px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);

    .sort-badge {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      background: #3498db;
      color: white;
      border-radius: 50%;
      font-size: 12px;
      font-weight: 600;
    }

    .sort-field {
      flex: 1;
      font-weight: 500;
      color: #2c3e50;
    }

    .sort-direction {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      border-radius: 4px;
      font-size: 13px;
      font-weight: 500;

      .sort-icon {
        font-size: 16px;
      }

      &.sort-asc {
        background: #d4edda;
        color: #155724;
      }

      &.sort-desc {
        background: #f8d7da;
        color: #721c24;
      }
    }
  }
}

.no-sorts {
  padding: 40px;
  text-align: center;
  color: #6c757d;
  font-size: 14px;
  background: #f8f9fa;
  border-radius: 8px;
  margin: 20px 0;
}

.sorting-info {
  background: #fff;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  padding: 20px;
  margin: 20px 0;

  h3 {
    margin-top: 0;
    color: #2c3e50;
  }

  .info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;
    margin-top: 15px;
  }

  .info-section {
    h4 {
      margin-top: 0;
      margin-bottom: 10px;
      color: #34495e;
      font-size: 15px;
    }

    ul {
      margin: 0;
      padding-left: 20px;

      li {
        margin-bottom: 8px;
        line-height: 1.6;
        font-size: 14px;
        color: #555;

        strong {
          color: #2c3e50;
        }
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
<template>
  <div class="example">
    <div class="example-header">
      <h2>🔍 Filtering Example</h2>
      <p>Excel-style column filtering with unique values selection</p>
    </div>

    <!-- Stats -->
    <div class="filter-stats">
      <div class="stat-card">
        <div class="stat-icon">📊</div>
        <div class="stat-content">
          <div class="stat-value">{{ totalRecords }}</div>
          <div class="stat-label">Total Records</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📋</div>
        <div class="stat-content">
          <div class="stat-value">{{ filteredCount }}</div>
          <div class="stat-label">Filtered Records</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🔍</div>
        <div class="stat-content">
          <div class="stat-value">{{ activeFiltersCount }}</div>
          <div class="stat-label">Active Filters</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📈</div>
        <div class="stat-content">
          <div class="stat-value">{{ filterPercentage }}%</div>
          <div class="stat-label">Shown</div>
        </div>
      </div>
    </div>

    <!-- Quick Filters -->
    <div class="quick-filters">
      <h3>⚡ Quick Filters (Programmatic)</h3>
      <div class="quick-filter-buttons">
        <button @click="filterByDepartment('IT')" class="quick-filter-btn">
          💻 IT Department
        </button>
        <button @click="filterByDepartment('Sales')" class="quick-filter-btn">
          📊 Sales Department
        </button>
        <button @click="filterByDepartment('HR')" class="quick-filter-btn">
          👥 HR Department
        </button>
        <button @click="filterByStatus('Active')" class="quick-filter-btn">
          ✅ Active Only
        </button>
        <button @click="filterHighSalary" class="quick-filter-btn">
          💰 Salary > $80k
        </button>
        <button @click="filterSalaryRange" class="quick-filter-btn">
          📊 Salary $60k-$100k
        </button>
        <button @click="filterRecentHires" class="quick-filter-btn">
          📅 Hired This Year
        </button>
        <button @click="clearAllFilters" class="quick-filter-btn clear">
          🗑️ Clear All Filters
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
        :allow-filtering="true"
        :allow-sorting="true"
        :page-size="20"
        @filter-changed="handleFilterChanged"
      />
    </div>

    <!-- Active Filters Display -->
    <Transition name="fade">
      <div v-if="activeFiltersDisplay.length > 0" class="filter-info">
        <div class="filter-info-header">
          <h3>🎯 Active Filters ({{ activeFiltersDisplay.length }})</h3>
          <button @click="clearAllFilters" class="clear-btn">Clear All</button>
        </div>
        <ul class="filter-list">
          <li v-for="filter in activeFiltersDisplay" :key="filter.field" class="filter-item">
            <div class="filter-badge">{{ getOperatorBadge(filter.operator) }}</div>
            <div class="filter-details">
              <strong>{{ filter.columnTitle }}</strong>
              <span class="filter-value">{{ filter.displayValue }}</span>
            </div>
            <button @click="removeFilter(filter.field)" class="remove-filter-btn" title="Remove">×</button>
          </li>
        </ul>
      </div>
      <div v-else class="no-filters">
        <p>👆 Click column filter icons to apply filters, or use the quick filter buttons above</p>
      </div>
    </Transition>

    <!-- How It Works -->
    <div class="filtering-guide">
      <h3>💡 How to Filter</h3>
      <div class="guide-grid">
        <div class="guide-section">
          <h4>🖱️ Interactive Filtering</h4>
          <ol>
            <li>Click the <strong>filter icon</strong> in any column header</li>
            <li>Filter panel opens with <strong>all values checked</strong></li>
            <li><strong>Uncheck</strong> values you DON'T want to see</li>
            <li>Use <strong>search box</strong> to find specific values</li>
            <li>Click <strong>OK</strong> to apply filter</li>
            <li>Click <strong>Clear Filter</strong> to remove and show all</li>
          </ol>
        </div>

        <div class="guide-section">
          <h4>🎯 Filter Panel Features</h4>
          <ul>
            <li><strong>Select All:</strong> Check/uncheck all values at once</li>
            <li><strong>Search:</strong> Find values in large lists</li>
            <li><strong>(Blanks):</strong> Filter for empty/null values</li>
            <li><strong>Counts:</strong> See how many rows have each value</li>
            <li><strong>Multiple Filters:</strong> Apply filters to multiple columns</li>
            <li><strong>Active Indicator:</strong> Filtered columns show blue icon</li>
          </ul>
        </div>

        <div class="guide-section">
          <h4>⚡ Programmatic Filters</h4>
          <ul>
            <li><code>filterIn(field, values)</code> - Match list of values</li>
            <li><code>filterEquals(field, value)</code> - Exact match</li>
            <li><code>filterContains(field, text)</code> - Text search</li>
            <li><code>filterGreaterThan(field, value)</code> - Greater than</li>
            <li><code>filterLessThan(field, value)</code> - Less than</li>
            <li><code>filterBetween(field, min, max)</code> - Range filter</li>
          </ul>
        </div>

        <div class="guide-section">
          <h4>🔧 Advanced Features</h4>
          <ul>
            <li><strong>Multi-Column:</strong> Filter by multiple columns</li>
            <li><strong>AND Logic:</strong> All filters must match</li>
            <li><strong>Active Chips:</strong> See and remove active filters</li>
            <li><strong>Type-Aware:</strong> Different operators per data type</li>
            <li><strong>Performance:</strong> Efficient for large datasets</li>
            <li><strong>State Persistence:</strong> Filters saved automatically</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Filter Operators -->
    <div class="filter-operators">
      <h3>🔧 Available Filter Operators</h3>
      <div class="operators-grid">
        <div class="operator-group">
          <h4>📝 Text Operators</h4>
          <ul>
            <li><code>equals</code> - Exact match</li>
            <li><code>notEquals</code> - Not equal to</li>
            <li><code>contains</code> - Contains text</li>
            <li><code>notContains</code> - Doesn't contain</li>
            <li><code>startsWith</code> - Starts with</li>
            <li><code>endsWith</code> - Ends with</li>
            <li><code>isEmpty</code> - Empty/blank</li>
            <li><code>isNotEmpty</code> - Not empty</li>
          </ul>
        </div>
        <div class="operator-group">
          <h4>🔢 Number Operators</h4>
          <ul>
            <li><code>equals</code> - Equals number</li>
            <li><code>notEquals</code> - Not equal</li>
            <li><code>greaterThan</code> - Greater than</li>
            <li><code>greaterThanOrEqual</code> - Greater or equal</li>
            <li><code>lessThan</code> - Less than</li>
            <li><code>lessThanOrEqual</code> - Less or equal</li>
            <li><code>between</code> - Between range</li>
            <li><code>isNull</code> - Null/empty</li>
          </ul>
        </div>
        <div class="operator-group">
          <h4>📅 Date Operators</h4>
          <ul>
            <li><code>equals</code> - Exact date</li>
            <li><code>before</code> - Before date</li>
            <li><code>after</code> - After date</li>
            <li><code>between</code> - Date range</li>
            <li><code>today</code> - Today</li>
            <li><code>yesterday</code> - Yesterday</li>
            <li><code>thisWeek</code> - This week</li>
            <li><code>thisMonth</code> - This month</li>
          </ul>
        </div>
        <div class="operator-group">
          <h4>📋 List Operators</h4>
          <ul>
            <li><code>in</code> - In list (Excel-style)</li>
            <li><code>notIn</code> - Not in list</li>
            <li>✓ Checkbox selection for unique values</li>
            <li>✓ Search within filter panel</li>
            <li>✓ Select/Deselect all</li>
            <li>✓ Show counts per value</li>
            <li>✓ Handle blank/null values</li>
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
          :key="tab"
          @click="activeTab = tab"
          :class="['code-tab', { active: activeTab === tab }]"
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
      <h3>✨ Filtering Features</h3>
      <div class="features-grid">
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Excel-style filter panel</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Unique values with checkboxes</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Search within filter values</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Select/Deselect all toggle</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Multiple column filters (AND logic)</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Active filters display chips</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Remove individual filters</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Clear all filters button</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Programmatic filter API</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Type-specific operators</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Blank/null value handling</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>OData remote filtering support</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Value counts display</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Case-insensitive search</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Filter state persistence</span>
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
import type { ColumnDefinition, DataSourceConfig, FilterCondition, ActiveFilter } from '../../src/types'
import { Alignment, ColumnType, DataSourceType, FilterOperator } from '../../src/types'
import TSDataGrid from '../../src/components/TSDataGrid.vue'

const employees = mockEmployees.slice(0, 200)
const totalRecords = employees.length

const gridRef = ref<InstanceType<typeof TSDataGrid>>()
const filteredCount = ref(totalRecords)
const activeFiltersCount = ref(0)
const activeFiltersDisplay = ref<ActiveFilter[]>([])
const copied = ref(false)
const activeTab = ref('Basic')

const codeTabs = ['Basic', 'Programmatic', 'Events', 'Advanced']

const filterPercentage = computed(() => {
  if (totalRecords === 0) return 0
  return Math.round((filteredCount.value / totalRecords) * 100)
})

const columns: ColumnDefinition[] = [
  { 
    field: 'id', 
    title: 'ID', 
    width: 80, 
    type: ColumnType.Number, 
    filterable: true,
    alignment: Alignment.Right
  },
  { 
    field: 'name', 
    title: 'Name', 
    width: 200, 
    filterable: true 
  },
  { 
    field: 'department', 
    title: 'Department', 
    width: 150, 
    filterable: true 
  },
  { 
    field: 'position', 
    title: 'Position', 
    width: 180, 
    filterable: true 
  },
  { 
    field: 'salary', 
    title: 'Salary', 
    width: 130, 
    type: ColumnType.Number, 
    filterable: true,
    alignment: Alignment.Right,
    formatter: (value) => `$${value?.toLocaleString() || 0}`
  },
  { 
    field: 'hireDate', 
    title: 'Hire Date', 
    width: 130, 
    type: ColumnType.Date, 
    filterable: true 
  },
  { 
    field: 'status', 
    title: 'Status', 
    width: 120, 
    filterable: true 
  },
]

const dataSource: DataSourceConfig = {
  type: DataSourceType.Local,
  data: employees,
}

// ✅ Programmatic filter methods
const filterByDepartment = (dept: string) => {
  if (gridRef.value) {
    gridRef.value.filterIn('department', [dept])
    console.log(`✅ Filtered to ${dept} department`)
  }
}

const filterByStatus = (status: string) => {
  if (gridRef.value) {
    gridRef.value.filterEquals('status', status)
    console.log(`✅ Filtered to ${status} status`)
  }
}

const filterHighSalary = () => {
  if (gridRef.value) {
    gridRef.value.filterGreaterThan('salary', 80000)
    console.log('✅ Filtered to salary > $80,000')
  }
}

const filterSalaryRange = () => {
  if (gridRef.value) {
    gridRef.value.filterBetween('salary', 60000, 100000)
    console.log('✅ Filtered to salary $60k-$100k')
  }
}

const filterRecentHires = () => {
  if (gridRef.value) {
    const thisYear = new Date()
    thisYear.setMonth(0, 1)
    thisYear.setHours(0, 0, 0, 0)
    
    gridRef.value.filterGreaterThan('hireDate', thisYear)
    console.log('✅ Filtered to hires this year')
  }
}

const clearAllFilters = () => {
  if (gridRef.value) {
    gridRef.value.clearFilters()
    console.log('🗑️ All filters cleared')
  }
}

const removeFilter = (field: string) => {
  if (gridRef.value) {
    gridRef.value.removeFilter(field)
    console.log(`🗑️ Removed filter for ${field}`)
  }
}

const handleFilterChanged = (event: any) => {
  const { filters, activeFilters } = event
  activeFiltersCount.value = filters.length
  activeFiltersDisplay.value = activeFilters || []
  
  // Update filtered count from grid's current data
  // This would come from a data-loaded event in practice
  console.log('🔍 Filters changed:', filters.length, 'active filters')
}

const getOperatorBadge = (operator: string): string => {
  const badges: Record<string, string> = {
    'equals': '=',
    'notEquals': '≠',
    'contains': '⊃',
    'startsWith': '⊐',
    'endsWith': '⊒',
    'greaterThan': '>',
    'lessThan': '<',
    'greaterThanOrEqual': '≥',
    'lessThanOrEqual': '≤',
    'between': '↔',
    'in': '∈',
    'notIn': '∉',
  }
  return badges[operator] || operator
}

const codeExamples = {
  'Basic': `<template>
  <TSDataGrid
    :columns="columns"
    :data-source="dataSource"
    :allow-filtering="true"
    @filter-changed="handleFilterChanged"
  />
</template>

<script setup>
// Filter event provides filters and active display
const handleFilterChanged = (event) => {
  const { filters, activeFilters } = event
  console.log('Filters:', filters)
  console.log('Active filters:', activeFilters)
}
<\/script>`,

  'Programmatic': `<template>
  <TSDataGrid
    ref="gridRef"
    :columns="columns"
    :data-source="dataSource"
    :allow-filtering="true"
  />
  
  <button @click="filterIT">IT Only</button>
  <button @click="filterHighSalary">Salary > $80k</button>
  <button @click="clearFilters">Clear All</button>
</template>

<script setup>
import { ref } from 'vue'
import { FilterOperator } from 'tsdatagrid'

const gridRef = ref()

// Filter to specific values
const filterIT = () => {
  gridRef.value.filterIn('department', ['IT'])
}

// Filter by comparison
const filterHighSalary = () => {
  gridRef.value.filterGreaterThan('salary', 80000)
}

// Clear all filters
const clearFilters = () => {
  gridRef.value.clearFilters()
}

// Available methods:
// - filterEquals(field, value)
// - filterContains(field, text)
// - filterIn(field, values[])
// - filterGreaterThan(field, value)
// - filterLessThan(field, value)
// - filterBetween(field, min, max)
// - removeFilter(field)
// - clearFilters()
// - getFilters()
// - getActiveFilters()
<\/script>`,

  'Events': `<template>
  <TSDataGrid
    :columns="columns"
    :data-source="dataSource"
    :allow-filtering="true"
    @filter-changed="onFilterChanged"
    @filter-cleared="onFilterCleared"
  />
</template>

<script setup>
const onFilterChanged = (event) => {
  const { filters, activeFilters } = event
  
  // filters: FilterCondition[]
  // - field: column field name
  // - operator: 'in', 'equals', 'contains', etc.
  // - value: filter value
  // - value2: second value (for 'between')
  
  // activeFilters: ActiveFilter[]
  // - All properties from FilterCondition, plus:
  // - displayValue: formatted display string
  // - columnTitle: column header text
  // - removable: can be removed
  
  console.log('Filters applied:', filters.length)
  activeFilters.forEach(f => {
    console.log(\`\${f.columnTitle}: \${f.displayValue}\`)
  })
}

const onFilterCleared = () => {
  console.log('All filters cleared')
}
<\/script>`,

  'Advanced': `<script setup>
import { FilterOperator } from 'tsdatagrid'

// Complex filtering scenarios

// 1. Multiple filters (AND logic)
const filterMultiple = () => {
  gridRef.value.filterIn('department', ['IT', 'Engineering'])
  gridRef.value.filterGreaterThan('salary', 70000)
  gridRef.value.filterEquals('status', 'Active')
  // Shows: Active IT/Engineering employees with salary > $70k
}

// 2. Date range filtering
const filterDateRange = () => {
  const startDate = new Date('2023-01-01')
  const endDate = new Date('2023-12-31')
  gridRef.value.filterBetween('hireDate', startDate, endDate)
}

// 3. Text search
const searchNames = (searchTerm) => {
  gridRef.value.filterContains('name', searchTerm)
}

// 4. Custom filter logic
const filterSeniorEngineers = () => {
  // Use the underlying updateFilter method for custom conditions
  gridRef.value.applyFilter('position', FilterOperator.Contains, 'Senior')
  gridRef.value.applyFilter('department', FilterOperator.Equals, 'Engineering')
}

// 5. Get current filter state
const logFilterState = () => {
  const filters = gridRef.value.getFilters()
  const activeFilters = gridRef.value.getActiveFilters()
  
  console.log('Current filters:', filters)
  console.log('Active display:', activeFilters)
  
  // Check if specific field is filtered
  const hasNameFilter = gridRef.value.hasFilter('name')
  console.log('Name filtered:', hasNameFilter)
}

// 6. Programmatic filter with custom operator
const applyCustomFilter = () => {
  gridRef.value.applyFilter(
    'salary',
    FilterOperator.Between,
    50000,
    100000
  )
}
<\/script>`
}

const currentCodeExample = computed(() => {
  return codeExamples[activeTab.value as keyof typeof codeExamples]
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

// Additional styles for filtering example
.filter-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 15px;
  margin-bottom: 20px;

  .stat-card {
    display: flex;
    align-items: center;
    gap: 15px;
    padding: 20px;
    background: white;
    border: 1px solid #e1e8ed;
    border-radius: 8px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);

    .stat-icon {
      font-size: 32px;
    }

    .stat-content {
      flex: 1;

      .stat-value {
        font-size: 28px;
        font-weight: 700;
        color: #2c3e50;
        line-height: 1;
      }

      .stat-label {
        margin-top: 4px;
        font-size: 13px;
        color: #6c757d;
      }
    }
  }
}

.quick-filters {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;

  h3 {
    margin-top: 0;
    margin-bottom: 15px;
    color: #2c3e50;
  }

  .quick-filter-buttons {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 10px;
  }

  .quick-filter-btn {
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

    &.clear {
      background: #e74c3c;

      &:hover {
        background: #c0392b;
      }
    }
  }
}

.filter-info {
  background: #fff;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  padding: 20px;
  margin: 20px 0;
  animation: slideIn 0.3s ease-out;

  .filter-info-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;

    h3 {
      margin: 0;
      color: #2c3e50;
    }

    .clear-btn {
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

  .filter-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .filter-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    background: #f8f9fa;
    border-radius: 6px;

    .filter-badge {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      background: #3498db;
      color: white;
      border-radius: 4px;
      font-weight: 600;
      font-size: 14px;
    }

    .filter-details {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;

      strong {
        color: #2c3e50;
        font-size: 14px;
      }

      .filter-value {
        color: #6c757d;
        font-size: 13px;
      }
    }

    .remove-filter-btn {
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #dc3545;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 18px;
      line-height: 1;
      transition: background 0.2s;

      &:hover {
        background: #c82333;
      }
    }
  }
}

.no-filters {
  padding: 40px;
  text-align: center;
  color: #6c757d;
  font-size: 14px;
  background: #f8f9fa;
  border-radius: 8px;
  margin: 20px 0;
}

.filtering-guide {
  background: #fff;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  padding: 20px;
  margin: 20px 0;

  h3 {
    margin-top: 0;
    color: #2c3e50;
  }

  .guide-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 20px;
    margin-top: 15px;
  }

  .guide-section {
    h4 {
      margin-top: 0;
      margin-bottom: 10px;
      color: #34495e;
      font-size: 15px;
    }

    ul, ol {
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

        code {
          padding: 2px 6px;
          background: #f8f9fa;
          border: 1px solid #e1e8ed;
          border-radius: 3px;
          font-size: 12px;
          color: #c7254e;
        }
      }
    }
  }
}

.filter-operators {
  background: #fff;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  padding: 20px;
  margin: 20px 0;

  h3 {
    margin-top: 0;
    color: #2c3e50;
  }

  .operators-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 20px;
    margin-top: 15px;
  }

  .operator-group {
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
        margin-bottom: 6px;
        line-height: 1.5;
        font-size: 13px;
        color: #555;

        code {
          padding: 2px 6px;
          background: #f8f9fa;
          border: 1px solid #e1e8ed;
          border-radius: 3px;
          font-size: 12px;
          color: #c7254e;
          font-family: 'Courier New', monospace;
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
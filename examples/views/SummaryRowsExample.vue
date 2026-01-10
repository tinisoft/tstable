<template>
  <div class="example">
    <div class="example-header">
      <h2>🧮 Summary & Aggregations Example</h2>
      <p>Grid-level, page-level, and group-level summary calculations with custom formatters</p>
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
        <div class="info-icon">💰</div>
        <div class="info-content">
          <div class="info-title">{{ formatCurrency(stats.totalSalary) }}</div>
          <div class="info-subtitle">Total Salary</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">📈</div>
        <div class="info-content">
          <div class="info-title">{{ formatCurrency(stats.averageSalary) }}</div>
          <div class="info-subtitle">Average Salary</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-icon">🎯</div>
        <div class="info-content">
          <div class="info-title">{{ stats.activeSummaries }}</div>
          <div class="info-subtitle">Active Summaries</div>
        </div>
      </div>
    </div>

    <!-- Quick Actions Controls -->
    <div class="column-controls">
      <div class="controls-section">
        <h3>🎯 Summary Presets</h3>
        <div class="action-buttons">
          <button @click="showBasicSummaries" class="action-btn show-all">
            <span class="action-icon">📊</span>
            Basic (Sum + Avg)
          </button>
          <button @click="showStatisticalSummaries" class="action-btn hide-optional">
            <span class="action-icon">📈</span>
            Statistical
          </button>
          <button @click="showAllSummaries" class="action-btn show-essential">
            <span class="action-icon">⭐</span>
            All Summaries
          </button>
          <button @click="clearAllSummaries" class="action-btn reset">
            <span class="action-icon">🗑️</span>
            Clear All
          </button>
        </div>
      </div>

      <div class="controls-section">
        <h3>📍 Summary Scope</h3>
        <div class="action-buttons">
          <label class="toggle-label">
            <input type="checkbox" v-model="showGridSummary" />
            <span class="toggle-text">Grid Summary (Footer)</span>
          </label>
          <label class="toggle-label">
            <input type="checkbox" v-model="showPageSummary" />
            <span class="toggle-text">Page Summary</span>
          </label>
          <label class="toggle-label">
            <input type="checkbox" v-model="showGroupSummary" :disabled="!showGrouping" />
            <span class="toggle-text">Group Summary</span>
          </label>
          <label class="toggle-label">
            <input type="checkbox" v-model="showGrouping" />
            <span class="toggle-text">Enable Grouping</span>
          </label>
        </div>
      </div>
    </div>

    <!-- Active Summaries Panel -->
    <Transition name="fade">
      <div v-if="activeSummariesList.length > 0" class="active-columns-panel">
        <div class="panel-header">
          <h3>📊 Active Summaries ({{ activeSummariesList.length }})</h3>
          <button @click="clearAllSummaries" class="btn-clear">Clear All</button>
        </div>
        <div class="columns-list">
          <div v-for="(summary, index) in activeSummariesList" :key="`${summary.field}-${summary.type}`"
            class="column-card" :class="`column-card--${summary.scope}`">
            <div class="column-index">{{ index + 1 }}</div>
            <div class="column-info">
              <div class="column-title">
                {{ getColumnTitle(summary.field) }}
                <span class="scope-badge" :class="`scope-badge--${summary.scope}`">
                  {{ getScopeLabel(summary.scope) }}
                </span>
              </div>
              <div class="column-details">
                <span class="detail-item">Field: <code>{{ summary.field }}</code></span>
                <span class="detail-item">
                  Type: <span class="type-badge">{{ summary.type }}</span>
                </span>
                <span class="detail-item" v-if="summary.precision !== undefined">
                  Precision: <strong>{{ summary.precision }}</strong>
                </span>
              </div>
            </div>
            <div class="column-actions">
              <button @click="removeSummary(summary.field, summary.type)" class="btn-remove" title="Remove summary">
                ✖
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Add Summary Panel -->
    <div class="add-summary-panel">
      <div class="panel-header">
        <h3>➕ Add Summary</h3>
      </div>
      <div class="add-summary-form">
        <div class="form-group">
          <label>Column:</label>
          <select v-model="newSummary.field" class="form-select">
            <option value="">Select column...</option>
            <option v-for="col in numericColumns" :key="col.field" :value="col.field">
              {{ col.title }}
            </option>
          </select>
        </div>
        <div class="form-group">
          <label>Type:</label>
          <select v-model="newSummary.type" class="form-select">
            <option value="sum">Sum</option>
            <option value="avg">Average</option>
            <option value="min">Minimum</option>
            <option value="max">Maximum</option>
            <option value="count">Count</option>
            <option value="median">Median</option>
            <option value="stdDev">Std Deviation</option>
            <option value="variance">Variance</option>
          </select>
        </div>
        <div class="form-group">
          <label>Scope:</label>
          <select v-model="newSummary.scope" class="form-select">
            <option value="all">Grid (All Data)</option>
            <option value="page">Page (Current Page)</option>
            <option value="group" v-if="showGrouping">Group</option>
          </select>
        </div>
        <div class="form-group">
          <label>Precision:</label>
          <input v-model.number="newSummary.precision" type="number" min="0" max="4" class="form-input" />
        </div>
        <button @click="addNewSummary" class="btn-add" :disabled="!newSummary.field || !newSummary.type">
          ➕ Add Summary
        </button>
      </div>
    </div>

    <!-- Instructions -->
    <div class="instructions-panel">
      <h3>💡 How to Use Summaries</h3>
      <div class="instructions-grid">
        <div class="instruction-item">
          <span class="instruction-number">1</span>
          <div class="instruction-content">
            <strong>Grid Summary</strong>
            <p>Displays at the bottom of the grid. Calculates across <strong>all data</strong>, regardless of
              pagination.</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">2</span>
          <div class="instruction-content">
            <strong>Page Summary</strong>
            <p>Shows calculations for the <strong>current page only</strong>. Displays in a separate row above grid
              summary.</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">3</span>
          <div class="instruction-content">
            <strong>Group Summary</strong>
            <p>When grouping is enabled, shows summary for each group in the group footer row.</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">4</span>
          <div class="instruction-content">
            <strong>Multiple Summaries</strong>
            <p>You can add multiple summary types for the same column (e.g., Sum + Average + Max).</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">5</span>
          <div class="instruction-content">
            <strong>Custom Formatters</strong>
            <p>Use custom formatter functions to display values in currency, percentage, or any custom format.</p>
          </div>
        </div>
        <div class="instruction-item">
          <span class="instruction-number">6</span>
          <div class="instruction-content">
            <strong>Auto-Update</strong>
            <p>Summaries automatically recalculate when you filter, sort, or change data.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Summary Types Demo -->
    <div class="resize-reorder-demo">
      <h3>🎯 Summary Types</h3>
      <div class="demo-grid">
        <div class="demo-card">
          <h4>📊 Basic Aggregations</h4>
          <ul class="demo-list">
            <li>
              <span class="demo-icon">➕</span>
              <span><strong>Sum:</strong> Total of all values</span>
            </li>
            <li>
              <span class="demo-icon">📊</span>
              <span><strong>Average:</strong> Mean value</span>
            </li>
            <li>
              <span class="demo-icon">🔢</span>
              <span><strong>Count:</strong> Number of records</span>
            </li>
            <li>
              <span class="demo-icon">↕️</span>
              <span><strong>Min/Max:</strong> Smallest/largest value</span>
            </li>
          </ul>
        </div>

        <div class="demo-card">
          <h4>📈 Statistical Aggregations</h4>
          <ul class="demo-list">
            <li>
              <span class="demo-icon">📊</span>
              <span><strong>Median:</strong> Middle value</span>
            </li>
            <li>
              <span class="demo-icon">📉</span>
              <span><strong>Std Deviation:</strong> Data spread</span>
            </li>
            <li>
              <span class="demo-icon">📈</span>
              <span><strong>Variance:</strong> Data variability</span>
            </li>
            <li>
              <span class="demo-icon">🎯</span>
              <span><strong>Distinct Count:</strong> Unique values</span>
            </li>
          </ul>
        </div>

        <div class="demo-card">
          <h4>🎨 Custom Summaries</h4>
          <ul class="demo-list">
            <li>
              <span class="demo-icon">🔗</span>
              <span><strong>Concat:</strong> Join text values</span>
            </li>
            <li>
              <span class="demo-icon">⏮️</span>
              <span><strong>First:</strong> First value</span>
            </li>
            <li>
              <span class="demo-icon">⏭️</span>
              <span><strong>Last:</strong> Last value</span>
            </li>
            <li>
              <span class="demo-icon">🛠️</span>
              <span><strong>Custom:</strong> Your own calculation</span>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Grid -->
    <div class="grid-wrapper">
      <TSDataGrid ref="gridRef" :columns="columns" :data-source="dataSource" key-field="id"
        :show-summary="showGridSummary" :summary="summaryConfig" :show-group-summary="showGroupSummary"
        :allow-grouping="showGrouping" :show-group-panel="showGrouping" :allow-sorting="true" :allow-filtering="true"
        :allow-paging="true" :show-pagination="true" :page-size="20" :show-toolbar="true" :show-search="true"
        :max-height="600" state-key="summary-example" @data-loaded="handleDataLoaded">
        <!-- Grid-level summary templates -->
        <!-- ✅ FIXED: Grid-level summary templates -->
        <template #summary-salary="{ value, config }">
          <strong style="color: #2e7d32;">
            {{ config?.type === 'count' ? value : formatCurrency(value) }}
          </strong>
        </template>

        <template #summary-age="{ value, config }">
          <strong style="color: #1976d2;">
            {{ formatNumber(value, config?.precision || 0) }}
          </strong>
        </template>

        <!-- ✅ FIXED: Page summary templates -->
        <template #summary-page-salary="{ value }">
          <em style="color: #f57c00;">{{ formatCurrency(value) }}</em>
        </template>

        <!-- ✅ FIXED: Group summary templates -->
        <template #group-summary-salary="{ value }">
          <span style="color: #1976d2; font-weight: 500;">
            {{ formatCurrency(value) }}
          </span>
        </template>

        <template #group-summary-id="{ value }">
          <span style="color: #666;">{{ value }} employees</span>
        </template>
      </TSDataGrid>
    </div>

    <!-- Summary Results Display -->
    <div class="column-details">
      <h3>📊 Calculated Summary Results</h3>

      <div class="details-grid">
        <!-- Salary Summaries -->
        <div class="detail-card">
          <h4>💰 Salary Statistics</h4>
          <div class="stats-list">
            <div class="stat-row">
              <span class="stat-label">Total:</span>
              <span class="stat-value">{{ formatCurrency(stats.totalSalary) }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Average:</span>
              <span class="stat-value">{{ formatCurrency(stats.averageSalary) }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Minimum:</span>
              <span class="stat-value">{{ formatCurrency(stats.minSalary) }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Maximum:</span>
              <span class="stat-value">{{ formatCurrency(stats.maxSalary) }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Median:</span>
              <span class="stat-value">{{ formatCurrency(stats.medianSalary) }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Std Dev:</span>
              <span class="stat-value">{{ formatCurrency(stats.stdDevSalary) }}</span>
            </div>
          </div>
        </div>

        <!-- Age Summaries -->
        <div class="detail-card">
          <h4>👤 Age Statistics</h4>
          <div class="stats-list">
            <div class="stat-row">
              <span class="stat-label">Average Age:</span>
              <span class="stat-value">{{ formatNumber(stats.averageAge, 1) }} years</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Youngest:</span>
              <span class="stat-value">{{ stats.minAge }} years</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Oldest:</span>
              <span class="stat-value">{{ stats.maxAge }} years</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Median Age:</span>
              <span class="stat-value">{{ stats.medianAge }} years</span>
            </div>
          </div>
        </div>

        <!-- Count Summaries -->
        <div class="detail-card">
          <h4>🔢 Count Statistics</h4>
          <div class="stats-list">
            <div class="stat-row">
              <span class="stat-label">Total Employees:</span>
              <span class="stat-value">{{ stats.totalRecords }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Departments:</span>
              <span class="stat-value">{{ stats.distinctDepartments }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Positions:</span>
              <span class="stat-value">{{ stats.distinctPositions }}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Active Summaries:</span>
              <span class="stat-value">{{ stats.activeSummaries }}</span>
            </div>
          </div>
        </div>

        <!-- Summary Scopes -->
        <div class="detail-card">
          <h4>📍 Summary Scopes</h4>
          <div class="scope-explanation">
            <div class="scope-item">
              <strong class="scope-badge scope-badge--all">Grid (All)</strong>
              <p>Calculates across all data, regardless of pagination or filtering.</p>
            </div>
            <div class="scope-item">
              <strong class="scope-badge scope-badge--page">Page</strong>
              <p>Calculates only for records visible on current page.</p>
            </div>
            <div class="scope-item">
              <strong class="scope-badge scope-badge--group">Group</strong>
              <p>Calculates for each group when grouping is enabled.</p>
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
        <button v-for="tab in codeTabs" :key="tab.id" @click="activeTab = tab.id" class="code-tab"
          :class="{ active: activeTab === tab.id }">
          {{ tab.label }}
        </button>
      </div>
      <div class="code-content">
        <pre><code>{{ currentCode }}</code></pre>
      </div>
    </div>

    <!-- Features Grid -->
    <div class="features-section">
      <h3>✨ Summary Features</h3>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon">➕</div>
          <div class="feature-title">Sum</div>
          <div class="feature-desc">Total of all numeric values</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📊</div>
          <div class="feature-title">Average</div>
          <div class="feature-desc">Mean value calculation</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🔢</div>
          <div class="feature-title">Count</div>
          <div class="feature-desc">Number of records</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">↕️</div>
          <div class="feature-title">Min/Max</div>
          <div class="feature-desc">Smallest and largest values</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📊</div>
          <div class="feature-title">Median</div>
          <div class="feature-desc">Middle value in sorted list</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📉</div>
          <div class="feature-title">Std Deviation</div>
          <div class="feature-desc">Measure of data spread</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📈</div>
          <div class="feature-title">Variance</div>
          <div class="feature-desc">Data variability measure</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🎯</div>
          <div class="feature-title">Distinct Count</div>
          <div class="feature-desc">Number of unique values</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🌐</div>
          <div class="feature-title">Grid Summary</div>
          <div class="feature-desc">Calculate across all data</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📄</div>
          <div class="feature-title">Page Summary</div>
          <div class="feature-desc">Current page only</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📁</div>
          <div class="feature-title">Group Summary</div>
          <div class="feature-desc">Per-group calculations</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🎨</div>
          <div class="feature-title">Custom Templates</div>
          <div class="feature-desc">Format summary display</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🛠️</div>
          <div class="feature-title">Custom Calculations</div>
          <div class="feature-desc">Your own formulas</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🔄</div>
          <div class="feature-title">Auto-Update</div>
          <div class="feature-desc">Recalculates on data change</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">⚡</div>
          <div class="feature-title">Performance</div>
          <div class="feature-desc">Cached calculations</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">💾</div>
          <div class="feature-title">Persistence</div>
          <div class="feature-desc">Save summary config</div>
        </div>
      </div>
    </div>

    <!-- Important Notes -->
    <div class="limitations-panel">
      <h3>⚠️ Important Notes</h3>
      <ul class="limitations-list">
        <li>
          <strong>Grid Summary (scope: 'all'):</strong> Calculates across ALL data, regardless of pagination. Use for
          total
          counts, grand totals, etc.
        </li>
        <li>
          <strong>Page Summary (scope: 'page'):</strong> Calculates only for records on the current page. Useful for
          page
          totals that change as user navigates.
        </li>
        <li>
          <strong>Group Summary (scope: 'group'):</strong> Requires grouping to be enabled. Shows summary in each group
          footer. Enable with <code>:show-group-summary="true"</code>.
        </li>
        <li>
          <strong>Multiple Summaries:</strong> You can add multiple summary types for the same column. For example, show
          both Sum and Average for salary.
        </li>
        <li>
          <strong>Custom Formatters:</strong> Use <code>formatter</code> property to customize how values are displayed
          (currency, percentage, etc.).
        </li>
        <li>
          <strong>Custom Calculations:</strong> Use <code>type: 'custom'</code> with <code>customCalculation</code>
          function
          for complex formulas.
        </li>
        <li>
          <strong>Precision:</strong> Set <code>precision</code> property to control decimal places for numeric
          summaries.
        </li>
        <li>
          <strong>Performance:</strong> Summary calculations are cached and only recalculated when data changes (filter,
          sort, add/edit/delete).
        </li>
        <li>
          <strong>Templates:</strong> Use slots like <code>#summary-{field}</code>, <code>#summary-page-{field}</code>,
          and
          <code>#group-summary-{field}</code> for custom rendering.
        </li>
        <li>
          <strong>Non-Numeric Columns:</strong> Count, First, Last, and Concat work on any column type. Other
          aggregations
          require numeric data.
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { mockEmployees } from '../data/mockData'
import type { ColumnDefinition, DataSourceConfig, SummaryConfig } from '../../src/types'
import { SummaryType, SummaryScope, ColumnType, Alignment, DataSourceType } from '../../src/types'
import TSDataGrid from '../../src/components/TSDataGrid.vue'

// ===== DATA =====
const employees = mockEmployees.slice(0, 100)
const gridRef = ref<InstanceType<typeof TSDataGrid>>()
const copied = ref(false)
const activeTab = ref('basic')

// ===== STATE =====
const showGridSummary = ref(true)
const showPageSummary = ref(false)
const showGroupSummary = ref(false)
const showGrouping = ref(false)

const activeSummaries = ref<SummaryConfig[]>([])

const newSummary = ref({
  field: '',
  type: 'sum' as SummaryType,
  scope: 'all' as SummaryScope,
  precision: 0
})

// ===== COLUMNS =====
const columns: ColumnDefinition[] = [
  { field: 'id', title: 'ID', width: 80, type: ColumnType.Number },
  { field: 'name', title: 'Name', width: 200 },
  { field: 'department', title: 'Department', width: 150, groupable: true },
  { field: 'position', title: 'Position', width: 180 },
  {
    field: 'salary',
    title: 'Salary',
    width: 140,
    type: ColumnType.Number,
    alignment: Alignment.Right,
    formatter: (value) => formatCurrency(value)
  },
  {
    field: 'age',
    title: 'Age',
    width: 80,
    type: ColumnType.Number,
    alignment: Alignment.Right
  },
  { field: 'hireDate', title: 'Hire Date', width: 130, type: ColumnType.Date  },
]

const numericColumns = computed(() =>
  columns.filter(c => c.type === 'number' || c.field === 'salary' || c.field === 'age')
)

const dataSource: DataSourceConfig = {
  type: DataSourceType.Local,
  data: employees,
}

// ===== COMPUTED STATS =====
const salaries = computed(() => employees.map(e => e.salary).sort((a, b) => a - b))
const ages = computed(() => employees.map(e => e.age || 0).filter(a => a > 0).sort((a, b) => a - b))

const stats = computed(() => {
  const totalSalary = salaries.value.reduce((sum, s) => sum + s, 0)
  const totalAge = ages.value.reduce((sum, a) => sum + a, 0)

  return {
    totalRecords: employees.length,
    totalSalary,
    averageSalary: Math.round(totalSalary / employees.length),
    minSalary: Math.min(...salaries.value),
    maxSalary: Math.max(...salaries.value),
    medianSalary: calculateMedian(salaries.value),
    stdDevSalary: calculateStdDev(salaries.value),

    averageAge: ages.value.length ? totalAge / ages.value.length : 0,
    minAge: ages.value.length ? Math.min(...ages.value) : 0,
    maxAge: ages.value.length ? Math.max(...ages.value) : 0,
    medianAge: calculateMedian(ages.value),

    distinctDepartments: new Set(employees.map(e => e.department)).size,
    distinctPositions: new Set(employees.map(e => e.position)).size,

    activeSummaries: activeSummaries.value.length
  }
})

// ===== SUMMARY CONFIG =====
const summaryConfig = computed<SummaryConfig[]>(() => {
  const configs: SummaryConfig[] = [...activeSummaries.value]
  return configs
})

const activeSummariesList = computed(() => {
  return activeSummaries.value
})

// ===== METHODS =====
const calculateMedian = (values: number[]): number => {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid]
}

const calculateStdDev = (values: number[]): number => {
  if (values.length === 0) return 0
  const mean = values.reduce((sum, v) => sum + v, 0) / values.length
  const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length
  return Math.sqrt(variance)
}

const formatCurrency = (value: number | null | undefined): string => {
  if (value == null) return '-'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(value)
}

const formatNumber = (value: number | null | undefined, precision: number = 0): string => {
  if (value == null) return '-'
  return value.toFixed(precision)
}

const getColumnTitle = (field: string): string => {
  return columns.find(c => c.field === field)?.title || field
}

const getScopeLabel = (scope: SummaryScope): string => {
  const labels: Record<string, string> = {
    [SummaryScope.All]: 'Grid',
    [SummaryScope.Page]: 'Page',
    [SummaryScope.Group]: 'Group',
  }
  return labels[scope] || scope
}

// ===== SUMMARY PRESETS =====
const showBasicSummaries = () => {
  activeSummaries.value = [
    { field: 'id', type: SummaryType.Count, scope: SummaryScope.All },
    { field: 'salary', type: SummaryType.Sum, scope: SummaryScope.All, precision: 0 },
    { field: 'salary', type: SummaryType.Avg, scope: SummaryScope.All, precision: 0 },
  ]
}

const showStatisticalSummaries = () => {
  activeSummaries.value = [
    { field: 'id', type: SummaryType.Count, scope: SummaryScope.All },
    { field: 'salary', type: SummaryType.Sum, scope: SummaryScope.All, precision: 0 },
    { field: 'salary', type: SummaryType.Avg, scope: SummaryScope.All, precision: 0 },
    { field: 'salary', type: SummaryType.Min, scope: SummaryScope.All },
    { field: 'salary', type: SummaryType.Max, scope: SummaryScope.All },
    { field: 'salary', type: SummaryType.Median, scope: SummaryScope.All, precision: 0 },
    { field: 'salary', type: SummaryType.StdDev, scope: SummaryScope.All, precision: 0 },
    { field: 'age', type: SummaryType.Avg, scope: SummaryScope.All, precision: 1 },
  ]
}

const showAllSummaries = () => {
  activeSummaries.value = [
    // Count
    { field: 'id', type: SummaryType.Count, scope: SummaryScope.All },

    // Salary - All types
    { field: 'salary', type: SummaryType.Sum, scope: SummaryScope.All, precision: 0 },
    { field: 'salary', type: SummaryType.Avg, scope: SummaryScope.All, precision: 0 },
    { field: 'salary', type: SummaryType.Min, scope: SummaryScope.All },
    { field: 'salary', type: SummaryType.Max, scope: SummaryScope.All },
    { field: 'salary', type: SummaryType.Median, scope: SummaryScope.All, precision: 0 },
    { field: 'salary', type: SummaryType.StdDev, scope: SummaryScope.All, precision: 0 },
    { field: 'salary', type: SummaryType.Variance, scope: SummaryScope.All, precision: 0 },

    // Age
    { field: 'age', type: SummaryType.Avg, scope: SummaryScope.All, precision: 1 },
    { field: 'age', type: SummaryType.Min, scope: SummaryScope.All },
    { field: 'age', type: SummaryType.Max, scope: SummaryScope.All },
  ]
}

const clearAllSummaries = () => {
  activeSummaries.value = []
}

const addNewSummary = () => {
  if (!newSummary.value.field || !newSummary.value.type) return

  const exists = activeSummaries.value.find(
    s => s.field === newSummary.value.field &&
      s.type === newSummary.value.type &&
      s.scope === newSummary.value.scope
  )

  if (!exists) {
    activeSummaries.value.push({
      field: newSummary.value.field,
      type: newSummary.value.type,
      scope: newSummary.value.scope,
      precision: newSummary.value.precision
    })
  }

  // Reset form
  newSummary.value = {
    field: '',
    type: SummaryType.Sum,
    scope: SummaryScope.All,
    precision: 0
  }
}

const removeSummary = (field: string, type: SummaryType) => {
  const index = activeSummaries.value.findIndex(
    s => s.field === field && s.type === type
  )
  if (index !== -1) {
    activeSummaries.value.splice(index, 1)
  }
}

// ===== EVENT HANDLERS =====
const handleDataLoaded = (data: any[]) => {
  console.log('📊 Data loaded:', data.length)
}

// ===== CODE EXAMPLES =====
const codeTabs = [
  { id: 'basic', label: 'Basic Setup' },
  { id: 'config', label: 'Summary Config' },
  { id: 'templates', label: 'Custom Templates' },
  { id: 'advanced', label: 'Advanced' }
]

const codeExamples = {
  basic: `<template>
  <TSDataGrid
    :columns="columns"
    :data-source="dataSource"
    
    <!-- ✅ Enable Summary -->
    :show-summary="true"
    :summary="summaryConfig"
    
    <!-- ✅ Group Summary (optional) -->
    :show-group-summary="true"
    :allow-grouping="true"
  />
</template>

<script setup>
import { ref, computed } from 'vue'
import { SummaryType, SummaryScope } from 'tsdatagrid'

const summaryConfig = ref<SummaryConfig[]>([
  // Grid summary (all data)
  { field: 'id', type: SummaryType.Count, scope: SummaryScope.All },
  { field: 'salary', type: SummaryType.Sum, scope: SummaryScope.All },
  { field: 'salary', type: SummaryType.Avg, scope: SummaryScope.All },
  
  // Page summary (current page only)
  { field: 'salary', type: SummaryType.Sum, scope: SummaryScope.Page },
  
  // Group summary (per group)
  { field: 'id', type: SummaryType.Count, scope: SummaryScope.Group },
])
<\/script>`,

  config: `import { SummaryType, SummaryScope } from 'tsdatagrid'
import type { SummaryConfig } from 'tsdatagrid'

// ===== BASIC SUMMARIES =====
const basicSummaries: SummaryConfig[] = [
  {
    field: 'salary',
    type: SummaryType.Sum,
    scope: SummaryScope.All,    // Calculate across all data
    precision: 0,               // No decimals
  },
  {
    field: 'salary',
    type: SummaryType.Avg,
    scope: SummaryScope.All,
    precision: 2,               // 2 decimal places
  },
  {
    field: 'id',
    type: SummaryType.Count,
    scope: SummaryScope.All,
    label: 'Total Employees',   // Custom label
  }
]

// ===== STATISTICAL SUMMARIES =====
const statisticalSummaries: SummaryConfig[] = [
  { field: 'salary', type: SummaryType.Min, scope: SummaryScope.All },
  { field: 'salary', type: SummaryType.Max, scope: SummaryScope.All },
  { field: 'salary', type: SummaryType.Median, scope: SummaryScope.All },
  { field: 'salary', type: SummaryType.StdDev, scope: SummaryScope.All },
  { field: 'salary', type: SummaryType.Variance, scope: SummaryScope.All },
]

// ===== PAGE SUMMARY =====
const pageSummaries: SummaryConfig[] = [
  {
    field: 'salary',
    type: SummaryType.Sum,
    scope: SummaryScope.Page,   // ✅ Current page only
    label: 'Page Total',
  }
]

// ===== GROUP SUMMARY =====
const groupSummaries: SummaryConfig[] = [
  {
    field: 'id',
    type: SummaryType.Count,
    scope: SummaryScope.Group,  // ✅ Per group
  },
  {
    field: 'salary',
    type: SummaryType.Sum,
    scope: SummaryScope.Group,
  },
  {
    field: 'salary',
    type: SummaryType.Avg,
    scope: SummaryScope.Group,
  }
]

// ===== CUSTOM FORMATTER =====
const summaryWithFormatter: SummaryConfig = {
  field: 'salary',
  type: SummaryType.Sum,
  scope: SummaryScope.All,
  formatter: (value, summaryType) => {
    if (value == null) return '-'
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(value)
  }
}

// ===== CUSTOM CALCULATION =====
const customSummary: SummaryConfig = {
  field: 'bonus',
  type: SummaryType.Custom,
  scope: SummaryScope.All,
  customCalculation: (data, field) => {
    // Your own calculation logic
    const total = data.reduce((sum, row) => {
      const bonus = row.salary * 0.1 // 10% bonus
      return sum + bonus
    }, 0)
    return total
  },
  formatter: (value) => \`Total Bonus: $\${value.toLocaleString()}\`
}

// ===== DISTINCT COUNT =====
const distinctCount: SummaryConfig = {
  field: 'department',
  type: SummaryType.DistinctCount,
  scope: SummaryScope.All,
  label: 'Unique Departments'
}

// ===== MULTIPLE SUMMARIES FOR SAME FIELD =====
const multipleSummaries: SummaryConfig[] = [
  { field: 'salary', type: SummaryType.Sum, scope: SummaryScope.All },
  { field: 'salary', type: SummaryType.Avg, scope: SummaryScope.All },
  { field: 'salary', type: SummaryType.Min, scope: SummaryScope.All },
  { field: 'salary', type: SummaryType.Max, scope: SummaryScope.All },
]`,

  templates: `<template>
  <TSDataGrid
    :summary="summaryConfig"
    :show-summary="true"
  >
    <!-- ✅ Grid-level summary template -->
    <template #summary-salary="{ value, config, allValues }">
      <div class="custom-summary">
        <strong style="color: #2e7d32;">
          {{ config.type === 'count' ? value : formatCurrency(value) }}
        </strong>
        <span v-if="config.type === 'sum'" class="summary-label">
          Total
        </span>
      </div>
    </template>
    
    <!-- ✅ Multiple summaries for same field -->
    <template #summary-salary="{ value, config }">
      <template v-if="config.type === 'sum'">
        <strong style="color: #2e7d32;">{{ formatCurrency(value) }}</strong>
      </template>
      <template v-else-if="config.type === 'avg'">
        <em style="color: #1976d2;">Avg: {{ formatCurrency(value) }}</em>
      </template>
      <template v-else>
        {{ formatCurrency(value) }}
      </template>
    </template>
    
    <!-- ✅ Page summary template -->
    <template #summary-page-salary="{ value }">
      <div style="background: #fff3e0; padding: 4px 8px; border-radius: 4px;">
        <strong style="color: #f57c00;">
          Page: {{ formatCurrency(value) }}
        </strong>
      </div>
    </template>
    
    <!-- ✅ Group summary template -->
    <template #group-summary-salary="{ value, group, items }">
      <div class="group-summary">
        <span style="color: #1976d2; font-weight: 500;">
          {{ formatCurrency(value) }}
        </span>
        <span class="summary-count">
          ({{ items.length }} employees)
        </span>
      </div>
    </template>
    
    <!-- ✅ Count summary with custom rendering -->
    <template #summary-id="{ value }">
      <div class="count-badge">
        <svg>...</svg>
        <span>{{ value }} Records</span>
      </div>
    </template>
    
    <!-- ✅ Statistical summary with visualization -->
    <template #summary-salary="{ value, config, allValues }">
      <div v-if="config.type === 'stdDev'" class="stats-summary">
        <span class="value">± {{ formatCurrency(value) }}</span>
        <div class="mini-chart">
          <!-- Mini distribution chart -->
        </div>
      </div>
    </template>
  </TSDataGrid>
</template>

<script setup>
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0
  }).format(value)
}
<\/script>

<style scoped>
.custom-summary {
  display: flex;
  align-items: center;
  gap: 8px;
}

.summary-label {
  font-size: 0.875rem;
  color: #666;
  font-weight: normal;
}

.group-summary {
  display: flex;
  align-items: center;
  gap: 8px;
}

.summary-count {
  font-size: 0.75rem;
  color: #999;
}

.count-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  background: #e3f2fd;
  border-radius: 12px;
  color: #1976d2;
  font-weight: 500;
}
</style>`,

  advanced: `// ===== PROGRAMMATIC SUMMARY MANAGEMENT =====

import { ref } from 'vue'
import type { SummaryConfig } from 'tsdatagrid'
import { SummaryType, SummaryScope } from 'tsdatagrid'

const gridRef = ref()
const activeSummaries = ref<SummaryConfig[]>([])

// ===== ADD SUMMARY =====
const addSummary = (field: string, type: SummaryType, scope: SummaryScope = SummaryScope.All) => {
  const exists = activeSummaries.value.find(
    s => s.field === field && s.type === type && s.scope === scope
  )
  
  if (!exists) {
    activeSummaries.value.push({ field, type, scope })
  }
}

// ===== REMOVE SUMMARY =====
const removeSummary = (field: string, type: SummaryType) => {
  const index = activeSummaries.value.findIndex(
    s => s.field === field && s.type === type
  )
  if (index !== -1) {
    activeSummaries.value.splice(index, 1)
  }
}

// ===== CLEAR ALL =====
const clearSummaries = () => {
  activeSummaries.value = []
}

// ===== PRESETS =====
const showBasicSummaries = () => {
  activeSummaries.value = [
    { field: 'id', type: SummaryType.Count, scope: SummaryScope.All },
    { field: 'salary', type: SummaryType.Sum, scope: SummaryScope.All },
    { field: 'salary', type: SummaryType.Avg, scope: SummaryScope.All },
  ]
}

const showStatisticalSummaries = () => {
  activeSummaries.value = [
    { field: 'salary', type: SummaryType.Sum, scope: SummaryScope.All },
    { field: 'salary', type: SummaryType.Avg, scope: SummaryScope.All },
    { field: 'salary', type: SummaryType.Min, scope: SummaryScope.All },
    { field: 'salary', type: SummaryType.Max, scope: SummaryScope.All },
    { field: 'salary', type: SummaryType.Median, scope: SummaryScope.All },
    { field: 'salary', type: SummaryType.StdDev, scope: SummaryScope.All },
  ]
}

// ===== CUSTOM CALCULATION EXAMPLE =====
const customBonusCalculation: SummaryConfig = {
  field: 'bonus',
  type: SummaryType.Custom,
  scope: SummaryScope.All,
  label: 'Total Bonus (10%)',
  customCalculation: (data, field) => {
    return data.reduce((total, row) => {
      const bonus = (row.salary || 0) * 0.10
      return total + bonus
    }, 0)
  },
  formatter: (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value)
  }
}

// ===== WEIGHTED AVERAGE EXAMPLE =====
const weightedAverage: SummaryConfig = {
  field: 'score',
  type: SummaryType.Custom,
  scope: SummaryScope.All,
  label: 'Weighted Average',
  customCalculation: (data) => {
    let totalScore = 0
    let totalWeight = 0
    
    data.forEach(row => {
      const score = row.score || 0
      const weight = row.weight || 1
      totalScore += score * weight
      totalWeight += weight
    })
    
    return totalWeight > 0 ? totalScore / totalWeight : 0
  },
  precision: 2
}

// ===== CONDITIONAL SUMMARIES =====
const conditionalSummaries = computed<SummaryConfig[]>(() => {
  const summaries: SummaryConfig[] = [
    { field: 'id', type: SummaryType.Count, scope: SummaryScope.All }
  ]
  
  // Add salary summaries if column is visible
  if (isColumnVisible('salary')) {
    summaries.push(
      { field: 'salary', type: SummaryType.Sum, scope: SummaryScope.All },
      { field: 'salary', type: SummaryType.Avg, scope: SummaryScope.All }
    )
  }
  
  // Add group summaries if grouping is enabled
  if (isGroupingEnabled.value) {
    summaries.push(
      { field: 'id', type: SummaryType.Count, scope: SummaryScope.Group },
      { field: 'salary', type: SummaryType.Sum, scope: SummaryScope.Group }
    )
  }
  
  return summaries
})

// ===== ACCESS SUMMARY VALUES =====
const getSummaryValue = (field: string, type: SummaryType = SummaryType.Sum) => {
  // Access via grid ref (if exposed)
  return gridRef.value?.getSummaryValue?.(field, type)
}

// ===== REACT TO SUMMARY CHANGES =====
watch(activeSummaries, (newSummaries) => {
  console.log('Active summaries:', newSummaries.length)
  
  // Save to backend
  saveSummaryPreferences(newSummaries)
}, { deep: true })
`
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
// Initialize with basic summaries
showBasicSummaries()
</script>

<style scoped lang="scss">
@import '../styles/example.scss';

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
  text-transform: uppercase;

  &--all {
    background: #e3f2fd;
    color: #1976d2;
  }

  &--page {
    background: #fff3e0;
    color: #f57c00;
  }

  &--group {
    background: #e8f5e9;
    color: #2e7d32;
  }
}

.column-card--all {
  border-left: 3px solid #1976d2;
}

.column-card--page {
  border-left: 3px solid #f57c00;
}

.column-card--group {
  border-left: 3px solid #2e7d32;
}

// ===== ADD SUMMARY FORM =====
.add-summary-panel {
  margin: 24px 0;
  padding: 20px;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
}

.add-summary-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  align-items: end;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;

  label {
    font-size: 0.875rem;
    font-weight: 500;
    color: #666;
  }
}

.form-select,
.form-input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.875rem;

  &:focus {
    outline: none;
    border-color: #1976d2;
    box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.1);
  }
}

.btn-add {
  padding: 10px 20px;
  background: #1976d2;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background: #1565c0;
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.btn-remove {
  padding: 6px 10px;
  background: #f44336;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #d32f2f;
  }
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

// ===== SCOPE EXPLANATION =====
.scope-explanation {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.scope-item {
  display: flex;
  flex-direction: column;
  gap: 8px;

  p {
    margin: 0;
    font-size: 0.875rem;
    color: #666;
    line-height: 1.5;
  }
}
</style>
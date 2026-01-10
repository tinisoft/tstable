<template>
  <div class="example">
    <div class="example-header">
      <h2>📄 Pagination Example</h2>
      <p>Client and server-side pagination with customizable page sizes</p>
    </div>

    <!-- Stats -->
    <div class="pagination-stats">
      <div class="stat-card">
        <div class="stat-icon">📊</div>
        <div class="stat-content">
          <div class="stat-value">{{ totalRecords }}</div>
          <div class="stat-label">Total Records</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📄</div>
        <div class="stat-content">
          <div class="stat-value">{{ currentPageDisplay }}/{{ totalPagesDisplay }}</div>
          <div class="stat-label">Current Page</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📋</div>
        <div class="stat-content">
          <div class="stat-value">{{ currentPageSize }}</div>
          <div class="stat-label">Page Size</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📈</div>
        <div class="stat-content">
          <div class="stat-value">{{ rangeDisplay }}</div>
          <div class="stat-label">Showing</div>
        </div>
      </div>
    </div>

    <!-- Controls -->
    <div class="pagination-controls">
      <div class="control-group">
        <label class="control-label">Dataset Size</label>
        <select v-model.number="datasetSize" class="dataset-select" @change="handleDatasetChange">
          <option :value="50">50 records</option>
          <option :value="100">100 records</option>
          <option :value="500">500 records</option>
          <option :value="1000">1,000 records</option>
        </select>
      </div>
      
      <div class="control-group">
        <label class="control-label">Initial Page Size</label>
        <select v-model.number="initialPageSize" class="page-size-select" @change="handlePageSizePreset">
          <option :value="5">5 per page</option>
          <option :value="10">10 per page</option>
          <option :value="20">20 per page</option>
          <option :value="50">50 per page</option>
          <option :value="100">100 per page</option>
        </select>
      </div>
      
      <div class="control-group">
        <button @click="refreshGrid" class="control-btn">
          🔄 Refresh Grid
        </button>
        <button @click="goToFirstPage" class="control-btn">
          ⏮️ First Page
        </button>
        <button @click="goToLastPage" class="control-btn">
          ⏭️ Last Page
        </button>
      </div>
    </div>

    <!-- Info Box -->
    <div class="pagination-info-box">
      <div class="info-icon">💡</div>
      <div class="info-text">
        <strong>{{ datasetSize }} Records with {{ initialPageSize }} per page = {{ Math.ceil(datasetSize / initialPageSize) }} pages</strong>
        <p>All data is loaded once. Pagination happens in the browser. Navigate using the footer controls or the buttons above.</p>
      </div>
    </div>

    <!-- Grid -->
    <div class="grid-wrapper">
      <TSDataGrid
        ref="gridRef"
        :key="gridKey"
        :columns="columns"
        :data-source="dataSource"
        key-field="id"
        :allow-paging="true"
        :page-size="initialPageSize"
        :page-sizes="[5, 10, 20, 50, 100]"
        :show-pagination="true"
        :show-pagination-info="true"
        :show-page-sizes="true"
        :allow-sorting="true"
        @page-changed="handlePageChanged"
        @data-loaded="handleDataLoaded"
      />
    </div>

    <!-- Debug Info -->
    <div v-if="debugMode" class="debug-info">
      <h4>🐛 Debug Info</h4>
      <ul>
        <li><strong>Dataset Size:</strong> {{ datasetSize }}</li>
        <li><strong>Page Size:</strong> {{ currentPageSize }}</li>
        <li><strong>Current Page:</strong> {{ currentPageDisplay }}</li>
        <li><strong>Total Pages:</strong> {{ totalPagesDisplay }}</li>
        <li><strong>Loaded Records:</strong> {{ loadedRecords }}</li>
        <li><strong>Grid Key:</strong> {{ gridKey }}</li>
      </ul>
    </div>

    <!-- How It Works -->
    <div class="pagination-guide">
      <h3>💡 How Pagination Works</h3>
      <div class="guide-grid">
        <div class="guide-section">
          <h4>📄 Page Navigation</h4>
          <ul>
            <li><strong>First/Last:</strong> Jump to first or last page instantly</li>
            <li><strong>Previous/Next:</strong> Move one page at a time</li>
            <li><strong>Page Numbers:</strong> Click any page number to jump directly</li>
            <li><strong>Smart Display:</strong> Shows limited page numbers for large datasets</li>
          </ul>
        </div>

        <div class="guide-section">
          <h4>📊 Page Size Control</h4>
          <ul>
            <li><strong>Dropdown:</strong> Select rows per page (5, 10, 20, 50, 100)</li>
            <li><strong>Auto-Adjust:</strong> Current position maintained when changing size</li>
            <li><strong>Configurable:</strong> Custom page sizes via props</li>
            <li><strong>Persistent:</strong> Page size saved in grid state</li>
          </ul>
        </div>

        <div class="guide-section">
          <h4>🔢 Record Info</h4>
          <ul>
            <li><strong>Range Display:</strong> "Showing 1-20 of 100 records"</li>
            <li><strong>Accurate Counts:</strong> Updates with filters/search</li>
            <li><strong>Empty State:</strong> "No records" when dataset is empty</li>
            <li><strong>Customizable:</strong> Use slots to customize display</li>
          </ul>
        </div>

        <div class="guide-section">
          <h4>⚙️ Advanced Features</h4>
          <ul>
            <li><strong>Client-Side:</strong> All data loaded once, fast navigation</li>
            <li><strong>Server-Side:</strong> OData support for large datasets</li>
            <li><strong>Filter Integration:</strong> Pagination auto-adjusts when filtering</li>
            <li><strong>State Persistence:</strong> Page and size saved automatically</li>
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
      <h3>✨ Pagination Features</h3>
      <div class="features-grid">
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Client-side pagination</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Server-side pagination (OData)</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Customizable page sizes</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Page number navigation</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>First/Last page buttons</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Previous/Next navigation</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Record count display</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Auto-adjust on filter</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Smart page number display</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Disabled state handling</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>Programmatic control</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✓</span>
          <span>State persistence</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { mockEmployees } from '../data/mockData'
import { Alignment, ColumnType, DataSourceType, type ColumnDefinition, type DataSourceConfig } from '../../src/types'
import TSDataGrid from '../../src/components/TSDataGrid.vue'

const gridRef = ref<InstanceType<typeof TSDataGrid>>()
const datasetSize = ref(100)
const initialPageSize = ref(10)
const currentPageSize = ref(10)
const currentPageDisplay = ref(1)
const totalPagesDisplay = ref(1)
const loadedRecords = ref(0)
const gridKey = ref(0)
const copied = ref(false)
const debugMode = ref(true)
const activeTab = ref('Basic')

const codeTabs = ['Basic', 'Programmatic', 'Server-Side', 'Advanced']

const totalRecords = computed(() => datasetSize.value)

const rangeDisplay = computed(() => {
  const start = (currentPageDisplay.value - 1) * currentPageSize.value + 1
  const end = Math.min(currentPageDisplay.value * currentPageSize.value, totalRecords.value)
  return `${start}-${end}`
})

const employees = computed(() => {
  // Generate or slice employees based on dataset size
  return mockEmployees.slice(0, datasetSize.value)
})

const columns: ColumnDefinition[] = [
  { 
    field: 'id', 
    title: 'ID', 
    width: 80, 
    type: ColumnType.Number,
    alignment: Alignment.Right,
  },
  { 
    field: 'name', 
    title: 'Name', 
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
    alignment:Alignment.Right,
    formatter: (value) => `$${value?.toLocaleString() || 0}`
  },
  { 
    field: 'hireDate', 
    title: 'Hire Date', 
    width: 130, 
    type: ColumnType.Date,
  },
  { 
    field: 'status', 
    title: 'Status', 
    width: 120 
  },
]

const dataSource = computed<DataSourceConfig>(() => ({
  type: DataSourceType.Local,
  data: employees.value,
}))

const handleDatasetChange = () => {
  // Force grid re-render
  gridKey.value++
  currentPageDisplay.value = 1
  console.log(`📊 Dataset changed to ${datasetSize.value} records`)
}

const handlePageSizePreset = () => {
  currentPageSize.value = initialPageSize.value
  // Force grid re-render to apply new page size
  gridKey.value++
  console.log(`📄 Page size preset changed to ${initialPageSize.value}`)
}

const handlePageChanged = (page: number, size: number) => {
  currentPageDisplay.value = page
  currentPageSize.value = size
  totalPagesDisplay.value = Math.ceil(totalRecords.value / size)
  console.log(`📄 Page changed: ${page}/${totalPagesDisplay.value}, Size: ${size}`)
}

const handleDataLoaded = (data: any[]) => {
  loadedRecords.value = data.length
  console.log(`✅ Data loaded: ${data.length} records`)
}

const refreshGrid = () => {
  if (gridRef.value) {
    gridRef.value.refresh()
    console.log('🔄 Grid refreshed')
  }
}

const goToFirstPage = () => {
  currentPageDisplay.value = 1
  // Note: In production, you'd call gridRef.value.goToPage(1)
  console.log('⏮️ Go to first page')
}

const goToLastPage = () => {
  const lastPage = Math.ceil(totalRecords.value / currentPageSize.value)
  currentPageDisplay.value = lastPage
  // Note: In production, you'd call gridRef.value.goToPage(lastPage)
  console.log(`⏭️ Go to last page (${lastPage})`)
}

// Watch for dataset size changes
watch(datasetSize, (newSize) => {
  totalPagesDisplay.value = Math.ceil(newSize / currentPageSize.value)
})

const codeExamples = {
  'Basic': `<template>
  <TSDataGrid
    :columns="columns"
    :data-source="dataSource"
    :allow-paging="true"
    :page-size="20"
    :page-sizes="[10, 20, 50, 100]"
    :show-pagination="true"
    :show-pagination-info="true"
    :show-page-sizes="true"
    @page-changed="handlePageChanged"
  />
</template>

<script setup>
const handlePageChanged = (page, pageSize) => {
  console.log(\`Page \${page}, Size \${pageSize}\`)
}

// Local data source - all data loaded at once
const dataSource = {
  type: 'local',
  data: employees // Array of 100 records
}
<\/script>`,

  'Programmatic': `<template>
  <TSDataGrid
    ref="gridRef"
    :columns="columns"
    :data-source="dataSource"
    :allow-paging="true"
  />
  
  <button @click="goToPage(5)">Go to Page 5</button>
  <button @click="changePageSize(50)">50 per page</button>
  <button @click="goToFirstPage">First</button>
  <button @click="goToLastPage">Last</button>
</template>

<script setup>
import { ref } from 'vue'

const gridRef = ref()

// Programmatic navigation (when grid exposes these methods)
const goToPage = (page) => {
  // gridRef.value.goToPage(page)
  console.log(\`Go to page \${page}\`)
}

const changePageSize = (size) => {
  // gridRef.value.changePageSize(size)
  console.log(\`Change page size to \${size}\`)
}

const goToFirstPage = () => {
  // gridRef.value.firstPage()
  console.log('Go to first page')
}

const goToLastPage = () => {
  // gridRef.value.lastPage()
  console.log('Go to last page')
}
<\/script>`,

  'Server-Side': `<template>
  <TSDataGrid
    :columns="columns"
    :data-source="dataSource"
    :allow-paging="true"
    :page-size="20"
    @page-changed="handlePageChanged"
  />
</template>

<script setup>
// For server-side pagination with OData
const dataSource = {
  type: 'odata',
  url: 'https://api.example.com/odata/Employees',
  // Server-side paging is automatic with OData
  // Grid will send $skip and $top parameters
}

const handlePageChanged = (page, pageSize) => {
  console.log(\`Requesting page \${page} from server\`)
  // Grid automatically requests:
  // GET /odata/Employees?$skip=20&$top=20
}

// Grid handles:
// - Sending $skip and $top to server
// - Parsing @odata.count for total records
// - Calculating total pages
// - Managing page state
<\/script>`,

  'Advanced': `<script setup>
import { ref, computed } from 'vue'

const gridRef = ref()

// Custom pagination info template
const paginationInfo = computed(() => {
  const { startRecord, endRecord, totalItems } = 
    gridRef.value?.getRangeInfo() || {}
  
  return \`Viewing \${startRecord}-\${endRecord} of \${totalItems}\`
})

// Handle page change with analytics
const handlePageChanged = (page, pageSize) => {
  console.log('Page changed:', { page, pageSize })
  
  // Track analytics
  analytics.track('grid_page_change', {
    page,
    pageSize,
    totalPages: Math.ceil(totalItems / pageSize)
  })
}

// Sync pagination with URL query params
const syncWithURL = (page, pageSize) => {
  const url = new URL(window.location.href)
  url.searchParams.set('page', String(page))
  url.searchParams.set('size', String(pageSize))
  window.history.pushState({}, '', url)
}

// Restore from URL on load
const restoreFromURL = () => {
  const params = new URLSearchParams(window.location.search)
  const page = parseInt(params.get('page') || '1')
  const size = parseInt(params.get('size') || '20')
  
  // Set initial page/size
  return { page, size }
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

.pagination-stats {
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

.pagination-controls {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  flex-wrap: wrap;
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;

  .control-group {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .control-label {
      font-size: 13px;
      font-weight: 600;
      color: #2c3e50;
    }

    .dataset-select,
    .page-size-select {
      padding: 8px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
      min-width: 150px;

      &:focus {
        outline: none;
        border-color: #3498db;
      }
    }

    .control-btn {
      padding: 8px 16px;
      background: #3498db;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      transition: background 0.2s;

      &:hover {
        background: #2980b9;
      }
    }
  }
}

.pagination-info-box {
  display: flex;
  gap: 15px;
  padding: 15px;
  background: #e3f2fd;
  border-left: 4px solid #2196f3;
  border-radius: 4px;
  margin-bottom: 20px;

  .info-icon {
    font-size: 24px;
  }

  .info-text {
    flex: 1;

    strong {
      display: block;
      margin-bottom: 5px;
      color: #1976d2;
    }

    p {
      margin: 0;
      font-size: 14px;
      color: #555;
      line-height: 1.5;
    }
  }
}

.debug-info {
  margin: 20px 0;
  padding: 15px;
  background: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 4px;

  h4 {
    margin-top: 0;
    margin-bottom: 10px;
    color: #2c3e50;
  }

  ul {
    list-style: none;
    padding: 0;
    margin: 0;

    li {
      padding: 5px 0;
      font-size: 13px;
      font-family: monospace;

      strong {
        color: #495057;
      }
    }
  }
}

.pagination-guide {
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
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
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
</style>
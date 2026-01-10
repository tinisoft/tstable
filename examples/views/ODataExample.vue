<template>
  <div class="example">
    <div class="example-header">
      <h2>🌐 OData Integration Example - Real Endpoint</h2>
      <p>Using Northwind OData v4 Service - Live data from Microsoft's sample service</p>
    </div>

    <!-- Server Status -->
    <div class="server-controls">
      <div class="server-status active">
        <div class="status-indicator">
          <div class="status-dot"></div>
          <span class="status-text">Live OData Service</span>
        </div>
      </div>
      <div class="endpoint-info">
        <span class="endpoint-label">Endpoint:</span>
        <code class="endpoint-url">{{ odataEndpoint }}</code>
        <button @click="copyEndpoint" class="copy-endpoint-btn">
          {{ endpointCopied ? '✓' : '📋' }}
        </button>
      </div>
    </div>

    <!-- Stats Dashboard -->
    <div class="stats-dashboard">
      <div class="stat-card stat-requests">
        <div class="stat-header">
          <div class="stat-icon">📡</div>
          <h4>API Requests</h4>
        </div>
        <div class="stat-value">{{ requestCount }}</div>
        <div class="stat-details">
          <span class="detail-item">
            <span class="detail-label">Success:</span>
            <span class="detail-value success">{{ successCount }}</span>
          </span>
          <span class="detail-item">
            <span class="detail-label">Total Records:</span>
            <span class="detail-value">{{ totalRecords }}</span>
          </span>
        </div>
      </div>

      <div class="stat-card stat-performance">
        <div class="stat-header">
          <div class="stat-icon">⚡</div>
          <h4>Current State</h4>
        </div>
        <div class="stat-value">Page {{ currentPage }}</div>
        <div class="stat-details">
          <span class="detail-item">
            <span class="detail-label">Size:</span>
            <span class="detail-value">{{ currentPageSize }}</span>
          </span>
          <span class="detail-item">
            <span class="detail-label">Total Pages:</span>
            <span class="detail-value">{{ totalPages }}</span>
          </span>
        </div>
      </div>

      <div class="stat-card stat-data">
        <div class="stat-header">
          <div class="stat-icon">🔍</div>
          <h4>Active Filters</h4>
        </div>
        <div class="stat-value">{{ activeFiltersCount }}</div>
        <div class="stat-details">
          <span class="detail-item">
            <span class="detail-label">Sorts:</span>
            <span class="detail-value">{{ activeSortsCount }}</span>
          </span>
          <span class="detail-item">
            <span class="detail-label">Search:</span>
            <span class="detail-value">{{ searchActive ? 'Yes' : 'No' }}</span>
          </span>
        </div>
      </div>

      <div class="stat-card stat-query">
        <div class="stat-header">
          <div class="stat-icon">📊</div>
          <h4>Selection</h4>
        </div>
        <div class="stat-value">{{ selectedCount }}</div>
        <div class="stat-details">
          <span class="detail-item">
            <span class="detail-label">Displayed:</span>
            <span class="detail-value">{{ displayedRecords }}</span>
          </span>
          <span class="detail-item">
            <span class="detail-label">Mode:</span>
            <span class="detail-value">Multiple</span>
          </span>
        </div>
      </div>
    </div>

    <!-- OData Query Inspector -->
    <div class="query-inspector">
      <div class="inspector-header">
        <h3>🔍 OData Query Inspector</h3>
        <div class="inspector-actions">
          <button @click="copyQuery" class="inspector-btn">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M4 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V2z" />
              <path
                d="M2 5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-1h1v1a3 3 0 0 1-3 3H2a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h1v1H2z" />
            </svg>
            {{ queryCopied ? 'Copied!' : 'Copy Query' }}
          </button>
        </div>
      </div>

      <div class="query-breakdown">
        <div class="query-section">
          <div class="section-label">Base URL</div>
          <code class="section-value base-url">{{ baseUrl }}</code>
        </div>

        <div class="query-params" v-if="queryParams.length > 0">
          <div v-for="param in queryParams" :key="param.name" class="param-item">
            <span class="param-name">{{ param.name }}</span>
            <code class="param-value">{{ param.value }}</code>
            <span class="param-desc">{{ param.description }}</span>
          </div>
        </div>

        <div class="query-section">
          <div class="section-label">Full Query URL</div>
          <div class="full-query">
            <code>{{ lastODataQuery || 'No query executed yet' }}</code>
          </div>
        </div>
      </div>
    </div>

    <!-- Data Grid -->
    <div class="grid-section">
      <h3>📊 Products Data Grid (Live OData Service)</h3>
      <TSDataGrid ref="gridRef" :columns="columns" :data-source="dataSource" key-field="ProductID" :allow-sorting="true"
        :allow-filtering="true" :allow-paging="true" :allow-selection="true" :allow-column-resizing="true"
        :allow-column-reordering="true" :allow-grouping="false" :allow-export="true" :allow-refresh="true"
        :selection-mode="{ mode: SelectionModeType.Multiple, checkboxes: true }" :page-size="10"
        :page-sizes="[5, 10, 20, 50]" :show-pagination="true" :show-pagination-info="true" :show-page-sizes="true"
        :show-toolbar="true" :show-search="true" :show-column-chooser="true" :max-height="600" :row-height="40"
        theme="default" @row-click="handleRowClick" @selection-changed="handleSelectionChanged"
        @data-loaded="handleDataLoaded" @sort-changed="handleSortChanged" @filter-changed="handleFilterChanged"
        @page-changed="handlePageChanged" @search="handleSearchChanged" @data-error="handleError" />
    </div>

    <!-- Selected Rows Display -->
    <div class="selected-info" v-if="selectedRows.length > 0">
      <h3>📋 Selected Products ({{ selectedRows.length }})</h3>
      <div class="selected-grid">
        <div v-for="row in selectedRows.slice(0, 5)" :key="row.ProductID" class="selected-card">
          <div class="selected-name">{{ row.ProductName }}</div>
          <div class="selected-details">
            <span>{{ row.QuantityPerUnit }}</span>
            <span>•</span>
            <span>${{ formatPrice(row.UnitPrice) }}</span>
            <span>•</span>
            <span>Stock: {{ row.UnitsInStock }}</span>
          </div>
        </div>
        <div v-if="selectedRows.length > 5" class="selected-more">
          +{{ selectedRows.length - 5 }} more selected
        </div>
      </div>
    </div>

    <!-- Request History -->
    <div class="request-history">
      <div class="history-header">
        <h3>📜 Request History (Last 10)</h3>
        <div class="history-controls">
          <button @click="clearHistory" class="history-btn">Clear</button>
        </div>
      </div>
      <div class="history-timeline">
        <TransitionGroup name="timeline">
          <div v-for="request in requestHistory" :key="request.id" :class="['timeline-item', request.status]">
            <div class="timeline-marker"></div>
            <div class="timeline-content">
              <div class="timeline-header">
                <span class="timeline-method">{{ request.method }}</span>
                <span class="timeline-time">{{ request.time }}</span>
                <span :class="['timeline-status', request.status]">
                  {{ request.status }}
                </span>
              </div>
              <div class="timeline-url">{{ request.url }}</div>
              <div class="timeline-meta">
                <span>Records: {{ request.records }}</span>
                <span>•</span>
                <span>Total: {{ request.total }}</span>
              </div>
            </div>
          </div>
        </TransitionGroup>
        <div v-if="requestHistory.length === 0" class="history-empty">
          No requests yet. Interact with the grid to see OData requests.
        </div>
      </div>
    </div>

    <!-- Code Examples Section -->
    <div class="example-code">
      <div class="code-header">
        <h3>📝 Code Example</h3>
        <button @click="copyCode" class="copy-btn">
          <svg v-if="!codeCopied" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M4 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V2z" />
            <path
              d="M2 5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-1h1v1a3 3 0 0 1-3 3H2a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h1v1H2z" />
          </svg>
          <svg v-else width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path
              d="M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0z" />
          </svg>
          {{ codeCopied ? 'Copied!' : 'Copy' }}
        </button>
      </div>

      <div class="code-tabs">
        <button v-for="tab in codeTabs" :key="tab.id" @click="activeTab = tab.id"
          :class="['tab-btn', { active: activeTab === tab.id }]">
          {{ tab.label }}
        </button>
      </div>

      <div class="code-content">
        <pre v-if="activeTab === 'template'"><code class="language-vue">{{ templateCode }}</code></pre>
        <pre v-if="activeTab === 'script'"><code class="language-typescript">{{ scriptCode }}</code></pre>
        <pre v-if="activeTab === 'odata'"><code class="language-typescript">{{ odataCode }}</code></pre>
      </div>
    </div>

    <!-- OData Features Guide -->
    <div class="features-guide">
      <h3>✨ OData Features Demonstrated</h3>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon">🔍</div>
          <h4>$filter</h4>
          <p>Server-side filtering with OData query syntax</p>
          <code>$filter=UnitPrice gt 20</code>
        </div>

        <div class="feature-card">
          <div class="feature-icon">↕️</div>
          <h4>$orderby</h4>
          <p>Multi-column sorting with asc/desc</p>
          <code>$orderby=ProductName asc, UnitPrice desc</code>
        </div>

        <div class="feature-card">
          <div class="feature-icon">📄</div>
          <h4>$top & $skip</h4>
          <p>Server-side pagination</p>
          <code>$top=10&$skip=0</code>
        </div>

        <div class="feature-card">
          <div class="feature-icon">📊</div>
          <h4>$count</h4>
          <p>Total record count</p>
          <code>$count=true</code>
        </div>

        <div class="feature-card">
          <div class="feature-icon">🔎</div>
          <h4>$search</h4>
          <p>Full-text search across columns</p>
          <code>$filter=contains(ProductName, 'chai')</code>
        </div>

        <div class="feature-card">
          <div class="feature-icon">📋</div>
          <h4>$select</h4>
          <p>Select specific fields</p>
          <code>$select=ProductID,ProductName,UnitPrice</code>
        </div>
      </div>
    </div>

    <!-- Tips & Notes -->
    <div class="tips-section">
      <div class="tip-card info">
        <div class="tip-icon">💡</div>
        <div class="tip-content">
          <h4>Live OData Service</h4>
          <p>This example connects to the real Northwind OData v4 service hosted by Microsoft. The data is live and may
            change.</p>
        </div>
      </div>

      <div class="tip-card success">
        <div class="tip-icon">✅</div>
        <div class="tip-content">
          <h4>Automatic Query Building</h4>
          <p>The grid automatically builds OData queries based on user interactions - sorting, filtering, paging, and
            searching.</p>
        </div>
      </div>

      <div class="tip-card warning">
        <div class="tip-icon">⚠️</div>
        <div class="tip-content">
          <h4>CORS Configuration</h4>
          <p>The Northwind service supports CORS. For your own services, ensure CORS is properly configured for browser
            access.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import TSDataGrid from '../../src/components/TSDataGrid.vue';
import type { ColumnDefinition, DataSourceConfig } from '../../src/types';
// ✅ ADD: Import enums
import {
  ColumnType,
  Alignment,
  SelectionModeType,
  DataSourceType
} from '../../src/types';

// State
const gridRef = ref();
const requestCount = ref(0);
const successCount = ref(0);
const totalRecords = ref(0);
const currentPage = ref(1);
const currentPageSize = ref(10);
const selectedRows = ref<any[]>([]);
const activeFiltersCount = ref(0);
const activeSortsCount = ref(0);
const searchActive = ref(false);
const lastODataQuery = ref('');
const queryCopied = ref(false);
const codeCopied = ref(false);
const endpointCopied = ref(false);
const activeTab = ref('template');
let originalFetch: typeof window.fetch;

const codeTabs = [
  { id: 'template', label: 'Template' },
  { id: 'script', label: 'Script Setup' },
  { id: 'odata', label: 'OData Utils' },
];

const requestHistory = ref<Array<{
  id: number;
  method: string;
  url: string;
  status: 'success' | 'error';
  time: string;
  records: number;
  total: number;
}>>([]);

// OData Endpoint - Real Microsoft Northwind Service
const odataEndpoint = 'https://services.odata.org/V4/Northwind/Northwind.svc/Products';

// Computed properties
const selectedCount = computed(() => selectedRows.value.length);
const totalPages = computed(() => Math.ceil(totalRecords.value / currentPageSize.value));
const displayedRecords = computed(() => {
  const start = (currentPage.value - 1) * currentPageSize.value;
  const end = Math.min(start + currentPageSize.value, totalRecords.value);
  return end - start;
});

const baseUrl = computed(() => odataEndpoint.split('?')[0]);

const queryParams = computed(() => {
  const params: Array<{ name: string; value: string; description: string }> = [];

  if (lastODataQuery.value && lastODataQuery.value.includes('?')) {
    const queryString = lastODataQuery.value.split('?')[1];
    const urlParams = new URLSearchParams(queryString);

    urlParams.forEach((value, key) => {
      params.push({
        name: key,
        value: decodeURIComponent(value),
        description: getParamDescription(key),
      });
    });
  }

  return params;
});

// ✅ FIXED: Columns Configuration using enums
const columns: ColumnDefinition[] = [
  {
    field: 'ProductID',
    title: 'ID',
    width: 80,
    minWidth: 60,
    type: ColumnType.Number, // ✅ Use enum
    alignment: Alignment.Center, // ✅ Use enum
    sortable: true,
    filterable: true,
    visible: true,
  },
  {
    field: 'ProductName',
    title: 'Product Name',
    width: 250,
    minWidth: 150,
    type: ColumnType.String, // ✅ Use enum
    sortable: true,
    filterable: true,
    visible: true,
  },
  {
    field: 'QuantityPerUnit',
    title: 'Quantity Per Unit',
    width: 200,
    minWidth: 150,
    type: ColumnType.String, // ✅ Use enum
    sortable: true,
    filterable: true,
    visible: true,
  },
  {
    field: 'UnitPrice',
    title: 'Unit Price',
    width: 130,
    minWidth: 100,
    type: ColumnType.Number, // ✅ Use enum
    alignment: Alignment.Right, // ✅ Use enum
    sortable: true,
    filterable: true,
    visible: true,
    formatter: (value: number) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
      }).format(value || 0);
    },
  },
  {
    field: 'UnitsInStock',
    title: 'In Stock',
    width: 120,
    minWidth: 80,
    type: ColumnType.Number, // ✅ Use enum
    alignment: Alignment.Right, // ✅ Use enum
    sortable: true,
    filterable: true,
    visible: true,
  },
  {
    field: 'UnitsOnOrder',
    title: 'On Order',
    width: 120,
    minWidth: 80,
    type: ColumnType.Number, // ✅ Use enum
    alignment: Alignment.Right, // ✅ Use enum
    sortable: true,
    filterable: true,
    visible: true,
  },
  {
    field: 'ReorderLevel',
    title: 'Reorder Level',
    width: 130,
    minWidth: 100,
    type: ColumnType.Number, // ✅ Use enum
    alignment: Alignment.Right, // ✅ Use enum
    sortable: true,
    filterable: true,
    visible: true,
  },
  {
    field: 'Discontinued',
    title: 'Discontinued',
    width: 120,
    minWidth: 100,
    type: ColumnType.Boolean, // ✅ Use enum
    alignment: Alignment.Center, // ✅ Use enum
    sortable: true,
    filterable: true,
    visible: true,
    formatter: (value: boolean) => {
      return value ? '❌ Yes' : '✅ No';
    },
  },
];

// ✅ FIXED: Data Source Configuration using enum
const dataSource = computed<DataSourceConfig>(() => ({
  type: DataSourceType.OData, // ✅ Use enum instead of 'odata'
  url: odataEndpoint,
  serverPaging: true,
  serverSorting: true,
  serverFiltering: true,
  fetchOptions: {
    mode: 'cors',
    headers: {
      'Accept': 'application/json',
    }
  }
}));

// Event Handlers (unchanged)
const handleRowClick = (row: any) => {
  console.log('Row clicked:', row);
};

const handleSelectionChanged = (rows: any[]) => {
  selectedRows.value = rows;
  console.log('Selection changed:', rows.length, 'rows selected');
};

const handleDataLoaded = (data: any[]) => {
  requestCount.value++;
  successCount.value++;
  console.log('✅ Data loaded:', data.length, 'records');
};

const handleSortChanged = (descriptors: any[]) => {
  activeSortsCount.value = descriptors.length;
  console.log('✅ Sort changed:', descriptors);
};

const handleFilterChanged = (filters: any[], activeFilters?: any[]) => {
  activeFiltersCount.value = filters.length;
  console.log('✅ Filters changed:', filters, 'Active:', activeFilters?.length || 0);
};

const handlePageChanged = (page: number, pageSize: number) => {
  currentPage.value = page;
  currentPageSize.value = pageSize;
  console.log(`✅ Page changed: Page ${page}, Size: ${pageSize}`);
};

const handleSearchChanged = (event: { term: string }) => {
  searchActive.value = event.term.trim().length > 0;
  console.log('🔍 Search changed:', event.term);
};

const handleError = (error: Error) => {
  console.error('❌ Grid error:', error);
  addRequestToHistory({
    method: 'GET',
    url: lastODataQuery.value || odataEndpoint,
    status: 'error',
    records: 0,
    total: 0,
  });
};

// Helper Functions
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price || 0);
};

const addRequestToHistory = (request: any) => {
  requestHistory.value.unshift({
    id: Date.now(),
    ...request,
    time: new Date().toLocaleTimeString(),
  });

  if (requestHistory.value.length > 10) {
    requestHistory.value.pop();
  }
};

const getParamDescription = (param: string): string => {
  const descriptions: Record<string, string> = {
    '$top': 'Number of records to return',
    '$skip': 'Number of records to skip for pagination',
    '$filter': 'Filter expression using OData syntax',
    '$orderby': 'Sort order specification',
    '$count': 'Include total count in response',
    '$search': 'Full-text search term',
    '$select': 'Comma-separated list of fields to return',
  };
  return descriptions[param] || 'OData parameter';
};

const copyEndpoint = () => {
  navigator.clipboard.writeText(odataEndpoint);
  endpointCopied.value = true;
  setTimeout(() => endpointCopied.value = false, 2000);
};

const copyQuery = () => {
  navigator.clipboard.writeText(lastODataQuery.value);
  queryCopied.value = true;
  setTimeout(() => queryCopied.value = false, 2000);
};

const copyCode = () => {
  const code = activeTab.value === 'template' ? templateCode :
    activeTab.value === 'script' ? scriptCode :
      odataCode;

  navigator.clipboard.writeText(code);
  codeCopied.value = true;
  setTimeout(() => codeCopied.value = false, 2000);
};

const clearHistory = () => {
  requestHistory.value = [];
};

const setupFetchInterceptor = () => {
  originalFetch = window.fetch;

  window.fetch = async function (
    input: RequestInfo | URL,
    init?: RequestInit
  ): Promise<Response> {
    const url = typeof input === 'string' ? input :
      input instanceof URL ? input.href :
        (input as Request).url;

    if (url.includes(odataEndpoint.split('?')[0])) {
      lastODataQuery.value = url;
      console.log('🔷 OData Request:', url);

      try {
        const response = await originalFetch(input, init);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const clone = response.clone();
        const data = await clone.json();

        const recordCount = data.value?.length || 0;
        const total = data['@odata.count'] || recordCount;

        totalRecords.value = total;

        addRequestToHistory({
          method: 'GET',
          url,
          status: 'success',
          records: recordCount,
          total,
        });

        console.log('🔷 OData Response:', {
          records: recordCount,
          total,
          hasData: !!data.value,
          firstRecord: data.value?.[0]
        });

        return response;
      } catch (error) {
        console.error('❌ OData Error:', error);

        addRequestToHistory({
          method: 'GET',
          url,
          status: 'error',
          records: 0,
          total: 0,
        });

        requestCount.value++;

        throw error;
      }
    }

    return originalFetch(input, init);
  };
};

// Code Examples (unchanged)
const templateCode = `<template>
  <TSDataGrid
    ref="gridRef"
    :columns="columns"
    :data-source="dataSource"
    key-field="ProductID"
    
    <!-- Server-side operations -->
    :allow-sorting="true"
    :allow-filtering="true"
    :allow-paging="true"
    :allow-selection="true"
    
    <!-- Selection -->
    :selection-mode="{ mode: 'multiple', checkboxes: true }"
    
    <!-- Pagination -->
    :page-size="10"
    :page-sizes="[5, 10, 20, 50]"
    :show-pagination="true"
    
    <!-- UI -->
    :show-toolbar="true"
    :show-search="true"
    :show-column-chooser="true"
    
    :max-height="600"
    theme="default"
  
    <!-- Events -->
    @data-loaded="handleDataLoaded"
    @sort-changed="handleSortChanged"
    @filter-changed="handleFilterChanged"
    @page-changed="handlePageChanged"
    @selection-changed="handleSelectionChanged"
    @error="handleError"
  />
</template>`;

const scriptCode = `<script setup lang="ts">
import { ref, computed } from 'vue';
import TSDataGrid from 'tsdatagrid';
import type { ColumnDefinition, DataSourceConfig } from 'tsdatagrid';
import { ColumnType, Alignment, DataSourceType } from 'tsdatagrid';

// Grid ref
const gridRef = ref();

// Column definitions
const columns: ColumnDefinition[] = [
  {
    field: 'ProductID',
    title: 'ID',
    width: 80,
    type: ColumnType.Number,
    alignment: Alignment.Center,
    sortable: true,
    filterable: true,
  },
  {
    field: 'ProductName',
    title: 'Product Name',
    width: 250,
    type: ColumnType.String,
    sortable: true,
    filterable: true,
  },
  {
    field: 'UnitPrice',
    title: 'Unit Price',
    width: 130,
    type: ColumnType.Number,
    alignment: Alignment.Right,
    sortable: true,
    formatter: (value: number) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
      }).format(value);
    },
  },
  // ... more columns
];

// OData Data Source Configuration
const dataSource = computed<DataSourceConfig>(() => ({
  type: DataSourceType.OData,
  url: 'https://services.odata.org/V4/Northwind/Northwind.svc/Products',
  serverPaging: true,
  serverSorting: true,
  serverFiltering: true,
  fetchOptions: {
    mode: 'cors',
    headers: {
      'Accept': 'application/json',
    }
  }
}));

// Event Handlers
const handleDataLoaded = (data: any[]) => {
  console.log('Data loaded:', data.length, 'records');
};

const handleSortChanged = (descriptors: any[]) => {
  console.log('Sort changed:', descriptors);
  // Grid automatically makes new OData request with $orderby
};

const handleFilterChanged = (filters: any[]) => {
  console.log('Filters changed:', filters);
  // Grid automatically makes new OData request with $filter
};

const handlePageChanged = (page: number, pageSize: number) => {
  console.log(\`Page: \${page}, Size: \${pageSize}\`);
  // Grid automatically makes new OData request with $skip and $top
};

const handleSelectionChanged = (rows: any[]) => {
  console.log('Selected:', rows.length, 'rows');
};

const handleError = (error: Error) => {
  console.error('OData error:', error);
};

// Programmatic refresh
const refreshGrid = () => {
  gridRef.value?.refresh();
};
<\/script>`;

const odataCode = `// OData Query Builder
import { ODataQueryBuilder } from 'tsdatagrid/utils';

// Build OData queries programmatically
const builder = new ODataQueryBuilder()
  .top(10)
  .skip(0)
  .orderBy('ProductName', 'asc')
  .filter({
    field: 'UnitPrice',
    operator: 'greaterThan',
    value: 20
  })
  .count(true);

const queryString = builder.toQueryString();
// Result: $top=10&$skip=0&$orderby=ProductName&$filter=UnitPrice gt 20&$count=true

// Advanced filtering
const advancedBuilder = new ODataQueryBuilder()
  .filter({
    field: 'ProductName',
    operator: 'contains',
    value: 'Chai'
  })
  .addFilter('UnitPrice gt 10 and UnitPrice lt 100')
  .orderBy('UnitPrice', 'desc')
  .select('ProductID', 'ProductName', 'UnitPrice')
  .count(true);

// Load options from grid state
const loadOptions = {
  skip: 0,
  take: 20,
  sort: [
    { field: 'ProductName', direction: 'asc' }
  ],
  filter: [
    { field: 'UnitPrice', operator: 'greaterThan', value: 10 }
  ]
};

const queryFromOptions = ODataQueryBuilder.fromLoadOptions(loadOptions);
const odataParams = queryFromOptions.build();

// Custom OData DataSource
import { ODataDataSource } from 'tsdatagrid/utils';

const odataSource = new ODataDataSource({
  url: 'https://services.odata.org/V4/Northwind/Northwind.svc/Products',
  serverPaging: true,
  serverSorting: true,
  serverFiltering: true,
  fetchOptions: {
    mode: 'cors',
    headers: {
      'Accept': 'application/json',
      'Authorization': 'Bearer YOUR_TOKEN' // If auth is needed
    }
  }
});

// Load data with options
const result = await odataSource.load({
  skip: 0,
  take: 20,
  sort: [{ field: 'ProductName', direction: 'asc' }],
  filter: [{ field: 'UnitPrice', operator: 'greaterThan', value: 20 }]
});

console.log('Loaded data:', result.data);
console.log('Total count:', result.total);`;

// Lifecycle
onMounted(() => {
  setupFetchInterceptor();
  console.log('🌐 OData Example mounted');
});

onUnmounted(() => {
  if (originalFetch) {
    window.fetch = originalFetch;
  }
  console.log('🌐 OData Example unmounted');
});
</script>

<style scoped>
/* Import existing styles from example.scss */
@import '../styles/example.scss';
@import '../styles/odata.scss';
</style>
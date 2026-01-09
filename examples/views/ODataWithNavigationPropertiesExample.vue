<template>
  <div class="example">
    <div class="example-header">
      <h2>🌐 OData Navigation Properties Example</h2>
      <p>Using Northwind Customers with Orders navigation - Demonstrating nested property access</p>
    </div>

    <!-- Server Status -->
    <div class="server-controls">
      <div class="server-status active">
        <div class="status-indicator">
          <div class="status-dot"></div>
          <span class="status-text">Live OData Service with $expand</span>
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
          <div class="stat-icon">🔗</div>
          <h4>Navigation</h4>
        </div>
        <div class="stat-value">Nested Data</div>
        <div class="stat-details">
          <span class="detail-item">
            <span class="detail-label">$expand:</span>
            <span class="detail-value">Orders</span>
          </span>
          <span class="detail-item">
            <span class="detail-label">Nested:</span>
            <span class="detail-value">Customer</span>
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
        </div>
      </div>
    </div>

    <!-- OData Query Inspector -->
    <div class="query-inspector">
      <div class="inspector-header">
        <h3>🔍 OData Query Inspector (with $expand)</h3>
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
      <h3>📊 Customers with Orders (Nested Navigation Properties)</h3>
      <p class="grid-description">
        This example demonstrates how to work with OData navigation properties using $expand.
        The <code>Customer.CompanyName</code> column shows nested property access.
      </p>
      <TSDataGrid
        ref="gridRef"
        :columns="columns"
        :data-source="dataSource"
        key-field="CustomerID"
        :allow-sorting="true"
        :allow-filtering="true"
        :allow-paging="true"
        :allow-selection="true"
        :allow-column-resizing="true"
        :allow-column-reordering="true"
        :allow-export="true"
        :selection-mode="{ mode: SelectionModeType.Multiple, checkboxes: true }"
        :page-size="10"
        :page-sizes="[5, 10, 20]"
        :show-pagination="true"
        :show-pagination-info="true"
        :show-page-sizes="true"
        :show-toolbar="true"
        :show-search="true"
        :show-column-chooser="true"
        :max-height="600"
        :row-height="40"
        theme="default"
        @row-click="handleRowClick"
        @selection-changed="handleSelectionChanged"
        @data-loaded="handleDataLoaded"
        @sort-changed="handleSortChanged"
        @filter-changed="handleFilterChanged"
        @page-changed="handlePageChanged"
        @search="handleSearchChanged"
        @data-error="handleError"
      />
    </div>

    <!-- Selected Rows Display -->
    <div class="selected-info" v-if="selectedRows.length > 0">
      <h3>📋 Selected Customers ({{ selectedRows.length }})</h3>
      <div class="selected-grid">
        <div v-for="row in selectedRows.slice(0, 5)" :key="row.CustomerID" class="selected-card">
          <div class="selected-name">{{ row.CustomerID }}</div>
          <div class="selected-details">
            <span>Company: {{ getNestedValue(row, 'Orders.0.Customer.CompanyName') || 'N/A' }}</span>
          </div>
        </div>
        <div v-if="selectedRows.length > 5" class="selected-more">
          +{{ selectedRows.length - 5 }} more selected
        </div>
      </div>
    </div>

    <!-- Code Examples Section -->
    <div class="example-code">
      <div class="code-header">
        <h3>📝 Code Example - Navigation Properties</h3>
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

      <div class="code-content">
        <pre><code class="language-typescript">{{ navigationCode }}</code></pre>
      </div>
    </div>

    <!-- OData Features Guide -->
    <div class="features-guide">
      <h3>✨ Navigation Properties Features</h3>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon">🔗</div>
          <h4>$expand</h4>
          <p>Load related entities in a single request</p>
          <code>$expand=Orders($expand=Customer)</code>
        </div>

        <div class="feature-card">
          <div class="feature-icon">📋</div>
          <h4>$select</h4>
          <p>Choose specific fields to return</p>
          <code>$select=CustomerID,Orders</code>
        </div>

        <div class="feature-card">
          <div class="feature-icon">🎯</div>
          <h4>Nested Access</h4>
          <p>Access properties using dot notation</p>
          <code>field: 'Orders.0.Customer.CompanyName'</code>
        </div>

        <div class="feature-card">
          <div class="feature-icon">⚡</div>
          <h4>Performance</h4>
          <p>Reduce API calls with $expand</p>
          <code>One request for all data</code>
        </div>
      </div>
    </div>

    <!-- Tips & Notes -->
    <div class="tips-section">
      <div class="tip-card info">
        <div class="tip-icon">💡</div>
        <div class="tip-content">
          <h4>Navigation Properties</h4>
          <p>OData navigation properties allow you to access related entities. Use $expand to include them in the response.</p>
        </div>
      </div>

      <div class="tip-card success">
        <div class="tip-icon">✅</div>
        <div class="tip-content">
          <h4>Nested Property Support</h4>
          <p>TSDataGrid automatically supports nested properties using dot notation like <code>Orders.0.Customer.CompanyName</code></p>
        </div>
      </div>

      <div class="tip-card warning">
        <div class="tip-icon">⚠️</div>
        <div class="tip-content">
          <h4>Array Navigation</h4>
          <p>When accessing collections, use index notation: <code>Orders.0.FieldName</code> to access the first order.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import TSDataGrid from '../../src/components/TSDataGrid.vue';
import type { ColumnDefinition, DataSourceConfig } from '../../src/types';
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
const lastODataQuery = ref('');
const queryCopied = ref(false);
const codeCopied = ref(false);
const endpointCopied = ref(false);
let originalFetch: typeof window.fetch;

const requestHistory = ref<Array<{
  id: number;
  method: string;
  url: string;
  status: 'success' | 'error';
  time: string;
  records: number;
  total: number;
}>>([]);

// OData Endpoint with $expand for navigation properties
const odataEndpoint = 'https://services.odata.org/V4/Northwind/Northwind.svc/Customers';

// Helper to safely get nested values
const getNestedValue = (obj: any, path: string): any => {
  return path.split('.').reduce((current, key) => current?.[key], obj);
};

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

// Columns Configuration with nested property access
const columns: ColumnDefinition[] = [
  {
    field: 'CustomerID',
    title: 'Customer ID',
    width: 120,
    minWidth: 100,
    type: ColumnType.String,
    sortable: true,
    filterable: true,
    visible: true,
  },
  {
    field: 'Orders.0.Customer.ContactName',
    title: 'Contact Name',
    width: 200,
    minWidth: 150,
    type: ColumnType.String,
    sortable: false,
    filterable: false,
    visible: true,
  },
  {
    field: 'Orders.0.Customer.CompanyName',
    title: 'Company Name',
    width: 250,
    minWidth: 150,
    type: ColumnType.String,
    sortable: false,
    filterable: false,
    visible: true,
  },
  {
    field: 'Orders.0.OrderID',
    title: 'First Order ID',
    width: 150,
    minWidth: 120,
    type: ColumnType.Number,
    alignment: Alignment.Right,
    sortable: false,
    filterable: false,
    visible: true,
    formatter: (value: any, row: any) => {
      const orderId = getNestedValue(row, 'Orders.0.OrderID');
      return orderId !== null && orderId !== undefined ? orderId : 'No Orders';
    },
  },
  {
    field: 'Orders.0.OrderDate',
    title: 'First Order Date',
    width: 180,
    minWidth: 150,
    type: ColumnType.DateTime,
    sortable: false,
    filterable: false,
    visible: true,
    formatter: (value: any, row: any) => {
      const orderDate = getNestedValue(row, 'Orders.0.OrderDate');
      if (!orderDate) return 'N/A';
      return new Date(orderDate).toLocaleDateString();
    },
  },
  {
    field: 'Orders.length',
    title: 'Total Orders',
    width: 130,
    minWidth: 100,
    type: ColumnType.Number,
    alignment: Alignment.Right,
    sortable: false,
    filterable: false,
    visible: true,
    formatter: (value: any, row: any) => {
      const orders = row.Orders;
      return Array.isArray(orders) ? orders.length : 0;
    },
  },
];

// Data Source Configuration with $expand
const dataSource = computed<DataSourceConfig>(() => ({
  type: DataSourceType.OData,
  url: odataEndpoint,
  serverPaging: true,
  serverSorting: true,
  serverFiltering: true,
  // Add custom query parameters for $expand
  transformRequest: (options: any) => {
    // This will be merged with auto-generated OData query
    return {
      ...options,
      $expand: 'Orders($expand=Customer)',
      $select: 'CustomerID,Orders'
    };
  },
  fetchOptions: {
    mode: 'cors',
    headers: {
      'Accept': 'application/json',
    }
  }
}));

// Event Handlers
const handleRowClick = (row: any) => {
  console.log('Row clicked:', row);
  console.log('Orders:', row.Orders);
};

const handleSelectionChanged = (rows: any[]) => {
  selectedRows.value = rows;
  console.log('Selection changed:', rows.length, 'rows selected');
};

const handleDataLoaded = (data: any[]) => {
  requestCount.value++;
  successCount.value++;
  console.log('✅ Data loaded:', data.length, 'records');
  console.log('First record with navigation:', data[0]);
};

const handleSortChanged = (descriptors: any[]) => {
  console.log('✅ Sort changed:', descriptors);
};

const handleFilterChanged = (filters: any[]) => {
  console.log('✅ Filters changed:', filters);
};

const handlePageChanged = (page: number, pageSize: number) => {
  currentPage.value = page;
  currentPageSize.value = pageSize;
  console.log(`✅ Page changed: Page ${page}, Size: ${pageSize}`);
};

const handleSearchChanged = (event: { term: string }) => {
  console.log('🔍 Search changed:', event.term);
};

const handleError = (error: Error) => {
  console.error('❌ Grid error:', error);
};

// Helper Functions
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
    '$expand': 'Include related entities',
    '$select': 'Select specific fields',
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
  navigator.clipboard.writeText(navigationCode);
  codeCopied.value = true;
  setTimeout(() => codeCopied.value = false, 2000);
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

        console.log('🔷 OData Response with navigation:', {
          records: recordCount,
          total,
          firstRecordOrders: data.value?.[0]?.Orders?.length || 0,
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

// Code Example
const navigationCode = `// Navigation Properties Example

// 1. Column Definition with Nested Properties
const columns: ColumnDefinition[] = [
  {
    field: 'CustomerID',
    title: 'Customer ID',
    type: ColumnType.String,
  },
  {
    // Access nested property using dot notation
    field: 'Orders.0.Customer.CompanyName',
    title: 'Company Name (from Orders.Customer)',
    type: ColumnType.String,
    formatter: (value: any, row: any) => {
      // Safely access nested data
      return getNestedValue(row, 'Orders.0.Customer.CompanyName') || 'N/A';
    },
  },
  {
    field: 'Orders.0.OrderID',
    title: 'First Order ID',
    type: ColumnType.Number,
    formatter: (value: any, row: any) => {
      const orderId = getNestedValue(row, 'Orders.0.OrderID');
      return orderId ?? 'No Orders';
    },
  },
  {
    field: 'Orders.length',
    title: 'Total Orders',
    type: ColumnType.Number,
    formatter: (value: any, row: any) => {
      return Array.isArray(row.Orders) ? row.Orders.length : 0;
    },
  }
];

// 2. Data Source with $expand
const dataSource: DataSourceConfig = {
  type: DataSourceType.OData,
  url: 'https://services.odata.org/V4/Northwind/Northwind.svc/Customers',
  serverPaging: true,
  transformRequest: (options: any) => ({
    ...options,
    $expand: 'Orders($expand=Customer)',
    $select: 'CustomerID,Orders'
  }),
};

// 3. Helper function for nested access
const getNestedValue = (obj: any, path: string): any => {
  return path.split('.').reduce((current, key) => current?.[key], obj);
};

// 4. OData Query Result:
// https://...svc/Customers?$expand=Orders($expand=Customer)&$select=CustomerID,Orders

// Response structure:
{
  value: [
    {
      CustomerID: "ALFKI",
      Orders: [
        {
          OrderID: 10643,
          OrderDate: "1997-08-25T00:00:00Z",
          Customer: {
            CustomerID: "ALFKI",
            CompanyName: "Alfreds Futterkiste"
          }
        }
      ]
    }
  ]
}`;

// Lifecycle
onMounted(() => {
  setupFetchInterceptor();
  console.log('🌐 OData Navigation Properties Example mounted');
});

onUnmounted(() => {
  if (originalFetch) {
    window.fetch = originalFetch;
  }
  console.log('🌐 OData Navigation Properties Example unmounted');
});
</script>

<style scoped>
@import '../styles/example.scss';
@import '../styles/odata.scss';

.grid-description {
  margin-bottom: 1rem;
  padding: 1rem;
  background: #f0f9ff;
  border-left: 4px solid #0284c7;
  border-radius: 4px;
  color: #0c4a6e;
}

.grid-description code {
  background: #e0f2fe;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: 'Courier New', monospace;
  color: #0369a1;
}
</style>

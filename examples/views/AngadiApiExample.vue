<template>
  <div class="example">
    <div class="example-header">
      <h2>🏪 Angadi API Example - Events with Nested Data</h2>
      <p>Real-world API integration with nested properties (customer, eventType, employee, etc.)</p>
    </div>

    <!-- Bearer Token Input -->
    <div class="token-input-section">
      <div class="token-input-container">
        <label for="bearerToken" class="token-label">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 1a3.5 3.5 0 0 0-3.5 3.5c0 1.41.84 2.61 2.03 3.15C4.38 8.56 3 10.61 3 13h1c0-2.21 1.79-4 4-4s4 1.79 4 4h1c0-2.39-1.38-4.44-3.53-5.35A3.486 3.486 0 0 0 11.5 4.5 3.5 3.5 0 0 0 8 1zm0 1a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z"/>
          </svg>
          Bearer Token
        </label>
        <div class="token-input-wrapper">
          <input
            id="bearerToken"
            v-model="bearerToken"
            type="text"
            class="token-input"
            placeholder="Paste your bearer token here..."
            @input="handleTokenChange"
          />
          <button
            v-if="bearerToken"
            @click="clearToken"
            class="token-clear-btn"
            title="Clear token"
          >
            <svg width="16" height="16" viewBox="0 0 16 16">
              <path d="M3 3l10 10M13 3l-10 10" stroke="currentColor" stroke-width="1.5" fill="none" />
            </svg>
          </button>
          <button
            @click="refreshData"
            class="token-refresh-btn"
            :disabled="!bearerToken || loading"
            title="Refresh data with token"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z"/>
              <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z"/>
            </svg>
            Refresh
          </button>
        </div>
      </div>
    </div>

    <!-- Server Status -->
    <div class="server-controls">
      <div class="server-status" :class="{ active: bearerToken, inactive: !bearerToken }">
        <div class="status-indicator">
          <div class="status-dot"></div>
          <span class="status-text">{{ bearerToken ? 'Authenticated' : 'Token Required' }}</span>
        </div>
      </div>
      <div class="endpoint-info">
        <span class="endpoint-label">Endpoint:</span>
        <code class="endpoint-url">{{ apiEndpoint }}</code>
        <button @click="copyEndpoint" class="copy-endpoint-btn">
          {{ endpointCopied ? '✓' : '📋' }}
        </button>
      </div>
    </div>

    <!-- Stats Dashboard -->
    <div class="stats-dashboard">
      <div class="stat-card stat-requests">
        <div class="stat-header">
          <div class="stat-icon">📊</div>
          <h4>Total Quote</h4>
        </div>
        <div class="stat-value">₹{{ formatCurrency(totalQuoteAmount) }}</div>
        <div class="stat-details">
          <span class="detail-item">
            <span class="detail-label">Outstanding:</span>
            <span class="detail-value">₹{{ formatCurrency(outstandingAmount) }}</span>
          </span>
        </div>
      </div>

      <div class="stat-card stat-performance">
        <div class="stat-header">
          <div class="stat-icon">📅</div>
          <h4>Events</h4>
        </div>
        <div class="stat-value">{{ totalRecords }}</div>
        <div class="stat-details">
          <span class="detail-item">
            <span class="detail-label">Page:</span>
            <span class="detail-value">{{ currentPage }}</span>
          </span>
          <span class="detail-item">
            <span class="detail-label">Size:</span>
            <span class="detail-value">{{ currentPageSize }}</span>
          </span>
        </div>
      </div>

      <div class="stat-card stat-data">
        <div class="stat-header">
          <div class="stat-icon">💰</div>
          <h4>Payments</h4>
        </div>
        <div class="stat-value">{{ selectedCount }}</div>
        <div class="stat-details">
          <span class="detail-item">
            <span class="detail-label">Selected Events</span>
          </span>
        </div>
      </div>

      <div class="stat-card stat-query">
        <div class="stat-header">
          <div class="stat-icon">🎯</div>
          <h4>Status</h4>
        </div>
        <div class="stat-value">{{ loading ? 'Loading...' : 'Ready' }}</div>
      </div>
    </div>

    <!-- Data Grid -->
    <div class="grid-section">
      <h3>📊 Events Data with Nested Properties</h3>
      <p class="grid-description">
        This example demonstrates nested property access like <code>customer.name</code>,
        <code>eventType.name</code>, <code>employee.name</code>, and <code>eventStatus.name</code>.
      </p>
      <TSDataGrid
        ref="gridRef"
        :columns="columns"
        :data-source="dataSource"
        key-field="id"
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
        @data-error="handleError"
      />
    </div>

    <!-- Selected Events Display -->
    <div class="selected-info" v-if="selectedRows.length > 0">
      <h3>📋 Selected Events ({{ selectedRows.length }})</h3>
      <div class="selected-grid">
        <div v-for="row in selectedRows.slice(0, 5)" :key="row.id" class="selected-card">
          <div class="selected-name">{{ row.name }}</div>
          <div class="selected-details">
            <span>Customer: {{ getNestedValue(row, 'customer.name') }}</span>
            <span>•</span>
            <span>Type: {{ getNestedValue(row, 'eventType.name') }}</span>
            <span>•</span>
            <span>₹{{ formatCurrency(row.quoteAmount) }}</span>
          </div>
        </div>
        <div v-if="selectedRows.length > 5" class="selected-more">
          +{{ selectedRows.length - 5 }} more selected
        </div>
      </div>
    </div>

    <!-- Code Example -->
    <div class="example-code">
      <div class="code-header">
        <h3>📝 Code Example - Nested Properties</h3>
        <button @click="copyCode" class="copy-btn">
          {{ codeCopied ? 'Copied!' : 'Copy' }}
        </button>
      </div>

      <div class="code-content">
        <pre><code class="language-typescript">{{ codeExample }}</code></pre>
      </div>
    </div>

    <!-- Features Guide -->
    <div class="features-guide">
      <h3>✨ Features Demonstrated</h3>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon">🔗</div>
          <h4>Nested Properties</h4>
          <p>Access nested data using dot notation</p>
          <code>customer.name, eventType.name</code>
        </div>

        <div class="feature-card">
          <div class="feature-icon">🎨</div>
          <h4>Custom Formatters</h4>
          <p>Format currency, dates, and custom values</p>
          <code>formatter: (value) => ₹{value}</code>
        </div>

        <div class="feature-card">
          <div class="feature-icon">📄</div>
          <h4>Pagination</h4>
          <p>Server-side pagination with pageNumber/pageSize</p>
          <code>pageNumber=1&pageSize=10</code>
        </div>

        <div class="feature-card">
          <div class="feature-icon">📡</div>
          <h4>Custom API</h4>
          <p>Custom data source adapter</p>
          <code>transformResponse for custom formats</code>
        </div>
      </div>
    </div>

    <!-- Tips -->
    <div class="tips-section">
      <div class="tip-card info">
        <div class="tip-icon">💡</div>
        <div class="tip-content">
          <h4>Custom API Response</h4>
          <p>This API returns data in a custom format with nested objects. TSDataGrid automatically handles the nested property access.</p>
        </div>
      </div>

      <div class="tip-card success">
        <div class="tip-icon">✅</div>
        <div class="tip-content">
          <h4>Dot Notation Support</h4>
          <p>Use dot notation like <code>customer.name</code> to access nested properties in your column definitions.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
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
const bearerToken = ref('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJodHRwOi8vc2NoZW1hcy54bWxzb2FwLm9yZy93cy8yMDA1LzA1L2lkZW50aXR5L2NsYWltcy9uYW1lIjoiYXJ1bi5rQHN0dWRpby5pbiIsImh0dHA6Ly9zY2hlbWFzLnhtbHNvYXAub3JnL3dzLzIwMDUvMDUvaWRlbnRpdHkvY2xhaW1zL2VtYWlsYWRkcmVzcyI6ImFydW4ua0BzdHVkaW8uaW4iLCJOYW1lIjoiQXJ1biIsIklkIjoiODY0IiwiQnVpbGRJZCI6IjgxMjNjNTk2LTViN2YtNDdjYy1hYWI2LWNmOWNhOGMxNGMzZCIsImV4cCI6MTc2OTg2ODE0MSwiaXNzIjoidGluaXNvZnQuaW4iLCJhdWQiOiJ0aW5pc29mdC5pbiJ9.puVYD3BOhueGB_x09tdLdp6MD21VBcJP6lWeqZPUOUU');
const totalQuoteAmount = ref(0);
const outstandingAmount = ref(0);
const totalRecords = ref(0);
const currentPage = ref(1);
const currentPageSize = ref(10);
const selectedRows = ref<any[]>([]);
const endpointCopied = ref(false);
const codeCopied = ref(false);
const loading = ref(false);

// API Endpoint
const apiEndpoint = 'https://dev.api.angadi.app/api/shops/182/events';

// Helper to get nested values
const getNestedValue = (obj: any, path: string): any => {
  return path.split('.').reduce((current, key) => current?.[key], obj);
};

// Computed
const selectedCount = computed(() => selectedRows.value.length);

// Column definitions with nested properties
const columns: ColumnDefinition[] = [
  {
    field: 'id',
    title: 'ID',
    width: 80,
    type: ColumnType.Number,
    alignment: Alignment.Center,
    sortable: true,
    filterable: true,
  },
  {
    field: 'eventNumber',
    title: 'Event#',
    width: 150,
    type: ColumnType.String,
    sortable: true,
    filterable: true,
  },
  {
    field: 'name',
    title: 'Event Name',
    width: 200,
    type: ColumnType.String,
    sortable: true,
    filterable: true,
    searchable: true,
  },
  {
    field: 'customer.name',
    title: 'Customer',
    width: 150,
    type: ColumnType.String,
    sortable: false,
    filterable: false,
  },
  {
    field: 'customer.phoneNumber',
    title: 'Phone',
    width: 130,
    type: ColumnType.String,
    sortable: false,
    filterable: false,
  },
  {
    field: 'eventType.name',
    title: 'Event Type',
    width: 150,
    type: ColumnType.String,
    sortable: false,
    filterable: true,
  },
  {
    field: 'eventPlace.name',
    title: 'Place',
    width: 150,
    type: ColumnType.String,
    sortable: false,
    filterable: false,
  },
  {
    field: 'employee.name',
    title: 'Employee',
    width: 130,
    type: ColumnType.String,
    sortable: false,
    filterable: false,
  },
  {
    field: 'date',
    title: 'Event Date',
    width: 130,
    type: ColumnType.Date,
    sortable: true,
    filterable: true,
    formatter: (value: string) => {
      if (!value) return 'N/A';
      return new Date(value).toLocaleDateString();
    },
  },
  {
    field: 'quoteAmount',
    title: 'Quote Amount',
    width: 130,
    type: ColumnType.Number,
    alignment: Alignment.Right,
    sortable: true,
    filterable: true,
    formatter: (value: number) => `₹${formatCurrency(value)}`,
  },
  {
    field: 'totalPayments',
    title: 'Paid',
    width: 120,
    type: ColumnType.Number,
    alignment: Alignment.Right,
    sortable: true,
    filterable: true,
    formatter: (value: number) => `₹${formatCurrency(value)}`,
  },
  {
    field: 'eventStatus.name',
    title: 'Status',
    width: 120,
    type: ColumnType.String,
    sortable: false,
    filterable: false,
  },
];

// Data source configuration
const dataSource = computed<DataSourceConfig>(() => ({
  type: DataSourceType.Custom,
  customStore: {
    load: async (options: any) => {
      loading.value = true;
      try {
        // ✅ DevExpress pattern: Check if this is a groupby request for distinct values
        if (options.group && Array.isArray(options.group) && options.group.length > 0) {
          const groupField = options.group[0].field;
          console.log('📊 Group request detected for field:', groupField);

          // Load larger dataset for grouping
          const params = new URLSearchParams({
            pageNumber: '1',
            pageSize: '1000', // Load more data to get all distinct values
          });

          const headers: Record<string, string> = {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          };

          if (bearerToken.value) {
            headers['Authorization'] = `Bearer ${bearerToken.value}`;
          }

          const response = await fetch(`${apiEndpoint}?${params.toString()}`, {
            method: 'GET',
            headers,
          });

          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }

          const result = await response.json();
          const items = result.data?.items || [];

          console.log(`✅ Loaded ${items.length} items for grouping by ${groupField}`);

          // Apply search filter if provided
          let filteredItems = items;
          if (options.filter && Array.isArray(options.filter)) {
            const filter = options.filter[0];
            if (filter.operator === 'contains') {
              const searchLower = String(filter.value).toLowerCase();
              filteredItems = items.filter((item: any) => {
                const value = getNestedValue(item, filter.field);
                return value && String(value).toLowerCase().includes(searchLower);
              });
            }
          }

          // ✅ Perform grouping: Extract unique values for the field
          const uniqueValuesMap = new Map<any, any[]>();

          filteredItems.forEach((item: any) => {
            const value = getNestedValue(item, groupField);
            const key = value === null || value === undefined ? '__null__' : String(value);

            if (!uniqueValuesMap.has(key)) {
              uniqueValuesMap.set(key, []);
            }
            uniqueValuesMap.get(key)!.push(item);
          });

          // ✅ Return grouped data in DevExpress format
          const groupedData = Array.from(uniqueValuesMap.entries()).map(([key, groupItems]) => {
            const actualValue = key === '__null__' ? null : groupItems[0] ? getNestedValue(groupItems[0], groupField) : null;

            return {
              key: key,
              items: groupItems,
              count: groupItems.length,
              value: actualValue,
              field: groupField,
              isGroup: true,
              level: 0,
              expanded: false,
            };
          });

          console.log(`✅ Grouped into ${groupedData.length} unique values`);

          return {
            data: groupedData,
            totalCount: groupedData.length,
          };
        }

        // Regular data loading for grid
        const pageNumber = options.skip ? Math.floor(options.skip / (options.take || 10)) + 1 : 1;
        const pageSize = options.take || 10;

        const params = new URLSearchParams({
          pageNumber: String(pageNumber),
          pageSize: String(pageSize),
        });

        const headers: Record<string, string> = {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        };

        if (bearerToken.value) {
          headers['Authorization'] = `Bearer ${bearerToken.value}`;
        }

        const response = await fetch(`${apiEndpoint}?${params.toString()}`, {
          method: 'GET',
          headers,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();

        // Update stats
        totalQuoteAmount.value = result.data?.totalQuoteAmount || 0;
        outstandingAmount.value = result.data?.outstandingAmount || 0;

        const items = result.data?.items || [];

        // For now, we'll use items.length as total since API doesn't provide total count
        // In production, the API should return totalCount
        const estimatedTotal = items.length < pageSize ?
          (pageNumber - 1) * pageSize + items.length :
          pageNumber * pageSize + 1; // Estimate more data exists

        return {
          data: items,
          totalCount: estimatedTotal,
        };
      } catch (error) {
        console.error('❌ API Error:', error);
        throw error;
      } finally {
        loading.value = false;
      }
    },

    // ✅ Efficient distinct values fetching using groupby
    distinctValues: async (field: string, searchQuery?: string) => {
      try {
        console.log('🔍 Fetching distinct values for:', field, searchQuery || '');

        // Load large dataset for grouping (adjust pageSize based on expected unique values)
        const params = new URLSearchParams({
          pageNumber: '1',
          pageSize: '1000', // Load more data to get better distinct values
        });

        const headers: Record<string, string> = {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        };

        if (bearerToken.value) {
          headers['Authorization'] = `Bearer ${bearerToken.value}`;
        }

        const response = await fetch(`${apiEndpoint}?${params.toString()}`, {
          method: 'GET',
          headers,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();
        const items = result.data?.items || [];

        console.log(`✅ Loaded ${items.length} items for distinct value extraction`);

        // If searching, filter the items
        if (searchQuery) {
          const searchLower = searchQuery.toLowerCase();
          return items.filter((item: any) => {
            const value = getNestedValue(item, field);
            return value && String(value).toLowerCase().includes(searchLower);
          });
        }

        return items;
      } catch (error) {
        console.error('❌ Failed to fetch distinct values:', error);
        return [];
      }
    },
  },
}));

// Event Handlers
const handleRowClick = (row: any) => {
  console.log('Row clicked:', row);
};

const handleSelectionChanged = (rows: any[]) => {
  selectedRows.value = rows;
  console.log('Selection changed:', rows.length, 'rows selected');
};

const handleDataLoaded = (data: any[]) => {
  totalRecords.value = data.length;
  console.log('✅ Data loaded:', data.length, 'events');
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

const handleError = (error: Error) => {
  console.error('❌ Grid error:', error);
};

// Helper Functions
const formatCurrency = (value: number): string => {
  if (!value) return '0';
  return new Intl.NumberFormat('en-IN').format(value);
};

const copyEndpoint = () => {
  navigator.clipboard.writeText(apiEndpoint);
  endpointCopied.value = true;
  setTimeout(() => endpointCopied.value = false, 2000);
};

const copyCode = () => {
  navigator.clipboard.writeText(codeExample);
  codeCopied.value = true;
  setTimeout(() => codeCopied.value = false, 2000);
};

const handleTokenChange = () => {
  // Token changed, user needs to click refresh to reload data
};

const clearToken = () => {
  bearerToken.value = '';
};

const refreshData = () => {
  if (gridRef.value) {
    gridRef.value.refresh();
  }
};

// Code Example
const codeExample = `// Angadi API Integration with Nested Properties

// 1. Column Definitions with Nested Fields
const columns: ColumnDefinition[] = [
  {
    field: 'id',
    title: 'ID',
    type: ColumnType.Number,
  },
  {
    // Access nested customer name
    field: 'customer.name',
    title: 'Customer',
    type: ColumnType.String,
  },
  {
    // Access nested phone number
    field: 'customer.phoneNumber',
    title: 'Phone',
    type: ColumnType.String,
  },
  {
    // Access nested event type
    field: 'eventType.name',
    title: 'Event Type',
    type: ColumnType.String,
  },
  {
    // Access nested employee
    field: 'employee.name',
    title: 'Employee',
    type: ColumnType.String,
  },
  {
    field: 'quoteAmount',
    title: 'Quote Amount',
    type: ColumnType.Number,
    alignment: Alignment.Right,
    formatter: (value: number) => \`₹\${value.toLocaleString('en-IN')}\`,
  },
];

// 2. Custom Data Source for Angadi API
const dataSource: DataSourceConfig = {
  type: DataSourceType.Custom,
  customStore: {
    load: async (options) => {
      const pageNumber = options.skip ?
        Math.floor(options.skip / (options.take || 10)) + 1 : 1;
      const pageSize = options.take || 10;

      const params = new URLSearchParams({
        pageNumber: String(pageNumber),
        pageSize: String(pageSize),
      });

      const response = await fetch(
        \`https://dev.api.angadi.app/api/shops/182/events?\${params}\`,
        {
          headers: {
            'Accept': 'application/json',
          },
        }
      );

      const result = await response.json();

      return {
        data: result.data?.items || [],
        totalCount: result.data?.items.length || 0,
      };
    },
  },
};

// 3. API Response Structure
{
  "data": {
    "totalQuoteAmount": 1812900,
    "outstandingAmount": 1169500,
    "items": [
      {
        "id": 81,
        "name": "Haldii",
        "customer": {
          "name": "Kiran",
          "phoneNumber": "9876555444"
        },
        "eventType": {
          "name": "Haldi Ceremony"
        },
        "employee": {
          "name": "Uday"
        },
        "quoteAmount": 9000
      }
    ]
  }
}`;
</script>

<style scoped>
@import '../styles/example.scss';
@import '../styles/odata.scss';

/* Token Input Section */
.token-input-section {
  margin-bottom: 1.5rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.token-input-container {
  max-width: 100%;
}

.token-label {
  display: flex;
  align-items: center;
  gap: 8px;
  color: white;
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 12px;
}

.token-label svg {
  opacity: 0.9;
}

.token-input-wrapper {
  display: flex;
  gap: 8px;
  align-items: center;
}

.token-input {
  flex: 1;
  padding: 10px 14px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 6px;
  font-size: 13px;
  font-family: 'Courier New', monospace;
  background: rgba(255, 255, 255, 0.95);
  color: #333;
  transition: all 0.2s ease;
}

.token-input:focus {
  outline: none;
  border-color: rgba(255, 255, 255, 0.8);
  background: white;
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.2);
}

.token-input::placeholder {
  color: #999;
}

.token-clear-btn,
.token-refresh-btn {
  padding: 10px 16px;
  border: none;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
}

.token-clear-btn {
  padding: 10px;
}

.token-clear-btn:hover {
  background: rgba(255, 0, 0, 0.3);
}

.token-refresh-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-1px);
}

.token-refresh-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.token-refresh-btn svg {
  width: 16px;
  height: 16px;
}

/* Server Status Update */
.server-status.inactive .status-dot {
  background: #f59e0b;
}

.server-status.inactive .status-text {
  color: #f59e0b;
}

.grid-description {
  margin-bottom: 1rem;
  padding: 1rem;
  background: #f0fdf4;
  border-left: 4px solid #22c55e;
  border-radius: 4px;
  color: #166534;
}

.grid-description code {
  background: #dcfce7;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: 'Courier New', monospace;
  color: #15803d;
}
</style>

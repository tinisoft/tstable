<template>
  <div class="example">
    <div class="example-header">
      <h2>♾️ Infinite Scroll Example - FIXED</h2>
      <p>Seamless data loading with proper sentinel detection</p>
    </div>

    <!-- Stats Dashboard -->
    <div class="stats-dashboard">
      <div class="stat-card">
        <div class="stat-header">
          <div class="stat-icon">📊</div>
          <h4>Loaded Records</h4>
        </div>
        <div class="stat-value">{{ loadedCount }}</div>
        <div class="stat-details">
          <span>Page {{ currentPage }} / {{ totalPages }}</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <div class="stat-icon">⏳</div>
          <h4>Status</h4>
        </div>
        <div class="stat-value">
          <span :class="['badge', isLoading ? 'badge-loading' : hasMore ? 'badge-active' : 'badge-complete']">
            {{ isLoading ? 'Loading...' : hasMore ? 'Active' : 'Complete' }}
          </span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <div class="stat-icon">🎯</div>
          <h4>Progress</h4>
        </div>
        <div class="stat-value">{{ progress }}%</div>
        <div class="progress-bar-wrapper">
          <div class="progress-bar" :style="{ width: `${progress}%` }"></div>
        </div>
      </div>
    </div>

    <!-- Controls -->
    <div class="controls-section">
      <div class="control-group">
        <label>Dataset Size:</label>
        <select v-model.number="totalRecords" @change="handleReset">
          <option :value="100">100</option>
          <option :value="500">500</option>
          <option :value="1000">1,000</option>
          <option :value="5000">5,000</option>
        </select>
      </div>
      
      <div class="control-group">
        <label>Page Size:</label>
        <select v-model.number="pageSize" @change="handleReset">
          <option :value="10">10</option>
          <option :value="20">20</option>
          <option :value="50">50</option>
        </select>
      </div>

      <button @click="handleReset" class="btn btn-primary">🔄 Reset</button>
      <button @click="scrollToTop" class="btn btn-secondary">⬆️ Scroll to Top</button>
    </div>

    <!-- Activity Log -->
    <div class="activity-log">
      <h3>📋 Activity Log</h3>
      <div class="log-items">
        <div v-for="log in logs.slice(-10)" :key="log.id" class="log-item">
          <span class="log-time">{{ log.time }}</span>
          <span class="log-message">{{ log.message }}</span>
        </div>
      </div>
    </div>

    <!-- The Grid -->
    <TSDataGrid
      ref="gridRef"
      :columns="columns"
      :data-source="dataSource"
      key-field="id"
      
      :allow-infinite-scroll="true"
      :infinite-scroll-page-size="pageSize"
      :infinite-scroll-threshold="200"
      
      :allow-paging="false"
      :show-pagination="false"
      
      :max-height="600"
      :row-height="40"
      
      @data-loaded="handleDataLoaded"
    >
      <template #cell-status="{ value }">
        <span :class="['badge', `badge-${value.toLowerCase()}`]">{{ value }}</span>
      </template>
    </TSDataGrid>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import TSDataGrid from '../../src/components/TSDataGrid.vue'
import { ColumnType, DataSourceType, type ColumnDefinition, type DataSourceConfig } from '../../src/types'

// State
const gridRef = ref<InstanceType<typeof TSDataGrid>>()
const totalRecords = ref(1000)
const pageSize = ref(20)
const logs = ref<any[]>([])
let logId = 0

// Generate data
const generateData = (count: number) => {
  const data = []
  for (let i = 1; i <= count; i++) {
    data.push({
      id: i,
      name: `Employee ${i}`,
      email: `emp${i}@company.com`,
      department: ['Engineering', 'Sales', 'Marketing'][i % 3],
      status: ['Active', 'Pending', 'Inactive'][i % 3],
      salary: 40000 + (i * 100)
    })
  }
  return data
}

// Columns
const columns: ColumnDefinition[] = [
  { field: 'id', title: 'ID', width: 80, type: ColumnType.Number },
  { field: 'name', title: 'Name', width: 200 },
  { field: 'email', title: 'Email', width: 250 },
  { field: 'department', title: 'Department', width: 150 },
  { field: 'status', title: 'Status', width: 120 },
  { field: 'salary', title: 'Salary', width: 130, type: ColumnType.Number },
]

// Data Source - LOCAL infinite scroll
const dataSource = computed<DataSourceConfig>(() => ({
  type: DataSourceType.Local,
  data: generateData(totalRecords.value)
}))

// Stats
const loadedData = computed(() => gridRef.value?.getInfiniteScrollData() || [])
const loadedCount = computed(() => loadedData.value.length)
const hasMore = computed(() => loadedCount.value < totalRecords.value)
const isLoading = computed(() => false) // TODO: Get from grid
const currentPage = computed(() => Math.ceil(loadedCount.value / pageSize.value))
const totalPages = computed(() => Math.ceil(totalRecords.value / pageSize.value))
const progress = computed(() => {
  if (totalRecords.value === 0) return 0
  return Math.round((loadedCount.value / totalRecords.value) * 100)
})

// Methods
const handleDataLoaded = () => {
  addLog(`✅ Data loaded: ${loadedCount.value} / ${totalRecords.value}`)
}

const handleReset = () => {
  addLog('🔄 Resetting infinite scroll')
  gridRef.value?.infiniteScrollReset()
  gridRef.value?.infiniteScrollReload()
}

const scrollToTop = () => {
  const scrollContainer = gridRef.value?.$el?.querySelector('.ts-datagrid__scrollable')
  scrollContainer?.scrollTo({ top: 0, behavior: 'smooth' })
}

const addLog = (message: string) => {
  logs.value.push({
    id: logId++,
    time: new Date().toLocaleTimeString(),
    message
  })
}

// Initial log
addLog('🚀 Example loaded')
</script>

<style scoped lang="scss">
.stats-dashboard {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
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
    color: #6b7280;
  }
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 8px;
}

.stat-details {
  font-size: 13px;
  color: #6b7280;
}

.badge {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  
  &.badge-loading {
    background: #fef3c7;
    color: #f59e0b;
  }
  
  &.badge-active {
    background: #d1fae5;
    color: #10b981;
  }
  
  &.badge-complete {
    background: #e0e7ff;
    color: #6366f1;
  }
  
  &.badge-active {
    background: #d1fae5;
    color: #10b981;
  }
  
  &.badge-pending {
    background: #fef3c7;
    color: #f59e0b;
  }
  
  &.badge-inactive {
    background: #f3f4f6;
    color: #6b7280;
  }
}

.progress-bar-wrapper {
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
  margin-top: 8px;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #10b981, #3b82f6);
  transition: width 0.3s;
}

.controls-section {
  display: flex;
  gap: 16px;
  margin-bottom: 30px;
  padding: 20px;
  background: white;
  border-radius: 12px;
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  
  label {
    font-size: 14px;
    font-weight: 500;
    color: #374151;
  }
  
  select {
    padding: 8px 12px;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-size: 14px;
  }
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  &.btn-primary {
    background: #3b82f6;
    color: white;
    
    &:hover {
      background: #2563eb;
    }
  }
  
  &.btn-secondary {
    background: #f3f4f6;
    color: #374151;
    
    &:hover {
      background: #e5e7eb;
    }
  }
}

.activity-log {
  background: #1e293b;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 30px;
  color: white;
  
  h3 {
    margin: 0 0 16px 0;
    font-size: 16px;
  }
}

.log-items {
  max-height: 200px;
  overflow-y: auto;
}

.log-item {
  display: flex;
  gap: 12px;
  padding: 8px 0;
  font-size: 13px;
  font-family: monospace;
  border-bottom: 1px solid #334155;
  
  &:last-child {
    border-bottom: none;
  }
}

.log-time {
  color: #64748b;
  flex-shrink: 0;
}

.log-message {
  color: #f1f5f9;
}
</style>
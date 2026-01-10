<template>
    <div class="example">
        <div class="example-header">
            <h2>⚡ Virtualization Example - FIXED</h2>
            <p>High-performance rendering for massive datasets</p>
        </div>

        <!-- Stats Dashboard -->
        <div class="stats-dashboard">
            <div class="stat-card">
                <div class="stat-header">
                    <div class="stat-icon">📊</div>
                    <h4>Dataset Size</h4>
                </div>
                <div class="stat-value">{{ totalRows.toLocaleString() }}</div>
                <div class="stat-details">
                    <span>Generated: {{ cachedData.length.toLocaleString() }}</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-header">
                    <div class="stat-icon">👁️</div>
                    <h4>Viewport</h4>
                </div>
                <div class="stat-value">{{ viewport.visibleRows }}</div>
                <div class="stat-details">
                    <span>Range: {{ viewport.range }}</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-header">
                    <div class="stat-icon">💾</div>
                    <h4>Memory Savings</h4>
                </div>
                <div class="stat-value">{{ renderSavings }}%</div>
                <div class="stat-details">
                    <span>Rendered: {{ viewport.visibleRows }} / {{ totalRows }}</span>
                </div>
            </div>
        </div>

        <!-- Controls -->
        <div class="controls-section">
            <div class="controls-group">
                <h3>⚙️ Dataset Controls</h3>
                <div class="control-buttons">
                    <button v-for="size in datasetSizes" :key="size.value" 
                        @click="changeDatasetSize(size.value)"
                        class="control-btn" 
                        :class="{ active: totalRows === size.value }" 
                        :disabled="isLoading">
                        <span class="btn-icon">{{ size.icon }}</span>
                        {{ size.label }}
                    </button>
                </div>
            </div>

            <div class="controls-group">
                <h3>🎚️ Virtualization Settings</h3>
                <div class="config-controls">
                    <div class="config-item">
                        <label>
                            Row Height:
                            <span class="value-display">{{ rowHeight }}px</span>
                        </label>
                        <input type="range" v-model.number="rowHeight" min="30" max="100" step="10"
                            class="range-input" @change="handleConfigChange" />
                    </div>

                    <div class="config-item">
                        <label>
                            Buffer Size:
                            <span class="value-display">{{ bufferSize }} rows</span>
                        </label>
                        <input type="range" v-model.number="bufferSize" min="0" max="20" step="1" 
                            class="range-input" @change="handleConfigChange" />
                    </div>

                    <div class="config-item checkbox-item">
                        <label>
                            <input type="checkbox" v-model="enableVirtualization" @change="handleConfigChange" />
                            <span class="checkbox-label">Enable Virtualization</span>
                        </label>
                    </div>
                </div>
            </div>

            <div class="controls-group">
                <h3>🎮 Scroll Controls</h3>
                <div class="control-buttons">
                    <button @click="scrollToTop" class="control-btn">⬆️ Top</button>
                    <button @click="scrollToMiddle" class="control-btn">↕️ Middle</button>
                    <button @click="scrollToBottom" class="control-btn">⬇️ Bottom</button>
                </div>
            </div>
        </div>

        <!-- Activity Log -->
        <div class="activity-log">
            <div class="log-header">
                <h3>📋 Activity Log</h3>
                <button @click="clearLog" class="btn-clear-log">Clear</button>
            </div>
            <div class="log-items">
                <div v-for="log in activityLog.slice(-10)" :key="log.id" class="log-item">
                    <span class="log-time">{{ log.time }}</span>
                    <span class="log-message">{{ log.message }}</span>
                </div>
            </div>
        </div>

        <!-- The Grid -->
        <TSDataGrid 
            ref="gridRef" 
            :key="gridKey" 
            :columns="columns" 
            :data-source="dataSource" 
            key-field="id"
            
            :enable-virtualization="enableVirtualization" 
            :virtual-row-height="rowHeight"
            :virtual-row-buffer="bufferSize" 
            :virtual-scroll-threshold="50" 
            
            :allow-paging="false"
            :show-pagination="false" 
            
            :allow-sorting="true" 
            :allow-filtering="true" 
            :allow-selection="true"
            :selection-mode="{ mode: SelectionModeType.Multiple, checkboxes: true }" 
            
            :show-search="true" 
            :show-toolbar="true"
            
            :max-height="600" 
            :row-height="rowHeight" 
            
            theme="default"
            
            @data-loaded="handleDataLoaded" 
            @selection-changed="handleSelectionChanged">
            
            <template #cell-status="{ value }">
                <span :class="['badge', `badge-${value.toLowerCase()}`]">{{ value }}</span>
            </template>
        </TSDataGrid>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { ColumnType, DataSourceType, SelectionModeType, type ColumnDefinition, type DataSourceConfig } from '../../src/types'
import TSDataGrid from '../../src/components/TSDataGrid.vue'

// ===== STATE =====
const gridRef = ref<InstanceType<typeof TSDataGrid>>()
const gridKey = ref(0)
const totalRows = ref(10000)
const rowHeight = ref(40)
const bufferSize = ref(5)
const enableVirtualization = ref(true)
const isLoading = ref(false)
const activityLog = ref<Array<{ id: number; time: string; message: string }>>([])
let logIdCounter = 0

// ✅ CRITICAL FIX: Pre-generate data BEFORE creating data source
const cachedData = ref<any[]>([])

const viewport = ref({
  visibleRows: 0,
  range: '0-0'
})

// ===== DATASET SIZES =====
const datasetSizes = [
  { value: 100, label: '100', icon: '📄' },
  { value: 1000, label: '1K', icon: '📚' },
  { value: 10000, label: '10K', icon: '📊' },
  { value: 50000, label: '50K', icon: '🗂️' },
  { value: 100000, label: '100K', icon: '💾' }
]

// ===== GENERATE DATA =====
const generateEmployees = (count: number) => {
  const startTime = performance.now()
  const employees = []
  
  const statuses = ['Active', 'Pending', 'Inactive']
  const departments = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance']
  const positions = ['Manager', 'Senior', 'Junior', 'Lead', 'Director']
  
  for (let i = 0; i < count; i++) {
    employees.push({
      id: i + 1,
      firstName: `First${i + 1}`,
      lastName: `Last${i + 1}`,
      email: `employee${i + 1}@company.com`,
      age: 20 + (i % 50),
      salary: 40000 + (i * 100),
      department: departments[i % departments.length],
      position: positions[i % positions.length],
      status: statuses[i % statuses.length],
      hireDate: new Date(2020, i % 12, (i % 28) + 1),
    })
  }
  
  const duration = Math.round(performance.now() - startTime)
  addLog(`✅ Generated ${count.toLocaleString()} records in ${duration}ms`)
  
  return employees
}

// ===== COLUMNS =====
const columns: ColumnDefinition[] = [
  { field: 'id', title: 'ID', width: 80, type: ColumnType.Number },
  { field: 'firstName', title: 'First Name', width: 150 },
  { field: 'lastName', title: 'Last Name', width: 150 },
  { field: 'email', title: 'Email', width: 250 },
  { field: 'age', title: 'Age', width: 80, type: ColumnType.Number },
  { field: 'salary', title: 'Salary', width: 130, type: ColumnType.Number },
  { field: 'department', title: 'Department', width: 150 },
  { field: 'position', title: 'Position', width: 150 },
  { field: 'status', title: 'Status', width: 120 },
]

// ✅ CRITICAL FIX: Data source reactively uses cachedData
const dataSource = computed<DataSourceConfig>(() => {
  console.log('🔄 Data source updated:', cachedData.value.length, 'rows')
  return {
    type: DataSourceType.Local,
    data: cachedData.value
  }
})

// ===== COMPUTED =====
const renderSavings = computed(() => {
  if (!enableVirtualization.value || totalRows.value === 0) return 0
  const visible = viewport.value.visibleRows || 0
  return Math.round(((totalRows.value - visible) / totalRows.value) * 100)
})

// ===== METHODS =====
const handleDataLoaded = (data: any[]) => {
  addLog(`✅ Grid loaded with ${data.length.toLocaleString()} records`)
  nextTick(() => {
    updateViewportInfo()
  })
}

const handleSelectionChanged = (rows: any[]) => {
  if (rows.length > 0) {
    addLog(`Selected ${rows.length} row(s)`)
  }
}

const handleConfigChange = () => {
  gridKey.value++
  addLog('⚙️ Configuration updated')
}

const changeDatasetSize = (size: number) => {
  isLoading.value = true
  totalRows.value = size
  addLog(`📊 Loading ${size.toLocaleString()} records...`)
  
  // ✅ Generate new data
  cachedData.value = generateEmployees(size)
  
  // ✅ Force grid reload
  gridKey.value++
  
  nextTick(() => {
    isLoading.value = false
  })
}

const scrollToTop = () => {
  const scrollContainer = getScrollContainer()
  if (scrollContainer) {
    scrollContainer.scrollTo({ top: 0, behavior: 'smooth' })
    addLog('⬆️ Scrolled to top')
  }
}

const scrollToMiddle = () => {
  const scrollContainer = getScrollContainer()
  if (scrollContainer) {
    const middleIndex = Math.floor(totalRows.value / 2)
    const targetTop = middleIndex * rowHeight.value
    scrollContainer.scrollTo({ top: targetTop, behavior: 'smooth' })
    addLog(`↕️ Scrolled to middle`)
  }
}

const scrollToBottom = () => {
  const scrollContainer = getScrollContainer()
  if (scrollContainer) {
    const targetTop = totalRows.value * rowHeight.value
    scrollContainer.scrollTo({ top: targetTop, behavior: 'smooth' })
    addLog('⬇️ Scrolled to bottom')
  }
}

const getScrollContainer = (): HTMLElement | null => {
  if (!gridRef.value) return null
  return (gridRef.value as any).$el?.querySelector('.ts-datagrid__scrollable')
}

const updateViewportInfo = () => {
  if (!gridRef.value) return
  
  try {
    const vp = (gridRef.value as any).virtualViewport
    
    if (vp) {
      viewport.value = {
        visibleRows: vp.visibleRows?.length || 0,
        range: `${vp.startIndex + 1}-${vp.endIndex}`
      }
    } else {
      viewport.value = {
        visibleRows: totalRows.value,
        range: `1-${totalRows.value}`
      }
    }
  } catch (error) {
    console.error('Error updating viewport:', error)
  }
}

const addLog = (message: string) => {
  activityLog.value.push({
    id: logIdCounter++,
    time: new Date().toLocaleTimeString(),
    message
  })
  
  if (activityLog.value.length > 50) {
    activityLog.value = activityLog.value.slice(-50)
  }
}

const clearLog = () => {
  activityLog.value = []
}

// ===== LIFECYCLE =====
onMounted(() => {
  // ✅ CRITICAL: Initialize data BEFORE grid mounts
  addLog('🚀 Initializing...')
  cachedData.value = generateEmployees(totalRows.value)
  addLog('✅ Ready')
})

// ✅ Watch for viewport changes
watch(() => gridRef.value, () => {
  if (gridRef.value) {
    nextTick(() => {
      updateViewportInfo()
      
      // Update viewport periodically
      setInterval(() => {
        updateViewportInfo()
      }, 500)
    })
  }
}, { immediate: true })
</script>

<style scoped lang="scss">
.example {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px;
}

.example-header {
  text-align: center;
  margin-bottom: 32px;
  
  h2 {
    font-size: 28px;
    font-weight: 700;
    color: #111827;
    margin: 0 0 12px 0;
  }
  
  p {
    font-size: 16px;
    color: #6b7280;
    margin: 0;
  }
}

.stats-dashboard {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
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

.controls-section {
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.controls-group {
  margin-bottom: 24px;
  
  &:last-child {
    margin-bottom: 0;
  }
  
  h3 {
    margin: 0 0 16px 0;
    font-size: 16px;
    color: #111827;
  }
}

.control-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.control-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border: 2px solid #e5e7eb;
  background: white;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover:not(:disabled) {
    border-color: #3b82f6;
    background: #eff6ff;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  &.active {
    background: #3b82f6;
    border-color: #3b82f6;
    color: white;
  }
}

.config-controls {
  display: grid;
  gap: 20px;
}

.config-item {
  display: flex;
  flex-direction: column;
  gap: 12px;
  
  label {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 14px;
    font-weight: 500;
    color: #374151;
  }
  
  .value-display {
    color: #3b82f6;
    font-weight: 600;
  }
  
  .range-input {
    width: 100%;
  }
  
  &.checkbox-item {
    label {
      flex-direction: row;
      gap: 8px;
    }
    
    input[type="checkbox"] {
      width: 18px;
      height: 18px;
      cursor: pointer;
    }
    
    .checkbox-label {
      flex: 1;
    }
  }
}

.activity-log {
  background: #1e293b;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 30px;
  color: white;
  max-height: 300px;
  overflow: hidden;
}

.log-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  
  h3 {
    margin: 0;
    font-size: 14px;
    color: #f1f5f9;
  }
  
  .btn-clear-log {
    padding: 4px 12px;
    background: #334155;
    border: none;
    border-radius: 4px;
    color: #f1f5f9;
    font-size: 12px;
    cursor: pointer;
    
    &:hover {
      background: #475569;
    }
  }
}

.log-items {
  max-height: 220px;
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
  
  .log-time {
    color: #64748b;
    flex-shrink: 0;
  }
  
  .log-message {
    color: #f1f5f9;
  }
}

.badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  
  &.badge-active {
    background: #d1fae5;
    color: #065f46;
  }
  
  &.badge-pending {
    background: #fef3c7;
    color: #92400e;
  }
  
  &.badge-inactive {
    background: #f3f4f6;
    color: #6b7280;
  }
}
</style>
<template>
  <div class="users-page">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">用户管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增用户
          </el-button>
        </div>
      </template>
      
      <!-- 搜索区域 -->
      <div class="search-section">
        <el-form :model="searchForm" inline>
          <el-form-item label="用户名">
            <el-input
              v-model="searchForm.username"
              placeholder="请输入用户名"
              clearable
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="用户类型">
            <el-select
              v-model="searchForm.userType"
              placeholder="请选择用户类型"
              clearable
              style="width: 150px"
            >
              <el-option label="总管" value="admin" />
              <el-option label="社区管理" value="community" />
              <el-option label="物业管理" value="property" />
              <el-option label="住户" value="resident" />
              <el-option label="租户" value="tenant" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
              style="width: 120px"
            >
              <el-option label="正常" value="active" />
              <el-option label="禁用" value="inactive" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button @click="handleReset">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      
      <!-- 用户表格 -->
      <el-table
        :data="userList"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="realName" label="真实姓名" width="120" />
        <el-table-column prop="userType" label="用户类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getUserTypeTagType(row.userType)">
              {{ getUserTypeText(row.userType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="email" label="邮箱" width="180" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'danger'">
              {{ row.status === 'active' ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="warning" size="small" @click="handleResetPassword(row)">
              重置密码
            </el-button>
            <el-button
              :type="row.status === 'active' ? 'danger' : 'success'"
              size="small"
              @click="handleToggleStatus(row)"
            >
              {{ row.status === 'active' ? '禁用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-section">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'

const loading = ref(false)

const searchForm = reactive({
  username: '',
  userType: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 模拟用户数据
const userList = ref([
  {
    id: 1,
    username: 'admin',
    realName: '系统管理员',
    userType: 'admin',
    phone: '13800138000',
    email: 'admin@example.com',
    status: 'active',
    createdAt: '2025-01-01 10:00:00'
  },
  {
    id: 2,
    username: 'community001',
    realName: '张社区',
    userType: 'community',
    phone: '13800138001',
    email: 'community@example.com',
    status: 'active',
    createdAt: '2025-01-02 10:00:00'
  },
  {
    id: 3,
    username: 'property001',
    realName: '李物业',
    userType: 'property',
    phone: '13800138002',
    email: 'property@example.com',
    status: 'active',
    createdAt: '2025-01-03 10:00:00'
  },
  {
    id: 4,
    username: 'resident001',
    realName: '王住户',
    userType: 'resident',
    phone: '13800138003',
    email: 'resident@example.com',
    status: 'active',
    createdAt: '2025-01-04 10:00:00'
  },
  {
    id: 5,
    username: 'tenant001',
    realName: '赵租户',
    userType: 'tenant',
    phone: '13800138004',
    email: 'tenant@example.com',
    status: 'inactive',
    createdAt: '2025-01-05 10:00:00'
  }
])

// 获取用户类型文本
const getUserTypeText = (type: string) => {
  const typeMap = {
    admin: '总管',
    community: '社区管理',
    property: '物业管理',
    resident: '住户',
    tenant: '租户'
  }
  return typeMap[type as keyof typeof typeMap] || type
}

// 获取用户类型标签类型
const getUserTypeTagType = (type: string) => {
  const typeMap = {
    admin: 'danger',
    community: 'warning',
    property: 'primary',
    resident: 'success',
    tenant: 'info'
  }
  return typeMap[type as keyof typeof typeMap] || 'info'
}

// 格式化日期
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

// 搜索
const handleSearch = () => {
  loading.value = true
  // 模拟API调用
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 1000)
}

// 重置搜索
const handleReset = () => {
  searchForm.username = ''
  searchForm.userType = ''
  searchForm.status = ''
  handleSearch()
}

// 新增用户
const handleAdd = () => {
  ElMessage.info('新增用户功能开发中...')
}

// 编辑用户
const handleEdit = (row: any) => {
  ElMessage.info(`编辑用户: ${row.username}`)
}

// 重置密码
const handleResetPassword = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要重置用户 ${row.username} 的密码吗？`,
      '重置密码',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success('密码重置成功，新密码已发送到用户邮箱')
  } catch {
    // 用户取消操作
  }
}

// 切换用户状态
const handleToggleStatus = async (row: any) => {
  const action = row.status === 'active' ? '禁用' : '启用'
  
  try {
    await ElMessageBox.confirm(
      `确定要${action}用户 ${row.username} 吗？`,
      `${action}用户`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    row.status = row.status === 'active' ? 'inactive' : 'active'
    ElMessage.success(`用户${action}成功`)
  } catch {
    // 用户取消操作
  }
}

// 分页大小改变
const handleSizeChange = (size: number) => {
  pagination.size = size
  handleSearch()
}

// 当前页改变
const handleCurrentChange = (page: number) => {
  pagination.page = page
  handleSearch()
}

onMounted(() => {
  pagination.total = userList.value.length
})
</script>

<style scoped>
.users-page {
  padding: 0;
}

.page-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
}

.search-section {
  margin-bottom: 20px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 6px;
}

.pagination-section {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .search-section :deep(.el-form) {
    display: block;
  }
  
  .search-section :deep(.el-form-item) {
    display: block;
    margin-bottom: 16px;
  }
  
  .search-section :deep(.el-form-item__content) {
    margin-left: 0 !important;
  }
  
  .card-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }
}
</style>
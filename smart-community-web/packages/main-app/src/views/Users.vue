<template>
  <div class="users-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-info">
          <h1 class="page-title">用户管理</h1>
          <p class="page-description">管理系统用户、权限分配与角色配置</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" :icon="Plus" @click="showAddUserDialog = true">
            添加用户
          </el-button>
          <el-button :icon="UserFilled" @click="showRoleDialog = true">
            角色管理
          </el-button>
          <el-button :icon="Refresh" @click="refreshData">
            刷新数据
          </el-button>
        </div>
      </div>
    </div>

    <!-- 用户统计 -->
    <div class="stats-cards">
      <div class="stat-card" v-for="stat in userStats" :key="stat.key">
        <div class="stat-icon" :style="{ background: stat.gradient }">
          <el-icon size="24">
            <component :is="stat.icon" />
          </el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-change" :class="stat.trend">
            <el-icon size="12">
              <component :is="stat.trend === 'up' ? TrendCharts : Bottom" />
            </el-icon>
            <span>{{ stat.change }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 用户列表 -->
    <div class="users-section">
      <div class="section-header">
        <div class="section-title">
          <el-icon size="20"><User /></el-icon>
          <span>用户列表</span>
        </div>
        <div class="section-filters">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索用户"
            :prefix-icon="Search"
            style="width: 200px; margin-right: 12px"
            clearable
          />
          <el-select v-model="roleFilter" placeholder="角色筛选" style="width: 120px; margin-right: 12px">
            <el-option label="全部角色" value="" />
            <el-option label="总管" value="admin" />
            <el-option label="社区管理员" value="community_admin" />
            <el-option label="物业管理员" value="property_admin" />
            <el-option label="住户" value="resident" />
            <el-option label="租户" value="tenant" />
          </el-select>
          <el-select v-model="statusFilter" placeholder="状态筛选" style="width: 120px">
            <el-option label="全部状态" value="" />
            <el-option label="正常" value="active" />
            <el-option label="禁用" value="disabled" />
            <el-option label="待激活" value="pending" />
          </el-select>
        </div>
      </div>

      <div class="users-table">
        <el-table :data="filteredUsers" style="width: 100%" size="default">
          <el-table-column type="selection" width="55" />
          <el-table-column label="用户信息" width="250">
            <template #default="scope">
              <div class="user-info">
                <el-avatar :size="40" :src="scope.row.avatar">
                  {{ scope.row.name.charAt(0) }}
                </el-avatar>
                <div class="user-details">
                  <div class="user-name">{{ scope.row.name }}</div>
                  <div class="user-email">{{ scope.row.email }}</div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="phone" label="联系电话" width="130" />
          <el-table-column label="角色" width="120">
            <template #default="scope">
              <el-tag :type="getRoleTagType(scope.row.role)" size="small">
                {{ getRoleText(scope.row.role) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="所属社区" width="150">
            <template #default="scope">
              <span>{{ scope.row.community || '全部社区' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="scope">
              <el-tag :type="getStatusTagType(scope.row.status)" size="small">
                {{ getStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="lastLoginTime" label="最后登录" width="150" />
          <el-table-column prop="createdAt" label="创建时间" width="150" />
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="scope">
              <el-button size="small" @click="viewUserDetail(scope.row)">
                查看
              </el-button>
              <el-button size="small" type="primary" @click="editUser(scope.row)">
                编辑
              </el-button>
              <el-dropdown @command="handleUserAction">
                <el-button size="small" type="info">
                  更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item :command="{action: 'resetPassword', user: scope.row}">
                      重置密码
                    </el-dropdown-item>
                    <el-dropdown-item :command="{action: 'toggleStatus', user: scope.row}">
                      {{ scope.row.status === 'active' ? '禁用' : '启用' }}
                    </el-dropdown-item>
                    <el-dropdown-item :command="{action: 'delete', user: scope.row}" divided>
                      删除用户
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="totalUsers"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>

    <!-- 对话框组件 -->
    <!-- 添加用户对话框 -->
    <el-dialog v-model="showAddUserDialog" title="添加用户" width="600px">
      <el-form :model="userForm" :rules="userRules" ref="userFormRef" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="用户姓名" prop="name">
              <el-input v-model="userForm.name" placeholder="请输入用户姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="用户角色" prop="role">
              <el-select v-model="userForm.role" placeholder="请选择角色" style="width: 100%">
                <el-option label="总管" value="admin" />
                <el-option label="社区管理员" value="community_admin" />
                <el-option label="物业管理员" value="property_admin" />
                <el-option label="住户" value="resident" />
                <el-option label="租户" value="tenant" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="邮箱地址" prop="email">
              <el-input v-model="userForm.email" placeholder="请输入邮箱地址" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="userForm.phone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="登录密码" prop="password">
              <el-input 
                v-model="userForm.password" 
                type="password" 
                placeholder="请输入登录密码"
                show-password
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input 
                v-model="userForm.confirmPassword" 
                type="password" 
                placeholder="请确认登录密码"
                show-password
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="所属社区" prop="community">
          <el-select v-model="userForm.community" placeholder="请选择所属社区" style="width: 100%">
            <el-option label="阳光花园" value="阳光花园" />
            <el-option label="绿城小区" value="绿城小区" />
            <el-option label="未来城" value="未来城" />
          </el-select>
        </el-form-item>
        <el-form-item label="用户权限" prop="permissions">
          <el-checkbox-group v-model="userForm.permissions">
            <el-checkbox label="dashboard:read">仪表盘查看</el-checkbox>
            <el-checkbox label="access_control:read">门禁管理查看</el-checkbox>
            <el-checkbox label="access_control:write">门禁管理编辑</el-checkbox>
            <el-checkbox label="monitoring:read">监控管理查看</el-checkbox>
            <el-checkbox label="monitoring:write">监控管理编辑</el-checkbox>
            <el-checkbox label="property:read">物业管理查看</el-checkbox>
            <el-checkbox label="property:write">物业管理编辑</el-checkbox>
            <el-checkbox label="community:read">社区管理查看</el-checkbox>
            <el-checkbox label="community:write">社区管理编辑</el-checkbox>
            <el-checkbox label="user:read">用户管理查看</el-checkbox>
            <el-checkbox label="user:write">用户管理编辑</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showAddUserDialog = false">取消</el-button>
          <el-button type="primary" @click="handleAddUser">确定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 角色管理对话框 -->
    <el-dialog v-model="showRoleDialog" title="角色管理" width="800px">
      <div class="roles-management">
        <div class="roles-header">
          <el-button type="primary" size="small" @click="showAddRoleDialog = true">
            添加角色
          </el-button>
        </div>
        
        <div class="roles-list">
          <div v-for="role in roles" :key="role.id" class="role-item">
            <div class="role-info">
              <div class="role-name">{{ role.name }}</div>
              <div class="role-description">{{ role.description }}</div>
              <div class="role-permissions">
                <el-tag 
                  v-for="permission in role.permissions" 
                  :key="permission" 
                  size="small"
                  style="margin-right: 8px; margin-bottom: 4px"
                >
                  {{ getPermissionText(permission) }}
                </el-tag>
              </div>
            </div>
            <div class="role-actions">
              <el-button size="small" @click="editRole(role)">编辑</el-button>
              <el-button size="small" type="danger" @click="deleteRole(role)">删除</el-button>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 用户详情对话框 -->
    <el-dialog v-model="showUserDetailDialog" title="用户详情" width="600px">
      <div v-if="selectedUser" class="user-detail">
        <div class="detail-section">
          <h4>基本信息</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="用户姓名">{{ selectedUser.name }}</el-descriptions-item>
            <el-descriptions-item label="用户角色">
              <el-tag :type="getRoleTagType(selectedUser.role)" size="small">
                {{ getRoleText(selectedUser.role) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="邮箱地址">{{ selectedUser.email }}</el-descriptions-item>
            <el-descriptions-item label="联系电话">{{ selectedUser.phone }}</el-descriptions-item>
            <el-descriptions-item label="所属社区">{{ selectedUser.community || '全部社区' }}</el-descriptions-item>
            <el-descriptions-item label="账户状态">
              <el-tag :type="getStatusTagType(selectedUser.status)" size="small">
                {{ getStatusText(selectedUser.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ selectedUser.createdAt }}</el-descriptions-item>
            <el-descriptions-item label="最后登录">{{ selectedUser.lastLoginTime || '从未登录' }}</el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="detail-section">
          <h4>权限信息</h4>
          <div class="permissions-list">
            <el-tag 
              v-for="permission in selectedUser.permissions" 
              :key="permission" 
              size="small"
              style="margin-right: 8px; margin-bottom: 4px"
            >
              {{ getPermissionText(permission) }}
            </el-tag>
          </div>
        </div>

        <div class="detail-section">
          <h4>登录记录</h4>
          <el-table :data="selectedUser.loginHistory" style="width: 100%" size="small">
            <el-table-column prop="loginTime" label="登录时间" width="150" />
            <el-table-column prop="ipAddress" label="IP地址" width="120" />
            <el-table-column prop="userAgent" label="设备信息" />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="scope">
                <el-tag :type="scope.row.status === 'success' ? 'success' : 'danger'" size="small">
                  {{ scope.row.status === 'success' ? '成功' : '失败' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
  Plus, UserFilled, Refresh, User, Search, ArrowDown, TrendCharts, Bottom
} from '@element-plus/icons-vue'

// 响应式数据
const searchKeyword = ref('')
const roleFilter = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const totalUsers = ref(0)

const showAddUserDialog = ref(false)
const showRoleDialog = ref(false)
const showAddRoleDialog = ref(false)
const showUserDetailDialog = ref(false)
const selectedUser = ref<any>(null)

// 表单引用
const userFormRef = ref<FormInstance>()

// 用户统计数据
const userStats = ref([
  {
    key: 'total_users',
    label: '总用户数',
    value: '1,234',
    change: '+56',
    trend: 'up',
    icon: UserFilled,
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    key: 'active_users',
    label: '活跃用户',
    value: '1,156',
    change: '+23',
    trend: 'up',
    icon: User,
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  },
  {
    key: 'new_users',
    label: '新增用户',
    value: '89',
    change: '+12',
    trend: 'up',
    icon: Plus,
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  },
  {
    key: 'online_users',
    label: '在线用户',
    value: '234',
    change: '+8',
    trend: 'up',
    icon: UserFilled,
    gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
  }
])

// 用户数据
const users = ref([
  {
    id: 1,
    name: '张三',
    email: 'zhangsan@example.com',
    phone: '138****1234',
    role: 'admin',
    community: '阳光花园',
    status: 'active',
    avatar: '/placeholder.svg?height=40&width=40',
    lastLoginTime: '2025-01-15 10:30',
    createdAt: '2024-12-01 09:00',
    permissions: ['dashboard:read', 'access_control:read', 'access_control:write'],
    loginHistory: [
      { loginTime: '2025-01-15 10:30', ipAddress: '192.168.1.100', userAgent: 'Chrome/120.0', status: 'success' },
      { loginTime: '2025-01-14 14:20', ipAddress: '192.168.1.100', userAgent: 'Chrome/120.0', status: 'success' }
    ]
  },
  {
    id: 2,
    name: '李四',
    email: 'lisi@example.com',
    phone: '139****5678',
    role: 'property_admin',
    community: '绿城小区',
    status: 'active',
    avatar: '/placeholder.svg?height=40&width=40',
    lastLoginTime: '2025-01-14 16:45',
    createdAt: '2024-12-05 14:30',
    permissions: ['dashboard:read', 'property:read', 'property:write'],
    loginHistory: [
      { loginTime: '2025-01-14 16:45', ipAddress: '192.168.1.101', userAgent: 'Safari/17.0', status: 'success' }
    ]
  },
  {
    id: 3,
    name: '王五',
    email: 'wangwu@example.com',
    phone: '137****9012',
    role: 'resident',
    community: '阳光花园',
    status: 'pending',
    avatar: '/placeholder.svg?height=40&width=40',
    lastLoginTime: null,
    createdAt: '2025-01-10 11:15',
    permissions: ['dashboard:read'],
    loginHistory: []
  }
])

// 角色数据
const roles = ref([
  {
    id: 1,
    name: '系统管理员',
    description: '拥有系统所有权限',
    permissions: ['dashboard:read', 'access_control:read', 'access_control:write', 'monitoring:read', 'monitoring:write', 'property:read', 'property:write', 'community:read', 'community:write', 'user:read', 'user:write']
  },
  {
    id: 2,
    name: '物业管理员',
    description: '负责物业相关管理工作',
    permissions: ['dashboard:read', 'property:read', 'property:write', 'access_control:read']
  },
  {
    id: 3,
    name: '普通住户',
    description: '社区住户基础权限',
    permissions: ['dashboard:read']
  }
])

// 表单数据
const userForm = ref({
  name: '',
  email: '',
  phone: '',
  role: '',
  password: '',
  confirmPassword: '',
  community: '',
  permissions: []
})

// 表单验证规则
const userRules: FormRules = {
  name: [{ required: true, message: '请输入用户姓名', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  role: [{ required: true, message: '请选择用户角色', trigger: 'change' }],
  password: [
    { required: true, message: '请输入登录密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认登录密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== userForm.value.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 计算属性
const filteredUsers = computed(() => {
  let filtered = users.value

  if (searchKeyword.value) {
    filtered = filtered.filter(user => 
      user.name.includes(searchKeyword.value) || 
      user.email.includes(searchKeyword.value) ||
      user.phone.includes(searchKeyword.value)
    )
  }

  if (roleFilter.value) {
    filtered = filtered.filter(user => user.role === roleFilter.value)
  }

  if (statusFilter.value) {
    filtered = filtered.filter(user => user.status === statusFilter.value)
  }

  totalUsers.value = filtered.length
  return filtered
})

// 方法
const refreshData = () => {
  ElMessage.success('数据已刷新')
}

const getRoleText = (role: string) => {
  const roleMap: Record<string, string> = {
    admin: '总管',
    community_admin: '社区管理员',
    property_admin: '物业管理员',
    resident: '住户',
    tenant: '租户'
  }
  return roleMap[role] || '未知'
}

const getRoleTagType = (role: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    admin: 'danger',
    community_admin: 'primary',
    property_admin: 'success',
    resident: 'info',
    tenant: 'warning'
  }
  return typeMap[role] || 'info'
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    active: '正常',
    disabled: '禁用',
    pending: '待激活'
  }
  return statusMap[status] || '未知'
}

const getStatusTagType = (status: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    active: 'success',
    disabled: 'danger',
    pending: 'warning'
  }
  return typeMap[status] || 'info'
}

const getPermissionText = (permission: string) => {
  const permissionMap: Record<string, string> = {
    'dashboard:read': '仪表盘查看',
    'access_control:read': '门禁管理查看',
    'access_control:write': '门禁管理编辑',
    'monitoring:read': '监控管理查看',
    'monitoring:write': '监控管理编辑',
    'property:read': '物业管理查看',
    'property:write': '物业管理编辑',
    'community:read': '社区管理查看',
    'community:write': '社区管理编辑',
    'user:read': '用户管理查看',
    'user:write': '用户管理编辑'
  }
  return permissionMap[permission] || permission
}

// 用户操作
const viewUserDetail = (user: any) => {
  selectedUser.value = user
  showUserDetailDialog.value = true
}

const editUser = (user: any) => {
  ElMessage.info(`编辑用户: ${user.name}`)
}

const handleUserAction = (command: any) => {
  const { action, user } = command
  
  switch (action) {
    case 'resetPassword':
      ElMessageBox.confirm(`确定要重置用户 ${user.name} 的密码吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        ElMessage.success('密码重置成功，新密码已发送到用户邮箱')
      })
      break
    case 'toggleStatus':
      const newStatus = user.status === 'active' ? 'disabled' : 'active'
      const actionText = newStatus === 'active' ? '启用' : '禁用'
      ElMessageBox.confirm(`确定要${actionText}用户 ${user.name} 吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        user.status = newStatus
        ElMessage.success(`用户已${actionText}`)
      })
      break
    case 'delete':
      ElMessageBox.confirm(`确定要删除用户 ${user.name} 吗？此操作不可恢复！`, '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'error'
      }).then(() => {
        const index = users.value.findIndex(u => u.id === user.id)
        if (index > -1) {
          users.value.splice(index, 1)
          ElMessage.success('用户已删除')
        }
      })
      break
  }
}

// 角色操作
const editRole = (role: any) => {
  ElMessage.info(`编辑角色: ${role.name}`)
}

const deleteRole = (role: any) => {
  ElMessageBox.confirm(`确定要删除角色 ${role.name} 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = roles.value.findIndex(r => r.id === role.id)
    if (index > -1) {
      roles.value.splice(index, 1)
      ElMessage.success('角色已删除')
    }
  })
}

// 分页操作
const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
}

// 表单提交处理
const handleAddUser = async () => {
  if (!userFormRef.value) return
  
  try {
    await userFormRef.value.validate()
    console.log('添加用户:', userForm.value)
    ElMessage.success('用户添加成功')
    showAddUserDialog.value = false
    
    // 重置表单
    userForm.value = {
      name: '',
      email: '',
      phone: '',
      role: '',
      password: '',
      confirmPassword: '',
      community: '',
      permissions: []
    }
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

// 生命周期
onMounted(() => {
  console.log('用户管理页面已加载')
})
</script>

<style scoped>
.users-management {
  padding: 24px;
  background: var(--theme-bg-secondary);
  min-height: 100vh;
}

/* 页面头部 */
.page-header {
  background: var(--theme-bg-card);
  backdrop-filter: blur(20px);
  border: 1px solid var(--theme-border);
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: var(--theme-shadow);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: var(--theme-text-primary);
  margin: 0 0 8px 0;
  background: var(--theme-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-description {
  font-size: 16px;
  color: var(--theme-text-secondary);
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* 统计卡片 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background: var(--theme-bg-card);
  backdrop-filter: blur(20px);
  border: 1px solid var(--theme-border);
  border-radius: 16px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: var(--theme-shadow);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--theme-shadow-hover);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: var(--theme-shadow);
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: var(--theme-text-primary);
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: var(--theme-text-secondary);
  margin-bottom: 8px;
}

.stat-change {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
}

.stat-change.up {
  color: var(--theme-success);
}

.stat-change.down {
  color: var(--theme-error);
}

/* 用户列表 */
.users-section {
  background: var(--theme-bg-card);
  backdrop-filter: blur(20px);
  border: 1px solid var(--theme-border);
  border-radius: 16px;
  padding: 24px;
  box-shadow: var(--theme-shadow);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--theme-border);
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: var(--theme-text-primary);
}

.section-filters {
  display: flex;
  align-items: center;
  gap: 12px;
}

.users-table {
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  padding: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-details {
  flex: 1;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 2px;
}

.user-email {
  font-size: 12px;
  color: var(--theme-text-secondary);
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--theme-border);
}

/* 角色管理 */
.roles-management {
  padding: 20px 0;
}

.roles-header {
  margin-bottom: 20px;
}

.roles-list {
  max-height: 400px;
  overflow-y: auto;
}

.role-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16px;
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 8px;
  margin-bottom: 12px;
}

.role-info {
  flex: 1;
}

.role-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 4px;
}

.role-description {
  font-size: 14px;
  color: var(--theme-text-secondary);
  margin-bottom: 8px;
}

.role-permissions {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.role-actions {
  display: flex;
  gap: 8px;
}

/* 用户详情 */
.user-detail {
  padding: 20px 0;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section h4 {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--theme-border);
}

.permissions-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* 对话框样式 */
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* Element Plus 表格样式覆盖 */
:deep(.el-table) {
  background: transparent !important;
  color: var(--theme-text-primary) !important;
}

:deep(.el-table th) {
  background: var(--theme-bg-tertiary) !important;
  color: var(--theme-text-primary) !important;
  border-bottom: 1px solid var(--theme-border) !important;
}

:deep(.el-table td) {
  border-bottom: 1px solid var(--theme-border) !important;
}

:deep(.el-table tr) {
  background: transparent !important;
}

:deep(.el-table tr:hover) {
  background: var(--theme-bg-glass) !important;
}

/* Element Plus 分页样式覆盖 */
:deep(.el-pagination) {
  --el-pagination-bg-color: var(--theme-bg-card);
  --el-pagination-text-color: var(--theme-text-primary);
  --el-pagination-border-radius: 8px;
}

:deep(.el-pagination .btn-prev),
:deep(.el-pagination .btn-next) {
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  color: var(--theme-text-primary);
}

:deep(.el-pagination .el-pager li) {
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  color: var(--theme-text-primary);
  margin: 0 2px;
  border-radius: 6px;
}

:deep(.el-pagination .el-pager li.is-active) {
  background: var(--theme-primary);
  border-color: var(--theme-primary);
  color: white;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .section-filters {
    flex-direction: column;
    gap: 8px;
    align-items: flex-end;
  }
}

@media (max-width: 768px) {
  .users-management {
    padding: 16px;
  }
  
  .header-content {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .stats-cards {
    grid-template-columns: 1fr;
  }
  
  .section-header {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .section-filters {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
  }
  
  .user-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .role-item {
    flex-direction: column;
    gap: 12px;
  }
  
  .role-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>

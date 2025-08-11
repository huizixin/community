<template>
  <div class="property-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-info">
          <h1 class="page-title">物业管理</h1>
          <p class="page-description">智能物业服务管理，提升社区生活品质</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" :icon="Plus" @click="showAddServiceDialog = true">
            新建服务
          </el-button>
          <el-button :icon="Bell" @click="showNotificationDialog = true">
            发布公告
          </el-button>
          <el-button :icon="Refresh" @click="refreshData">
            刷新数据
          </el-button>
        </div>
      </div>
    </div>

    <!-- 物业统计 -->
    <div class="stats-cards">
      <div class="stat-card" v-for="stat in propertyStats" :key="stat.key">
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

    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 左侧：服务管理 -->
      <div class="content-section services-section">
        <div class="section-header">
          <div class="section-title">
            <el-icon size="20"><Service /></el-icon>
            <span>服务管理</span>
          </div>
          <div class="section-filters">
            <el-select v-model="serviceFilter" placeholder="服务状态" size="small" style="width: 120px">
              <el-option label="全部" value="all" />
              <el-option label="进行中" value="processing" />
              <el-option label="已完成" value="completed" />
              <el-option label="已取消" value="cancelled" />
            </el-select>
          </div>
        </div>

        <div class="services-list">
          <div 
            v-for="service in filteredServices" 
            :key="service.id"
            class="service-item"
            :class="service.status"
          >
            <div class="service-header">
              <div class="service-info">
                <div class="service-title">{{ service.title }}</div>
                <div class="service-type">{{ service.type }}</div>
              </div>
              <div class="service-status">
                <el-tag :type="getStatusTagType(service.status)" size="small">
                  {{ getStatusText(service.status) }}
                </el-tag>
              </div>
            </div>

            <div class="service-content">
              <div class="service-description">{{ service.description }}</div>
              <div class="service-details">
                <div class="detail-item">
                  <el-icon size="14"><User /></el-icon>
                  <span>{{ service.requester }}</span>
                </div>
                <div class="detail-item">
                  <el-icon size="14"><Location /></el-icon>
                  <span>{{ service.location }}</span>
                </div>
                <div class="detail-item">
                  <el-icon size="14"><Clock /></el-icon>
                  <span>{{ service.createTime }}</span>
                </div>
                <div class="detail-item" v-if="service.assignee">
                  <el-icon size="14"><Tools /></el-icon>
                  <span>{{ service.assignee }}</span>
                </div>
              </div>
            </div>

            <div class="service-actions">
              <el-button size="small" @click="viewServiceDetail(service)">
                查看详情
              </el-button>
              <el-button 
                v-if="service.status === 'pending'" 
                type="primary" 
                size="small" 
                @click="assignService(service)"
              >
                分配处理
              </el-button>
              <el-button 
                v-if="service.status === 'processing'" 
                type="success" 
                size="small" 
                @click="completeService(service)"
              >
                完成服务
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：访客管理 -->
      <div class="content-section visitors-section">
        <div class="section-header">
          <div class="section-title">
            <el-icon size="20"><UserFilled /></el-icon>
            <span>访客管理</span>
          </div>
          <div class="section-actions">
            <el-button type="primary" size="small" @click="showAddVisitorDialog = true">
              登记访客
            </el-button>
          </div>
        </div>

        <div class="visitors-list">
          <div 
            v-for="visitor in visitors" 
            :key="visitor.id"
            class="visitor-item"
            :class="visitor.status"
          >
            <div class="visitor-avatar">
              <el-avatar :size="40" :src="visitor.avatar">
                {{ visitor.name.charAt(0) }}
              </el-avatar>
            </div>
            
            <div class="visitor-info">
              <div class="visitor-name">{{ visitor.name }}</div>
              <div class="visitor-phone">{{ visitor.phone }}</div>
              <div class="visitor-purpose">{{ visitor.purpose }}</div>
            </div>

            <div class="visitor-details">
              <div class="detail-row">
                <span class="detail-label">访问:</span>
                <span class="detail-value">{{ visitor.visitee }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">时间:</span>
                <span class="detail-value">{{ visitor.visitTime }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">状态:</span>
                <el-tag :type="getVisitorStatusType(visitor.status)" size="small">
                  {{ getVisitorStatusText(visitor.status) }}
                </el-tag>
              </div>
            </div>

            <div class="visitor-actions">
              <el-button 
                v-if="visitor.status === 'waiting'" 
                type="success" 
                size="small" 
                @click="approveVisitor(visitor)"
              >
                通过
              </el-button>
              <el-button 
                v-if="visitor.status === 'waiting'" 
                type="danger" 
                size="small" 
                @click="rejectVisitor(visitor)"
              >
                拒绝
              </el-button>
              <el-button 
                v-if="visitor.status === 'approved'" 
                size="small" 
                @click="generateAccessCode(visitor)"
              >
                生成通行码
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 费用管理和公告区域 -->
    <div class="bottom-sections">
      <!-- 费用管理 -->
      <div class="content-section fees-section">
        <div class="section-header">
          <div class="section-title">
            <el-icon size="20"><Money /></el-icon>
            <span>费用管理</span>
          </div>
          <div class="section-actions">
            <el-button type="primary" size="small" @click="showAddFeeDialog = true">
              添加费用
            </el-button>
            <el-button size="small" @click="exportFees">
              导出账单
            </el-button>
          </div>
        </div>

        <div class="fees-overview">
          <div class="fee-summary">
            <div class="summary-item">
              <div class="summary-label">本月应收</div>
              <div class="summary-value">¥ 156,780</div>
            </div>
            <div class="summary-item">
              <div class="summary-label">已收金额</div>
              <div class="summary-value success">¥ 142,350</div>
            </div>
            <div class="summary-item">
              <div class="summary-label">欠费金额</div>
              <div class="summary-value danger">¥ 14,430</div>
            </div>
            <div class="summary-item">
              <div class="summary-label">收费率</div>
              <div class="summary-value">90.8%</div>
            </div>
          </div>
        </div>

        <div class="fees-table">
          <el-table :data="fees" style="width: 100%" size="small">
            <el-table-column prop="houseNumber" label="房号" width="80" />
            <el-table-column prop="ownerName" label="业主" width="100" />
            <el-table-column prop="feeType" label="费用类型" width="100" />
            <el-table-column prop="amount" label="金额" width="100">
              <template #default="scope">
                <span class="fee-amount">¥ {{ scope.row.amount }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="dueDate" label="截止日期" width="120" />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="scope">
                <el-tag :type="getFeeStatusType(scope.row.status)" size="small">
                  {{ getFeeStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="scope">
                <el-button 
                  v-if="scope.row.status === 'unpaid'" 
                  type="primary" 
                  size="small" 
                  @click="markAsPaid(scope.row)"
                >
                  标记已付
                </el-button>
                <el-button 
                  v-if="scope.row.status === 'overdue'" 
                  type="warning" 
                  size="small" 
                  @click="sendReminder(scope.row)"
                >
                  催缴
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <!-- 公告管理 -->
      <div class="content-section announcements-section">
        <div class="section-header">
          <div class="section-title">
            <el-icon size="20"><Bell /></el-icon>
            <span>公告管理</span>
          </div>
          <div class="section-actions">
            <el-button type="primary" size="small" @click="showAddAnnouncementDialog = true">
              发布公告
            </el-button>
          </div>
        </div>

        <div class="announcements-list">
          <div 
            v-for="announcement in announcements" 
            :key="announcement.id"
            class="announcement-item"
            :class="{ important: announcement.important }"
          >
            <div class="announcement-header">
              <div class="announcement-title">
                <el-icon v-if="announcement.important" size="16" color="#f56c6c">
                  <Warning />
                </el-icon>
                {{ announcement.title }}
              </div>
              <div class="announcement-meta">
                <span class="publish-time">{{ announcement.publishTime }}</span>
                <el-tag :type="announcement.important ? 'danger' : 'info'" size="small">
                  {{ announcement.important ? '重要' : '普通' }}
                </el-tag>
              </div>
            </div>
            
            <div class="announcement-content">
              {{ announcement.content }}
            </div>

            <div class="announcement-footer">
              <div class="announcement-stats">
                <span class="stat-item">
                  <el-icon size="14"><View /></el-icon>
                  {{ announcement.viewCount }} 次查看
                </span>
                <span class="stat-item">
                  <el-icon size="14"><User /></el-icon>
                  发布者: {{ announcement.publisher }}
                </span>
              </div>
              <div class="announcement-actions">
                <el-button size="small" @click="editAnnouncement(announcement)">
                  编辑
                </el-button>
                <el-button size="small" type="danger" @click="deleteAnnouncement(announcement)">
                  删除
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 对话框组件 -->
    <!-- 添加服务对话框 -->
    <el-dialog v-model="showAddServiceDialog" title="新建服务工单" width="600px">
      <el-form :model="serviceForm" :rules="serviceRules" ref="serviceFormRef" label-width="100px">
        <el-form-item label="服务类型" prop="type">
          <el-select v-model="serviceForm.type" placeholder="请选择服务类型" style="width: 100%">
            <el-option label="维修服务" value="maintenance" />
            <el-option label="清洁服务" value="cleaning" />
            <el-option label="安保服务" value="security" />
            <el-option label="绿化服务" value="gardening" />
            <el-option label="其他服务" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="服务标题" prop="title">
          <el-input v-model="serviceForm.title" placeholder="请输入服务标题" />
        </el-form-item>
        <el-form-item label="服务描述" prop="description">
          <el-input 
            v-model="serviceForm.description" 
            type="textarea" 
            :rows="4"
            placeholder="请详细描述服务内容"
          />
        </el-form-item>
        <el-form-item label="服务位置" prop="location">
          <el-input v-model="serviceForm.location" placeholder="请输入服务位置" />
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-radio-group v-model="serviceForm.priority">
            <el-radio label="low">低</el-radio>
            <el-radio label="medium">中</el-radio>
            <el-radio label="high">高</el-radio>
            <el-radio label="urgent">紧急</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showAddServiceDialog = false">取消</el-button>
          <el-button type="primary" @click="handleAddService">确定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 添加访客对话框 -->
    <el-dialog v-model="showAddVisitorDialog" title="登记访客" width="500px">
      <el-form :model="visitorForm" :rules="visitorRules" ref="visitorFormRef" label-width="100px">
        <el-form-item label="访客姓名" prop="name">
          <el-input v-model="visitorForm.name" placeholder="请输入访客姓名" />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="visitorForm.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="访问目的" prop="purpose">
          <el-input v-model="visitorForm.purpose" placeholder="请输入访问目的" />
        </el-form-item>
        <el-form-item label="被访问人" prop="visitee">
          <el-input v-model="visitorForm.visitee" placeholder="请输入被访问人" />
        </el-form-item>
        <el-form-item label="访问时间" prop="visitTime">
          <el-date-picker
            v-model="visitorForm.visitTime"
            type="datetime"
            placeholder="选择访问时间"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showAddVisitorDialog = false">取消</el-button>
          <el-button type="primary" @click="handleAddVisitor">确定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 发布公告对话框 -->
    <el-dialog v-model="showAddAnnouncementDialog" title="发布公告" width="600px">
      <el-form :model="announcementForm" :rules="announcementRules" ref="announcementFormRef" label-width="100px">
        <el-form-item label="公告标题" prop="title">
          <el-input v-model="announcementForm.title" placeholder="请输入公告标题" />
        </el-form-item>
        <el-form-item label="公告内容" prop="content">
          <el-input 
            v-model="announcementForm.content" 
            type="textarea" 
            :rows="6"
            placeholder="请输入公告内容"
          />
        </el-form-item>
        <el-form-item label="重要程度" prop="important">
          <el-switch 
            v-model="announcementForm.important" 
            active-text="重要公告"
            inactive-text="普通公告"
          />
        </el-form-item>
        <el-form-item label="发布范围" prop="scope">
          <el-checkbox-group v-model="announcementForm.scope">
            <el-checkbox label="all">全体业主</el-checkbox>
            <el-checkbox label="owners">业主</el-checkbox>
            <el-checkbox label="tenants">租户</el-checkbox>
            <el-checkbox label="staff">物业人员</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showAddAnnouncementDialog = false">取消</el-button>
          <el-button type="primary" @click="handleAddAnnouncement">发布</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
  Plus, Bell, Refresh, Service, User, Location, Clock, Tools, UserFilled,
  Money, Warning, View, TrendCharts, Bottom
} from '@element-plus/icons-vue'
import { formatDate } from '@/utils/date'

// 定义接口类型
interface PaginationResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
}

interface MaintenanceRequest {
  id: string
  title: string
  description: string
  type: 'plumbing' | 'electrical' | 'elevator' | 'hvac' | 'other'
  priority: 'high' | 'medium' | 'low' | 'urgent'
  status: 'pending' | 'processing' | 'completed' | 'cancelled'
  requesterId: string
  requesterName: string
  location: string
  assigneeId?: string
  assigneeName?: string
  createdAt: string
  updatedAt: string
  completedAt?: string
  metadata?: any
}

interface Visitor {
  id: string
  name: string
  phone: string
  idCard: string
  purpose: string
  visitingHouse: string
  visitingResident: string
  authorizedBy: string
  entryTime: string
  exitTime?: string
  status: 'waiting' | 'approved' | 'rejected' | 'completed'
  accessCode?: string
  avatar?: string
  createdAt: string
  updatedAt: string
}

interface PropertyFee {
  id: string
  houseId: string
  houseNumber: string
  ownerId: string
  tenantId?: string
  payerId: string
  feeType: 'parking' | 'maintenance' | 'property_management' | 'utilities' | 'other'
  amount: number
  dueDate: string
  paidDate?: string
  status: 'paid' | 'unpaid' | 'overdue'
  description?: string
  createdAt: string
  updatedAt: string
}

interface Announcement {
  id: string
  title: string
  content: string
  type: 'maintenance' | 'activity' | 'notice' | 'emergency'
  priority: 'high' | 'low' | 'urgent' | 'normal'
  publisherId: string
  publisherName: string
  targetAudience: string[]
  isImportant: boolean
  publishedAt: string
  expiresAt?: string
  viewCount: number
  createdAt: string
  updatedAt: string
}

// 响应式数据
const serviceFilter = ref('all')
const showAddServiceDialog = ref(false)
const showAddVisitorDialog = ref(false)
const showAddAnnouncementDialog = ref(false)
const showNotificationDialog = ref(false)

// 表单引用
const serviceFormRef = ref<FormInstance>()
const visitorFormRef = ref<FormInstance>()
const announcementFormRef = ref<FormInstance>()

// 物业统计数据
const propertyStats = ref([
  {
    key: 'total_services',
    label: '服务工单',
    value: '156',
    change: '+12',
    trend: 'up',
    icon: Service,
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    key: 'pending_services',
    label: '待处理',
    value: '23',
    change: '+5',
    trend: 'up',
    icon: Clock,
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  },
  {
    key: 'visitors_today',
    label: '今日访客',
    value: '45',
    change: '+8',
    trend: 'up',
    icon: UserFilled,
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  },
  {
    key: 'fee_collection',
    label: '收费率',
    value: '90.8%',
    change: '+2.3%',
    trend: 'up',
    icon: Money,
    gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
  }
])

// 服务工单数据
const services = ref([
  {
    id: 1,
    title: '电梯故障维修',
    type: '维修服务',
    description: '1号楼电梯按钮失灵，需要紧急维修',
    requester: '张三 (1-101)',
    location: '1号楼电梯',
    assignee: '李师傅',
    status: 'processing',
    priority: 'high',
    createTime: '2025-01-15 09:30'
  },
  {
    id: 2,
    title: '公共区域清洁',
    type: '清洁服务',
    description: '大堂地面需要深度清洁',
    requester: '物业管理处',
    location: '1号楼大堂',
    assignee: null,
    status: 'pending',
    priority: 'medium',
    createTime: '2025-01-15 10:15'
  },
  {
    id: 3,
    title: '绿化带修剪',
    type: '绿化服务',
    description: '中心花园绿化带需要修剪',
    requester: '王五 (2-205)',
    location: '中心花园',
    assignee: '园艺师',
    status: 'completed',
    priority: 'low',
    createTime: '2025-01-14 14:20'
  }
])

// 访客数据  
const visitors = ref<any[]>([
  {
    id: 1,
    name: '李四',
    phone: '138****5678',
    purpose: '商务拜访',
    visitee: '张三 (1-101)',
    visitTime: '2025-01-15 14:30',
    status: 'waiting',
    avatar: '/placeholder.svg?height=40&width=40'
  },
  {
    id: 2,
    name: '王六',
    phone: '139****9876',
    purpose: '朋友聚会',
    visitee: '赵七 (2-203)',
    visitTime: '2025-01-15 16:00',
    status: 'approved',
    avatar: '/placeholder.svg?height=40&width=40'
  },
  {
    id: 3,
    name: '陈八',
    phone: '137****1234',
    purpose: '快递配送',
    visitee: '孙九 (3-301)',
    visitTime: '2025-01-15 11:45',
    status: 'completed',
    avatar: '/placeholder.svg?height=40&width=40'
  }
])

// 费用数据
const fees = ref<any[]>([
  {
    id: 1,
    houseNumber: '1-101',
    ownerName: '张三',
    feeType: '物业费',
    amount: '280.00',
    dueDate: '2025-01-31',
    status: 'paid'
  },
  {
    id: 2,
    houseNumber: '1-102',
    ownerName: '李四',
    feeType: '物业费',
    amount: '280.00',
    dueDate: '2025-01-31',
    status: 'unpaid'
  },
  {
    id: 3,
    houseNumber: '2-201',
    ownerName: '王五',
    feeType: '停车费',
    amount: '150.00',
    dueDate: '2025-01-25',
    status: 'overdue'
  }
])

// 公告数据
const announcements = ref<any[]>([
  {
    id: 1,
    title: '春节期间物业服务安排',
    content: '春节期间（2月9日-2月17日）物业服务时间调整为9:00-17:00，紧急情况请拨打24小时值班电话。',
    important: true,
    publisher: '物业管理处',
    publishTime: '2025-01-15 10:00',
    viewCount: 156
  },
  {
    id: 2,
    title: '电梯维保通知',
    content: '本周六（1月18日）上午9:00-12:00对1号楼电梯进行例行维保，期间电梯暂停使用，请业主合理安排出行。',
    important: false,
    publisher: '维保部',
    publishTime: '2025-01-14 16:30',
    viewCount: 89
  }
])

// 表单数据
const serviceForm = ref({
  type: '',
  title: '',
  description: '',
  location: '',
  priority: 'medium'
})

const visitorForm = ref({
  name: '',
  phone: '',
  purpose: '',
  visitee: '',
  visitTime: null
})

const announcementForm = ref({
  title: '',
  content: '',
  important: false,
  scope: ['all']
})

// 表单验证规则
const serviceRules: FormRules = {
  type: [{ required: true, message: '请选择服务类型', trigger: 'change' }],
  title: [{ required: true, message: '请输入服务标题', trigger: 'blur' }],
  description: [{ required: true, message: '请输入服务描述', trigger: 'blur' }],
  location: [{ required: true, message: '请输入服务位置', trigger: 'blur' }]
}

const visitorRules: FormRules = {
  name: [{ required: true, message: '请输入访客姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  purpose: [{ required: true, message: '请输入访问目的', trigger: 'blur' }],
  visitee: [{ required: true, message: '请输入被访问人', trigger: 'blur' }],
  visitTime: [{ required: true, message: '请选择访问时间', trigger: 'change' }]
}

const announcementRules: FormRules = {
  title: [{ required: true, message: '请输入公告标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入公告内容', trigger: 'blur' }],
  scope: [{ required: true, message: '请选择发布范围', trigger: 'change' }]
}

// 计算属性
const filteredServices = computed(() => {
  if (serviceFilter.value === 'all') {
    return services.value
  }
  return services.value.filter(service => service.status === serviceFilter.value)
})

// 方法
const refreshData = () => {
  ElMessage.success('数据已刷新')
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || '未知'
}

const getStatusTagType = (status: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    pending: 'warning',
    processing: 'primary',
    completed: 'success',
    cancelled: 'info'
  }
  return typeMap[status] || 'info'
}

const getVisitorStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    waiting: '等待审核',
    approved: '已通过',
    rejected: '已拒绝',
    completed: '已完成'
  }
  return statusMap[status] || '未知'
}

const getVisitorStatusType = (status: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    waiting: 'warning',
    approved: 'success',
    rejected: 'danger',
    completed: 'info'
  }
  return typeMap[status] || 'info'
}

const getFeeStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    paid: '已缴费',
    unpaid: '未缴费',
    overdue: '已逾期'
  }
  return statusMap[status] || '未知'
}

const getFeeStatusType = (status: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    paid: 'success',
    unpaid: 'warning',
    overdue: 'danger'
  }
  return typeMap[status] || 'info'
}

// 服务工单操作
const viewServiceDetail = (service: any) => {
  console.log('查看服务详情:', service.title)
  ElMessage.info('服务详情功能开发中...')
}

const assignService = (service: any) => {
  console.log('分配服务:', service.title)
  ElMessage.success('服务已分配')
}

const completeService = (service: any) => {
  console.log('完成服务:', service.title)
  ElMessage.success('服务已完成')
}

// 访客管理操作
const approveVisitor = (visitor: any) => {
  visitor.status = 'approved'
  ElMessage.success(`访客 ${visitor.name} 已通过审核`)
}

const rejectVisitor = (visitor: any) => {
  visitor.status = 'rejected'
  ElMessage.warning(`访客 ${visitor.name} 已被拒绝`)
}

const generateAccessCode = (visitor: any) => {
  const accessCode = Math.random().toString(36).substr(2, 6).toUpperCase()
  ElMessage.success(`访客通行码已生成: ${accessCode}`)
}

// 费用管理操作
const markAsPaid = (fee: any) => {
  fee.status = 'paid'
  ElMessage.success('费用已标记为已缴费')
}

const sendReminder = (fee: any) => {
  ElMessage.success(`催缴通知已发送给 ${fee.ownerName}`)
}

const exportFees = () => {
  ElMessage.info('费用导出功能开发中...')
}

// 公告管理操作
const editAnnouncement = (announcement: any) => {
  console.log('编辑公告:', announcement.title)
  ElMessage.info('编辑公告功能开发中...')
}

const deleteAnnouncement = (announcement: any) => {
  ElMessageBox.confirm('确定要删除这条公告吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = announcements.value.findIndex(a => a.id === announcement.id)
    if (index > -1) {
      announcements.value.splice(index, 1)
      ElMessage.success('公告已删除')
    }
  })
}

// 表单提交处理
const handleAddService = async () => {
  if (!serviceFormRef.value) return
  
  try {
    await serviceFormRef.value.validate()
    console.log('添加服务:', serviceForm.value)
    ElMessage.success('服务工单创建成功')
    showAddServiceDialog.value = false
    
    // 重置表单
    serviceForm.value = {
      type: '',
      title: '',
      description: '',
      location: '',
      priority: 'medium'
    }
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

const handleAddVisitor = async () => {
  if (!visitorFormRef.value) return
  
  try {
    await visitorFormRef.value.validate()
    console.log('添加访客:', visitorForm.value)
    ElMessage.success('访客登记成功')
    showAddVisitorDialog.value = false
    
    // 重置表单
    visitorForm.value = {
      name: '',
      phone: '',
      purpose: '',
      visitee: '',
      visitTime: null
    }
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

const handleAddAnnouncement = async () => {
  if (!announcementFormRef.value) return
  
  try {
    await announcementFormRef.value.validate()
    console.log('发布公告:', announcementForm.value)
    ElMessage.success('公告发布成功')
    showAddAnnouncementDialog.value = false
    
    // 重置表单
    announcementForm.value = {
      title: '',
      content: '',
      important: false,
      scope: ['all']
    }
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

// 生命周期
onMounted(() => {
  console.log('物业管理页面已加载')
})
</script>

<style scoped>
.property-management {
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

/* 主要内容区域 */
.main-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 24px;
}

.content-section {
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

/* 服务列表 */
.services-list {
  max-height: 600px;
  overflow-y: auto;
}

.service-item {
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  transition: all 0.3s ease;
}

.service-item:hover {
  background: var(--theme-bg-tertiary);
  border-color: var(--theme-primary);
}

.service-item.processing {
  border-left: 4px solid var(--theme-primary);
}

.service-item.completed {
  border-left: 4px solid var(--theme-success);
}

.service-item.pending {
  border-left: 4px solid var(--theme-warning);
}

.service-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.service-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 4px;
}

.service-type {
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

.service-content {
  margin-bottom: 16px;
}

.service-description {
  font-size: 14px;
  color: var(--theme-text-secondary);
  margin-bottom: 12px;
  line-height: 1.5;
}

.service-details {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

.service-actions {
  display: flex;
  gap: 8px;
}

/* 访客列表 */
.visitors-list {
  max-height: 600px;
  overflow-y: auto;
}

.visitor-item {
  display: flex;
  align-items: center;
  gap: 16px;
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  transition: all 0.3s ease;
}

.visitor-item:hover {
  background: var(--theme-bg-tertiary);
  border-color: var(--theme-primary);
}

.visitor-item.waiting {
  border-left: 4px solid var(--theme-warning);
}

.visitor-item.approved {
  border-left: 4px solid var(--theme-success);
}

.visitor-item.rejected {
  border-left: 4px solid var(--theme-error);
}

.visitor-avatar {
  flex-shrink: 0;
}

.visitor-info {
  flex: 1;
}

.visitor-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 4px;
}

.visitor-phone {
  font-size: 14px;
  color: var(--theme-text-secondary);
  margin-bottom: 4px;
}

.visitor-purpose {
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

.visitor-details {
  flex: 1;
}

.detail-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
  font-size: 12px;
}

.detail-label {
  color: var(--theme-text-tertiary);
  min-width: 40px;
}

.detail-value {
  color: var(--theme-text-secondary);
}

.visitor-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* 底部区域 */
.bottom-sections {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
}

/* 费用管理 */
.fees-overview {
  margin-bottom: 20px;
}

.fee-summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  padding: 20px;
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
}

.summary-item {
  text-align: center;
}

.summary-label {
  font-size: 12px;
  color: var(--theme-text-tertiary);
  margin-bottom: 8px;
}

.summary-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--theme-text-primary);
}

.summary-value.success {
  color: var(--theme-success);
}

.summary-value.danger {
  color: var(--theme-error);
}

.fees-table {
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  padding: 16px;
}

.fee-amount {
  font-weight: 600;
  color: var(--theme-text-primary);
}

/* 公告管理 */
.announcements-list {
  max-height: 500px;
  overflow-y: auto;
}

.announcement-item {
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  transition: all 0.3s ease;
}

.announcement-item:hover {
  background: var(--theme-bg-tertiary);
  border-color: var(--theme-primary);
}

.announcement-item.important {
  border-left: 4px solid var(--theme-error);
}

.announcement-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.announcement-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
}

.announcement-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.publish-time {
  color: var(--theme-text-tertiary);
}

.announcement-content {
  font-size: 14px;
  color: var(--theme-text-secondary);
  line-height: 1.6;
  margin-bottom: 16px;
}

.announcement-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid var(--theme-border);
}

.announcement-stats {
  display: flex;
  gap: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

.announcement-actions {
  display: flex;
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

/* 响应式设计 */
@media (max-width: 1200px) {
  .main-content {
    grid-template-columns: 1fr;
  }
  
  .bottom-sections {
    grid-template-columns: 1fr;
  }
  
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .fee-summary {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .property-management {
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
  
  .fee-summary {
    grid-template-columns: 1fr;
  }
  
  .visitor-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .visitor-actions {
    flex-direction: row;
    width: 100%;
  }
}
</style>

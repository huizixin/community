<template>
  <div class="community-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-info">
          <h1 class="page-title">社区管理</h1>
          <p class="page-description">智慧社区数据分析与服务管理平台</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" :icon="Plus" @click="showAddCommunityDialog = true">
            添加社区
          </el-button>
          <el-button :icon="DataAnalysis" @click="showAnalyticsDialog = true">
            数据分析
          </el-button>
          <el-button :icon="Refresh" @click="refreshData">
            刷新数据
          </el-button>
        </div>
      </div>
    </div>

    <!-- 社区概览统计 -->
    <div class="stats-overview">
      <div class="stat-card" v-for="stat in communityStats" :key="stat.key">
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
      <!-- 左侧：社区列表 -->
      <div class="content-section communities-section">
        <div class="section-header">
          <div class="section-title">
            <el-icon size="20"><OfficeBuilding /></el-icon>
            <span>社区列表</span>
          </div>
          <div class="section-filters">
            <el-select v-model="communityFilter" placeholder="社区状态" size="small" style="width: 120px">
              <el-option label="全部" value="all" />
              <el-option label="正常运营" value="active" />
              <el-option label="建设中" value="construction" />
              <el-option label="维护中" value="maintenance" />
            </el-select>
          </div>
        </div>

        <div class="communities-list">
          <div 
            v-for="community in filteredCommunities" 
            :key="community.id"
            class="community-item"
            :class="community.status"
            @click="selectCommunity(community)"
          >
            <div class="community-header">
              <div class="community-info">
                <div class="community-name">{{ community.name }}</div>
                <div class="community-address">{{ community.address }}</div>
              </div>
              <div class="community-status">
                <el-tag :type="getCommunityStatusType(community.status)" size="small">
                  {{ getCommunityStatusText(community.status) }}
                </el-tag>
              </div>
            </div>

            <div class="community-stats">
              <div class="stat-item">
                <el-icon size="16"><House /></el-icon>
                <span>{{ community.totalHouses }}户</span>
              </div>
              <div class="stat-item">
                <el-icon size="16"><User /></el-icon>
                <span>{{ community.totalResidents }}人</span>
              </div>
              <div class="stat-item">
                <el-icon size="16"><Van /></el-icon>
                <span>{{ community.parkingSpaces }}车位</span>
              </div>
              <div class="stat-item">
                <el-icon size="16"><Monitor /></el-icon>
                <span>{{ community.cameras }}监控</span>
              </div>
            </div>

            <div class="community-actions">
              <el-button size="small" @click.stop="viewCommunityDetail(community)">
                查看详情
              </el-button>
              <el-button size="small" type="primary" @click.stop="manageCommunity(community)">
                管理
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：人口分析 -->
      <div class="content-section demographics-section">
        <div class="section-header">
          <div class="section-title">
            <el-icon size="20"><PieChart /></el-icon>
            <span>人口分析</span>
          </div>
          <div class="section-actions">
            <el-select v-model="selectedCommunityId" placeholder="选择社区" size="small" style="width: 150px">
              <el-option 
                v-for="community in communities" 
                :key="community.id" 
                :label="community.name" 
                :value="community.id" 
              />
            </el-select>
          </div>
        </div>

        <div class="demographics-content">
          <!-- 年龄分布 -->
          <div class="chart-container">
            <h4 class="chart-title">年龄分布</h4>
            <div class="age-distribution">
              <div v-for="age in ageDistribution" :key="age.range" class="age-item">
                <div class="age-label">{{ age.range }}</div>
                <div class="age-bar">
                  <div 
                    class="age-progress" 
                    :style="{ width: age.percentage + '%', background: age.color }"
                  ></div>
                </div>
                <div class="age-count">{{ age.count }}人</div>
              </div>
            </div>
          </div>

          <!-- 家庭结构 -->
          <div class="chart-container">
            <h4 class="chart-title">家庭结构</h4>
            <div class="family-structure">
              <div v-for="family in familyStructure" :key="family.type" class="family-item">
                <div class="family-icon" :style="{ background: family.color }">
                  <el-icon size="20">
                    <component :is="family.icon" />
                  </el-icon>
                </div>
                <div class="family-info">
                  <div class="family-type">{{ family.type }}</div>
                  <div class="family-count">{{ family.count }}户</div>
                </div>
                <div class="family-percentage">{{ family.percentage }}%</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 社区服务区域 -->
    <div class="services-section">
      <el-tabs v-model="activeServiceTab" @tab-click="handleServiceTabClick">
        <!-- 疫苗管理 -->
        <el-tab-pane label="疫苗管理" name="vaccine">
          <div class="service-content">
            <div class="service-header">
              <div class="service-title">
                <el-icon size="20"><FirstAidKit /></el-icon>
                <span>疫苗接种管理</span>
              </div>
              <div class="service-actions">
                <el-button type="primary" size="small" @click="showAddVaccineDialog = true">
                  添加疫苗记录
                </el-button>
                <el-button size="small" @click="exportVaccineData">
                  导出数据
                </el-button>
              </div>
            </div>

            <div class="vaccine-stats">
              <div class="vaccine-stat-item">
                <div class="stat-label">总接种人数</div>
                <div class="stat-value">1,234</div>
              </div>
              <div class="vaccine-stat-item">
                <div class="stat-label">本月接种</div>
                <div class="stat-value">156</div>
              </div>
              <div class="vaccine-stat-item">
                <div class="stat-label">接种率</div>
                <div class="stat-value">89.5%</div>
              </div>
              <div class="vaccine-stat-item">
                <div class="stat-label">待接种</div>
                <div class="stat-value">45</div>
              </div>
            </div>

            <div class="vaccine-table">
              <el-table :data="vaccineRecords" style="width: 100%" size="small">
                <el-table-column prop="residentName" label="姓名" width="100" />
                <el-table-column prop="age" label="年龄" width="80" />
                <el-table-column prop="vaccineType" label="疫苗类型" width="120" />
                <el-table-column prop="vaccinationDate" label="接种日期" width="120" />
                <el-table-column prop="nextDueDate" label="下次接种" width="120" />
                <el-table-column prop="status" label="状态" width="100">
                  <template #default="scope">
                    <el-tag :type="getVaccineStatusType(scope.row.status)" size="small">
                      {{ getVaccineStatusText(scope.row.status) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="150">
                  <template #default="scope">
                    <el-button size="small" @click="viewVaccineDetail(scope.row)">
                      查看
                    </el-button>
                    <el-button 
                      v-if="scope.row.status === 'due'" 
                      type="primary" 
                      size="small" 
                      @click="scheduleVaccination(scope.row)"
                    >
                      预约
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-tab-pane>

        <!-- 幼儿入学 -->
        <el-tab-pane label="幼儿入学" name="education">
          <div class="service-content">
            <div class="service-header">
              <div class="service-title">
                <el-icon size="20"><Reading /></el-icon>
                <span>幼儿入学管理</span>
              </div>
              <div class="service-actions">
                <el-button type="primary" size="small" @click="showAddEducationDialog = true">
                  添加入学申请
                </el-button>
                <el-button size="small" @click="exportEducationData">
                  导出数据
                </el-button>
              </div>
            </div>

            <div class="education-stats">
              <div class="education-stat-item">
                <div class="stat-label">适龄儿童</div>
                <div class="stat-value">89</div>
              </div>
              <div class="education-stat-item">
                <div class="stat-label">已入学</div>
                <div class="stat-value">76</div>
              </div>
              <div class="education-stat-item">
                <div class="stat-label">入学率</div>
                <div class="stat-value">85.4%</div>
              </div>
              <div class="education-stat-item">
                <div class="stat-label">待入学</div>
                <div class="stat-value">13</div>
              </div>
            </div>

            <div class="education-table">
              <el-table :data="educationRecords" style="width: 100%" size="small">
                <el-table-column prop="childName" label="儿童姓名" width="100" />
                <el-table-column prop="age" label="年龄" width="80" />
                <el-table-column prop="parentName" label="家长" width="100" />
                <el-table-column prop="schoolName" label="学校" width="150" />
                <el-table-column prop="applicationDate" label="申请日期" width="120" />
                <el-table-column prop="status" label="状态" width="100">
                  <template #default="scope">
                    <el-tag :type="getEducationStatusType(scope.row.status)" size="small">
                      {{ getEducationStatusText(scope.row.status) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="150">
                  <template #default="scope">
                    <el-button size="small" @click="viewEducationDetail(scope.row)">
                      查看
                    </el-button>
                    <el-button 
                      v-if="scope.row.status === 'pending'" 
                      type="primary" 
                      size="small" 
                      @click="processApplication(scope.row)"
                    >
                      处理
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-tab-pane>

        <!-- 社区活动 -->
        <el-tab-pane label="社区活动" name="activities">
          <div class="service-content">
            <div class="service-header">
              <div class="service-title">
                <el-icon size="20"><Calendar /></el-icon>
                <span>社区活动管理</span>
              </div>
              <div class="service-actions">
                <el-button type="primary" size="small" @click="showAddActivityDialog = true">
                  创建活动
                </el-button>
                <el-button size="small" @click="exportActivityData">
                  导出数据
                </el-button>
              </div>
            </div>

            <div class="activities-grid">
              <div 
                v-for="activity in activities" 
                :key="activity.id"
                class="activity-card"
                :class="{ upcoming: activity.status === 'upcoming', ongoing: activity.status === 'ongoing' }"
              >
                <div class="activity-image">
                  <img :src="activity.image" :alt="activity.title" />
                  <div class="activity-status">
                    <el-tag :type="getActivityStatusType(activity.status)" size="small">
                      {{ getActivityStatusText(activity.status) }}
                    </el-tag>
                  </div>
                </div>
                
                <div class="activity-content">
                  <div class="activity-title">{{ activity.title }}</div>
                  <div class="activity-description">{{ activity.description }}</div>
                  
                  <div class="activity-details">
                    <div class="detail-item">
                      <el-icon size="14"><Clock /></el-icon>
                      <span>{{ activity.startTime }}</span>
                    </div>
                    <div class="detail-item">
                      <el-icon size="14"><Location /></el-icon>
                      <span>{{ activity.location }}</span>
                    </div>
                    <div class="detail-item">
                      <el-icon size="14"><User /></el-icon>
                      <span>{{ activity.participants }}/{{ activity.maxParticipants }}人</span>
                    </div>
                  </div>
                </div>

                <div class="activity-actions">
                  <el-button size="small" @click="viewActivityDetail(activity)">
                    查看详情
                  </el-button>
                  <el-button 
                    v-if="activity.status === 'upcoming'" 
                    type="primary" 
                    size="small" 
                    @click="manageActivity(activity)"
                  >
                    管理
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 对话框组件 -->
    <!-- 添加社区对话框 -->
    <el-dialog v-model="showAddCommunityDialog" title="添加社区" width="600px">
      <el-form :model="communityForm" :rules="communityRules" ref="communityFormRef" label-width="100px">
        <el-form-item label="社区名称" prop="name">
          <el-input v-model="communityForm.name" placeholder="请输入社区名称" />
        </el-form-item>
        <el-form-item label="社区地址" prop="address">
          <el-input v-model="communityForm.address" placeholder="请输入社区地址" />
        </el-form-item>
        <el-form-item label="总户数" prop="totalHouses">
          <el-input-number v-model="communityForm.totalHouses" :min="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="停车位数" prop="parkingSpaces">
          <el-input-number v-model="communityForm.parkingSpaces" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="社区描述" prop="description">
          <el-input 
            v-model="communityForm.description" 
            type="textarea" 
            :rows="4"
            placeholder="请输入社区描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showAddCommunityDialog = false">取消</el-button>
          <el-button type="primary" @click="handleAddCommunity">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
  Plus, DataAnalysis, Refresh, OfficeBuilding, House, User, Van, Monitor,
  PieChart, FirstAidKit, Reading, Calendar, Clock, Location, TrendCharts, Bottom
} from '@element-plus/icons-vue'

// 响应式数据
const communityFilter = ref('all')
const selectedCommunityId = ref('')
const activeServiceTab = ref('vaccine')
const showAddCommunityDialog = ref(false)
const showAnalyticsDialog = ref(false)
const showAddVaccineDialog = ref(false)
const showAddEducationDialog = ref(false)
const showAddActivityDialog = ref(false)

// 表单引用
const communityFormRef = ref<FormInstance>()

// 社区统计数据
const communityStats = ref([
  {
    key: 'total_communities',
    label: '管理社区',
    value: '12',
    change: '+2',
    trend: 'up',
    icon: OfficeBuilding,
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    key: 'total_residents',
    label: '总人口',
    value: '15,678',
    change: '+234',
    trend: 'up',
    icon: User,
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  },
  {
    key: 'total_houses',
    label: '总户数',
    value: '5,432',
    change: '+89',
    trend: 'up',
    icon: House,
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  },
  {
    key: 'service_satisfaction',
    label: '服务满意度',
    value: '94.8%',
    change: '+1.2%',
    trend: 'up',
    icon: DataAnalysis,
    gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
  }
])

// 社区数据
const communities = ref([
  {
    id: 1,
    name: '阳光花园',
    address: '北京市朝阳区阳光街123号',
    totalHouses: 456,
    totalResidents: 1234,
    parkingSpaces: 300,
    cameras: 45,
    status: 'active'
  },
  {
    id: 2,
    name: '绿城小区',
    address: '北京市海淀区绿城路456号',
    totalHouses: 678,
    totalResidents: 1876,
    parkingSpaces: 450,
    cameras: 67,
    status: 'active'
  },
  {
    id: 3,
    name: '未来城',
    address: '北京市丰台区未来大道789号',
    totalHouses: 890,
    totalResidents: 2345,
    parkingSpaces: 600,
    cameras: 89,
    status: 'construction'
  }
])

// 年龄分布数据
const ageDistribution = ref([
  { range: '0-18岁', count: 234, percentage: 15, color: '#4facfe' },
  { range: '19-35岁', count: 567, percentage: 36, color: '#43e97b' },
  { range: '36-50岁', count: 456, percentage: 29, color: '#f093fb' },
  { range: '51-65岁', count: 234, percentage: 15, color: '#667eea' },
  { range: '65岁以上', count: 78, percentage: 5, color: '#ffa726' }
])

// 家庭结构数据
const familyStructure = ref([
  { type: '单身家庭', count: 123, percentage: 25, color: '#4facfe', icon: User },
  { type: '二人家庭', count: 234, percentage: 47, color: '#43e97b', icon: User },
  { type: '三口之家', count: 89, percentage: 18, color: '#f093fb', icon: User },
  { type: '多人家庭', count: 54, percentage: 10, color: '#667eea', icon: User }
])

// 疫苗记录数据
const vaccineRecords = ref([
  {
    id: 1,
    residentName: '张小明',
    age: 3,
    vaccineType: '麻疹疫苗',
    vaccinationDate: '2025-01-10',
    nextDueDate: '2025-07-10',
    status: 'completed'
  },
  {
    id: 2,
    residentName: '李小红',
    age: 2,
    vaccineType: '百白破疫苗',
    vaccinationDate: '2024-12-15',
    nextDueDate: '2025-02-15',
    status: 'due'
  }
])

// 教育记录数据
const educationRecords = ref([
  {
    id: 1,
    childName: '王小华',
    age: 6,
    parentName: '王大华',
    schoolName: '阳光幼儿园',
    applicationDate: '2025-01-05',
    status: 'approved'
  },
  {
    id: 2,
    childName: '张小丽',
    age: 5,
    parentName: '张大丽',
    schoolName: '绿城小学',
    applicationDate: '2025-01-08',
    status: 'pending'
  }
])

// 活动数据
const activities = ref([
  {
    id: 1,
    title: '春节联欢会',
    description: '社区居民春节联欢活动，欢迎大家参加',
    startTime: '2025-02-08 19:00',
    location: '社区活动中心',
    participants: 45,
    maxParticipants: 100,
    status: 'upcoming',
    image: '/placeholder.svg?height=200&width=300'
  },
  {
    id: 2,
    title: '健康讲座',
    description: '邀请专家为居民讲解健康知识',
    startTime: '2025-01-20 14:00',
    location: '社区会议室',
    participants: 23,
    maxParticipants: 50,
    status: 'ongoing',
    image: '/placeholder.svg?height=200&width=300'
  }
])

// 表单数据
const communityForm = ref({
  name: '',
  address: '',
  totalHouses: 0,
  parkingSpaces: 0,
  description: ''
})

// 表单验证规则
const communityRules: FormRules = {
  name: [{ required: true, message: '请输入社区名称', trigger: 'blur' }],
  address: [{ required: true, message: '请输入社区地址', trigger: 'blur' }],
  totalHouses: [{ required: true, message: '请输入总户数', trigger: 'blur' }]
}

// 计算属性
const filteredCommunities = computed(() => {
  if (communityFilter.value === 'all') {
    return communities.value
  }
  return communities.value.filter(community => community.status === communityFilter.value)
})

// 方法
const refreshData = () => {
  ElMessage.success('数据已刷新')
}

const getCommunityStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    active: '正常运营',
    construction: '建设中',
    maintenance: '维护中'
  }
  return statusMap[status] || '未知'
}

const getCommunityStatusType = (status: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    active: 'success',
    construction: 'warning',
    maintenance: 'info'
  }
  return typeMap[status] || 'info'
}

const getVaccineStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    completed: '已完成',
    due: '待接种',
    overdue: '已逾期'
  }
  return statusMap[status] || '未知'
}

const getVaccineStatusType = (status: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    completed: 'success',
    due: 'warning',
    overdue: 'danger'
  }
  return typeMap[status] || 'info'
}

const getEducationStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    approved: '已批准',
    pending: '待审核',
    rejected: '已拒绝'
  }
  return statusMap[status] || '未知'
}

const getEducationStatusType = (status: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    approved: 'success',
    pending: 'warning',
    rejected: 'danger'
  }
  return typeMap[status] || 'info'
}

const getActivityStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    upcoming: '即将开始',
    ongoing: '进行中',
    completed: '已结束'
  }
  return statusMap[status] || '未知'
}

const getActivityStatusType = (status: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    upcoming: 'warning',
    ongoing: 'primary',
    completed: 'success'
  }
  return typeMap[status] || 'info'
}

// 社区操作
const selectCommunity = (community: any) => {
  selectedCommunityId.value = community.id
  ElMessage.info(`已选择社区: ${community.name}`)
}

const viewCommunityDetail = (community: any) => {
  ElMessage.info(`查看社区详情: ${community.name}`)
}

const manageCommunity = (community: any) => {
  ElMessage.info(`管理社区: ${community.name}`)
}

// 服务标签页切换
const handleServiceTabClick = (tabName: string | number) => {
  activeServiceTab.value = tabName as string
}

// 疫苗管理操作
const viewVaccineDetail = (record: any) => {
  ElMessage.info(`查看疫苗记录: ${record.residentName}`)
}

const scheduleVaccination = (record: any) => {
  ElMessage.success(`已为 ${record.residentName} 预约疫苗接种`)
}

const exportVaccineData = () => {
  ElMessage.info('疫苗数据导出功能开发中...')
}

// 教育管理操作
const viewEducationDetail = (record: any) => {
  ElMessage.info(`查看入学申请: ${record.childName}`)
}

const processApplication = (record: any) => {
  ElMessage.success(`已处理 ${record.childName} 的入学申请`)
}

const exportEducationData = () => {
  ElMessage.info('教育数据导出功能开发中...')
}

// 活动管理操作
const viewActivityDetail = (activity: any) => {
  ElMessage.info(`查看活动详情: ${activity.title}`)
}

const manageActivity = (activity: any) => {
  ElMessage.info(`管理活动: ${activity.title}`)
}

const exportActivityData = () => {
  ElMessage.info('活动数据导出功能开发中...')
}

// 表单提交处理
const handleAddCommunity = async () => {
  if (!communityFormRef.value) return
  
  try {
    await communityFormRef.value.validate()
    console.log('添加社区:', communityForm.value)
    ElMessage.success('社区添加成功')
    showAddCommunityDialog.value = false
    
    // 重置表单
    communityForm.value = {
      name: '',
      address: '',
      totalHouses: 0,
      parkingSpaces: 0,
      description: ''
    }
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

// 生命周期
onMounted(() => {
  console.log('社区管理页面已加载')
  // 默认选择第一个社区
  if (communities.value.length > 0) {
    selectedCommunityId.value = communities.value[0].id.toString()
  }
})
</script>

<style scoped>
.community-management {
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

/* 统计概览 */
.stats-overview {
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

/* 社区列表 */
.communities-list {
  max-height: 600px;
  overflow-y: auto;
}

.community-item {
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.community-item:hover {
  background: var(--theme-bg-tertiary);
  border-color: var(--theme-primary);
  transform: translateY(-2px);
}

.community-item.active {
  border-left: 4px solid var(--theme-success);
}

.community-item.construction {
  border-left: 4px solid var(--theme-warning);
}

.community-item.maintenance {
  border-left: 4px solid var(--theme-info);
}

.community-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.community-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 4px;
}

.community-address {
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

.community-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--theme-text-tertiary);
}

.community-actions {
  display: flex;
  gap: 8px;
}

/* 人口分析 */
.demographics-content {
  max-height: 600px;
  overflow-y: auto;
}

.chart-container {
  margin-bottom: 24px;
}

.chart-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 16px;
}

.age-distribution {
  space-y: 12px;
}

.age-item {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.age-label {
  min-width: 80px;
  font-size: 12px;
  color: var(--theme-text-secondary);
}

.age-bar {
  flex: 1;
  height: 8px;
  background: var(--theme-bg-tertiary);
  border-radius: 4px;
  overflow: hidden;
}

.age-progress {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.age-count {
  min-width: 40px;
  font-size: 12px;
  color: var(--theme-text-primary);
  text-align: right;
}

.family-structure {
  space-y: 12px;
}

.family-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 8px;
  margin-bottom: 12px;
}

.family-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.family-info {
  flex: 1;
}

.family-type {
  font-size: 14px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 2px;
}

.family-count {
  font-size: 12px;
  color: var(--theme-text-secondary);
}

.family-percentage {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
}

/* 社区服务 */
.services-section {
  background: var(--theme-bg-card);
  backdrop-filter: blur(20px);
  border: 1px solid var(--theme-border);
  border-radius: 16px;
  padding: 24px;
  box-shadow: var(--theme-shadow);
}

.service-content {
  padding: 20px 0;
}

.service-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--theme-border);
}

.service-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: var(--theme-text-primary);
}

.service-actions {
  display: flex;
  gap: 8px;
}

/* 疫苗管理 */
.vaccine-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.vaccine-stat-item {
  text-align: center;
  padding: 16px;
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 8px;
}

.vaccine-table {
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  padding: 16px;
}

/* 教育管理 */
.education-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.education-stat-item {
  text-align: center;
  padding: 16px;
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 8px;
}

.education-table {
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  padding: 16px;
}

/* 活动管理 */
.activities-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.activity-card {
  background: var(--theme-bg-glass);
  border: 1px solid var(--theme-border);
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.activity-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--theme-shadow-hover);
}

.activity-card.upcoming {
  border-left: 4px solid var(--theme-warning);
}

.activity-card.ongoing {
  border-left: 4px solid var(--theme-primary);
}

.activity-image {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.activity-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.activity-status {
  position: absolute;
  top: 12px;
  right: 12px;
}

.activity-content {
  padding: 16px;
}

.activity-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text-primary);
  margin-bottom: 8px;
}

.activity-description {
  font-size: 14px;
  color: var(--theme-text-secondary);
  margin-bottom: 12px;
  line-height: 1.5;
}

.activity-details {
  margin-bottom: 16px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--theme-text-tertiary);
  margin-bottom: 4px;
}

.activity-actions {
  display: flex;
  gap: 8px;
  padding: 0 16px 16px;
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

/* Element Plus 标签页样式覆盖 */
:deep(.el-tabs__header) {
  background: var(--theme-bg-glass);
  border-radius: 8px;
  padding: 4px;
  margin-bottom: 20px;
}

:deep(.el-tabs__nav-wrap::after) {
  display: none;
}

:deep(.el-tabs__item) {
  color: var(--theme-text-secondary);
  border-radius: 6px;
  transition: all 0.3s ease;
}

:deep(.el-tabs__item.is-active) {
  background: var(--theme-bg-card);
  color: var(--theme-primary);
  box-shadow: var(--theme-shadow);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .main-content {
    grid-template-columns: 1fr;
  }
  
  .stats-overview {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .vaccine-stats,
  .education-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .activities-grid {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  }
}

@media (max-width: 768px) {
  .community-management {
    padding: 16px;
  }
  
  .header-content {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .stats-overview {
    grid-template-columns: 1fr;
  }
  
  .vaccine-stats,
  .education-stats {
    grid-template-columns: 1fr;
  }
  
  .activities-grid {
    grid-template-columns: 1fr;
  }
  
  .community-stats {
    flex-direction: column;
    gap: 8px;
  }
  
  .family-item {
    flex-direction: column;
    text-align: center;
    gap: 8px;
  }
}
</style>

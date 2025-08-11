import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import * as fs from 'fs';
import * as path from 'path';

@ApiTags('Mock API')
@Controller('mock')
export class MockController {
  private loadMockData(filename: string) {
    // 使用绝对路径确保能找到mock数据文件
    const filePath = path.join(process.cwd(), 'src', 'mock', filename);
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  }

  @Get('users')
  @ApiOperation({ summary: '获取用户列表' })
  @ApiResponse({ status: 200, description: '用户列表获取成功' })
  getUsers(@Query() query: any) {
    const data = this.loadMockData('users.json');
    let users = data.users;

    // 简单的筛选逻辑
    if (query.userType) {
      users = users.filter(user => user.userType === query.userType);
    }
    if (query.status) {
      users = users.filter(user => user.status === query.status);
    }
    if (query.search) {
      users = users.filter(user => 
        user.username.includes(query.search) || 
        user.realName?.includes(query.search) ||
        user.email.includes(query.search)
      );
    }

    // 分页
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedUsers = users.slice(startIndex, endIndex);

    return {
      code: 200,
      message: '获取成功',
      data: {
        items: paginatedUsers,
        total: users.length,
        page,
        limit,
        totalPages: Math.ceil(users.length / limit)
      },
      timestamp: new Date().toISOString()
    };
  }

  @Get('users/:id')
  @ApiOperation({ summary: '获取用户详情' })
  getUserById(@Param('id') id: string) {
    const data = this.loadMockData('users.json');
    const user = data.users.find(u => u.id === id);
    
    if (!user) {
      return {
        code: 404,
        message: '用户不存在',
        data: null,
        timestamp: new Date().toISOString()
      };
    }

    return {
      code: 200,
      message: '获取成功',
      data: user,
      timestamp: new Date().toISOString()
    };
  }

  @Post('auth/login')
  @ApiOperation({ summary: '用户登录' })
  login(@Body() loginDto: any) {
    const data = this.loadMockData('users.json');
    const user = data.users.find(u => 
      u.username === loginDto.username && 
      u.userType === loginDto.userType
    );

    if (!user) {
      return {
        code: 401,
        message: '用户名或用户类型错误',
        data: null,
        timestamp: new Date().toISOString()
      };
    }

    // 模拟密码验证（实际项目中应该使用加密验证）
    if (loginDto.password !== '123456') {
      return {
        code: 401,
        message: '密码错误',
        data: null,
        timestamp: new Date().toISOString()
      };
    }

    // 生成模拟JWT token
    const token = `mock-jwt-token-${user.id}-${Date.now()}`;

    return {
      code: 200,
      message: '登录成功',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          userType: user.userType,
          realName: user.realName,
          avatar: user.avatar,
          roles: user.roles,
          permissions: user.permissions
        }
      },
      timestamp: new Date().toISOString()
    };
  }

  @Get('communities')
  @ApiOperation({ summary: '获取社区列表' })
  getCommunities() {
    const data = this.loadMockData('communities.json');
    return {
      code: 200,
      message: '获取成功',
      data: data.communities,
      timestamp: new Date().toISOString()
    };
  }

  @Get('access-control/doors')
  @ApiOperation({ summary: '获取门禁设备列表' })
  getDoors(@Query() query: any) {
    const data = this.loadMockData('access-control.json');
    let doors = data.doors;

    if (query.communityId) {
      doors = doors.filter(door => door.communityId === query.communityId);
    }
    if (query.type) {
      doors = doors.filter(door => door.type === query.type);
    }
    if (query.status) {
      doors = doors.filter(door => door.status === query.status);
    }

    return {
      code: 200,
      message: '获取成功',
      data: doors,
      timestamp: new Date().toISOString()
    };
  }

  @Get('access-control/records')
  @ApiOperation({ summary: '获取门禁记录' })
  getAccessRecords(@Query() query: any) {
    const data = this.loadMockData('access-control.json');
    let records = data.accessRecords;

    if (query.doorId) {
      records = records.filter(record => record.doorId === query.doorId);
    }
    if (query.userId) {
      records = records.filter(record => record.userId === query.userId);
    }
    if (query.result) {
      records = records.filter(record => record.result === query.result);
    }

    // 按时间倒序排列
    records.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return {
      code: 200,
      message: '获取成功',
      data: records,
      timestamp: new Date().toISOString()
    };
  }

  @Get('monitoring/cameras')
  @ApiOperation({ summary: '获取监控摄像头列表' })
  getCameras(@Query() query: any) {
    const data = this.loadMockData('monitoring.json');
    let cameras = data.cameras;

    if (query.communityId) {
      cameras = cameras.filter(camera => camera.communityId === query.communityId);
    }
    if (query.type) {
      cameras = cameras.filter(camera => camera.type === query.type);
    }
    if (query.status) {
      cameras = cameras.filter(camera => camera.status === query.status);
    }

    return {
      code: 200,
      message: '获取成功',
      data: cameras,
      timestamp: new Date().toISOString()
    };
  }

  @Get('monitoring/alerts')
  @ApiOperation({ summary: '获取监控告警' })
  getAlerts(@Query() query: any) {
    const data = this.loadMockData('monitoring.json');
    let alerts = data.alerts;

    if (query.status) {
      alerts = alerts.filter(alert => alert.status === query.status);
    }
    if (query.level) {
      alerts = alerts.filter(alert => alert.level === query.level);
    }

    // 按时间倒序排列
    alerts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return {
      code: 200,
      message: '获取成功',
      data: alerts,
      timestamp: new Date().toISOString()
    };
  }

  @Get('property/maintenance')
  @ApiOperation({ summary: '获取维修工单' })
  getMaintenanceRequests(@Query() query: any) {
    const data = this.loadMockData('property-management.json');
    let requests = data.maintenanceRequests;

    if (query.status) {
      requests = requests.filter(req => req.status === query.status);
    }
    if (query.priority) {
      requests = requests.filter(req => req.priority === query.priority);
    }
    if (query.reportedBy) {
      requests = requests.filter(req => req.reportedBy === query.reportedBy);
    }

    // 按创建时间倒序排列
    requests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return {
      code: 200,
      message: '获取成功',
      data: requests,
      timestamp: new Date().toISOString()
    };
  }

  @Get('property/visitors')
  @ApiOperation({ summary: '获取访客记录' })
  getVisitors(@Query() query: any) {
    const data = this.loadMockData('property-management.json');
    let visitors = data.visitors;

    if (query.status) {
      visitors = visitors.filter(visitor => visitor.status === query.status);
    }
    if (query.authorizedBy) {
      visitors = visitors.filter(visitor => visitor.authorizedBy === query.authorizedBy);
    }

    // 按创建时间倒序排列
    visitors.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return {
      code: 200,
      message: '获取成功',
      data: visitors,
      timestamp: new Date().toISOString()
    };
  }

  @Get('property/fees')
  @ApiOperation({ summary: '获取物业费用' })
  getPropertyFees(@Query() query: any) {
    const data = this.loadMockData('property-management.json');
    let fees = data.propertyFees;

    if (query.payerId) {
      fees = fees.filter(fee => fee.payerId === query.payerId);
    }
    if (query.status) {
      fees = fees.filter(fee => fee.status === query.status);
    }
    if (query.feeType) {
      fees = fees.filter(fee => fee.feeType === query.feeType);
    }

    return {
      code: 200,
      message: '获取成功',
      data: fees,
      timestamp: new Date().toISOString()
    };
  }

  @Get('property/announcements')
  @ApiOperation({ summary: '获取公告通知' })
  getAnnouncements(@Query() query: any) {
    const data = this.loadMockData('property-management.json');
    let announcements = data.announcements;

    if (query.type) {
      announcements = announcements.filter(ann => ann.type === query.type);
    }
    if (query.status) {
      announcements = announcements.filter(ann => ann.status === query.status);
    }

    // 按发布时间倒序排列
    announcements.sort((a, b) => new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime());

    return {
      code: 200,
      message: '获取成功',
      data: announcements,
      timestamp: new Date().toISOString()
    };
  }

  // ==================== 社区管理相关接口 ====================

  @Get('community/communities')
  @ApiOperation({ summary: '获取社区列表' })
  getCommunityList(@Query() query: any) {
    const data = this.loadMockData('community-management.json');
    const { status, type, page = 1, limit = 10 } = query;
    
    let communities = data.communities || [];
    
    // 筛选
    if (status) {
      communities = communities.filter(community => community.status === status);
    }
    if (type) {
      communities = communities.filter(community => community.type === type);
    }
    
    // 分页
    const total = communities.length;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedData = communities.slice(startIndex, endIndex);
    
    return {
      code: 200,
      message: '获取成功',
      data: {
        data: paginatedData,
        total,
        page: parseInt(page),
        limit: parseInt(limit)
      },
      timestamp: new Date().toISOString()
    };
  }

  @Get('community/communities/:id')
  @ApiOperation({ summary: '获取社区详情' })
  getCommunityDetail(@Param('id') id: string) {
    const data = this.loadMockData('community-management.json');
    const community = data.communities?.find(c => c.id === id);
    
    if (!community) {
      return {
        code: 404,
        message: '社区不存在',
        data: null,
        timestamp: new Date().toISOString()
      };
    }
    
    return {
      code: 200,
      message: '获取成功',
      data: community,
      timestamp: new Date().toISOString()
    };
  }

  @Get('community/services')
  @ApiOperation({ summary: '获取社区服务列表' })
  getCommunityServices(@Query() query: any) {
    const data = this.loadMockData('community-management.json');
    const { communityId, category, status, page = 1, limit = 10 } = query;
    
    let services = data.communityServices || [];
    
    // 筛选
    if (communityId) {
      services = services.filter(service => service.communityId === communityId);
    }
    if (category) {
      services = services.filter(service => service.category === category);
    }
    if (status) {
      services = services.filter(service => service.status === status);
    }
    
    // 分页
    const total = services.length;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedData = services.slice(startIndex, endIndex);
    
    return {
      code: 200,
      message: '获取成功',
      data: {
        data: paginatedData,
        total,
        page: parseInt(page),
        limit: parseInt(limit)
      },
      timestamp: new Date().toISOString()
    };
  }

  @Get('community/demographics')
  @ApiOperation({ summary: '获取人口统计数据' })
  getDemographics(@Query() query: any) {
    const data = this.loadMockData('community-management.json');
    const { communityId } = query;
    
    let demographics = data.demographics || [];
    
    if (communityId) {
      demographics = demographics.filter(demo => demo.communityId === communityId);
    }
    
    return {
      code: 200,
      message: '获取成功',
      data: demographics,
      timestamp: new Date().toISOString()
    };
  }

  @Get('community/stats')
  @ApiOperation({ summary: '获取社区统计数据' })
  getCommunityStats() {
    const data = this.loadMockData('community-management.json');
    
    return {
      code: 200,
      message: '获取成功',
      data: data.stats || {},
      timestamp: new Date().toISOString()
    };
  }

  @Get('community/age-distribution')
  @ApiOperation({ summary: '获取年龄分布数据' })
  getAgeDistribution(@Query() query: any) {
    const data = this.loadMockData('community-management.json');
    
    return {
      code: 200,
      message: '获取成功',
      data: data.ageDistribution || [],
      timestamp: new Date().toISOString()
    };
  }

  @Get('community/gender-ratio')
  @ApiOperation({ summary: '获取性别比例数据' })
  getGenderRatio(@Query() query: any) {
    const data = this.loadMockData('community-management.json');
    
    return {
      code: 200,
      message: '获取成功',
      data: data.genderRatio || [],
      timestamp: new Date().toISOString()
    };
  }

  @Get('community/population-trend')
  @ApiOperation({ summary: '获取人口趋势数据' })
  getPopulationTrend(@Query() query: any) {
    const data = this.loadMockData('community-management.json');
    
    return {
      code: 200,
      message: '获取成功',
      data: data.populationTrend || [],
      timestamp: new Date().toISOString()
    };
  }

  @Get('community/service-usage')
  @ApiOperation({ summary: '获取服务使用情况数据' })
  getServiceUsage(@Query() query: any) {
    const data = this.loadMockData('community-management.json');
    
    return {
      code: 200,
      message: '获取成功',
      data: data.serviceUsage || [],
      timestamp: new Date().toISOString()
    };
  }

  @Get('community/processing-efficiency')
  @ApiOperation({ summary: '获取问题处理效率数据' })
  getProcessingEfficiency(@Query() query: any) {
    const data = this.loadMockData('community-management.json');
    
    return {
      code: 200,
      message: '获取成功',
      data: data.processingEfficiency || [],
      timestamp: new Date().toISOString()
    };
  }

  @Get('community/announcements')
  @ApiOperation({ summary: '获取社区公告' })
  getCommunityAnnouncements(@Query() query: any) {
    const data = this.loadMockData('community-management.json');
    const { communityId, type, status, page = 1, limit = 10 } = query;
    
    let announcements = data.announcements || [];
    
    // 筛选
    if (type) {
      announcements = announcements.filter(ann => ann.type === type);
    }
    if (status) {
      announcements = announcements.filter(ann => ann.status === status);
    }
    
    // 分页
    const total = announcements.length;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedData = announcements.slice(startIndex, endIndex);
    
    return {
      code: 200,
      message: '获取成功',
      data: {
        data: paginatedData,
        total,
        page: parseInt(page),
        limit: parseInt(limit)
      },
      timestamp: new Date().toISOString()
    };
  }

  @Get('community/activities')
  @ApiOperation({ summary: '获取社区活动' })
  getCommunityActivities(@Query() query: any) {
    const data = this.loadMockData('community-management.json');
    const { communityId, status, page = 1, limit = 10 } = query;
    
    let activities = data.activities || [];
    
    // 筛选
    if (status) {
      activities = activities.filter(act => act.status === status);
    }
    
    // 分页
    const total = activities.length;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedData = activities.slice(startIndex, endIndex);
    
    return {
      code: 200,
      message: '获取成功',
      data: {
        data: paginatedData,
        total,
        page: parseInt(page),
        limit: parseInt(limit)
      },
      timestamp: new Date().toISOString()
    };
  }

  @Post('community/communities')
  @ApiOperation({ summary: '创建社区' })
  createCommunity(@Body() createData: any) {
    return {
      code: 200,
      message: '创建成功',
      data: {
        id: `comm_${Date.now()}`,
        ...createData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    };
  }

  @Post('community/services/:id/rate')
  @ApiOperation({ summary: '评价社区服务' })
  rateService(@Param('id') id: string, @Body() rateData: any) {
    return {
      code: 200,
      message: '评价成功',
      data: null,
      timestamp: new Date().toISOString()
    };
  }

  @Post('community/activities/:id/join')
  @ApiOperation({ summary: '参加社区活动' })
  joinActivity(@Param('id') id: string, @Body() joinData: any) {
    return {
      code: 200,
      message: '报名成功',
      data: null,
      timestamp: new Date().toISOString()
    };
  }
}

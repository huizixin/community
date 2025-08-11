-- 智慧社区管理系统数据库设计
-- 创建数据库
CREATE DATABASE IF NOT EXISTS smart_community CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE smart_community;

-- 1. 用户表
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
    password VARCHAR(255) NOT NULL COMMENT '密码哈希',
    real_name VARCHAR(100) NOT NULL COMMENT '真实姓名',
    phone VARCHAR(20) UNIQUE COMMENT '手机号',
    email VARCHAR(100) UNIQUE COMMENT '邮箱',
    avatar VARCHAR(500) COMMENT '头像URL',
    user_type ENUM('admin', 'community', 'property', 'resident', 'tenant') NOT NULL COMMENT '用户类型',
    status ENUM('active', 'inactive', 'banned') DEFAULT 'active' COMMENT '用户状态',
    last_login_at TIMESTAMP NULL COMMENT '最后登录时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_phone (phone),
    INDEX idx_user_type (user_type),
    INDEX idx_status (status)
) COMMENT '用户基础信息表';

-- 2. 社区表
CREATE TABLE communities (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL COMMENT '社区名称',
    code VARCHAR(50) NOT NULL UNIQUE COMMENT '社区编码',
    address VARCHAR(500) NOT NULL COMMENT '社区地址',
    description TEXT COMMENT '社区描述',
    manager_id BIGINT COMMENT '社区管理员ID',
    status ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_code (code),
    INDEX idx_manager (manager_id)
) COMMENT '社区信息表';

-- 3. 小区表
CREATE TABLE residential_areas (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    community_id BIGINT NOT NULL COMMENT '所属社区ID',
    name VARCHAR(100) NOT NULL COMMENT '小区名称',
    code VARCHAR(50) NOT NULL COMMENT '小区编码',
    address VARCHAR(500) NOT NULL COMMENT '小区地址',
    total_buildings INT DEFAULT 0 COMMENT '总楼栋数',
    total_units INT DEFAULT 0 COMMENT '总单元数',
    total_households INT DEFAULT 0 COMMENT '总户数',
    property_company VARCHAR(200) COMMENT '物业公司',
    manager_id BIGINT COMMENT '小区管理员ID',
    status ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (community_id) REFERENCES communities(id) ON DELETE CASCADE,
    FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE KEY uk_community_code (community_id, code),
    INDEX idx_community (community_id),
    INDEX idx_manager (manager_id)
) COMMENT '小区信息表';

-- 4. 楼栋表
CREATE TABLE buildings (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    area_id BIGINT NOT NULL COMMENT '所属小区ID',
    name VARCHAR(50) NOT NULL COMMENT '楼栋名称',
    code VARCHAR(50) NOT NULL COMMENT '楼栋编码',
    floors INT NOT NULL COMMENT '楼层数',
    units_per_floor INT NOT NULL COMMENT '每层单元数',
    building_type ENUM('residential', 'commercial', 'mixed') DEFAULT 'residential' COMMENT '楼栋类型',
    status ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (area_id) REFERENCES residential_areas(id) ON DELETE CASCADE,
    UNIQUE KEY uk_area_code (area_id, code),
    INDEX idx_area (area_id)
) COMMENT '楼栋信息表';

-- 5. 房屋表
CREATE TABLE houses (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    building_id BIGINT NOT NULL COMMENT '所属楼栋ID',
    unit VARCHAR(20) NOT NULL COMMENT '单元号',
    floor INT NOT NULL COMMENT '楼层',
    room VARCHAR(20) NOT NULL COMMENT '房间号',
    house_number VARCHAR(50) NOT NULL COMMENT '完整房号',
    area DECIMAL(8,2) COMMENT '房屋面积',
    house_type ENUM('apartment', 'villa', 'commercial', 'office') DEFAULT 'apartment' COMMENT '房屋类型',
    owner_id BIGINT COMMENT '房主ID',
    tenant_id BIGINT COMMENT '租户ID',
    status ENUM('owner_occupied', 'rented', 'vacant', 'maintenance') DEFAULT 'vacant' COMMENT '房屋状态',
    rent_start_date DATE COMMENT '租赁开始日期',
    rent_end_date DATE COMMENT '租赁结束日期',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (tenant_id) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE KEY uk_building_house (building_id, house_number),
    INDEX idx_building (building_id),
    INDEX idx_owner (owner_id),
    INDEX idx_tenant (tenant_id),
    INDEX idx_status (status)
) COMMENT '房屋信息表';

-- 6. 门禁设备表
CREATE TABLE access_devices (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    area_id BIGINT NOT NULL COMMENT '所属小区ID',
    building_id BIGINT COMMENT '所属楼栋ID',
    device_name VARCHAR(100) NOT NULL COMMENT '设备名称',
    device_code VARCHAR(50) NOT NULL UNIQUE COMMENT '设备编码',
    device_type ENUM('main_gate', 'building_gate', 'unit_gate', 'fire_door') NOT NULL COMMENT '设备类型',
    location VARCHAR(200) NOT NULL COMMENT '设备位置',
    ip_address VARCHAR(45) COMMENT 'IP地址',
    port INT COMMENT '端口号',
    protocol VARCHAR(20) DEFAULT 'TCP' COMMENT '通信协议',
    auth_methods SET('card', 'face', 'fingerprint', 'password', 'qr_code') NOT NULL COMMENT '支持的认证方式',
    status ENUM('online', 'offline', 'maintenance', 'error') DEFAULT 'offline' COMMENT '设备状态',
    last_heartbeat TIMESTAMP NULL COMMENT '最后心跳时间',
    firmware_version VARCHAR(50) COMMENT '固件版本',
    installed_at TIMESTAMP NULL COMMENT '安装时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (area_id) REFERENCES residential_areas(id) ON DELETE CASCADE,
    FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE,
    INDEX idx_area (area_id),
    INDEX idx_building (building_id),
    INDEX idx_device_type (device_type),
    INDEX idx_status (status)
) COMMENT '门禁设备表';

-- 7. 用户权限表
CREATE TABLE user_permissions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL COMMENT '用户ID',
    device_id BIGINT NOT NULL COMMENT '设备ID',
    permission_type ENUM('permanent', 'temporary', 'visitor') NOT NULL COMMENT '权限类型',
    auth_methods SET('card', 'face', 'fingerprint', 'password', 'qr_code') NOT NULL COMMENT '授权认证方式',
    valid_from TIMESTAMP NOT NULL COMMENT '权限开始时间',
    valid_until TIMESTAMP NULL COMMENT '权限结束时间',
    granted_by BIGINT NOT NULL COMMENT '授权人ID',
    status ENUM('active', 'inactive', 'expired', 'revoked') DEFAULT 'active' COMMENT '权限状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (device_id) REFERENCES access_devices(id) ON DELETE CASCADE,
    FOREIGN KEY (granted_by) REFERENCES users(id) ON DELETE RESTRICT,
    UNIQUE KEY uk_user_device (user_id, device_id),
    INDEX idx_user (user_id),
    INDEX idx_device (device_id),
    INDEX idx_permission_type (permission_type),
    INDEX idx_status (status),
    INDEX idx_valid_time (valid_from, valid_until)
) COMMENT '用户门禁权限表';

-- 8. 门禁记录表
CREATE TABLE access_records (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    device_id BIGINT NOT NULL COMMENT '设备ID',
    user_id BIGINT COMMENT '用户ID',
    visitor_name VARCHAR(100) COMMENT '访客姓名',
    visitor_phone VARCHAR(20) COMMENT '访客电话',
    auth_method ENUM('card', 'face', 'fingerprint', 'password', 'qr_code', 'manual') NOT NULL COMMENT '认证方式',
    access_type ENUM('entry', 'exit') NOT NULL COMMENT '进出类型',
    result ENUM('success', 'denied', 'error') NOT NULL COMMENT '通行结果',
    failure_reason VARCHAR(200) COMMENT '失败原因',
    access_time TIMESTAMP NOT NULL COMMENT '通行时间',
    image_url VARCHAR(500) COMMENT '抓拍图片URL',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES access_devices(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_device (device_id),
    INDEX idx_user (user_id),
    INDEX idx_access_time (access_time),
    INDEX idx_result (result),
    INDEX idx_auth_method (auth_method)
) COMMENT '门禁通行记录表';

-- 9. 监控设备表
CREATE TABLE monitoring_devices (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    area_id BIGINT NOT NULL COMMENT '所属小区ID',
    building_id BIGINT COMMENT '所属楼栋ID',
    device_name VARCHAR(100) NOT NULL COMMENT '设备名称',
    device_code VARCHAR(50) NOT NULL UNIQUE COMMENT '设备编码',
    device_type ENUM('camera', 'nvr', 'dvr') DEFAULT 'camera' COMMENT '设备类型',
    location VARCHAR(200) NOT NULL COMMENT '设备位置',
    ip_address VARCHAR(45) NOT NULL COMMENT 'IP地址',
    port INT DEFAULT 554 COMMENT 'RTSP端口',
    username VARCHAR(50) COMMENT '设备用户名',
    password VARCHAR(100) COMMENT '设备密码',
    rtsp_url VARCHAR(500) COMMENT 'RTSP流地址',
    resolution VARCHAR(20) DEFAULT '1920x1080' COMMENT '分辨率',
    fps INT DEFAULT 25 COMMENT '帧率',
    position_x DECIMAL(10,6) COMMENT '地图X坐标',
    position_y DECIMAL(10,6) COMMENT '地图Y坐标',
    status ENUM('online', 'offline', 'maintenance', 'error') DEFAULT 'offline' COMMENT '设备状态',
    last_heartbeat TIMESTAMP NULL COMMENT '最后心跳时间',
    installed_at TIMESTAMP NULL COMMENT '安装时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (area_id) REFERENCES residential_areas(id) ON DELETE CASCADE,
    FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE,
    INDEX idx_area (area_id),
    INDEX idx_building (building_id),
    INDEX idx_device_type (device_type),
    INDEX idx_status (status)
) COMMENT '监控设备表';

-- 10. 物业工单表
CREATE TABLE property_orders (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    order_no VARCHAR(50) NOT NULL UNIQUE COMMENT '工单号',
    area_id BIGINT NOT NULL COMMENT '所属小区ID',
    house_id BIGINT COMMENT '相关房屋ID',
    reporter_id BIGINT NOT NULL COMMENT '报修人ID',
    assignee_id BIGINT COMMENT '处理人ID',
    category ENUM('maintenance', 'complaint', 'suggestion', 'emergency', 'other') NOT NULL COMMENT '工单类型',
    title VARCHAR(200) NOT NULL COMMENT '工单标题',
    description TEXT NOT NULL COMMENT '问题描述',
    priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium' COMMENT '优先级',
    status ENUM('pending', 'assigned', 'processing', 'completed', 'closed', 'cancelled') DEFAULT 'pending' COMMENT '工单状态',
    images JSON COMMENT '相关图片',
    estimated_cost DECIMAL(10,2) COMMENT '预估费用',
    actual_cost DECIMAL(10,2) COMMENT '实际费用',
    scheduled_at TIMESTAMP NULL COMMENT '预约时间',
    started_at TIMESTAMP NULL COMMENT '开始处理时间',
    completed_at TIMESTAMP NULL COMMENT '完成时间',
    feedback_rating INT COMMENT '满意度评分(1-5)',
    feedback_comment TEXT COMMENT '反馈意见',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (area_id) REFERENCES residential_areas(id) ON DELETE CASCADE,
    FOREIGN KEY (house_id) REFERENCES houses(id) ON DELETE SET NULL,
    FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_order_no (order_no),
    INDEX idx_area (area_id),
    INDEX idx_reporter (reporter_id),
    INDEX idx_assignee (assignee_id),
    INDEX idx_status (status),
    INDEX idx_category (category),
    INDEX idx_created_at (created_at)
) COMMENT '物业工单表';

-- 11. 访客管理表
CREATE TABLE visitors (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    visitor_name VARCHAR(100) NOT NULL COMMENT '访客姓名',
    visitor_phone VARCHAR(20) NOT NULL COMMENT '访客电话',
    visitor_id_card VARCHAR(20) COMMENT '访客身份证',
    host_id BIGINT NOT NULL COMMENT '被访问人ID',
    house_id BIGINT NOT NULL COMMENT '被访问房屋ID',
    visit_purpose VARCHAR(200) COMMENT '访问目的',
    visit_date DATE NOT NULL COMMENT '访问日期',
    visit_time_start TIME NOT NULL COMMENT '访问开始时间',
    visit_time_end TIME NOT NULL COMMENT '访问结束时间',
    approval_status ENUM('pending', 'approved', 'rejected', 'expired') DEFAULT 'pending' COMMENT '审批状态',
    approved_by BIGINT COMMENT '审批人ID',
    approved_at TIMESTAMP NULL COMMENT '审批时间',
    qr_code VARCHAR(200) COMMENT '访客二维码',
    actual_entry_time TIMESTAMP NULL COMMENT '实际进入时间',
    actual_exit_time TIMESTAMP NULL COMMENT '实际离开时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (host_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (house_id) REFERENCES houses(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_host (host_id),
    INDEX idx_house (house_id),
    INDEX idx_visit_date (visit_date),
    INDEX idx_approval_status (approval_status),
    INDEX idx_visitor_phone (visitor_phone)
) COMMENT '访客管理表';

-- 12. 物业费用表
CREATE TABLE property_fees (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    house_id BIGINT NOT NULL COMMENT '房屋ID',
    fee_type ENUM('property', 'utilities', 'parking', 'maintenance', 'other') NOT NULL COMMENT '费用类型',
    fee_name VARCHAR(100) NOT NULL COMMENT '费用名称',
    billing_period VARCHAR(20) NOT NULL COMMENT '计费周期(如2024-01)',
    amount DECIMAL(10,2) NOT NULL COMMENT '费用金额',
    due_date DATE NOT NULL COMMENT '缴费截止日期',
    status ENUM('unpaid', 'paid', 'overdue', 'cancelled') DEFAULT 'unpaid' COMMENT '缴费状态',
    paid_amount DECIMAL(10,2) DEFAULT 0 COMMENT '已缴金额',
    paid_at TIMESTAMP NULL COMMENT '缴费时间',
    payment_method VARCHAR(50) COMMENT '缴费方式',
    transaction_id VARCHAR(100) COMMENT '交易流水号',
    late_fee DECIMAL(10,2) DEFAULT 0 COMMENT '滞纳金',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (house_id) REFERENCES houses(id) ON DELETE CASCADE,
    INDEX idx_house (house_id),
    INDEX idx_billing_period (billing_period),
    INDEX idx_status (status),
    INDEX idx_due_date (due_date),
    INDEX idx_fee_type (fee_type)
) COMMENT '物业费用表';

-- 13. 车位管理表
CREATE TABLE parking_spaces (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    area_id BIGINT NOT NULL COMMENT '所属小区ID',
    space_number VARCHAR(20) NOT NULL COMMENT '车位编号',
    space_type ENUM('fixed', 'temporary', 'visitor') NOT NULL COMMENT '车位类型',
    location VARCHAR(100) NOT NULL COMMENT '车位位置',
    status ENUM('available', 'occupied', 'reserved', 'maintenance') DEFAULT 'available' COMMENT '车位状态',
    owner_id BIGINT COMMENT '车位所有者ID',
    renter_id BIGINT COMMENT '租用者ID',
    rent_start_date DATE COMMENT '租用开始日期',
    rent_end_date DATE COMMENT '租用结束日期',
    monthly_rent DECIMAL(8,2) COMMENT '月租金',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (area_id) REFERENCES residential_areas(id) ON DELETE CASCADE,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (renter_id) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE KEY uk_area_space (area_id, space_number),
    INDEX idx_area (area_id),
    INDEX idx_owner (owner_id),
    INDEX idx_renter (renter_id),
    INDEX idx_status (status)
) COMMENT '车位管理表';

-- 14. 系统日志表
CREATE TABLE system_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT COMMENT '操作用户ID',
    module VARCHAR(50) NOT NULL COMMENT '模块名称',
    action VARCHAR(100) NOT NULL COMMENT '操作动作',
    description TEXT COMMENT '操作描述',
    ip_address VARCHAR(45) COMMENT 'IP地址',
    user_agent TEXT COMMENT '用户代理',
    request_data JSON COMMENT '请求数据',
    response_data JSON COMMENT '响应数据',
    execution_time INT COMMENT '执行时间(毫秒)',
    status ENUM('success', 'error') DEFAULT 'success' COMMENT '执行状态',
    error_message TEXT COMMENT '错误信息',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_module (module),
    INDEX idx_action (action),
    INDEX idx_created_at (created_at),
    INDEX idx_status (status)
) COMMENT '系统操作日志表';

-- 15. 系统配置表
CREATE TABLE system_configs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    config_key VARCHAR(100) NOT NULL UNIQUE COMMENT '配置键',
    config_value TEXT NOT NULL COMMENT '配置值',
    config_type ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string' COMMENT '配置类型',
    description VARCHAR(500) COMMENT '配置描述',
    is_public BOOLEAN DEFAULT FALSE COMMENT '是否公开配置',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_config_key (config_key),
    INDEX idx_is_public (is_public)
) COMMENT '系统配置表';

-- 插入初始数据
-- 插入系统管理员
INSERT INTO users (username, password, real_name, phone, email, user_type, status) VALUES
('admin', '$2b$10$rOzJmZmZmZmZmZmZmZmZmOzJmZmZmZmZmZmZmZmZmZmZmZmZmZmZm', '系统管理员', '13800138000', 'admin@smartcommunity.com', 'admin', 'active');

-- 插入默认社区
INSERT INTO communities (name, code, address, description, manager_id) VALUES
('智慧社区示例', 'SC001', '北京市朝阳区示例街道123号', '智慧社区管理系统示例社区', 1);

-- 插入默认小区
INSERT INTO residential_areas (community_id, name, code, address, total_buildings, total_units, total_households, property_company, manager_id) VALUES
(1, '阳光花园', 'YG001', '北京市朝阳区示例街道123号阳光花园', 5, 20, 200, '阳光物业管理有限公司', 1);

-- 插入系统配置
INSERT INTO system_configs (config_key, config_value, config_type, description, is_public) VALUES
('system.name', '智慧社区管理系统', 'string', '系统名称', TRUE),
('system.version', '1.0.0', 'string', '系统版本', TRUE),
('access.max_retry', '3', 'number', '门禁最大重试次数', FALSE),
('visitor.max_duration', '24', 'number', '访客最大停留时间(小时)', FALSE),
('fee.late_fee_rate', '0.05', 'number', '滞纳金比例', FALSE);
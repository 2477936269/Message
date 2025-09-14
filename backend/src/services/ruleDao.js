const prismaService = require('./prismaService');

class RuleDao {
  constructor() {
    this.prisma = prismaService.getClient();
  }

  /**
   * 获取所有规则
   */
  async getAllRules() {
    try {
      const rules = await this.prisma.distributionRule.findMany({
        orderBy: { priorityLevel: 'asc' }
      });

      return rules;
    } catch (error) {
      console.error('获取规则列表失败:', error);
      throw error;
    }
  }

  /**
   * 根据ID获取规则
   */
  async getRuleById(ruleId) {
    try {
      const rule = await this.prisma.distributionRule.findUnique({
        where: { ruleId }
      });

      return rule;
    } catch (error) {
      console.error('获取规则详情失败:', error);
      throw error;
    }
  }

  /**
   * 获取匹配的规则
   */
  async getMatchingRules(messageType, urgencyLevel, senderId) {
    try {
      // 获取所有启用的规则
      const rules = await this.prisma.distributionRule.findMany({
        where: { ruleStatus: 'enabled' },
        orderBy: { priorityLevel: 'asc' }
      });

      // 过滤匹配的规则
      const matchingRules = rules.filter(rule => {
        const conditions = rule.matchConditions;
        
        // 检查消息类型匹配
        if (conditions.messageTypes && conditions.messageTypes.length > 0) {
          if (!conditions.messageTypes.includes(messageType)) {
            return false;
          }
        }

        // 检查紧急程度匹配
        if (conditions.urgencyLevels && conditions.urgencyLevels.length > 0) {
          if (!conditions.urgencyLevels.includes(urgencyLevel)) {
            return false;
          }
        }

        // 检查发送方模式匹配
        if (conditions.senderPatterns && conditions.senderPatterns.length > 0) {
          const matchesPattern = conditions.senderPatterns.some(pattern => {
            // 简单的通配符匹配
            const regexPattern = pattern.replace(/\*/g, '.*');
            const regex = new RegExp(regexPattern);
            return regex.test(senderId);
          });
          
          if (!matchesPattern) {
            return false;
          }
        }

        return true;
      });

      return matchingRules;
    } catch (error) {
      console.error('获取匹配规则失败:', error);
      throw error;
    }
  }

  /**
   * 创建规则
   */
  async createRule(ruleData) {
    try {
      const rule = await this.prisma.distributionRule.create({
        data: {
          ruleId: ruleData.rule_id,
          ruleName: ruleData.rule_name,
          ruleStatus: ruleData.rule_status || 'enabled',
          matchConditions: ruleData.match_conditions,
          executionStrategy: ruleData.execution_strategy,
          formatConversion: ruleData.format_conversion,
          priorityLevel: ruleData.priority_level || 0,
          isDefault: ruleData.is_default || false
        }
      });

      return rule;
    } catch (error) {
      console.error('创建规则失败:', error);
      throw error;
    }
  }

  /**
   * 更新规则
   */
  async updateRule(ruleId, updateData) {
    try {
      const rule = await this.prisma.distributionRule.update({
        where: { ruleId },
        data: updateData
      });

      return rule;
    } catch (error) {
      console.error('更新规则失败:', error);
      throw error;
    }
  }

  /**
   * 删除规则
   */
  async deleteRule(ruleId) {
    try {
      await this.prisma.distributionRule.delete({
        where: { ruleId }
      });

      return { success: true };
    } catch (error) {
      console.error('删除规则失败:', error);
      throw error;
    }
  }

  /**
   * 更新规则命中统计
   */
  async updateRuleStats(ruleId, executionTime) {
    try {
      const rule = await this.prisma.distributionRule.update({
        where: { ruleId },
        data: {
          hitCount: {
            increment: 1
          },
          avgExecutionTime: {
            // 计算新的平均执行时间
            set: this.prisma.distributionRule.findUnique({
              where: { ruleId },
              select: { hitCount: true, avgExecutionTime: true }
            }).then(current => {
              const currentHitCount = current.hitCount;
              const currentAvgTime = current.avgExecutionTime;
              return Math.round((currentAvgTime * currentHitCount + executionTime) / (currentHitCount + 1));
            })
          }
        }
      });

      return rule;
    } catch (error) {
      console.error('更新规则统计失败:', error);
      throw error;
    }
  }

  /**
   * 创建规则变更日志
   */
  async createRuleChangeLog(logData) {
    try {
      const log = await this.prisma.ruleChangeLog.create({
        data: {
          ruleId: logData.rule_id,
          changeType: logData.change_type,
          changeContent: logData.change_content,
          operatorId: logData.operator_id,
          operatorName: logData.operator_name
        }
      });

      return log;
    } catch (error) {
      console.error('创建规则变更日志失败:', error);
      throw error;
    }
  }

  /**
   * 获取规则统计
   */
  async getRuleStats() {
    try {
      const [
        totalRules,
        enabledRules,
        disabledRules,
        defaultRules,
        rulesByPriority
      ] = await Promise.all([
        this.prisma.distributionRule.count(),
        this.prisma.distributionRule.count({ where: { ruleStatus: 'enabled' } }),
        this.prisma.distributionRule.count({ where: { ruleStatus: 'disabled' } }),
        this.prisma.distributionRule.count({ where: { isDefault: true } }),
        this.prisma.distributionRule.groupBy({
          by: ['priorityLevel'],
          _count: { ruleId: true },
          _sum: { hitCount: true }
        })
      ]);

      return {
        totalRules,
        enabledRules,
        disabledRules,
        defaultRules,
        rulesByPriority
      };
    } catch (error) {
      console.error('获取规则统计失败:', error);
      throw error;
    }
  }

  /**
   * 获取热门规则（按命中次数排序）
   */
  async getTopRules(limit = 10) {
    try {
      const rules = await this.prisma.distributionRule.findMany({
        where: { ruleStatus: 'enabled' },
        orderBy: { hitCount: 'desc' },
        take: limit
      });

      return rules;
    } catch (error) {
      console.error('获取热门规则失败:', error);
      throw error;
    }
  }

  /**
   * 搜索规则
   */
  async searchRules(searchTerm, filters = {}) {
    try {
      const where = {};

      if (searchTerm) {
        where.ruleName = { contains: searchTerm, mode: 'insensitive' };
      }

      if (filters.rule_status) {
        where.ruleStatus = filters.rule_status;
      }

      if (filters.is_default !== undefined) {
        where.isDefault = filters.is_default;
      }

      const rules = await this.prisma.distributionRule.findMany({
        where,
        orderBy: { priorityLevel: 'asc' }
      });

      return rules;
    } catch (error) {
      console.error('搜索规则失败:', error);
      throw error;
    }
  }
}

module.exports = RuleDao;

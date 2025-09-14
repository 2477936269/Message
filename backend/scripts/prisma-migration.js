#!/usr/bin/env node

/**
 * Prisma数据库迁移脚本
 * 用于将现有数据库结构同步到Prisma
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

async function runPrismaMigration() {
  console.log('🚀 开始Prisma数据库迁移...\n');

  try {
    // 1. 检查Prisma schema文件是否存在
    const schemaPath = path.join(__dirname, '../prisma/schema.prisma');
    if (!fs.existsSync(schemaPath)) {
      console.error('❌ 找不到Prisma schema文件');
      process.exit(1);
    }

    console.log('1. 检查数据库连接...');
    
    // 2. 检查数据库连接
    try {
      execSync('npx prisma db pull --print', { 
        cwd: path.join(__dirname, '..'),
        stdio: 'pipe'
      });
      console.log('✅ 数据库连接正常');
    } catch (error) {
      console.error('❌ 数据库连接失败:', error.message);
      process.exit(1);
    }

    console.log('\n2. 生成Prisma客户端...');
    
    // 3. 生成Prisma客户端
    try {
      execSync('npx prisma generate', { 
        cwd: path.join(__dirname, '..'),
        stdio: 'inherit'
      });
      console.log('✅ Prisma客户端生成成功');
    } catch (error) {
      console.error('❌ Prisma客户端生成失败:', error.message);
      process.exit(1);
    }

    console.log('\n3. 推送数据库结构...');
    
    // 4. 推送数据库结构（如果数据库为空）
    try {
      execSync('npx prisma db push --accept-data-loss', { 
        cwd: path.join(__dirname, '..'),
        stdio: 'inherit'
      });
      console.log('✅ 数据库结构推送成功');
    } catch (error) {
      console.log('⚠️  数据库结构推送失败，可能已存在表结构');
    }

    console.log('\n4. 验证数据库结构...');
    
    // 5. 验证数据库结构
    try {
      const { PrismaClient } = require('../src/generated/prisma');
      const prisma = new PrismaClient();
      
      // 测试基本查询
      const businessSystems = await prisma.businessSystem.findMany({ take: 1 });
      const channels = await prisma.channel.findMany({ take: 1 });
      const templates = await prisma.messageTemplate.findMany({ take: 1 });
      const rules = await prisma.distributionRule.findMany({ take: 1 });
      
      console.log('✅ 数据库结构验证成功');
      console.log(`   - 业务系统: ${businessSystems.length} 条记录`);
      console.log(`   - 通道: ${channels.length} 条记录`);
      console.log(`   - 模板: ${templates.length} 条记录`);
      console.log(`   - 规则: ${rules.length} 条记录`);
      
      await prisma.$disconnect();
    } catch (error) {
      console.error('❌ 数据库结构验证失败:', error.message);
      process.exit(1);
    }

    console.log('\n🎉 Prisma数据库迁移完成！');
    console.log('\n📋 下一步操作:');
    console.log('   1. 运行 npm run prisma:studio 查看数据库');
    console.log('   2. 更新现有代码使用Prisma DAO');
    console.log('   3. 测试新的数据库操作');
    
  } catch (error) {
    console.error('\n❌ Prisma数据库迁移失败:', error.message);
    process.exit(1);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  runPrismaMigration().catch(console.error);
}

module.exports = { runPrismaMigration };

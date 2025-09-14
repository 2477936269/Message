// 模板配置转换器 - 实现可逆转换机制
// 呈现 ↔ 配置文件 ↔ 容器样式

// 统一的模板配置接口
export interface TemplateConfig {
  // 基本信息
  id: string;
  name: string;
  description: string;
  scenario: string;

  // 信息源配置
  source: {
    type: 'system' | 'user' | 'external';
    name: string;
    description: string;
  };

  sender: {
    type: 'system' | 'user' | 'bot';
    name: string;
    avatar?: string;
  };

  receiver: {
    type: 'user' | 'group' | 'role';
    name: string;
    contact: string;
  };

  // 内容配置
  content: {
    type: 'text' | 'rich' | 'card' | 'interactive';
    structure: any;
    variables: VariableConfig[];
    styling: any;
  };

  // 容器配置
  container: {
    type: 'form' | 'modal' | 'page' | 'component';
    layout: any;
    behavior: any;
  };

  // 渠道适配
  channels: {
    [channelType: string]: any;
  };
}

export interface VariableConfig {
  name: string;
  type: string;
  desc: string;
  required: boolean;
}

// 呈现接口
export interface Presentation {
  container: ContainerPresentation;
  content: ContentPresentation;
  styling: StylePresentation;
}

export interface ContainerPresentation {
  type: string;
  props: any;
  children: any[];
}

export interface ContentPresentation {
  type: string;
  data: any;
  variables: any[];
}

export interface StylePresentation {
  theme: string;
  layout: any;
  colors: any;
}

// 配置转换器类
export class TemplateConverter {

  // 正向转换：配置 → 呈现
  static configToPresentation(config: TemplateConfig): Presentation {
    return {
      container: this.buildContainer(config.container),
      content: this.buildContent(config.content),
      styling: this.buildStyling(config.content.styling)
    };
  }

  // 逆向转换：呈现 → 配置
  static presentationToConfig(presentation: Presentation): TemplateConfig {
    return {
      id: '',
      name: '',
      description: '',
      scenario: '',
      source: {
        type: 'system',
        name: '',
        description: '',
      },
      sender: {
        type: 'system',
        name: '',
        avatar: '',
      },
      receiver: {
        type: 'user',
        name: '',
        contact: '',
      },
      content: {
        type: 'text',
        structure: this.extractContentStructure(presentation.content),
        variables: this.extractVariables(presentation.content),
        styling: this.extractStyling(presentation.styling),
      },
      container: {
        type: 'component',
        layout: this.extractLayout(presentation.container),
        behavior: this.extractBehavior(presentation.container),
      },
      channels: {},
    };
  }

  // 实时同步：双向同步配置和呈现
  static syncConfigAndPresentation(
    config: TemplateConfig,
    presentation: Presentation
  ): { config: TemplateConfig; presentation: Presentation } {
    // 检测哪个是最新的
    const configTimestamp = (config as any).lastModified || 0;
    const presentationTimestamp = (presentation as any).lastModified || 0;

    if (configTimestamp >= presentationTimestamp) {
      // 配置是最新的，更新呈现
      const newPresentation = this.configToPresentation(config);
      return { config, presentation: newPresentation };
    } else {
      // 呈现是最新的，更新配置
      const newConfig = this.presentationToConfig(presentation);
      return { config: newConfig, presentation };
    }
  }

  // 构建容器呈现
  private static buildContainer(containerConfig: any): ContainerPresentation {
    return {
      type: containerConfig.type || 'component',
      props: {
        layout: containerConfig.layout || {},
        behavior: containerConfig.behavior || {},
      },
      children: [],
    };
  }

  // 构建内容呈现
  private static buildContent(contentConfig: any): ContentPresentation {
    return {
      type: contentConfig.type || 'text',
      data: contentConfig.structure || {},
      variables: contentConfig.variables || [],
    };
  }

  // 构建样式呈现
  private static buildStyling(stylingConfig: any): StylePresentation {
    return {
      theme: stylingConfig.theme || 'default',
      layout: stylingConfig.layout || {},
      colors: stylingConfig.colors || {},
    };
  }

  // 提取内容结构
  private static extractContentStructure(contentPresentation: ContentPresentation): any {
    return contentPresentation.data || {};
  }

  // 提取变量
  private static extractVariables(contentPresentation: ContentPresentation): VariableConfig[] {
    return contentPresentation.variables || [];
  }

  // 提取样式
  private static extractStyling(stylePresentation: StylePresentation): any {
    return {
      theme: stylePresentation.theme,
      layout: stylePresentation.layout,
      colors: stylePresentation.colors,
    };
  }

  // 提取布局
  private static extractLayout(containerPresentation: ContainerPresentation): any {
    return containerPresentation.props?.layout || {};
  }

  // 提取行为
  private static extractBehavior(containerPresentation: ContainerPresentation): any {
    return containerPresentation.props?.behavior || {};
  }

  // 验证配置有效性
  static validateConfig(config: TemplateConfig): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // 基本信息验证
    if (!config.name?.trim()) {
      errors.push('模板名称不能为空');
    }

    if (!config.scenario?.trim()) {
      errors.push('使用场景不能为空');
    }

    // 信息源验证
    if (!config.source?.type) {
      errors.push('消息来源类型不能为空');
    }

    if (!config.sender?.type) {
      errors.push('发送者类型不能为空');
    }

    if (!config.receiver?.type) {
      errors.push('接收者类型不能为空');
    }

    // 内容验证
    if (!config.content?.type) {
      errors.push('内容类型不能为空');
    }

    // 变量验证
    if (config.content?.variables) {
      config.content.variables.forEach((variable, index) => {
        if (!variable.name?.trim()) {
          errors.push(`变量 ${index + 1} 名称不能为空`);
        }
        if (!variable.type?.trim()) {
          errors.push(`变量 ${index + 1} 类型不能为空`);
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  // 生成渠道适配配置
  static generateChannelConfig(config: TemplateConfig, channelType: string): any {
    const baseContent = config.content;

    switch (channelType) {
      case 'wechat':
        return {
          title: `${config.name} - 微信模板`,
          content: this.renderContentForChannel(baseContent, 'wechat'),
          url: '',
          templateType: 'wechat',
        };

      case 'sms':
        return {
          signature: '企业通知',
          content: this.renderContentForChannel(baseContent, 'sms'),
          shortUrl: '',
          templateType: 'sms',
        };

      case 'wecom':
        return {
          title: `${config.name} - 企业微信模板`,
          description: this.renderContentForChannel(baseContent, 'wecom'),
          btnText: '查看详情',
          url: '',
          templateType: 'wecom',
        };

      case 'dingtalk':
        return {
          title: `${config.name} - 钉钉模板`,
          content: this.renderContentForChannel(baseContent, 'dingtalk'),
          url: '',
          templateType: 'dingtalk',
        };

      default:
        return {
          content: this.renderContentForChannel(baseContent, 'default'),
          templateType: channelType,
        };
    }
  }

  // 为特定渠道渲染内容
  private static renderContentForChannel(content: any, channelType: string): string {
    const variables = content.variables || [];
    let template = content.structure?.template || '默认模板内容';

    // 根据渠道类型调整变量替换语法
    switch (channelType) {
      case 'wechat':
        variables.forEach((variable: VariableConfig) => {
          template = template.replace(
            new RegExp(`\\{\\{${variable.name}\\}\\}`, 'g'),
            `{{${variable.name}}}`
          );
        });
        break;

      case 'sms':
        variables.forEach((variable: VariableConfig) => {
          template = template.replace(
            new RegExp(`\\{\\{${variable.name}\\}\\}`, 'g'),
            `\${${variable.name}}`
          );
        });
        break;

      case 'wecom':
        variables.forEach((variable: VariableConfig) => {
          template = template.replace(
            new RegExp(`\\{\\{${variable.name}\\}\\}`, 'g'),
            `\${${variable.name}}`
          );
        });
        break;

      case 'dingtalk':
        variables.forEach((variable: VariableConfig) => {
          template = template.replace(
            new RegExp(`\\{\\{${variable.name}\\}\\}`, 'g'),
            `{${variable.name}}`
          );
        });
        break;
    }

    return template;
  }

  // 导出配置为JSON
  static exportConfig(config: TemplateConfig): string {
    return JSON.stringify(config, null, 2);
  }

  // 从JSON导入配置
  static importConfig(jsonString: string): TemplateConfig {
    try {
      const config = JSON.parse(jsonString);
      const validation = this.validateConfig(config);

      if (!validation.isValid) {
        throw new Error(`配置验证失败: ${validation.errors.join(', ')}`);
      }

      return config;
    } catch (error) {
      throw new Error(`配置导入失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }
}

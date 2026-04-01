// 组件类型常量：用于区分展示组件与配置组件
export const COMPONENT_TYPES = {
    NAV: 'nav',
    BANNER: 'banner',
    RECOMMEND: 'recommend',
    TEXT: 'text',
    IMAGE: 'image',
    ENTRY: 'entry',
    STORE_INFO: 'storeInfo',
    VIDEO: 'video',
    HOTSPOT: 'hotspot'
};

// 左侧组件树配置：统一维护分组、文案、图标
export const COMPONENT_LIBRARY = [
    {
        key: 'base',
        title: '基础组件',
        items: [
            { type: COMPONENT_TYPES.BANNER, label: '轮播图', icon: 'ImageIcon' },
            { type: COMPONENT_TYPES.RECOMMEND, label: '推荐菜品', icon: 'HeartIcon' },
            { type: COMPONENT_TYPES.ENTRY, label: '功能入口', icon: 'LogInIcon' },
            { type: COMPONENT_TYPES.STORE_INFO, label: '门店信息', icon: 'HomeIcon' }
        ]
    },
    {
        key: 'elements',
        title: '基础元素',
        items: [
            { type: COMPONENT_TYPES.TEXT, label: '文本', icon: 'TypeIcon' },
            { type: COMPONENT_TYPES.IMAGE, label: '图片', icon: 'ImageIcon' },
            { type: COMPONENT_TYPES.VIDEO, label: '视频', icon: 'VideoIcon' },
            { type: COMPONENT_TYPES.HOTSPOT, label: '热区', icon: 'TargetIcon' }
        ]
    }
];

// 组件元信息：用于标题展示等轻量映射
export const COMPONENT_META = {
    [COMPONENT_TYPES.NAV]: { label: '页面导航' },
    [COMPONENT_TYPES.BANNER]: { label: '轮播图' },
    [COMPONENT_TYPES.RECOMMEND]: { label: '推荐菜品' },
    [COMPONENT_TYPES.TEXT]: { label: '文本' },
    [COMPONENT_TYPES.IMAGE]: { label: '图片' },
    [COMPONENT_TYPES.ENTRY]: { label: '功能入口' },
    [COMPONENT_TYPES.STORE_INFO]: { label: '门店信息' },
    [COMPONENT_TYPES.VIDEO]: { label: '视频' },
    [COMPONENT_TYPES.HOTSPOT]: { label: '热区' }
};

// 通用样式默认值：与右侧“样式配置”面板字段一一对应
const BASE_STYLE_CONFIG = {
    radius: 0,
    pt: 0,
    pb: 12,
    pl: 0,
    pr: 0
};

// 组件默认配置：左侧点击组件后，按 type 直接取默认配置
export const COMPONENT_DEFAULT_CONFIG = {
    [COMPONENT_TYPES.NAV]: {
        contentConfig: {
            title: 'Location Name',
            showLogo: true
        },
        styleConfig: BASE_STYLE_CONFIG
    },
    [COMPONENT_TYPES.BANNER]: {
        contentConfig: {
            title: '轮播图',
            interval: 3
        },
        styleConfig: BASE_STYLE_CONFIG
    },
    [COMPONENT_TYPES.RECOMMEND]: {
        contentConfig: {
            title: 'Featured products',
            buttonText: 'View Menu >'
        },
        styleConfig: BASE_STYLE_CONFIG
    },
    [COMPONENT_TYPES.TEXT]: {
        contentConfig: {
            title: '文本',
            content: '文本内容'
        },
        styleConfig: BASE_STYLE_CONFIG
    },
    [COMPONENT_TYPES.IMAGE]: {
        contentConfig: {
            title: '图片'
        },
        styleConfig: BASE_STYLE_CONFIG
    },
    [COMPONENT_TYPES.ENTRY]: {
        contentConfig: {
            title: '功能入口',
            content: '功能入口组件'
        },
        styleConfig: BASE_STYLE_CONFIG
    },
    [COMPONENT_TYPES.STORE_INFO]: {
        contentConfig: {
            title: '门店信息',
            content: '门店信息组件'
        },
        styleConfig: BASE_STYLE_CONFIG
    },
    [COMPONENT_TYPES.VIDEO]: {
        contentConfig: {
            title: '视频',
            content: '视频组件'
        },
        styleConfig: BASE_STYLE_CONFIG
    },
    [COMPONENT_TYPES.HOTSPOT]: {
        contentConfig: {
            title: '热区',
            content: '热区组件'
        },
        styleConfig: BASE_STYLE_CONFIG
    }
};

// 获取组件默认配置（深拷贝，避免共享引用）
export function getDefaultComponentConfig(type) {
    const fallbackConfig = {
        contentConfig: {
            title: '组件'
        },
        styleConfig: BASE_STYLE_CONFIG
    };

    const config = COMPONENT_DEFAULT_CONFIG[type] || fallbackConfig;
    return JSON.parse(JSON.stringify(config));
}

// 统一创建装修组件 JSON（后续可直接提交后端）
export function createDecorateComponent(type, id) {
    const defaultConfig = getDefaultComponentConfig(type);
    return {
        id,
        type,
        contentConfig: defaultConfig.contentConfig,
        styleConfig: defaultConfig.styleConfig
    };
}

// 根据 type 获取组件中文标题
export function getComponentLabel(type) {
    return COMPONENT_META[type]?.label || '组件';
}

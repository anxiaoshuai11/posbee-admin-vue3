/**
 * AYCE订单限购相关枚举
 */

/**
 * Tab索引枚举
 * 用于AYCE管理页面的Tab切换
 */
export const AYCE_TAB_INDEX = {
    /** 点餐规则 */
    ORDERING_RULES: 0
};

/**
 * 限制模式枚举
 * 用于部分餐品限购规则中的 mode 字段
 */
export const LIMIT_MODE = {
    /** 按桌限制 */
    TABLE: 'table',
    /** 按人数限制 */
    PERSON: 'person'
};

/**
 * 限制范围枚举
 * 用于部分餐品限购规则中的 scope 字段
 */
export const LIMIT_SCOPE = {
    /** 按菜品限购 */
    ITEM: 'item',
    /** 按分组限购 */
    GROUP: 'group'
};

/**
 * 总份数限制模式枚举
 * 用于订单限购配置中的 totalLimitMode 字段
 */
export const TOTAL_LIMIT_MODE = {
    /** 不限制总份数 */
    NONE: 'none',
    /** 按桌限制 */
    TABLE: 'table',
    /** 按人数限制 */
    PERSON: 'person'
};

/**
 * 前端限制类型映射到后端限制模式（数字）
 * @param {string} limitType - 前端限制类型 'byTable' | 'byPerson'
 * @returns {number} 后端限制模式 1=table, 2=person
 */
export function mapLimitTypeToMode(limitType) {
    const mapping = {
        byTable: 1, // 1=table
        byPerson: 2 // 2=person
    };
    return mapping[limitType] || null;
}

/**
 * 前端限制方式映射到后端限制范围（数字）
 * @param {string} limitMethod - 前端限制方式 'byGroup' | 'byMeal'
 * @returns {number} 后端限制范围 1=item, 2=group
 */
export function mapLimitMethodToScope(limitMethod) {
    const mapping = {
        byGroup: 2, // 2=group
        byMeal: 1 // 1=item
    };
    return mapping[limitMethod] || null;
}

/**
 * 前端总份数限制类型和规则映射到后端总份数限制模式（数字）
 * @param {string} limitType - 前端总份数限制类型 'limited' | 'unlimited'
 * @param {string} limitRule - 前端总份数限制规则 'byTable' | 'byPerson'
 * @returns {number} 后端总份数限制模式 0=none, 1=table, 2=person
 */
export function mapTotalLimitToMode(limitType, limitRule) {
    if (limitType === 'unlimited') {
        return 0; // 0=none
    }
    if (limitType === 'limited') {
        if (limitRule === 'byTable') {
            return 1; // 1=table
        }
        if (limitRule === 'byPerson') {
            return 2; // 2=person
        }
    }
    return 0; // 0=none
}

/**
 * 后端总份数限制模式映射到前端总份数限制类型和规则
 * @param {number|string} totalLimitMode - 后端总份数限制模式 0|'none'=不限制, 1|'table'=按桌限制, 2|'person'=按人数限制
 * @returns {Object} { limitType: 'limited'|'unlimited', limitRule: 'byTable'|'byPerson'|null }
 */
export function mapTotalLimitModeFromBackend(totalLimitMode) {
    // 处理数字类型 (0=none, 1=table, 2=person)
    if (typeof totalLimitMode === 'number') {
        if (totalLimitMode === 0) {
            return { limitType: 'unlimited', limitRule: null };
        } else if (totalLimitMode === 1) {
            return { limitType: 'limited', limitRule: 'byTable' };
        } else if (totalLimitMode === 2) {
            return { limitType: 'limited', limitRule: 'byPerson' };
        }
    }
    // 处理字符串类型
    if (totalLimitMode === 'none' || totalLimitMode === null || totalLimitMode === undefined) {
        return { limitType: 'unlimited', limitRule: null };
    } else if (totalLimitMode === 'table' || totalLimitMode === 1) {
        return { limitType: 'limited', limitRule: 'byTable' };
    } else if (totalLimitMode === 'person' || totalLimitMode === 2) {
        return { limitType: 'limited', limitRule: 'byPerson' };
    }
    return { limitType: 'unlimited', limitRule: null };
}

/**
 * 后端限制模式映射到前端限制类型
 * @param {number|string} mode - 后端限制模式 1|'table'=按桌限制, 2|'person'=按人数限制
 * @returns {string} 前端限制类型 'byTable' | 'byPerson'
 */
export function mapModeFromBackend(mode) {
    if (typeof mode === 'number') {
        return mode === 1 ? 'byTable' : mode === 2 ? 'byPerson' : 'byPerson';
    }
    return mode === 'table' ? 'byTable' : mode === 'person' ? 'byPerson' : 'byPerson';
}

/**
 * 后端限制范围映射到前端限制方式
 * @param {number|string} scope - 后端限制范围 1|'item'=按菜品限购, 2|'group'=按分组限购
 * @returns {string} 前端限制方式 'byMeal' | 'byGroup'
 */
export function mapScopeFromBackend(scope) {
    if (typeof scope === 'number') {
        return scope === 1 ? 'byMeal' : scope === 2 ? 'byGroup' : 'byMeal';
    }
    return scope === 'item' ? 'byMeal' : scope === 'group' ? 'byGroup' : 'byMeal';
}

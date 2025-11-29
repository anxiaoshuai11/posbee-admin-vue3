/**
 *@author: Jarvan
 *@date: 2025-10-28 11:48:18
 *@description: 将标签的数据转为树形结构
 *@param:
 */
export const tagDataToTree = {
    methods: {
        transformTagDataToTree(tagList) {
            if (!Array.isArray(tagList)) {
                return [];
            }

            // 按categoryName分组
            const groupedByCategory = {};

            tagList.forEach((tag) => {
                const categoryName = tag.categoryName;
                if (!groupedByCategory[categoryName]) {
                    groupedByCategory[categoryName] = [];
                }
                groupedByCategory[categoryName].push(tag);
            });

            // 转换为级联选择器格式
            const options = [];
            Object.keys(groupedByCategory).forEach((categoryName, categoryIndex) => {
                const categoryNode = {
                    value: categoryName, // 使用索引+1作为value
                    label: categoryName,
                    children: []
                };

                // 添加该分类下的所有标签作为子节点
                groupedByCategory[categoryName].forEach((tag) => {
                    categoryNode.children.push({
                        value: tag.tagName, // 使用tagId作为value
                        label: tag.tagName
                    });
                });

                options.push(categoryNode);
            });
            return options;
        }
    }
};

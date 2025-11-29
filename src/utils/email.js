/**
 * 将按 {type, attributes, children, content} 描述的 JSON 渲染为 MJML 字符串
 * @param {Object|Array} tree  单个节点或节点数组（顶层通常是数组）
 * @param {Object} [options]
 * @param {Object} [options.head]  MJML <mj-head> 配置
 * @param {string} [options.head.preview]  <mj-preview> 文本
 * @param {Array<Object>} [options.head.attributes]  e.g. [{ type:'mj-text', attributes:{ color:'#111' }}]
 * @param {string|string[]} [options.head.styles]  <mj-style> 内容（字符串或字符串数组）
 * @param {Object} [options.bodyAttributes]  赋给 <mj-body> 的属性，如 { 'background-color':'#f6f7f9' }
 * @returns {string} MJML 字符串
 */

//使用例子：
/*
* const mjml = jsonToMJML(this.emailJson, {
        bodyAttributes: { 'background-color': '#f6f7f9', width: '600px' },
        head: {
            // preview: "欢迎来到我们的邮件系统",
            attributes: [
                { type: 'mj-all', attributes: { 'font-family': 'Helvetica, Arial, sans-serif' } },
                { type: 'mj-text', attributes: { color: '#111111' } },
                { type: 'mj-button', attributes: { 'border-radius': '6px' } }
            ],
            styles: `.headline { font-size: 28px; font-weight: 700; }`
        }
    });
    console.log(mjml);
    let result = mjml2html(mjml);
    console.log('==result==', result);
    this.html = result.html;
* */
export function jsonToMJML(tree, options = {}) {
    const isArray = Array.isArray(tree);
    const rootChildren = isArray ? tree : [tree];

    const head = buildHead(options.head);
    const bodyAttrs = renderAttrs(options.bodyAttributes || {});
    const body = `<mj-body${bodyAttrs}>${rootChildren.map(renderNode).join('')}</mj-body>`;
    return `<mjml>${head}${body}</mjml>`;
}

/* ---------- 内部工具 ---------- */

function renderNode(node) {
    if (!node || !node.type) return '';
    const attrs = renderAttrs(node.attributes || {});
    const hasChildren = Array.isArray(node.children) && node.children.length > 0;
    const content = node.content != null ? String(node.content) : '';
    if (hasChildren) {
        // const inner = node.children.map(renderNode).join('');
        const inner = renderChildrenWithGrouping(node.children);
        return `<${node.type}${attrs}>${inner}</${node.type}>`;
    } else {
        // content 作为文本/HTML插入；如需强制转义，可改为 escapeHtml(content)
        return `<${node.type}${attrs}>${content}</${node.type}>`;
    }
}

/**
 * 遍历当前节点的 children，自动将连续的 mj-column 节点包裹到一个 <mj-group> 中。
 * - 若连续 mj-column 数量大于 1，则生成 <mj-group>...</mj-group>
 * - 若只有单个 mj-column，则保持原状直接渲染
 * - 遇到非 mj-column 节点时，先输出前面积累的 column，再递归渲染当前节点
 * 这样可以在不修改原始 JSON 结构的情况下，满足 MJML 对多列布局使用 mj-group 的要求
 */
function renderChildrenWithGrouping(children) {
    if (!Array.isArray(children) || !children.length) return '';

    const parts = [];
    let columnBuffer = [];

    const flushColumns = () => {
        if (!columnBuffer.length) return;
        const columnsHtml = columnBuffer.map(renderNode).join('');
        if (columnBuffer.length > 1) {
            parts.push(`<mj-group>${columnsHtml}</mj-group>`);
        } else {
            parts.push(columnsHtml);
        }
        columnBuffer = [];
    };

    children.forEach((child) => {
        if (child && child.type === 'mj-column') {
            columnBuffer.push(child);
        } else {
            flushColumns();
            parts.push(renderNode(child));
        }
    });

    flushColumns();
    return parts.join('');
}

function renderAttrs(obj) {
    const entries = Object.entries(obj || {}).filter(([, v]) => v !== undefined && v !== null && v !== '');
    if (!entries.length) return '';
    const serialized = entries.map(([k, v]) => `${k}="${escapeAttr(v)}"`).join(' ');
    return serialized ? ' ' + serialized : '';
}

function escapeAttr(v) {
    // 仅用于属性值的轻量转义
    return String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function buildHead(head) {
    if (!head) return '';
    const parts = [];

    if (head.preview) {
        parts.push(`<mj-preview>${head.preview}</mj-preview>`);
    }

    if (Array.isArray(head.attributes) && head.attributes.length) {
        const attrsChildren = head.attributes
            .map((item) => {
                // item: { type:'mj-text', attributes:{...} }
                if (!item || !item.type) return '';
                return `<${item.type}${renderAttrs(item.attributes || {})}></${item.type}>`;
            })
            .join('');
        parts.push(`<mj-attributes>${attrsChildren}</mj-attributes>`);
    }

    if (head.styles) {
        const styleBlocks = Array.isArray(head.styles) ? head.styles : [head.styles];
        styleBlocks.forEach((css) => {
            parts.push(`<mj-style>${css}</mj-style>`);
        });
    }

    return parts.length ? `<mj-head>${parts.join('')}</mj-head>` : '';
}

/**
 * 递归修改指定 type 节点的 attributes
 * @param {Array} nodes - MJML 节点数组
 * @param {String} targetType - 要修改的 type (如 'mj-button' 或 'mj-column')
 * @param {Function} callback - 修改函数，接收旧 attributes，返回新 attributes
 */
export function updateMjmlAttributes(nodes, targetType, callback) {
    if (!Array.isArray(nodes)) return;

    nodes.forEach((node) => {
        // 如果是目标 type
        if (node.type === targetType) {
            const oldAttrs = node.attributes || {};
            // 拷贝后交给回调修改, 并将节点本身作为第二个参数传递
            const newAttrs = callback({ ...oldAttrs }, node);
            node.attributes = newAttrs;
        }

        // 如果有子节点，递归下去
        if (Array.isArray(node.children)) {
            updateMjmlAttributes(node.children, targetType, callback);
        }
    });
}

/**
 * 获取节点的最后一个子节点
 *
 * @param {Object} node - 当前节点对象，通常包含 children 数组
 * @returns {Object|false} - 返回最后一个子节点对象；
 *                           如果没有子节点或数据不合法，则返回 false
 *
 */
export function nodeLastChild(node) {
    // 若 node 无效、无 children 属性或 children 为空数组，则返回 false
    if (!node || !Array.isArray(node.children) || node.children.length === 0) {
        return null;
    }
    // 返回 children 数组中的最后一个元素
    return node.children[node.children.length - 1];
}

/**
 * 过滤掉 mj-image 且 src 为空的节点，返回新的节点树
 * @param {Array|Object} tree
 * @returns {Array|Object}
 */
export function filterMjmlEmptyImageNodes(tree) {
    const normalize = (nodes) => {
        if (!Array.isArray(nodes)) return [];
        return nodes.reduce((acc, node) => {
            if (!node || typeof node !== 'object') {
                return acc;
            }
            const clonedNode = {
                ...node,
                attributes: node.attributes ? { ...node.attributes } : undefined
            };

            if (Array.isArray(node.children)) {
                clonedNode.children = normalize(node.children);
            }

            if (clonedNode.type === 'mj-image' && (!clonedNode.attributes?.src || !String(clonedNode.attributes.src).trim())) {
                return acc;
            }

            if (clonedNode.type === 'mj-column' && (!Array.isArray(clonedNode.children) || clonedNode.children.length === 0)) {
                return acc;
            }

            acc.push(clonedNode);
            return acc;
        }, []);
    };

    if (Array.isArray(tree)) {
        return normalize(tree);
    }
    if (tree && typeof tree === 'object') {
        const [filteredNode] = normalize([tree]);
        return filteredNode || null;
    }
    return tree;
}

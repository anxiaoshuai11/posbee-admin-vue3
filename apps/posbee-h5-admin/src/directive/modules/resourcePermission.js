import { checkPermission } from '@/utils/permission';

async function applyResourcePermission(el, binding) {
    const resource = binding.value;
    if (typeof el.__originDisplay === 'undefined') {
        el.__originDisplay = el.style.display;
    }

    if (!resource) {
        el.style.display = el.__originDisplay || '';
        return;
    }

    // 默认先隐藏，避免权限结果返回前出现闪现
    el.style.display = 'none';
    const hasPermission = await checkPermission(resource);
    el.style.display = hasPermission ? el.__originDisplay || '' : 'none';
}

export default {
    bind(el, binding) {
        applyResourcePermission(el, binding);
    },
    update(el, binding) {
        if (binding.value !== binding.oldValue) {
            applyResourcePermission(el, binding);
        }
    },
    unbind(el) {
        delete el.__originDisplay;
    }
};

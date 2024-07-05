import $store from '@/store/index';
export default {
    /**
     * inserted:被绑定元素插入父节点时调用
     * el:指令所绑定的元素，可以用来直接操作DOM
     * binding.value:指令的绑定值
     */

    bind(el, binding) {
        const { switchPermission } = $store.state.user;
        const routeName = binding.value;
        let isLimit = false;
        if (routeName.includes('wait')) {
            if (switchPermission.waitList === 0) isLimit = true;
        } else if (routeName.includes('pre')) {
            if (switchPermission.reservation === 0) isLimit = true;
        } else if (routeName.includes('product')) {
            if (switchPermission.onlineOrdering === 0) isLimit = true;
        } else if (routeName.includes('order')) {
            if (switchPermission.onlineOrdering === 0) isLimit = true;
        }
        if (isLimit) {
            const child = el.querySelector('input');
            child.setAttribute('disabled', true);
        }

        // disabled = true
    }
};

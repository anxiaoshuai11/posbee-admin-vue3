// 消除输入框前后空格
export default {
    /**
     * inserted:被绑定元素插入父节点时调用
     * el:指令所绑定的元素，可以用来直接操作DOM
     * binding.value:指令的绑定值
     */

    inserted(el, binding) {
        el.addEventListener('blur', () => {
            if (el.value) {
                el.value = el.value.trim();
                // 触发 input 事件更新 v-model 的值
                el.dispatchEvent(new Event('input'));
            }
        });
    }
};

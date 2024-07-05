export default {
    /**
     * inserted:被绑定元素插入父节点时调用
     * el:指令所绑定的元素，可以用来直接操作DOM
     * binding.value:指令的绑定值
     */

    // 控制-select输入长度 自定义指令
    bind: function (el, binding, vnode) {
        const input = el.getElementsByTagName('input')[0];
        if (input) {
            input.setAttribute('maxlength', binding.value);
        }
    }
};

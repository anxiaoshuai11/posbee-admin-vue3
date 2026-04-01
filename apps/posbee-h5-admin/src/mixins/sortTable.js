/**
 *@author: Jarvan
 *@date: 2023-04-27 15:47:40
 *@description: 列表排序的方法
 *@param:
 */
import Sortable from 'sortablejs';

export const sortTable = {
    data() {
        return {
            //需要在data中定义
            // sortList: []
        };
    },
    mounted() {},
    methods: {
        //初始化排序方法
        initSort(element) {
            this.$nextTick(() => {
                const el = element.$el.querySelectorAll('.table > tbody')[0];
                this.sortable = Sortable.create(el, {
                    ghostClass: 'sortable-ghost', // Class name for the drop placeholder,
                    onEnd: ({ newIndex, oldIndex }) => {
                        let newList = [...this.sortList];
                        this.sortList = [];
                        let temp = newList[oldIndex];
                        newList.splice(oldIndex, 1);
                        newList.splice(newIndex, 0, temp);
                        this.$nextTick(() => {
                            this.sortList = newList.map((item, sort) => {
                                return {
                                    ...item,
                                    sort
                                };
                            });
                            this.$emit('sortList', this.sortList);
                        });
                    },
                    handle: '.cursor-pointer'
                });
            });
        }
    }
};

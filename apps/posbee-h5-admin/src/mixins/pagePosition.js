/**
 *@author: Jarvan
 *@date: 2023-04-19 20:22:47
 *@description: 点击菜单滚动到对应位置
 *@param: 在引入vue页面的data中定义posClass变量，posClass为class
 */

export const pagePosition = {
    data() {
        return {
            // posClass: 'waitClass'
            // positionId: ''
            // rootMargin: '1px 0% -40% 0%'
            // threshold" 1
        };
    },
    mounted() {
        this.$nextTick(() => {
            this.initPosition();
        });
    },
    beforeDestroy() {
        Array.from(this.positionDomArr, (item) => this.observer.unobserve(item));
    },
    methods: {
        setPagePositionFun(domArr) {
            let rootMargin = this.rootMargin || '1px 0% -40% 0%';
            this.observer = new IntersectionObserver(
                (item) => {
                    item.forEach((entry) => {
                        if (entry.isIntersecting) {
                            this.positionId = entry.target.id;
                        }
                    });
                },
                {
                    root: document.getElementById(this.scrollContainerId),
                    rootMargin,
                    threshold: this.threshold || 0
                }
            );
            Array.from(domArr, (item) => this.observer.observe(item)); // 开始观察多个元素
        },
        //初始化
        initPosition() {
            this.positionDomArr = document.querySelectorAll(`.${this.posClass}`);
            this.setPagePositionFun(this.positionDomArr);
        }
    }
};

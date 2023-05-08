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
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.initPosition()
    })
  },
  methods: {
    setPagePositionFun(positionDom) {
      let rootMargin = this.rootMargin || '1px 0% -40% 0%'
      const observer = new IntersectionObserver((item) => {
        item.forEach((entry) => {
          if(entry.isIntersecting) {
            this.positionId = entry.target.id
          }
        })
      },{rootMargin})
      Array.from(positionDom, item => observer.observe(item))
    },
    //初始化
    initPosition() {
      let positionDom = document.querySelectorAll(`.${this.posClass}`)
      this.setPagePositionFun(positionDom)
    },
  }
}

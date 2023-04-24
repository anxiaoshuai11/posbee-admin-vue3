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
    }
  },
  mounted() {
    this.$nextTick(() => {
      let positionDom = document.querySelectorAll(`.${this.posClass}`)
      this.setPagePositionFun(positionDom)
    })
  },
  methods: {
    setPagePositionFun(positionDom) {
      const observer = new IntersectionObserver((item) => {
        item.forEach((entry) => {
          if(entry.isIntersecting) {
            this.positionId = entry.target.id
          }
        })
      },{rootMargin: '1px 0% -40% 0%'})
      Array.from(positionDom, item => observer.observe(item))
    },
  }
}

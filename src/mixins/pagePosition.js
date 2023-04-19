export const pagePosition = {
  data() {
    return {
      // posClass: 'waitClass'
    }
  },
  mounted() {
    let positionDom = document.querySelectorAll(`.${this.posClass}`)
    this.setPagePositionFun(positionDom)
  },
  methods: {
    setPagePositionFun(positionDom) {
      const observer = new IntersectionObserver((item) => {
        item.forEach((entry) => {
          if(entry.isIntersecting) {
            this.positionId = entry.target.id
          }
        })
      },{rootMargin: '1px 0% -160px 0%'})
      Array.from(positionDom, item => observer.observe(item))
    },
  }
}

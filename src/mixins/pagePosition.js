export const pagePosition = {
  data() {
    return {

    }
  },
  methods: {
    setPagePositionFun(positionDom) {
      const observer = new IntersectionObserver((item) => {
        item.forEach((entry) => {
          if(entry.isIntersecting) {
            this.positionId = entry.target.id
          }
        })
      },{rootMargin: '-80px 0% -160px 0%'})
      Array.from(positionDom, item => observer.observe(item))
    },
  }
}

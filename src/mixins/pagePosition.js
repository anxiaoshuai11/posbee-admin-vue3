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
            console.log('entry.target.id', entry.target.id)
            this.positionId = entry.target.id
          }
        })
      },{rootMargin: '-80px 0% -160px 0%'})
      Array.from(positionDom, item => observer.observe(item))
    },
  }
}

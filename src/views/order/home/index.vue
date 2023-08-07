<template>
  <section>
    <HomeMenu :title="$t('order')" :options="menuOptions" @clickItem="clickItemFun" @copyFun="copyOnlineOrderUrl">
    </HomeMenu>

    <Excel2json ref="Excel2json"></Excel2json>
  </section>
</template>

<script>
import { orderOption } from './option'
import { mapState } from 'vuex'

import Excel2json from '../../excel2json/index.vue'

export default {
  components: {
    Excel2json
  },
  data() {
    return {
      menuOptions: [...orderOption],
      num: 0,
      timer: '',
      timer1: ''
    }
  },
  computed: {
    ...mapState('user', ['merchantDetail'])
  },
  methods: {
    clickItemFun(item) {
      if (item.name) {
        this.$router.push({
          ...item
        })
      } else if (item.popupRef) {
        this.$refs[item.popupRef].visible = true
      }
    },
    copyOnlineOrderUrl() {


      this.num++
      if (this.num == 1) {
        this.timer = new Date().getTime() / 1000

        const url = `http://18.191.101.133/product/pos/index/index?mid=${this.merchantDetail.mid}`
        this.$copyText(url).then(res => {
          //复制线上点餐网址成功！
          this.$message.success(this.$t('copyOnlineOrderUrlSuccess'))
        }).catch(() => {
          //复制线上点餐网址失败，请重试！
          this.$message.error(this.$t('copyOnlineOrderUrlFailed'))
        })



      }
      if (this.num == 4) {
        this.timer1 = new Date().getTime() / 1000
        if (this.timer1 - this.timer <= 3) {
          this.num = 0
          this.$refs.Excel2json.visible = true
        } else {
          this.num = 0
        }
      }
    }

  }
}

</script>

<style></style>

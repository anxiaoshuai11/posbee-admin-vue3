<template>
  <Modal
    v-model="visible"
    title="关联情况"
    size="md"
    confirm-text="确认"
    @confirm="submitFun"
    @cancel="visible = false"
  >
    <b-row class="d-flex justify-content-center py-40">
      <b-col lg="10" md="10" sm="12">
        <div class="mb-40 font-medium-2 font-weight-bolder">葡萄酒</div>
        <div>关联在 <span class="num">2</span> 个餐菜单分组中</div>
      </b-col>
    </b-row>
  </Modal>
</template>

<script>
  import {material_ass} from '@/api/modules/product'

  export default {
    props: {
      curItem: {
        type: Object,
        default: () => {}
      }
    },
    data() {
      return {
        visible: true,
        //关联情况
        usageArr: []
      }
    },
    watch: {
      visible(newVal) {
        if(!newVal) {
          return
        }
        material_ass(this.curItem.id).then(res => {
          console.log('==res', res)
        })
      }
    },
    methods: {
      submitFun() {

      }
    }
  }

</script>

<style lang="scss" scoped>
  .num{
    color: #695AFF;
  }
</style>

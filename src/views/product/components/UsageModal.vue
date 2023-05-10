<template>
  <Modal
    v-model="visible"
    title="关联情况"
    size="md"
    confirmText="确认"
    @confirm="submitFun"
    @cancel="visible = false"
  >
    <b-row class="d-flex justify-content-center py-40">
      <b-col lg="8" md="8" sm="12">
        <div class="mb-40 font-medium-2 font-weight-bolder">葡萄酒</div>
        <div v-if="usageType === 'meal'">
          <div>
            <div>关联在 <span class="num">2</span> 个餐菜单分组中</div>
            <div class="mt-20 font-weight-bolder">DRINKS/Wine/Bottle/Red Wine</div>
          </div>
          <div>没有关联任何餐品分组</div>
        </div>

        <div v-if="usageType === 'meal'">
          <div>
            <div class="mt-40">关联了 <span class="num">2</span> 个口味加料库</div>
            <div class="mt-20 font-weight-bolder">Grunch Choice</div>
          </div>
          <div>没有关联任何口味加料库</div>
        </div>

        <div v-if="usageType === 'charging'">
          <div>
            <div class="mt-40">关联了 <span class="num">2</span> 个餐品</div>
            <div class="mt-20 font-weight-bolder">Grunch Choice</div>
          </div>
          <div>没有关联任何餐品</div>
        </div>
      </b-col>
    </b-row>
    <template slot="footer">
      <b-button
        class="resetBtn cancel-btn mr-20 px-40"
        variant="outline-primary"
        @click="cancelBtn"
      >我知道了
      </b-button>
    </template>
  </Modal>
</template>

<script>
  import {material_ass} from '@/api/modules/product'

  export default {
    props: {
      curItem: {
        type: Object,
        default: () => {}
      },
      //关联类型
      usageType: {
        type: String,
        default: 'none'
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

<template>
  <section class="px-40">
    <div class="item w-100 p-20 mb-12 d-flex align-items-center" v-for="(item, index) in tableData" :key="index">
      <img class="image" v-if="item.image" :src="item.image" alt="">
      <div style="width: 50%;" class="mx-20">{{item.name}}</div>
      <div style="width: 20%;">{{priceTextFun(item)}}</div>
      <div style="width: 30%" class="d-flex justify-content-end">
        <b-button
          v-ripple.400="'rgba(255, 255, 255, 0.15)'"
          variant="flat-primary"
          class="p-0"
        >编辑
        </b-button>
        <b-button
          v-ripple.400="'rgba(255, 255, 255, 0.15)'"
          variant="flat-primary"
          class="p-0 ml-40"
          @click=""
        >移动
        </b-button>
        <b-button
          v-ripple.400="'rgba(255, 255, 255, 0.15)'"
          variant="flat-primary"
          class="p-0 ml-40"
          @click=""
        >移除
        </b-button>
      </div>
    </div>
  </section>
</template>

<script>
  import Dropdown from './Dropdown'
  import {mapState} from 'vuex'
  import {meal_list_recommend_menu} from '@/api/modules/product'

  export default {
    components: {
      Dropdown
    },
    props: {
      isSearch: {
        type: Boolean,
        default: false
      }
    },
    data() {
      return {
        tableData: [],
      }
    },
    computed: {
      ...mapState('recommend', ['tableGroup'])
    },
    watch: {
      tableGroup(newVal) {
        if(!newVal.menuId) {
          return
        }
        meal_list_recommend_menu({
          mealName: this.keywords,
          menuId: newVal.menuId,
          //全部子分组:1 单个子分组:2
          sortType: newVal.menuId ? 2 : 1
        }).then(res => {
          this.tableData = [...res, ...res, ...res]
          console.log("=this.tableData===", this.tableData)
        })
      }
    },
    methods: {
      deleteFun() {
        this.$bus.$emit('confirmModal', {
          visible: true,
          //确认要将该分组从菜单中移除？
          content: '确认要将该分组从菜单中移除？',
          confirmCallback: () => {

          }
        })
      },
      priceTextFun(obj) {
        if(obj.priceStrategyType === 2) {
          return  `$${obj.minPrice} - $${obj.maxPrice}`
        }else {
          return obj.basePrice && `$${obj.basePrice}`
        }
      }
    }
  }

</script>

<style lang="scss" scoped>
  .header {
    height: 72px;
    position: sticky;
    top: 0;
    background-color: #ffffff;
  }
  .item {
    background-color: #FBFAFF;

    .image {
      width: 40px;
      height: 40px;
    }
  }
</style>

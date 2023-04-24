<template>
  <div class="w-100">
    <div class="subgroup w-100 mb-20">
      <b-row class="w-100 pt-20 pb-24 m-0 px-40">
        <b-col lg="6" md="6" sm="12" class="p-0">
          <div>菜单分组</div>
          <div class="d-flex align-items-center mt-8">
            <span class="font-weight-bolder font-medium-4 mr-12">一级分组</span>
            <Dropdown></Dropdown>
          </div>
        </b-col>
        <b-col lg="6" md="6" sm="12" class="d-flex align-items-center justify-content-end p-0">
          <b-button
            v-ripple.400="'rgba(255, 255, 255, 0.15)'"
            variant="primary"
          >
            管理子分组
          </b-button>
        </b-col>
      </b-row>
      <draggable
        v-if="subgroupList.length"
        v-model="subgroupList"
        id="subDraggable"
        class="d-flex flex-wrap pl-40 pr-20"
        group="subgroupList"
        animation="300"
        dragClass="dragClass"
        ghostClass="ghostClass"
        chosenClass="chosenClass"
        filter=".disableDrag"
        @start=""
        @end=""
        :move="dragMoveFun"
      >
        <div
          :class="[...setSubItemFun(item), wrapClass]"
          class="secondary-group px-16 cursor-pointer mr-12 user-select-none"
          @click.stop="clickSubgroupFun(item)"
          v-for="(item, index) in subgroupList" :key="index">
          <feather-icon class="canDragon mr-8" icon="ListIcon" size="20" v-if="item.key"/>
          <span>{{item.text}}</span>
          <SubDropdown></SubDropdown>
        </div>
      </draggable>
    </div>
    <TertiaryGroup v-if="subgroupList.length"></TertiaryGroup>
  </div>
</template>

<script>
  import draggable from 'vuedraggable'
  import Dropdown from './Dropdown'
  import TertiaryGroup from './TertiaryGroup'
  import SubDropdown from './SubDropdown'
  import {mapState} from 'vuex'

  export default {
    components: {
      draggable,
      Dropdown,
      TertiaryGroup,
      SubDropdown
    },
    data() {
      return{
        //二级菜单
        subgroupList: [

        ],
        //是否换行了
        isWrap: false
      }
    },
    computed: {
      ...mapState('recommend', ['curFirstGroup']),
      wrapClass() {
        return this.isWrap ? 'mb-20' : ''
      }
    },
    watch: {
      curFirstGroup(newVal) {
        if(!newVal?.list) {
          return
        }
        let arr = newVal.list.map(item => {
          item.active = false
          return item
        })
        this.subgroupList = [{
          key: 0,
          text: '全部分组',
          active: true
        }, ...arr]
      }
    },
    mounted()  {
      this.initDraggableClass()
      window.addEventListener('resize', this.initDraggableClass)
    },
    beforeDestroy() {
      window.removeEventListener('resize', this.initDraggableClass)
    },
    methods: {
      //设置多行分组的样式
      initDraggableClass() {
        this.debounceFun(() => {
          //判断拖拽的是否换行
          const draggableNode = document.getElementById('subDraggable')
          if(draggableNode?.clientHeight < 60) {
            this.isWrap = false
          }
          if(draggableNode?.clientHeight > 60 && !this.isWrap) {
            this.isWrap = true
          }
        }, 500)()
      },
      onStart() {

      },
      onEnd(val, item) {

      },
      setSubItemFun(item) {
        let classArr = []
        if(item.key === 0) {
          classArr.push('disableDrag')
        }
        if(item.active) {
          classArr.push('secondary-group-active')
        }
        return classArr
      },
      clickSubgroupFun(item) {
        this.subgroupList = this.subgroupList.map(obj => {
          obj.active = item.key === obj.key
          return obj
        })
      },
      dragMoveFun(e) {
        //relatedContext: 将停靠的对象,设置为false表示不允许停靠和拖拽
        return e.relatedContext.element.key !== 0
      }
    }
  }

</script>

<style lang="scss" scoped>
  .subgroup{
    background-color: #F5F5FA;
  }
  .secondary-group{
    width: fit-content;
    height: 38px;
    display: flex;
    align-items: center;
  }
  .secondary-group-active{
    background-color: #ffffff;
  }

</style>

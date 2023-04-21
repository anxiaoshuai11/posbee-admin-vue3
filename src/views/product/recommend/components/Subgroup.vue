<template>
  <div class="w-100">
    <div class="subgroup w-100 mb-20">
      <b-row class="pt-20 pb-24 px-40">
        <b-col lg="6" md="6" sm="12">
          <div>菜单分组</div>
          <div class="d-flex align-items-center mt-8">
            <span class="font-weight-bolder font-medium-4 mr-12">一级分组</span>
            <Dropdown></Dropdown>
          </div>
        </b-col>
        <b-col lg="6" md="6" sm="12" class="d-flex align-items-center justify-content-end">
          <b-button
            v-ripple.400="'rgba(255, 255, 255, 0.15)'"
            variant="primary"
          >
            管理子分组
          </b-button>
        </b-col>
      </b-row>
      <draggable
        v-model="subgroupList"
        class="d-flex flex-wrap pl-40 pr-28"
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
          :class="setSubItemFun(item)"
          class="secondary-group px-16 cursor-pointer mr-12 mb-20 user-select-none"
          @click.stop="clickSubgroupFun(item)"
          v-for="(item, index) in subgroupList" :key="index">
          <feather-icon class="canDragon mr-8" icon="ListIcon" size="20" v-if="item.id"/>
          <span>{{item.text}}</span>
          <svg v-if="item.id" class="ml-8" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fill-rule="evenodd" clip-rule="evenodd" d="M11 4.5C11 5.32843 10.3284 6 9.5 6C8.67157 6 8 5.32843 8 4.5C8 3.67157 8.67157 3 9.5 3C10.3284 3 11 3.67157 11 4.5ZM11 9.5C11 10.3284 10.3284 11 9.5 11C8.67157 11 8 10.3284 8 9.5C8 8.67157 8.67157 8 9.5 8C10.3284 8 11 8.67157 11 9.5ZM9.5 16C10.3284 16 11 15.3284 11 14.5C11 13.6716 10.3284 13 9.5 13C8.67157 13 8 13.6716 8 14.5C8 15.3284 8.67157 16 9.5 16Z" fill="#666666"/>
          </svg>
        </div>
      </draggable>
    </div>
    <TertiaryGroup></TertiaryGroup>
  </div>
</template>

<script>
  import draggable from 'vuedraggable'
  import Dropdown from './Dropdown'
  import TertiaryGroup from './TertiaryGroup'

  export default {
    components: {
      draggable,
      Dropdown,
      TertiaryGroup
    },
    data() {
      return{
        //二级菜单
        subgroupList: [
          {id: 0,text: '全部子分组', active: true},
          {id: 1,text: '全部子分组0', active: false},
          {id: 2,text: '全部子分组2', active: false},
          {id: 3,text: '全部子分组4', active: false},
          {id: 4,text: '全部子分组5', active: false},
          {id: 5,text: '全部子分组6', active: false},
          {id: 6,text: '全部子分组7', active: false},
          {id: 6,text: '全部子分组7', active: false},
        ],
      }
    },
    methods: {
      onStart() {

      },
      onEnd(val, item) {

      },
      setSubItemFun(item) {
        let classArr = []
        if(item.id === 0) {
          classArr.push('disableDrag')
        }
        if(item.active) {
          classArr.push('secondary-group-active')
        }
        return classArr
      },

      clickSubgroupFun(item) {
        this.subgroupList = this.subgroupList.map(obj => {
          obj.active = item.id === obj.id
          return obj
        })
      },
      dragMoveFun(e) {
        //relatedContext: 将停靠的对象,设置为false表示不允许停靠和拖拽
        return e.relatedContext.element.id !== 0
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

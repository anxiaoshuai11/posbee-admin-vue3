<template>
  <draggable
    v-model="tertiaryGroup"
    class="d-flex flex-wrap pl-40 pr-28"
    style="border-bottom: 1px solid #E6E6E6"
    group="tertiaryGroup"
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
      :class="setTertiaryItemFun(item)"
      class="tertiary-group px-16 cursor-pointer mr-12 mb-20 user-select-none"
      @click.stop="clickTertiaryGroupFun(item)"
      v-for="(item, index) in tertiaryGroup" :key="index">
      <feather-icon class="canDragon mr-8" icon="ListIcon" size="20" v-if="item.id"/>
      <span>{{item.text}}</span>
      <svg v-if="item.id" class="ml-8" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fill-rule="evenodd" clip-rule="evenodd" d="M11 4.5C11 5.32843 10.3284 6 9.5 6C8.67157 6 8 5.32843 8 4.5C8 3.67157 8.67157 3 9.5 3C10.3284 3 11 3.67157 11 4.5ZM11 9.5C11 10.3284 10.3284 11 9.5 11C8.67157 11 8 10.3284 8 9.5C8 8.67157 8.67157 8 9.5 8C10.3284 8 11 8.67157 11 9.5ZM9.5 16C10.3284 16 11 15.3284 11 14.5C11 13.6716 10.3284 13 9.5 13C8.67157 13 8 13.6716 8 14.5C8 15.3284 8.67157 16 9.5 16Z" fill="#666666"/>
      </svg>
    </div>
  </draggable>
</template>

<script>
  import draggable from 'vuedraggable'
  export default {
    components: {
      draggable
    },
    data() {
      return {
        //三级菜单
        tertiaryGroup: [
          {id: 0,text: '全部子分组', active: true},
          {id: 1,text: '全部子分组0', active: false},
          {id: 2,text: '全部子分组2', active: false},
          {id: 3,text: '全部子分组4', active: false},
          {id: 4,text: '全部子分组5', active: false},
          {id: 5,text: '全部子分组6', active: false},
          {id: 6,text: '全部子分组7', active: false},
          {id: 7,text: '全部子分组7', active: false}
        ]
      }
    },
    methods: {
      clickTertiaryGroupFun(item) {
        this.tertiaryGroup = this.tertiaryGroup.map(obj => {
          obj.active = item.id === obj.id
          return obj
        })
      },
      dragMoveFun(e) {
        //relatedContext: 将停靠的对象,设置为false表示不允许停靠和拖拽
        return e.relatedContext.element.id !== 0
      },
      setTertiaryItemFun(item) {
        let classArr = []
        if(item.id === 0) {
          classArr.push('disableDrag')
        }
        if(item.active) {
          classArr.push('tertiary-group-active')
        }
        return classArr
      },
      onStart() {

      },
      onEnd(val, item) {

      },
    }
  }

</script>

<style lang="scss" scoped>
  .tertiary-group{
    width: fit-content;
    height: 38px;
    display: flex;
    align-items: center;
  }
  .tertiary-group-active{
    background-color: #F3F2FF;
    span{
      color: #695AFF;
    }
  }
</style>
